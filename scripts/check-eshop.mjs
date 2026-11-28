// Fáze 3: proklikání e-shopu v prohlížeči (Playwright, Chromium). Spuštění: npm run serve & npm run check:eshop
// Všechny požadavky mimo localhost se blokují, takže se nic nestahuje ze zempo.cz.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4321';
let chyby = 0;
const ok = (podminka, text, detail = '') => {
  console.log(`${podminka ? '  ok ' : 'CHYBA'}  ${text}${detail !== '' ? `  (${detail})` : ''}`);
  if (!podminka) chyby++;
};

const prohlizec = await chromium.launch();
const kontext = await prohlizec.newContext({ viewport: { width: 1280, height: 900 } });
await kontext.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
const s = await kontext.newPage();
const chybyKonzole = [];
s.on('pageerror', (e) => chybyKonzole.push(e.message));
s.on('console', (m) => { if (m.type() === 'error' && !/net::|Failed to load resource/.test(m.text())) chybyKonzole.push(m.text()); });

const radku = () => s.locator('[data-vypis-telo] tr').count();
const prvniCislo = () => s.locator('[data-vypis-telo] tr .sl-cislo').first().textContent();
const pockej = () => s.waitForFunction(() => !document.querySelector('[data-vypis][aria-busy]'));
const pockejNaHledani = () => s.waitForFunction(() => /^Hledáte/.test(document.querySelector('[data-hledani-nadpis]')?.textContent || '') && !document.querySelector('[data-vypis][aria-busy]'));

console.log('\nVýhodné nabídky a záložky');
await s.goto(`${BASE}/cs/e-shop`);
ok(await radku() === 98, 'Vše: 98 položek', await radku());
const sady = {};
for (const [sort, n] of [['super', 6], ['akce', 0], ['sale', 92], ['new', 0]]) {
  await s.click(`[data-zalozky] a[data-sort="${sort}"]`);
  await pockej();
  const r = await s.locator('[data-vypis-telo] tr:visible').count();
  const prazdno = await s.locator('[data-vypis-prazdno]').isVisible();
  sady[sort] = await s.locator('[data-vypis-telo] tr .sl-cislo').allTextContents();
  ok((n ? r === n : prazdno) && s.url().endsWith(`?sort=${sort}`), `záložka ${sort}: ${n ? `${n} položek` : 'prázdná, ukáže „Teď tu nic není“'}`, `${r}, ${s.url().split('/').pop()}`);
}
ok(sady.super.join() !== sady.sale.join(), 'záložky vrací různé sady položek');
await s.goBack(); await pockej();
ok(s.url().endsWith('?sort=sale') && await s.locator('[data-vypis-telo] tr:visible').count() === 92, 'tlačítko Zpět vrátí předchozí záložku (Výprodej)');
await s.goto(`${BASE}/cs/e-shop?sort=super`); await pockej();
ok(await radku() === 6, 'stará adresa ?sort=super otevře Super cenu', await radku());

console.log('\nKategorie: stránkování, řazení, počet na stránku, štítky');
await s.goto(`${BASE}/cs/e-shop/zelezarstvi`);
ok(await radku() === 100, 'první strana Železářství: 100 řádků z HTML');
const prvni1 = await prvniCislo();
await s.click('[data-vypis-strankovani] a[data-lim="100"]'); await pockej();
ok(s.url().endsWith('?lim=100') && await radku() === 100 && (await prvniCislo()) !== prvni1, 'strana 2 přes ?lim=100 jako dnes', s.url().split('/').pop());
await s.selectOption('[data-vypis-razeni]', 'cena-vzestupne'); await pockej();
const ceny = (await s.locator('[data-vypis-telo] .cenovka__cena').allTextContents()).map((t) => Number(t.replace(/[^\d,]/g, '').replace(',', '.')));
ok(ceny.every((c, i) => !i || c >= ceny[i - 1]) && !s.url().includes('lim='), 'řazení podle ceny vzestupně, vrátí se na 1. stranu', `${ceny[0]} … ${ceny.at(-1)}`);
await s.selectOption('[data-vypis-na-stranku]', '250'); await pockej();
ok(await radku() === 250, '250 položek na stránce');
await s.check('[data-stitek-filtr][value="super"]'); await pockej();
ok(await radku() === 2 && s.url().includes('stitek=super'), 'filtr štítku Super cena v Železářství: 2', await radku());
await s.reload(); await pockej();
ok(await radku() === 2 && await s.isChecked('[data-stitek-filtr][value="super"]'), 'filtr přežije obnovení stránky (je v adrese)');
await s.goto(`${BASE}/cs/e-shop/cely-sortiment?lim=10400`); await pockej();
ok(await radku() === 19, 'poslední strana celého sortimentu: 19 položek (10 419)', await radku());
await s.evaluate(() => localStorage.removeItem('zp-na-stranku'));

