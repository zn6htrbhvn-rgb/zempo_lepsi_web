// Bezpečnostní list k položce: PDF, jehož název začíná číslem položky. [ODVOZENO]
// Samotné číslo nestačí (2895 a 3206 patří v ceníku kleštím a fitinku, list je na hnojivo
// a osvěžovač) a nestačí ani číslo + značka (20262 LAVON odmašťovač vs. list „LAVON
// disperzní lepidlo“, 20460 SODA jedlá vs. „SODA LUXON kalcinovaná“, 20324 BREF závěs
// vs. „BREF kuličky“). Proto se list ukáže, jen když sedí číslo, značka (první slovo
// názvu listu) a navíc aspoň jedno další slovo z názvu listu (stačí prvních 4 písmen,
// „koupelny“ = „koupelna“). List, jehož název je jen značka (SAVO, CITRA, Toro), stačí
// spárovat podle čísla a značky. Ostatní listy u položky nejsou; firma je doplní.
import { BEZPECNOSTNI_LISTY } from '../data/obsah.js';
import { normalizuj } from './format.js';

const podleCisla = new Map();
for (const l of BEZPECNOSTNI_LISTY) {
  if (!podleCisla.has(l.cislo)) podleCisla.set(l.cislo, []);
  podleCisla.get(l.cislo).push(l);
}

export function listySedi(p, l) {
  if (l.cislo !== p.id || l.nefunguje) return false;
  const nazev = ` ${normalizuj(`${p.nazev} ${p.erp}`)} `;
  const [znacka, ...dalsi] = normalizuj(l.nazev).split(' ');
  if (znacka.length < 3 || !nazev.includes(znacka)) return false;
  const slova = dalsi.filter((s) => s.length >= 4 && !/^\d+$/.test(s));
  if (slova.length === 0) return true;
  return slova.some((s) => nazev.includes(` ${s.slice(0, 4)}`));
}

export function listyProPolozku(p) {
  return (podleCisla.get(p.id) || []).filter((l) => listySedi(p, l));
}

/** Listy se stejným číslem, které k položce nesedí (číslo ano, název ne). Ukážou se jen jako poznámka pro firmu. */
export function listyNeovereno(p) {
  return (podleCisla.get(p.id) || []).filter((l) => !listySedi(p, l));
}
