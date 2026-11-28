// Košík v prohlížeči. V ukázce se nic neodesílá.
import { nacti, uloz } from './ulozeni.js';

const KLIC = 'zp-kosik';
export const obsah = () => nacti(KLIC, {});
export function nastav(id, mnozstvi) {
  const k = obsah();
  const m = Math.round(Number(mnozstvi) * 1000) / 1000;
  if (!m || m <= 0) delete k[id];
  else k[id] = m;
  uloz(KLIC, k);
  document.dispatchEvent(new CustomEvent('kosik:zmena', { detail: k }));
  return k;
}
export const pridej = (id, mnozstvi) => nastav(id, (obsah()[id] || 0) + Number(mnozstvi));
export const vyprazdni = () => { uloz(KLIC, {}); document.dispatchEvent(new CustomEvent('kosik:zmena', { detail: {} })); };
export const pocetPolozek = () => Object.keys(obsah()).length;

export function obnovOdznak() {
  const n = pocetPolozek();
  document.querySelectorAll('[data-pocet-kosik]').forEach((el) => { el.textContent = n; el.dataset.pocet = n; });
}

// Ovládání množství a tlačítka „Do košíku“ kdekoli na stránce (výpis, detail).
export function zapniOvladani(koren = document) {
  koren.addEventListener('click', (e) => {
    const krok = e.target.closest('[data-krok]');
    if (krok) {
      const input = krok.parentElement.querySelector('input');
      const desetinne = input.step === 'any';
      const v = (Number(input.value.replace(',', '.')) || 0) + Number(krok.dataset.krok);
      input.value = desetinne ? Math.max(0.1, Math.round(v * 10) / 10) : Math.max(1, Math.round(v));
      return;
    }
    const tl = e.target.closest('[data-pridat]');
    if (tl) {
      const box = tl.closest('.do-kosiku');
      const input = box?.querySelector('input');
      const m = Number(String(input?.value || '1').replace(',', '.')) || 1;
      pridej(tl.dataset.pridat, m);
      tl.classList.add('je-pridano');
      const puvodni = tl.getAttribute('aria-label');
      tl.setAttribute('aria-label', 'Přidáno do košíku');
      oznam(`Přidáno do košíku: ${m} ${box?.querySelector('.mnozstvi__mj')?.textContent || ''}`);
      setTimeout(() => { tl.classList.remove('je-pridano'); tl.setAttribute('aria-label', puvodni); }, 1600);
    }
  });
}

let hlasatel;
export function oznam(text) {
  if (!hlasatel) {
    hlasatel = document.createElement('p');
    hlasatel.className = 'sr-only';
    hlasatel.setAttribute('aria-live', 'polite');
    document.body.append(hlasatel);
  }
  hlasatel.textContent = '';
  setTimeout(() => { hlasatel.textContent = text; }, 50);
}
