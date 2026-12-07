"""Převod veřejných ceníků ZEMPOMARKET (XLS, Excel 2.x) na JSON pro koncept webu.

Vstup:  data/raw/ceniky/BECV500..504.XLS (staženo z www.zempo.cz/docs/ceniky/ 27. 11. 2026)
        data/manual/vyhodne-nabidky.csv (štítky a ceny 98 výhodných nabídek ze screenshotu e-shopu)
Výstup: public/data/katalog.json  (pro prohlížeč: hledání, výpisy, košík)
        src/data/katalog.json     (totéž pro build stránek)
        src/data/katalog-meta.json (počty, datum exportu, velikosti souborů)

Spuštění: python3 -I scripts/xls_to_json.py
"""
import csv
import json
import os
import re
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from zoneinfo import ZoneInfo

import xlrd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw", "ceniky")

# Která cena se ukazuje. "obch" = sloupec OBCH_CENA (shoduje se s cenou Super ceny na webu, bez DPH).
# "web" = PROD_CENA * (1 + DPH): tak dnešní e-shop ukazuje všech 92 položek Výprodeje. Rozhodne firma.
CENOVY_REZIM = os.environ.get("ZP_CENA", "obch")

KATEGORIE = [
    # slug, název, středisko (ODBYT), soubor
    ("hutni-materialy", "Hutní materiály", "502", "BECV502"),
    ("hutni-druhovyrobky", "Hutní druhovýrobky", "504", "BECV504"),
    ("zelezarstvi", "Železářství", "500", "BECV500"),
    ("drogerie", "Drogerie", "501", "BECV501"),
    ("elektro", "Elektro", "503", "BECV503"),
]
CELY = ("cely-sortiment", "Celý sortiment", None, "BECVARY")

# Položky, které dnešní e-shop nezobrazuje, i když jsou ve veřejném ceníku. [ODVOZENO]
# Drogerie má v XLS 2 457 řádků, e-shop 1 578. Rozdíl 879 = přesně 856 názvů s „V-“ + 23 s „D-“
# (jiné kategorie tyto předpony nemají). Tím sedí i celkový počet 10 419 z mapy webu. Potvrdit s firmou.
SKRYTE_PREDPONY = ("V-", "D-")


def skryta_na_webu(nazev_erp):
    return nazev_erp.strip().startswith(SKRYTE_PREDPONY)


def nacti(soubor):
    kniha = xlrd.open_workbook(os.path.join(RAW, soubor + ".XLS"), encoding_override="cp1250")
    list_ = kniha.sheet_by_index(0)
    hlavicka = [c.value for c in list_.row(0)]
    assert hlavicka == ["CISPOL", "NAZPOL", "OBCH_CENA", "PROD_CENA", "DPH_PROC", "ODBYT", "MJ", "SKLADEM"], hlavicka
    return [dict(zip(hlavicka, [c.value for c in list_.row(r)])) for r in range(1, list_.nrows)]


def zobrazovany_nazev(erp):
    """Název bez značek z ERP: úvodní „Sl.“, „/“, „*“, „-“, koncové „@“, „!!!“, „/“. Původní název zůstává vedle."""
    n = re.sub(r"\s+", " ", erp).strip()
    for _ in range(3):
        n = re.sub(r"^(Sl\.\s*|/\s*|\*\s*|-\s*)", "", n, flags=re.I)
    n = re.sub(r"(\s*(@|!{2,}|/))+$", "", n).strip()
    n = n.replace("*", "").strip()
    n = re.sub(r"\s+", " ", n)
    return n[:1].upper() + n[1:] if n else erp.strip()


# Měrné jednotky: kódy z ERP na čitelné zkratky. [ODVOZENO z názvů položek, např. „sa“ = sady
# bitů a dlát, „pa“ = panty a kliky, „ro“ = pytle na roli] „bm“ (běžný metr) je běžná zkratka, zůstává.
MJ_CITELNE = {"m2": "m²", "sa": "sada", "ba": "bal.", "pa": "pár", "ro": "role", "kr": "krab."}
# Překlepy v ERP: ostatní varianty stejného zboží mají „ks“ (AJAX 5l červený a Lemon, REAL Green
# Clean 5kg nádobí a podlahy, LENOR 4l, papírové utěrky MAXI, štětce, závěsy BREF). [ODVOZENO]
MJ_PREKLEPY = {"\\k": "ks", "çk": "ks", "dk": "ks", "vr": "ks", "s": "ks"}
# „ck“ (870 položek spojovacího materiálu) zůstává, význam potvrdí firma.


def mj(raw):
    m = raw.strip().lower()
    m = MJ_PREKLEPY.get(m, m)
    return MJ_CITELNE.get(m, m)


def last_modified(soubor):
    hlavicky = open(os.path.join(RAW, soubor + ".headers"), encoding="latin-1").read()
    m = re.search(r"^last-modified:\s*(.+)$", hlavicky, re.I | re.M)
    d = parsedate_to_datetime(m.group(1).strip())
    return d.astimezone(ZoneInfo("Europe/Prague"))


