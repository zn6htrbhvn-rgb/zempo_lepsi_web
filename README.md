# Koncept redesignu zempo.cz

Pracovní funkční ukázka nového webu ZEMPOMARKET a.s. Bečváry, postavená podle dokumentu
„Plán redesignu zempo.cz“ (fáze 0 až 5). Slouží jako podklad pro nabídku firmě.

## Pravidla ukázky (platí vždy)

1. **Na každé stránce je pruh „Koncept redesignu, není oficiální web ZEMPOMARKET a.s.“** Pruh je
   v hlavní šabloně (`src/layouts/Zaklad.astro`) a nejde vypnout.
2. **`noindex`**: každá stránka má `<meta name="robots" content="noindex, nofollow">`,
   `robots.txt` zakazuje vše a lokální server posílá hlavičku `X-Robots-Tag: noindex, nofollow`.
3. **Adresu nezveřejňovat.** Repozitář je veřejný a větev `main` se nasazuje na GitHub Pages
   (`.github/workflows/pages.yml`), takže ukázku otevře každý, kdo zná adresu. Adresu nikam
   nevystavovat a neposílat mimo dohodnuté lidi. Opravdu neveřejná by ukázka byla jen bez Pages
   (stránky z GitHub Pages jsou veřejné i ze soukromého repozitáře, omezit přístup umí jen
   GitHub Enterprise Cloud). Firma ji pak uvidí osobně (notebook).
4. **Nic se neodesílá.** Přihlášení, košík, objednávka, registrace a poptávka pronájmu jsou jen
   obrazovky. Data zůstávají v prohlížeči (localStorage).
5. **Nic se nevymýšlí.** Texty a údaje jsou z dnešního webu (mapa webu z 27. 11. 2026 a její
   screenshoty) a z veřejných ceníků XLS. Co chybí, je na stránce označené „doplní firma“.
6. **Vzhled je vyměnitelný.** Barvy, písma a rozměry jsou jen v `src/styles/tokens.css`. Kdyby firma
   chtěla použít svůj návrh e-shopu z Kreativních voucherů, mění se tokeny a komponenty, data a logika zůstávají.

## Spuštění

Potřebuješ Node.js 20 nebo novější.

```bash
npm install          # jednou
npm run build        # vyrobí složku dist/ (10 448 stránek, asi 20 s)
npm run serve        # http://localhost:4321
```

Hotovou složku `dist/` jde spustit i bez buildu: `node server.mjs` (nebo `npm run serve`).
`server.mjs` nemá žádné závislosti. Vrací skutečnou chybu 404, přesměrovává `/cs` a `/cs/uvod` na `/`
(301), přijímá i staré hledání metodou POST a textové soubory posílá zkomprimované (gzip), takže katalog
pro hledání má místo 1 MB asi 200 kB. Server poslouchá jen na tomto počítači (127.0.0.1).

Bez Node.js jde použít `python3 -m http.server 4321 --directory dist`
(pak ale neznámá adresa nevrací stav 404 a nefungují přesměrování).

### Fotky produktů

Fotky se načítají přímo z `https://www.zempo.cz/img/product/prod<číslo na 6 míst>b.jpg` až v prohlížeči
a jen u položek, které jsou vidět. Chybějící fotku nahradí ikona kategorie. Adresu je možné změnit
v `src/lib/config.js` (`FOTO_BASE`).

## Skripty

| Příkaz | Co dělá |
|---|---|
| `npm run data` | převede `data/raw/ceniky/*.XLS` na `public/data/katalog.json` a `src/data/katalog-meta.json` |
| `npm run check:data` | kontrola fáze 2 (počty, hledání „mýdlo“ = „mydlo“, číslo 51420) |
| `npm run build` | data + build webu do `dist/` |
| `npm run serve` | lokální server nad `dist/` |
| `npm run check:pages` | všech 26 adres ze struktury webu na 1280 a 360 px: stav 200, pruh „Koncept“, noindex, jeden H1, žádné přetékání ani chyby JS, popisky polí; vlastní titulky, interní odkazy, 404, přesměrování |
| `npm run check:eshop` | e-shop v prohlížeči: záložky, stránkování a staré adresy `?lim=` a `?sort=`, řazení, štítky, detail, hledání, našeptávač, přihlášení, košík, CSV, mobil |
| `npm run check:a11y` | axe-core (WCAG 2.1 AA a best practice) na všech stránkách, 1280 a 360 px, nepřihlášený i přihlášený s košíkem |
| `npm run screenshots` | screenshoty po (1280 a 390 px) do `screenshots/po/` a dvojice před/po do `screenshots/pred-po/` |

| `node scripts/lighthouse.mjs` | Lighthouse na mobilu pro 8 typických stránek (Lighthouse se doinstaluje zvlášť, návod v hlavičce skriptu) |

Kontroly potřebují spuštěný server (`npm run serve`) a Playwright s Chromiem.

`scripts/trace_logo.py` obkreslil rastrové logo do SVG (dočasná náhrada, pro ostrý web vyžádat vektor).
`scripts/crop_pronajem.py` vyřízl 22 náhledů areálů ze screenshotu stránky Pronájem.

## Odkud jsou data

| Data | Zdroj | Stav |
|---|---|---|
| 11 298 řádků ceníku (10 419 položek v e-shopu, viz „Skryté položky“ na `/koncept`), ceny, DPH, MJ, skladem | veřejné ceníky `www.zempo.cz/docs/ceniky/*.XLS`, staženo 27. 11. 2026 (export z noci 26./27. 11.) | ČTENO |
| štítky Super cena a Výprodej (98 položek) a akční ceny | screenshot `07-eshop-vyhodne-nabidky.png`, přepsáno ručně, každé číslo ověřené proti XLS | ČTENO |
| texty O společnosti, Zprávy, GDPR, Obchodní podmínky, Letáky, Pronájem, Bezpečnostní listy (1. strana) | screenshoty mapy webu, přepsáno ručně | ČTENO, před ostrou verzí převzít z originálu |
| kontakty, pobočky | `MAPA-WEBU.md` | ČTENO |
| fotky areálů (98 × 66 px) | vyříznuté ze screenshotu Pronájmu | pro ostrý web dodat ve vysokém rozlišení |
| logo | obkreslené z `logo.png` (495 × 100 px) | dočasné |

Ze zempo.cz se při stavbě stáhly jen ceníky XLS. Ostatní texty pocházejí ze screenshotů z 27. 11. 2026.

## Struktura

```
src/styles/tokens.css    barvy, písmo, rozměry (jediné místo, kde jsou hodnoty)
src/styles/base.css      reset, typografie, mřížka
src/styles/components.css komponenty
src/components/          Astro komponenty (hlavička, menu, cenovka, řádek produktu…)
src/lib/                 sdílené funkce (formát ceny, vykreslení řádku, hledání) pro build i prohlížeč
src/pages/               stránky; adresy odpovídají dnešnímu webu
src/data/                obsah stránek (přepsaný z dnešního webu) a metadata katalogu
public/data/katalog.json katalog pro hledání a výpisy (generovaný)
```
