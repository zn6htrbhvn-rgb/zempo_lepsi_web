import { FOTO_BASE } from './config.js';

const kc = new Intl.NumberFormat('cs-CZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const cislo = new Intl.NumberFormat('cs-CZ');

/** 1490.4 -> "1 490,40 Kč" (pevná mezera mezi tisíci i před Kč) */
export const formatCena = (v) => `${kc.format(v)} Kč`;
/** 4677 -> "4 677" */
export const formatCislo = (v) => cislo.format(v);

/** Správný tvar slova podle čísla: 1 položka, 2 položky, 5 položek */
export function sklonuj(n, [jedna, dve, pet]) {
  if (n === 1) return jedna;
  if (n >= 2 && n <= 4) return dve;
  return pet;
}
export const polozek = (n) => `${formatCislo(n)} ${sklonuj(n, ['položka', 'položky', 'položek'])}`;

/** Bez diakritiky, malá písmena, jen písmena a číslice oddělené mezerou. Pro hledání a adresy. */
export function normalizuj(s) {
  return String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export const slug = (s) => normalizuj(s).replace(/ /g, '-').slice(0, 60).replace(/-+$/, '');

export const produktUrl = (p) => `/cs/e-shop/${p.kat}/${p.id}-${slug(p.nazev)}`;
export const fotoUrl = (id) => `${FOTO_BASE}prod${String(id).padStart(6, '0')}b.jpg`;
export const zastupnyObrazek = (kat) => `/img/kategorie/${kat}.svg`;

/** "za ks, bez DPH", "za sadu, bez DPH" (jednotky jsou zkratky, jen sada a role se skloňují) */
const AKUZATIV = { sada: 'sadu', role: 'roli' };
export const zaJednotku = (mj) => `za ${AKUZATIV[mj] || mj || 'MJ'}, bez DPH`;

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

const datumF = new Intl.DateTimeFormat('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Europe/Prague' });
/** "2026-11-20" -> "20. 11. 2026" */
export const formatDatum = (d) => datumF.format(typeof d === 'string' ? new Date(`${d}T12:00:00`) : d);

export function velikostSouboru(b) {
  if (b >= 1e6) return `${new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 1 }).format(b / 1e6)} MB`;
  return `${Math.round(b / 1e3)} kB`;
}

/** Položka z kompaktního katalogu [id, nazev, erp, katIndex, cena, akcni, mj, stitek, foto, dph] */
export function rozbal(r, kategorie) {
  return { id: r[0], nazev: r[1], erp: r[2], kat: kategorie[r[3]], cena: r[4], akcni: r[5], mj: r[6], stitek: r[7], foto: r[8], dph: r[9] };
}