console.log('\nDetail produktu');
const odkazy = await s.locator('[data-vypis-telo] a.vypis-nazev').evaluateAll((a) => a.slice(0, 3).map((x) => x.getAttribute('href')));
for (const href of odkazy) {
  const r = await s.goto(BASE + href);
  const h1 = await s.locator('h1').textContent();
  ok(r.status() === 200 && /\/cs\/e-shop\/[a-z-]+\/\d+-/.test(href) && h1.length > 2, `vlastní adresa ${href}`, h1);
}
const r404 = await s.goto(`${BASE}/cs/e-shop/zelezarstvi/99999999-neexistuje`);
ok(r404.status() === 404, 'neexistující detail vrátí 404', r404.status());

console.log('\nHledání');
await s.goto(`${BASE}/cs/e-shop/vysledky-vyhledavani?q=${encodeURIComponent('mýdlo')}`); await pockejNaHledani();
const n1 = await s.locator('[data-hledani-nadpis]').textContent();
await s.goto(`${BASE}/cs/e-shop/vysledky-vyhledavani?q=mydlo`); await pockejNaHledani();
const n2 = await s.locator('[data-hledani-nadpis]').textContent();
ok(n1.replace('mýdlo', 'mydlo') === n2 && /\d/.test(n1), '„mýdlo“ a „mydlo“ dají stejný výsledek', `${n1} / ${n2}`);
ok(await s.inputValue('#hledani-q') === 'mydlo', 'dotaz se ukáže v hledání v hlavičce');
await s.goto(`${BASE}/cs/e-shop/vysledky-vyhledavani?q=jar`); await pockejNaHledani();
ok((await s.locator('[data-hledani-nadpis]').textContent()).replace(/\u00a0/g, ' ') === 'Hledáte „jar“: 30 položek', 'řádek „Hledáte „jar“: 30 položek“ jako v plánu');
ok(await s.locator('[data-hledani-kategorie] a').count() >= 2, 'rozpad výsledků podle kategorií');
await s.goto(`${BASE}/cs/e-shop/vysledky-vyhledavani?q=51420`);
await s.waitForURL(/51420-/);
ok(/\/zelezarstvi\/51420-souprava-kotlova/.test(s.url()), 'číslo 51420 vede rovnou na detail soupravy kotlové', s.url().split('/').pop());
await s.goto(`${BASE}/cs/e-shop/vysledky-vyhledavani?q=kotlovina`); await pockejNaHledani();
ok(await s.locator('[data-vypis-prazdno]').isVisible() && await s.locator('[data-hledani-podobne] li').count() > 0 && await s.locator('.odbyty a.tel').count() >= 5,
  'prázdný výsledek nabídne podobné názvy a telefony na odbyt');
const post = await kontext.request.post(`${BASE}/cs/e-shop/vysledky-vyhledavani`, { form: { action: 'search', needle: 'jar', haystack: 'all' }, maxRedirects: 0 });
ok(post.status() === 303 && post.headers().location.includes('q=jar'), 'starý POST (needle, haystack) přesměruje na ?q=', `${post.status()} ${post.headers().location}`);

console.log('\nNašeptávač v hlavičce');
await s.goto(`${BASE}/cs/e-shop/jak-objednat`);
await s.click('#hledani-q');
await s.keyboard.type('souprava kot', { delay: 30 });
await s.waitForSelector('#hledani-naseptavac [role="option"]');
ok(await s.getAttribute('#hledani-q', 'aria-expanded') === 'true', 'od 2 znaků ukáže návrhy (aria-expanded)', await s.locator('#hledani-naseptavac [role="option"]').count());
await s.keyboard.press('ArrowDown');
await s.keyboard.press('Enter');
await s.waitForURL(/\/cs\/e-shop\/.+\/\d+-/);
ok(true, 'šipka a Enter otevře detail', s.url().split('/').slice(-1)[0]);