def main():
    nabidky = {}
    with open(os.path.join(ROOT, "data", "manual", "vyhodne-nabidky.csv"), encoding="utf-8") as f:
        for r in csv.DictReader(f):
            nabidky[int(r["id"])] = r

    polozky = []
    meta_kat = []
    skryte = 0
    for slug, nazev, odbyt, soubor in KATEGORIE:
        radky = nacti(soubor)
        pocet = 0
        for r in radky:
            assert r["ODBYT"] == odbyt, (soubor, r)
            pid = int(r["CISPOL"])
            if skryta_na_webu(r["NAZPOL"]):
                assert pid not in nabidky, pid
                skryte += 1
                continue
            pocet += 1
            obch, prod, dph = round(r["OBCH_CENA"], 2), round(r["PROD_CENA"], 2), r["DPH_PROC"]
            cena = obch if CENOVY_REZIM == "obch" else round(prod * (1 + dph / 100), 2)
            stitek, akcni, foto = None, None, None
            n = nabidky.get(pid)
            if n:
                stitek = n["stitek"]
                foto = int(n["foto"])
                web = float(n["cena_web"])
                # Super cena s cenou nižší než ceník = akční cena z letáku; běžná cena zůstává vedle.
                if stitek == "super" and web < cena - 0.005:
                    akcni = web
            polozky.append({
                "id": pid,
                "nazev": zobrazovany_nazev(r["NAZPOL"]),
                "erp": re.sub(r"\s+", " ", r["NAZPOL"]).strip(),
                "kat": slug,
                "cena": cena,
                "akcni": akcni,
                "dph": dph,
                "mj": mj(r["MJ"]),
                "stitek": stitek,
                "foto": foto,
                "skladem": 1 if r["SKLADEM"] == "A" else 0,
            })
        st = os.stat(os.path.join(RAW, soubor + ".XLS"))
        meta_kat.append({"slug": slug, "nazev": nazev, "odbyt": odbyt, "soubor": soubor + ".XLS",
                         "pocet": pocet, "vCeniku": len(radky), "velikost": st.st_size,
                         "zmena": last_modified(soubor).isoformat()})

    cely = nacti(CELY[3])
    assert len(cely) == len(polozky) + skryte, (len(cely), len(polozky), skryte)
    assert {int(r["CISPOL"]) for r in cely if not skryta_na_webu(r["NAZPOL"])} == {p["id"] for p in polozky}
    st = os.stat(os.path.join(RAW, CELY[3] + ".XLS"))
    meta_kat.append({"slug": CELY[0], "nazev": CELY[1], "odbyt": None, "soubor": CELY[3] + ".XLS",
                     "pocet": len(polozky), "vCeniku": len(cely), "velikost": st.st_size,
                     "zmena": last_modified(CELY[3]).isoformat()})

    chybi = set(nabidky) - {p["id"] for p in polozky}
    assert not chybi, chybi

    poradi_kat = [k[0] for k in KATEGORIE]
    # kompaktní tvar pro prohlížeč: [id, nazev, erp, kat, cena, akcni, mj, stitek, foto, dph]
    kompakt = {
        "verze": 1,
        "rezimCeny": CENOVY_REZIM,
        "export": meta_kat[-1]["zmena"],
        "kategorie": poradi_kat,
        "polozky": [[p["id"], p["nazev"], p["erp"], poradi_kat.index(p["kat"]), p["cena"], p["akcni"],
                     p["mj"], p["stitek"], p["foto"], p["dph"]] for p in polozky],
    }
    os.makedirs(os.path.join(ROOT, "public", "data"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "src", "data"), exist_ok=True)
    with open(os.path.join(ROOT, "public", "data", "katalog.json"), "w", encoding="utf-8") as f:
        json.dump(kompakt, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(ROOT, "src", "data", "katalog.json"), "w", encoding="utf-8") as f:
        json.dump(polozky, f, ensure_ascii=False, separators=(",", ":"))
    meta = {
        "vygenerovano": datetime.now(timezone.utc).isoformat(),
        "rezimCeny": CENOVY_REZIM,
        "export": meta_kat[-1]["zmena"],
        "kategorie": meta_kat,
        "celkem": len(polozky),
        "celkemVCeniku": len(cely),
        "skryteNaWebu": {"pocet": skryte, "predpony": list(SKRYTE_PREDPONY)},
        "stitky": {s: sum(1 for p in polozky if p["stitek"] == s) for s in ("super", "akce", "sale", "new")},
    }
    with open(os.path.join(ROOT, "src", "data", "katalog-meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
    print(f"{len(polozky)} položek v e-shopu ({len(cely)} v ceníku, {skryte} skrytých), režim ceny {CENOVY_REZIM}")
    for k in meta_kat:
        print(f"  {k['slug']:20} {k['pocet']:6} {k['vCeniku']:6}")
    print("  štítky", meta["stitky"])


if __name__ == "__main__":
    main()
