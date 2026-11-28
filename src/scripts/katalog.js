// Načtení katalogu (asi 1 MB) až když je potřeba: při prvním kliknutí do hledání nebo na stránce výpisu.
import { rozbal } from '../lib/format.js';
import { pripravIndex } from '../lib/hledani.js';

let slib;
export function nactiKatalog() {
  slib ??= fetch('/data/katalog.json')
    .then((r) => {
      if (!r.ok) throw new Error(`katalog ${r.status}`);
      return r.json();
    })
    .then((d) => {
      const polozky = d.polozky.map((r) => rozbal(r, d.kategorie));
      return { ...d, polozky, podleId: new Map(polozky.map((p) => [p.id, p])), index: pripravIndex(polozky) };
    });
  return slib;
}
