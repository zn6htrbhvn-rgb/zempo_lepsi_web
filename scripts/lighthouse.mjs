// Lighthouse na mobilu (výchozí simulované 4G a 4× zpomalený procesor) nad lokálním serverem.
// Všechny požadavky https (fotky ze zempo.cz) jsou zablokované, měří se jen ukázka.
// Lighthouse není v závislostech projektu. Jednorázově: npm i --no-save lighthouse@12.6.0
// Spuštění: npm run serve & CHROME_PATH=/cesta/k/chrome node scripts/lighthouse.mjs
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
const BASE = process.env.BASE || 'http://127.0.0.1:4321';
const adresy = ['/', '/cs/e-shop', '/cs/e-shop/zelezarstvi', '/cs/e-shop/drogerie/20353-myci-pr-jar-expert-5l-2-144', '/cs/e-shop/vysledky-vyhledavani?q=jar', '/cs/kontakty', '/cs/pronajem', '/cs/kosik'];
const chrome = await chromeLauncher.launch({ chromePath: process.env.CHROME_PATH || undefined, chromeFlags: ['--headless=new', '--no-sandbox'] });
for (const a of adresy) {
  const r = await lighthouse(BASE + a, { port: chrome.port, output: 'json', logLevel: 'error', blockedUrlPatterns: ['https://*', '*zempo.cz*'] });
  const l = r.lhr, c = l.categories, au = l.audits;
  const radek = {
    adresa: a,
    vykon: Math.round(c.performance.score * 100), pristupnost: Math.round(c.accessibility.score * 100),
    postupy: Math.round(c['best-practices'].score * 100), seo: Math.round(c.seo.score * 100),
    FCP: au['first-contentful-paint'].displayValue, LCP: au['largest-contentful-paint'].displayValue,
    TBT: au['total-blocking-time'].displayValue, CLS: au['cumulative-layout-shift'].displayValue,
    prenos: Math.round(au['total-byte-weight'].numericValue / 1024) + ' kB',
    seoChyby: Object.values(l.audits).filter((x) => l.categories.seo.auditRefs.some((r) => r.id === x.id && r.weight > 0) && x.score === 0).map((x) => x.id).join(','),
    pristChyby: l.categories.accessibility.auditRefs.filter((r) => r.weight > 0 && au[r.id].score === 0).map((r) => r.id).join(','),
  };
  console.log(JSON.stringify(radek));
}
await chrome.kill();
