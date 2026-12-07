// Po buildu doplní českou typografii do textu hotových stránek v dist/:
// 1. pevná mezera za jednopísmennou předložkou nebo spojkou (k, s, v, z, a, i, o, u),
//    aby nezůstala na konci řádku („podnikatelé s / IČO“),
// 2. „e-mail“ a „e-shop“ se nelámou za spojovníkem („e- / mail“).
// Mění jen text mezi značkami, ne atributy. Vynechá <script>, <style>, <textarea>, <pre>, <code>,
// <title> a <option>. Text, který vykreslí až JavaScript v prohlížeči, se nemění.
// Spuštění: node scripts/vlna.mjs [složka], výchozí dist (součást npm run build).
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const DIST = process.argv[2] || 'dist';
const PRESKOCIT = new Set(['script', 'style', 'textarea', 'pre', 'code', 'title', 'option']);
const NBSP = ' ';
// jednopísmenné slovo na začátku textu nebo za mezerou, závorkou či uvozovkou, za ním mezera
const PREDLOZKA = /(^|[\s(„"])([ksvzaiouKSVZAIOU])[ \t\n]+(?=\S)/g;
const SPOJOVNIK = /(^|[^\p{L}\d-])([eE]-(?:mail|shop))/gu;

export function vlna(html) {
  const casti = html.split(/(<[^>]*>)/);
  const zasobnik = [];
  for (let i = 0; i < casti.length; i++) {
    const c = casti[i];
    if (i % 2 === 1) {
      const m = /^<(\/?)([a-zA-Z][\w-]*)/.exec(c);
      if (!m) continue;
      const tag = m[2].toLowerCase();
      if (!PRESKOCIT.has(tag) || c.endsWith('/>')) continue;
      if (m[1]) { if (zasobnik.at(-1) === tag) zasobnik.pop(); } else zasobnik.push(tag);
      continue;
    }
    if (!c || zasobnik.length) continue;
    // dvakrát kvůli „a v“ (dvě předložky za sebou sdílejí mezeru)
    let t = c.replace(PREDLOZKA, `$1$2${NBSP}`).replace(PREDLOZKA, `$1$2${NBSP}`);
    t = t.replace(SPOJOVNIK, '$1<span class="bez-zlomu">$2</span>');
    casti[i] = t;
  }
  return casti.join('');
}

let soubory = 0, zmeneno = 0;
async function projdi(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { await projdi(p); continue; }
    if (!e.name.endsWith('.html')) continue;
    soubory++;
    const puvodni = await readFile(p, 'utf8');
    const text = vlna(puvodni);
    if (text !== puvodni) { await writeFile(p, text); zmeneno++; }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await projdi(DIST);
  console.log(`Typografie (pevné mezery, e-mail, e-shop): zpracováno ${soubory} stránek, změněno ${zmeneno}.`);
}
