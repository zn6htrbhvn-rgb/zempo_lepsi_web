# Předání: koncept redesignu zempo.cz

Stav k 27. 11. 2026. Neveřejná funkční ukázka nového webu ZEMPOMARKET a.s. Bečváry, postavená
podle dokumentu „Plán redesignu zempo.cz“ (fáze 0 až 5). Jak ji spustit, je v `README.md`.
Hotová ukázka bez buildu: `zempo-koncept-ukazka.zip`, rozbalit a spustit `node server.mjs` (pak http://localhost:4321).

**Pravidla platí dál:** pruh „Koncept redesignu, není oficiální web ZEMPOMARKET a.s.“ na každé stránce,
`noindex`, žádné veřejné nasazení, nic se neodesílá, texty jen z dnešního webu. Co chybí, je označené
„doplní firma“.

## Co je hotové

| Část | Adresy | Poznámka |
|---|---|---|
| Úvod | `/` | H1 a perex o firmě, velké hledání, leták jen když platí, dlaždice kategorií, Super cena, 3 kroky nákupu, pobočky, zprávy, pruh Pronájem |
| E-shop | `/cs/e-shop`, 6 kategorií, `cely-sortiment` | záložky Výhodné nabídky / Super cena / Akce / Výprodej / Novinky opravdu filtrují; řazení; 50/100/250 na stránku; filtr štítků; stažení ceníku XLS; na mobilu filtry ve spodním panelu |
| Detail produktu | `/cs/e-shop/<kategorie>/<číslo>-<název>` | **nové**: 10 419 vlastních adres; číslo, MJ, DPH, cena, štítek, bezpečnostní list (jen když sedí číslo i značka), kontakt na odbyt střediska, další podobné položky |
| Hledání | `/cs/e-shop/vysledky-vyhledavani?q=` | bez diakritiky („mydlo“ = „mýdlo“), číslo položky skočí rovnou na detail, našeptávač v hlavičce, odkaz jde sdílet; staré hledání POST přesměruje (303) |
| Nákup | `/cs/e-shop/jak-objednat`, `/cs/kosik`, `/cs/prihlaseni`, `/cs/registrace` | 5 kroků podle obchodních podmínek; košík s množstvím, součtem bez DPH, rozvozem nebo odběrem na pobočce a exportem CSV; přihlášení a registrace jen jako obrazovky |
| Obsah | `/cs/o-spolecnosti`, `/cs/kontakty`, `/cs/pobocky`, `/cs/ceniky`, `/cs/letak`, `/cs/pronajem`, `/cs/zpravy`, `/cs/obchodni-podminky`, `/cs/bezpecnostni-listy`, `/cs/ochrana-osobnich-udaju`, `/cs/mapa-stranek` | texty přepsané ze screenshotů mapy webu; Pronájem má poptávkový formulář (jen obrazovka) |
| Ostatní | `/404`, `/cs` a `/cs/uvod` → `/` (301), `/koncept`, `/koncept/komponenty` | `/koncept` shrnuje pravidla, zdroje dat, odvozené věci a otázky na schůzku; `/koncept/komponenty` ukazuje všechny prvky |

Barvy jsou původní zelená a žlutá z dnešního webu, bez gradientů, stínů a textur. Písmo Barlow
(OFL, uložené v projektu). Všechny hodnoty vzhledu jsou v `src/styles/tokens.css`.

## Co je ověřené v prohlížeči

Všechno běží proti `dist/` přes `node server.mjs`, v Chromiu přes Playwright. Požadavky mimo localhost
jsou v kontrolách zablokované.

| Kontrola | Výsledek |
|---|---|
| `npm run check:data` | počty kategorií sedí s dnešním e-shopem (534 / 2 411 / 4 677 / 1 578 / 1 219, celkem 10 419), štítky 6 / 0 / 92 / 0, hledání „mýdlo“ i „mydlo“ 97 výsledků, 51420 první |
| `npm run check:pages` | 26 adres × 1280 a 360 px: stav 200, pruh Koncept vidět, noindex, jeden H1, žádné přetékání, žádná chyba JS, všechna pole mají popisek; titulky unikátní; 553 interních odkazů vede na existující stránku; neznámá adresa vrací skutečnou 404 |
| `npm run check:eshop` | 51 kontrol e-shopu (záložky, staré adresy `?lim=` a `?sort=`, poslední stránka sortimentu, detail, hledání, našeptávač, přihlášení, košík po obnovení stránky, CSV, mobil) |
| `npm run check:a11y` | axe-core, WCAG 2.1 A + AA + best practice, 1280 a 360 px: 29 stránek nepřihlášený, 13 stránek e-shopu přihlášený s košíkem. **Bez jediného problému.** Opravené cestou: pruh Koncept a horní lišta nebyly v žádné orientační oblasti (landmark), poznámky konceptu byly vnořené `<aside>` |
| Lighthouse 12.6 (mobil, simulované 4G, `scripts/lighthouse.mjs`) | 8 typických stránek: výkon 95–98 (hledání 86), přístupnost 100, osvědčené postupy 100, CLS 0 až 0,007, LCP 2,3–2,8 s (hledání 4,1 s), přenos asi 210 kB. SEO 66 jen kvůli záměrnému `noindex` |
| Screenshoty | 16 dvojic před/po v `screenshots/pred-po/`, obrazovky konceptu v `screenshots/po/` |

## Jak koncept řeší slabiny z mapy webu (kapitola 9)

| # | Dnes | V konceptu |
|---|---|---|
| 1 | nefunguje na mobilu | celý web od 360 px, menu v zásuvce, filtry ve spodním panelu, košík jako karty |
| 2 | vzhled z roku 2012 | stejné barvy, bez gradientů; jedno písmo; vše v tokenech |
| 3 | úvod neříká, kdo firma je | H1, perex, hledání a kategorie hned nahoře |
| 4 | prošlý leták na každé stránce | pás s letákem na úvodu jen během platnosti; stránka Letáky po skončení ukáže „Nový leták chystáme“ a archiv s daty platnosti |
| 5 | e-shop je výpis z ERP | detail pro každou položku, hledání bez diakritiky, řazení, štítky; značky v názvech vynechané, původní název vidět. Podkategorie, popisy a parametry nejsou, protože nejsou v datech |
| 6 | rozbitá „Jak nakoupit“ | nová stránka podle obchodních podmínek |
| 7 | akční filtry nefiltrují | záložky filtrují podle štítku; prázdná Akce a Novinky mají vlastní prázdný stav |
| 8 | chyby v kontaktech | kontakty beze změny, sporné e-maily mají značku „⚠ ověřit“; na detailu produktu se sporný e-mail odbytu nezobrazuje |
| 9 | staré zprávy, EET | zprávy s datem; u EET doporučení archivovat, nic smazáno |
| 10 | dvě registrace | jedna stránka Registrace s poli z dnešního Google formuláře a e-mailem |
| 11 | patička bez údajů | název, sídlo, IČO, zápis v rejstříku, telefony poboček, odkazy; bez počítadla |
| 12 | Pronájem bez formuláře | poptávkový formulář (jen obrazovka), přehled areálů |
| 13 | obchodní podmínky 2012 | text beze změny + poznámka „aktualizovat s právníkem, není právní rada“ |
| 14 | GDPR vs. Google Analytics | text beze změny + poznámka; koncept nemá analytiku ani cookies třetích stran |
| 15 | PHP 5.3, jQuery 1.7 | statický web bez knihoven v prohlížeči |
| 16 | žádná analytika | otázka na schůzku |
| 17 | SEO | vlastní titulky a popisky, skutečná 404, adresy produktů, favicon. Sitemap a indexace až pro ostrý web (koncept má záměrně noindex) |
| 18 | kód jako text, hledání jen POST | pole s heslem a „zobrazit“, hledání přes adresu, našeptávač |
| 19 | přístupnost | viz kontrola axe; viditelný fokus, popisky polí, odkaz „přeskočit na obsah“ |

## Možná kolize: návrh z Kreativního voucheru

Firma na stránce O společnosti uvádí grafický návrh B2B e-shopu z Kreativního voucheru. Neviděli jsme ho.
Koncept ho nenahrazuje a nepředstírá, že o něm něco ví. Je to **otázka na schůzku, ne fakt.** Kdyby se
měl použít, mění se tokeny a komponenty, data a logika zůstávají.

## Co je otevřené

**Musí potvrdit firma (odvozené z dat):**
- Která cena je veřejná: koncept ukazuje OBCH_CENA. U Výprodeje dnešní web ukazuje PROD_CENA × 1,21 (např. položka 7959: web 48 521 Kč, koncept 40 100 Kč).
- Pravidlo „e-shop skrývá položky začínající V- a D-“ (879 položek). S ním sedí všechny počty.
- Význam značek „Sl.“, „@“, „!!!!“ v názvech; sloupec SKLADEM; termín nového letáku.
- Přiřazení bezpečnostních listů k položkám (ve vzorku sedí u Drogerie, výjimky 2895 a 3206).

**Dodá firma:** otevírací doby, vektorové logo, fotky poboček a areálů ve vysokém rozlišení, opravené kontakty,
aktuální texty obchodních podmínek a GDPR, rozvozní plán.

**Rychlost:** hledání běží v prohlížeči nad celým katalogem (200 kB po kompresi), proto je jeho LCP 4,1 s. Ostrý
web by měl hledat na serveru. Lighthouse měřil bez fotek produktů (ty jsou na dnešním webu a měření je blokovalo).
Cestou se opravilo: komprese na serveru (výpis Železářství 73 → 96 bodů), záložní písmo se stejnými rozměry jako Barlow
(stránky po načtení písma neposkočí) a výsledky hledání se ukážou najednou (CLS hledání 0,64 → 0).

**Nedělali jsme:** napojení na ERP a skutečné objednávky, skutečné přihlášení, odesílání formulářů, sitemap,
analytiku, cookie lištu. Texty jsou ze screenshotů, před ostrou verzí je převzít přímo z webu.

**Otázky na první schůzku** jsou na stránce `/koncept` (11 otázek).
