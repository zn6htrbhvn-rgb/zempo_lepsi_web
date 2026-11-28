// Po buildu předřadí základní cestu (BASE) všem odkazům začínajícím lomítkem.
// Důvod: GitHub Pages projektu servíruje web z /<název-repa>/, ne z kořene, ale
// stránky odkazují na /cs/..., /img/..., /_astro/... Spuštění: BASE=/zempo_lepsi_web node scripts/pages-base.mjs
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const BASE = (process.env.BASE || '').replace(/\/+$/, '');
const DIST = process.argv[2] || 'dist';
if (!BASE) { console.log('BASE není nastavena, nic neměním.'); process.exit(0); }

const KOREN = 'img|data|cs|_astro|fonts|docs|koncept|favicon|apple-touch-icon';
const pravidla = [
  // atributy v HTML: href="/x", src="/x", action="/x", data-src="/x", data-zastupna="/x" ...
  [new RegExp(`(\\s(?:href|src|action|poster|data-src|data-zastupna|srcset)=")/(?!/)`, 'g'), `$1${BASE}/`],
  // návratová adresa přihlášení: ?zpet=/cs/kosik
  [/zpet=\/(?!\/)/g, `zpet=${BASE}/`],
  // CSS: url(/fonts/...)
  [/url\((['"]?)\/(?!\/)/g, `url($1${BASE}/`],
  // řetězce v JS a inline skriptech: "/cs/...", `/data/...`, '/img/...'
  [new RegExp(`(["'\`])/(?=(?:${KOREN})(?:[/?#"'\`.]|$))`, 'g'), `$1${BASE}/`],
];
const PRIPONY = new Set(['.html', '.css', '.js', '.mjs', '.svg', '.xml']);

let soubory = 0, zmeneno = 0;
async function projdi(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { await projdi(p); continue; }
    const pripona = e.name.slice(e.name.lastIndexOf('.'));
    if (!PRIPONY.has(pripona)) continue;
    soubory++;
    const puvodni = await readFile(p, 'utf8');
    let text = puvodni;
    for (const [re, nahrada] of pravidla) text = text.replace(re, nahrada);
    if (text !== puvodni) { await writeFile(p, text); zmeneno++; }
  }
}
await projdi(DIST);
console.log(`Základní cesta ${BASE}: zpracováno ${soubory} souborů, změněno ${zmeneno}.`);
