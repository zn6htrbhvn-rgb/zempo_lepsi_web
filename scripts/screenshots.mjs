// Fáze 5: screenshoty „po“ ve stejných šířkách jako screenshoty „před“ v mapě webu (14 desktop 1280 × 900, 2 mobil 390 × 844).
// Výstup: screenshots/po/*.png (výřez okna ve 2× rozlišení + celá stránka v 1×).
// Páry před/po složí scripts/pred_po.py. Požadavky mimo localhost se blokují (fotky produktů proto ukazují zástupný obrázek).
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4321';
const OUT = new URL('../screenshots/po/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

export const PARY = [
  ['01-uvod', '/'],
  ['02-o-spolecnosti', '/cs/o-spolecnosti'],
  ['03-kontakty', '/cs/kontakty'],
  ['04-pobocky', '/cs/pobocky'],
  ['05-ceniky', '/cs/ceniky'],
  ['06-pronajem', '/cs/pronajem'],
  ['07-eshop-vyhodne-nabidky', '/cs/e-shop'],
  ['08-eshop-kategorie-zelezarstvi', '/cs/e-shop/zelezarstvi'],
  ['09-eshop-jak-nakoupit', '/cs/e-shop/jak-objednat'],
  ['10-letaky', '/cs/letak'],
  ['11-zpravy', '/cs/zpravy'],
  ['12-obchodni-podminky', '/cs/obchodni-podminky'],
  ['13-bezpecnostni-listy', '/cs/bezpecnostni-listy'],
  ['14-mapa-stranek', '/cs/mapa-stranek'],
];
const MOBIL = [['m01-uvod-mobil', '/'], ['m08-eshop-mobil', '/cs/e-shop']];
// navíc stránky, které dnes nejsou: detail produktu, hledání, košík
const NOVE = [
  ['n01-detail-produktu', '/cs/e-shop/drogerie/20353-myci-pr-jar-expert-5l-2-144'],
  ['n02-hledani-jar', '/cs/e-shop/vysledky-vyhledavani?q=jar'],
  ['n03-registrace', '/cs/registrace'],
];

const b = await chromium.launch();
async function snimky(seznam, viewport, mobil) {
  for (const sc of [2, 1]) {
    const k = await b.newContext({ viewport, deviceScaleFactor: sc, isMobile: mobil, hasTouch: mobil });
    await k.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    const s = await k.newPage();
    for (const [jmeno, cesta] of seznam) {
      await s.goto(BASE + cesta, { waitUntil: 'networkidle' });
      await s.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } scrollTo(0, 0); });
      await s.waitForTimeout(300);
      if (sc === 2) await s.screenshot({ path: `${OUT}${jmeno}-viewport@2x.png` });
      else await s.screenshot({ path: `${OUT}${jmeno}.png`, fullPage: true });
    }
    await k.close();
  }
  console.log(`${seznam.length} stránek, ${viewport.width} px`);
}
await snimky([...PARY, ...NOVE], { width: 1280, height: 900 }, false);
await snimky(MOBIL, { width: 390, height: 844 }, true);
await b.close();
