// Bezpečnostní list k položce: PDF, jehož název začíná číslem položky. [ODVOZENO]
// Ověřeno na vzorku 50 listů z 1. strany: číslo sedí s položkou u Drogerie, ale ne vždy
// (2895 a 3206 patří v ceníku kleštím a fitinku, list je na hnojivo a osvěžovač).
// Proto se list ukáže jen když se shoduje i první slovo (značka) z názvu listu s názvem položky.
import { BEZPECNOSTNI_LISTY } from '../data/obsah.js';
import { normalizuj } from './format.js';

const podleCisla = new Map();
for (const l of BEZPECNOSTNI_LISTY) {
  if (!podleCisla.has(l.cislo)) podleCisla.set(l.cislo, []);
  podleCisla.get(l.cislo).push(l);
}

export function listyProPolozku(p) {
  const kandidati = podleCisla.get(p.id) || [];
  const nazev = ` ${normalizuj(`${p.nazev} ${p.erp}`)} `;
  return kandidati.filter((l) => {
    const znacka = normalizuj(l.nazev).split(' ')[0];
    return znacka.length >= 3 && nazev.includes(znacka);
  });
}
