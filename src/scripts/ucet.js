// Ukázkové přihlášení: nic se neověřuje, jen se v prohlížeči zapamatuje, že je zákazník „přihlášený“.
import { nacti, uloz } from './ulozeni.js';

const KLIC = 'zp-ucet';
export const ucet = () => nacti(KLIC, null);
export function prihlas(cislo) {
  uloz(KLIC, { cislo: String(cislo || '').trim() || 'ukázka', jmeno: 'Ukázkový zákazník' });
  document.documentElement.setAttribute('data-prihlasen', '');
}
export function odhlas() {
  uloz(KLIC, null);
  document.documentElement.removeAttribute('data-prihlasen');
}
