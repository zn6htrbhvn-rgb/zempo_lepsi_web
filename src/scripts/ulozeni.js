// localStorage s ošetřením chyb (anonymní okno, zakázané úložiště): ukázka musí fungovat i bez něj.
const pamet = new Map();
export function nacti(klic, vychozi) {
  try {
    const v = localStorage.getItem(klic);
    return v == null ? vychozi : JSON.parse(v);
  } catch {
    return pamet.has(klic) ? pamet.get(klic) : vychozi;
  }
}
export function uloz(klic, hodnota) {
  pamet.set(klic, hodnota);
  try {
    if (hodnota == null) localStorage.removeItem(klic);
    else localStorage.setItem(klic, JSON.stringify(hodnota));
  } catch { /* jen v paměti */ }
}
