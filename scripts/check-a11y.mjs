// Fáze 5: kontrola přístupnosti axe-core (WCAG 2.0/2.1 A a AA) na všech stránkách ze struktury,
// plus detail produktu a stav přihlášeného zákazníka s košíkem. Spuštění: npm run serve & npm run check:a11y
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { vsechnyAdresy } from '../src/data/struktura.js';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const BASE = process.env.BASE || 'http://127.0.0.1:4321';
const adresy = [...vsechnyAdresy().map((s) => s.href), '/cs/e-shop/drogerie/20353-myci-pr-jar-expert-5l-2-144', '/cs/e-shop/vysledky-vyhledavani?q=jar', '/cs/cokoliv'];
const b = await chromium.launch();
let celkem = 0;
for (const [stav, init] of [['nepřihlášený', ''], ['přihlášený s košíkem', "try{localStorage.setItem('zp-ucet','{\"cislo\":\"1\"}');localStorage.setItem('zp-kosik','{\"51420\":2,\"20353\":3}')}catch(e){}"]]) {
  for (const sirka of [1280, 360]) {
    const k = await b.newContext({ viewport: { width: sirka, height: 900 } });
    await k.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    if (init) await k.addInitScript(init);
    const s = await k.newPage();
    console.log(`\n${stav}, ${sirka} px`);
    for (const a of (init ? adresy.filter((x) => /e-shop|kosik|prihlaseni/.test(x)) : adresy)) {
      await s.goto(BASE + a, { waitUntil: 'networkidle' });
      await s.waitForTimeout(150);
      await s.addScriptTag({ content: axe });
      const r = await s.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] }));
      const v = r.violations.filter((x) => x.impact !== 'minor');
      celkem += v.length;
      console.log(`${v.length ? 'CHYBA' : '  ok '}  ${a}${v.length ? '  ' + v.map((x) => `${x.id} (${x.impact}, ${x.nodes.length}×: ${x.nodes[0].target.join(' ')})`).join('; ') : ''}`);
    }
    await k.close();
  }
}
await b.close();
console.log(celkem ? `\n${celkem} problémů.` : '\nBez problémů (axe, WCAG 2.1 A + AA + best practice).');
process.exit(celkem ? 1 : 0);
