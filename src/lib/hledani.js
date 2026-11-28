// Hledání v katalogu: bez ohledu na diakritiku a velikost písmen, číslo položky přesně a první.
// Pořadí: shoda čísla, pak začátek názvu, pak začátek slova, pak výskyt kdekoli.
import { normalizuj } from './format.js';

const collator = new Intl.Collator('cs', { sensitivity: 'base', numeric: true });

export function pripravIndex(polozky) {
  return polozky.map((p) => ({ p, nazev: normalizuj(p.nazev), vse: ` ${normalizuj(`${p.nazev} ${p.erp}`)} `, id: String(p.id) }));
}

function vRozsahu(x, rozsah) {
  if (!rozsah || rozsah === 'cely-sortiment' || rozsah === 'cislo') return true;
  if (rozsah === 'vyhodne-nabidky') return !!x.p.stitek;
  return x.p.kat === rozsah;
}

export function hledej(index, dotaz, { rozsah = 'cely-sortiment' } = {}) {
  const q = normalizuj(dotaz);
  if (!q) return [];
  const slova = q.split(' ');
  const jenCislo = /^\d+$/.test(q);
  const vysledky = [];
  for (const x of index) {
    if (!vRozsahu(x, rozsah)) continue;
    let skore = -1;
    if (jenCislo && x.id === q) skore = 0;
    else if (rozsah === 'cislo') {
      if (jenCislo && x.id.startsWith(q)) skore = 1;
    } else if (slova.every((s) => x.vse.includes(s))) {
      if (x.nazev.startsWith(q)) skore = 2;
      else if (x.vse.includes(` ${slova[0]}`)) skore = 3;
      else skore = 4;
    } else if (jenCislo && x.id.startsWith(q)) skore = 5;
    if (skore >= 0) vysledky.push([skore, x.p]);
  }
  vysledky.sort((a, b) => a[0] - b[0] || collator.compare(a[1].nazev, b[1].nazev));
  return vysledky.map((v) => v[1]);
}

/** Pro prázdný výsledek: položky, které obsahují aspoň začátek nejdelšího slova dotazu. */
export function podobne(index, dotaz, limit = 8) {
  const slova = normalizuj(dotaz).split(' ').filter((s) => s.length >= 3).sort((a, b) => b.length - a.length);
  if (!slova.length) return [];
  for (let delka = Math.min(slova[0].length - 1, 6); delka >= 3; delka--) {
    const kus = ` ${slova[0].slice(0, delka)}`;
    const nalez = index.filter((x) => x.vse.includes(kus)).slice(0, limit).map((x) => x.p);
    if (nalez.length) return nalez;
  }
  return [];
}

export function zvyrazni(text, dotaz, escape) {
  const slova = normalizuj(dotaz).split(' ').filter(Boolean);
  if (!slova.length) return escape(text);
  // diakritika v názvech z ERP chybí, takže index znaků v normalizovaném a původním textu sedí (1 znak = 1 znak)
  const norm = text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const znacky = new Array(text.length).fill(false);
  for (const s of slova) {
    let i = norm.indexOf(s);
    while (i !== -1) { for (let j = i; j < i + s.length; j++) znacky[j] = true; i = norm.indexOf(s, i + s.length); }
  }
  let out = '', v = false;
  for (let i = 0; i < text.length; i++) {
    if (znacky[i] && !v) { out += '<mark>'; v = true; }
    if (!znacky[i] && v) { out += '</mark>'; v = false; }
    out += escape(text[i]);
  }
  return v ? `${out}</mark>` : out;
}