console.log('\nPřihlášení a košík');
await s.goto(`${BASE}/cs/kosik`);
ok(await s.locator('.vyzva-prihlaseni').isVisible(), 'nepřihlášenému košík nabídne přihlášení (dnes „Stránka neexistuje“)');
await s.goto(`${BASE}/cs/prihlaseni`);
await s.click('[data-prihlaseni] button[type="submit"]');
ok(await s.locator('#p-cislo-ch').isVisible() && (await s.evaluate(() => document.activeElement.id)) === 'p-cislo', 'prázdný formulář: chyba u pole a fokus na něm');
await s.fill('#p-cislo', '12345'); await s.fill('#p-kod', 'ukazka');
await s.click('[data-zobrazit-kod]');
ok(await s.getAttribute('#p-kod', 'type') === 'text', 'kód jde zobrazit');
await s.click('[data-prihlaseni] button[type="submit"]');
await s.waitForURL(/\/cs\/e-shop$/);
ok(await s.evaluate(() => document.documentElement.hasAttribute('data-prihlasen')), 'po přihlášení je zákazník přihlášený');
await s.goto(`${BASE}/cs/e-shop/zelezarstvi`);
ok(await s.locator('[data-vypis-telo] tr').first().locator('.sl-kosik').isVisible(), 'přihlášený vidí množství a košík ve výpisu');
const radek = s.locator('[data-vypis-telo] tr').first();
await radek.locator('[data-krok="1"]').click(); await radek.locator('[data-krok="1"]').click();
await radek.locator('[data-pridat]').click();
ok((await s.locator('[data-pocet-kosik]').first().textContent()) === '1', 'odznak košíku ukáže 1 položku');
await s.goto(`${BASE}/cs/kosik`);
await s.waitForSelector('[data-kosik-telo] tr');
ok(await s.inputValue('[data-kosik-telo] tr input') === '3', 'v košíku je množství 3');
await s.reload();
await s.waitForSelector('[data-kosik-telo] tr');
ok(await s.locator('[data-kosik-telo] tr').count() === 1, 'košík přežije obnovení stránky');
await s.click('[data-kosik-krok="1"]');
const mezi = await s.locator('.kosik-mezisoucet').textContent();
const cenaMj = await s.locator('[data-kosik-telo] td.cislo').first().textContent();
const c = Number(cenaMj.replace(/[^\d,]/g, '').replace(',', '.'));
ok(Math.abs(Number(mezi.replace(/[^\d,]/g, '').replace(',', '.')) - Math.round(c * 4 * 100) / 100) < 0.011, 'tlačítko + přepočítá mezisoučet', `${cenaMj} × 4 = ${mezi}`);
await s.check('input[name="adresa"][value="jina"]');
ok(await s.locator('[data-jina-adresa]').isVisible(), 'jiná dodací adresa ukáže pole adresy');
await s.click('[data-objednavka] button[type="submit"]');
ok(await s.locator('[data-objednavka-hotovo]').isVisible(), 'odeslání jen ukáže, že ukázka nic neposílá');
const [stazeni] = await Promise.all([s.waitForEvent('download'), s.click('[data-kosik-export]')]);
ok(/\.csv$/.test(stazeni.suggestedFilename()), 'export košíku do CSV', stazeni.suggestedFilename());
await s.click('[data-kosik-odebrat]');
ok(await s.locator('[data-kosik-prazdny]').isVisible(), 'odebrání poslední položky ukáže prázdný košík');

console.log('\nTelefon 360 px');
const m = await prohlizec.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await m.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
const t = await m.newPage();
for (const u of ['/cs/e-shop', '/cs/e-shop/zelezarstvi', '/cs/e-shop/drogerie/20353-myci-pr-jar-expert-5l-2-144', '/cs/e-shop/vysledky-vyhledavani?q=jar', '/cs/kosik', '/cs/prihlaseni', '/cs/registrace', '/cs/e-shop/jak-objednat']) {
  await t.goto(BASE + u); await t.waitForTimeout(250);
  const pretok = await t.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(pretok <= 0, `${u}: nic nepřetéká do strany`, pretok);
}
await t.goto(`${BASE}/cs/e-shop/zelezarstvi`);
await t.click('[data-otevrit-filtry]');
ok(await t.locator('#panel-filtru[open] [data-stitek-filtr]').first().isVisible(), 'tlačítko Filtry otevře spodní panel se štítky');
await t.check('#panel-filtru [data-stitek-filtr][value="sale"]');
await t.waitForFunction(() => !document.querySelector('[data-vypis][aria-busy]'));
ok((await t.locator('[data-pocet-filtru]').first().textContent()) === '(1)', 'tlačítko ukazuje počet filtrů „Filtry (1)“');
await t.click('#panel-filtru .spodni-panel__pata [data-zavrit-filtry]');
ok(await t.locator('[data-vypis-telo] tr').count() === 85 && await t.locator('.eshop-mrizka [data-filtry]').count() === 1, 'po zavření 85 položek Výprodeje a filtry zpět na místě');
const tl = await t.locator('[data-vypis-telo] tr .vypis-nazev').first().boundingBox();
ok(tl && tl.width > 150, 'na telefonu je řádek výpisu čitelný (název široký)', Math.round(tl?.width));

ok(chybyKonzole.length === 0, 'žádné chyby JavaScriptu v konzoli', chybyKonzole.slice(0, 3).join(' | '));
await prohlizec.close();
console.log(chyby ? `\n${chyby} kontrol neprošlo.` : '\nVšechny kontroly prošly.');
process.exit(chyby ? 1 : 0);
