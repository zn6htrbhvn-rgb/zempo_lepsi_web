// Fáze 4 a 5: projde všechny adresy ze struktury webu a ověří stav, pruh „Koncept“, noindex, titulek, H1,
// chyby v konzoli, přetékání na 360 px a funkčnost interních odkazů. Spuštění: npm run serve & npm run check:pages
import { createRequire } from 'node:module';
import { vsechnyAdresy } from '../src/data/struktura.js';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4321';
const KONCEPT = 'Koncept redesignu, není oficiální web ZEMPOMARKET a.s.';
let chyby = 0;
const ok = (podminka, text, detail = '') => {
  console.log(`${podminka ? '  ok ' : 'CHYBA'}  ${text}${detail !== '' ? `  (${detail})` : ''}`);
  if (!podminka) chyby++;
};

const adresy = vsechnyAdresy().map((s) => s.href);
const prohlizec = await chromium.launch();
const sirky = [1280, 360];
const titulky = new Map();
const odkazy = new Set();

for (const sirka of sirky) {
  console.log(`\nStránky ze struktury webu, ${sirka} px`);
  const k = await prohlizec.newContext({ viewport: { width: sirka, height: 900 } });
  await k.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
  const s = await k.newPage();
  for (const a of adresy) {
    const js = [];
    const naJs = (e) => js.push(e.message);
    const naKonzoli = (m) => { if (m.type() === 'error' && !/net::|Failed to load resource/.test(m.text())) js.push(m.text()); };
    s.on('pageerror', naJs); s.on('console', naKonzoli);
    const r = await s.goto(BASE + a, { waitUntil: 'networkidle' });
    const d = await s.evaluate((KONCEPT) => ({
      pruh: document.querySelector('.koncept-pruh')?.textContent.includes(KONCEPT) && document.querySelector('.koncept-pruh').getBoundingClientRect().height > 0,
      noindex: document.querySelector('meta[name="robots"]')?.content.includes('noindex'),
      h1: document.querySelectorAll('h1').length,
      title: document.title,
      pretok: document.documentElement.scrollWidth - innerWidth,
      odkazy: [...document.querySelectorAll('a[href^="/"]')].map((x) => x.getAttribute('href')),
      bezPopisku: [...document.querySelectorAll('input:not([type=hidden]), select, textarea')].filter((el) => !el.labels?.length && !el.getAttribute('aria-label') && !el.closest('[hidden]')).map((el) => el.id || el.name),
    }), KONCEPT);
    s.off('pageerror', naJs); s.off('console', naKonzoli);
    const h1ok = a === '/cs/prihlaseni' ? d.h1 === 2 : d.h1 === 1; // přihlášení: jeden H1 pro každý stav, druhý je skrytý
    const vse = r.status() === 200 && d.pruh && d.noindex && h1ok && d.pretok <= 0 && !js.length && !d.bezPopisku.length;
    ok(vse, a, vse ? d.title : JSON.stringify({ stav: r.status(), pruh: d.pruh, noindex: d.noindex, h1: d.h1, pretok: d.pretok, js: js.slice(0, 2), bezPopisku: d.bezPopisku }));
    if (sirka === 1280) { titulky.set(a, d.title); d.odkazy.forEach((o) => odkazy.add(o.split('#')[0])); }
  }
  await k.close();
}

console.log('\nTitulky');
const dupl = [...titulky.values()].filter((t, i, arr) => arr.indexOf(t) !== i);
ok(!dupl.length, 'každá stránka má vlastní titulek', dupl.join(', '));

console.log('\nInterní odkazy ze všech stránek');
const r = await prohlizec.newContext();
const spatne = [];
for (const o of [...odkazy].filter(Boolean)) {
  const res = await r.request.get(BASE + o, { maxRedirects: 0 });
  if (![200, 301, 303].includes(res.status())) spatne.push(`${o} ${res.status()}`);
}
ok(!spatne.length, `${odkazy.size} různých odkazů vede na existující stránku`, spatne.slice(0, 5).join(', '));

console.log('\nServer');
const nic = await r.request.get(`${BASE}/cs/cokoliv`);
ok(nic.status() === 404 && (await nic.text()).includes(KONCEPT), 'neznámá adresa vrací skutečnou 404 s pruhem Koncept (dnes 200)', nic.status());
for (const stara of ['/cs', '/cs/uvod']) {
  const p = await r.request.get(BASE + stara, { maxRedirects: 0 });
  ok(p.status() === 301 && p.headers().location === '/', `${stara} přesměruje 301 na /`, `${p.status()} ${p.headers().location}`);
}
const h = await r.request.get(`${BASE}/`);
ok((h.headers()['x-robots-tag'] || '').includes('noindex'), 'hlavička X-Robots-Tag: noindex');
const robots = await (await r.request.get(`${BASE}/robots.txt`)).text();
ok(/Disallow:\s*\/\s*$/m.test(robots), 'robots.txt zakazuje vše');
const xls = await r.request.get(`${BASE}/docs/ceniky/BECVARY.XLS`, { maxRedirects: 0 });
ok(xls.status() === 200, 'ceníky XLS na stejné adrese jako dnes (/docs/ceniky/…)');

await prohlizec.close();
console.log(chyby ? `\n${chyby} kontrol neprošlo.` : '\nVšechny kontroly prošly.');
process.exit(chyby ? 1 : 0);
