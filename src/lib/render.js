// Vykreslení řádku výpisu a karty produktu jako HTML řetězec.
// Stejná funkce běží při buildu (první strana výpisu) i v prohlížeči (řazení, stránkování, hledání).
import { STITKY } from './config.js';
import { escapeHtml as e, formatCena, fotoUrl, produktUrl, zastupnyObrazek, zaJednotku } from './format.js';

export const ikona = (n, cls = 'ikona') => `<svg class="${cls}" aria-hidden="true" width="20" height="20"><use href="/img/ikony.svg#i-${n}"></use></svg>`;

export function stitekHtml(s) {
  if (!s || !STITKY[s]) return '';
  return `<span class="stitek stitek--${s}">${STITKY[s].nazev}</span>`;
}

export function cenovkaHtml(p, velikost = 's') {
  const akce = p.akcni != null;
  const cena = akce ? p.akcni : p.cena;
  const cls = `cenovka cenovka--${velikost}${akce ? ' cenovka--akce' : ''}`;
  // pevné mezery: zalomit se smí jen za čárkou („za ks, bez DPH,“ / „akční cena“)
  const pozn = (zaJednotku(p.mj) + (akce ? ', akční cena' : '')).replace(/(za|bez|akční) /g, '$1\u00a0');
  const bezne = akce ? `<span class="cenovka__bezne">běžně <s>${formatCena(p.cena)}</s></span>` : '';
  return `<span class="${cls}"><span class="cenovka__cena">${formatCena(cena)}</span><span class="cenovka__pozn">${pozn}</span>${bezne}</span>`;
}

export function fotoHtml(p, cls, rozmer) {
  // foto === 0: víme, že fotka není (ze screenshotu e-shopu). null: nevíme, zkusí se načíst.
  const zastupna = zastupnyObrazek(p.kat);
  if (p.foto === 0) return `<img class="${cls} je-zastupna" src="${zastupna}" alt="" width="${rozmer}" height="${rozmer}" loading="lazy">`;
  return `<img class="${cls}" src="${fotoUrl(p.id)}" data-zastupna="${zastupna}" alt="" width="${rozmer}" height="${rozmer}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`;
}

export function mnozstviHtml(p, { text = false } = {}) {
  const desetinne = ['kg', 'm', 'bm', 'm²'].includes(p.mj);
  return `<div class="do-kosiku" data-id="${p.id}">
<div class="mnozstvi"><button type="button" data-krok="-1" aria-label="Ubrat">${ikona('minus')}</button><input type="number" min="${desetinne ? '0.1' : '1'}" step="${desetinne ? 'any' : '1'}" value="1" inputmode="${desetinne ? 'decimal' : 'numeric'}" aria-label="Množství (${e(p.mj)}): ${e(p.nazev)}"><button type="button" data-krok="1" aria-label="Přidat">${ikona('plus')}</button></div>
<span class="mnozstvi__mj">${e(p.mj)}</span>
<button type="button" class="tlacitko tlacitko-kosik" data-pridat="${p.id}" aria-label="Do košíku: ${e(p.nazev)}">${ikona('shopping-cart')}${text ? '<span aria-hidden="true">Do košíku</span>' : ''}</button>
</div>`;
}

export function radekHtml(p) {
  const url = produktUrl(p);
  return `<tr>
<td class="sl-foto"><a href="${url}" tabindex="-1" aria-hidden="true">${fotoHtml(p, 'miniatura', 48)}</a></td>
<td class="sl-nazev"><a class="vypis-nazev" href="${url}">${e(p.nazev)}</a></td>
<td class="sl-cislo">${p.id}</td>
<td class="sl-stitek">${stitekHtml(p.stitek)}</td>
<td class="vypis-mobil-meta"><span>č.&nbsp;${p.id}</span>${stitekHtml(p.stitek)}</td>
<td class="sl-cena">${cenovkaHtml(p, 's')}</td>
<td class="sl-kosik">${mnozstviHtml(p)}</td>
</tr>`;
}

export function kartaHtml(p) {
  return `<article class="produkt-karta">
<div class="produkt-karta__foto">${fotoHtml(p, '', 240)}</div>
${p.stitek ? `<span class="produkt-karta__stitek">${stitekHtml(p.stitek)}</span>` : ''}
<div class="produkt-karta__telo">
<a class="produkt-karta__nazev" href="${produktUrl(p)}">${e(p.nazev)}</a>
<span class="produkt-karta__cislo">č. ${p.id}</span>
${cenovkaHtml(p, 'm')}
</div>
</article>`;
}

/** Výchozí pořadí jako na dnešním e-shopu: akční položky nahoře, pak podle názvu. */
const collator = new Intl.Collator('cs', { sensitivity: 'base', numeric: true });
const vahaStitku = { super: 0, akce: 1, sale: 2, new: 3 };
export const RAZENI = {
  vychozi: { label: 'Akční nahoře, pak název', fn: (a, b) => (vahaStitku[a.stitek] ?? 9) - (vahaStitku[b.stitek] ?? 9) || collator.compare(a.nazev, b.nazev) },
  nazev: { label: 'Název A–Z', fn: (a, b) => collator.compare(a.nazev, b.nazev) },
  'cena-vzestupne': { label: 'Cena od nejnižší', fn: (a, b) => (a.akcni ?? a.cena) - (b.akcni ?? b.cena) },
  'cena-sestupne': { label: 'Cena od nejvyšší', fn: (a, b) => (b.akcni ?? b.cena) - (a.akcni ?? a.cena) },
  cislo: { label: 'Číslo položky', fn: (a, b) => a.id - b.id },
};

/** Čísla stránek k zobrazení: první, okolí aktuální, poslední; mezery jako null. */
function cislaStranek(aktualni, pocet) {
  const s = new Set([1, pocet, aktualni - 1, aktualni, aktualni + 1].filter((n) => n >= 1 && n <= pocet));
  const serazene = [...s].sort((a, b) => a - b);
  const out = [];
  serazene.forEach((n, i) => { if (i && n - serazene[i - 1] > 1) out.push(null); out.push(n); });
  return out;
}

/**
 * Stránkování s odkazy ?lim=<offset> jako na dnešním webu.
 * odkaz(offset) vrací href. Vrací '' když je jen jedna strana.
 */
export function strankovaniHtml(celkem, offset, naStranku, odkaz) {
  const pocet = Math.max(1, Math.ceil(celkem / naStranku));
  const aktualni = Math.min(pocet, Math.floor(offset / naStranku) + 1);
  if (pocet <= 1) return '';
  const lim = (n) => (n - 1) * naStranku;
  const cisla = cislaStranek(aktualni, pocet).map((n) => {
    if (n == null) return '<li><span class="vypustka" aria-hidden="true">…</span></li>';
    if (n === aktualni) return `<li><span class="aktualni" aria-current="page"><span class="sr-only">Strana </span>${n}</span></li>`;
    return `<li><a href="${odkaz(lim(n))}" data-lim="${lim(n)}"><span class="sr-only">Strana </span>${n}</a></li>`;
  }).join('');
  const pred = aktualni > 1
    ? `<a href="${odkaz(lim(aktualni - 1))}" data-lim="${lim(aktualni - 1)}" rel="prev">${ikona('chevron-left')}<span class="sr-only">Předchozí strana</span></a>`
    : `<span class="neaktivni" aria-hidden="true">${ikona('chevron-left')}</span>`;
  const dalsi = aktualni < pocet
    ? `<a href="${odkaz(lim(aktualni + 1))}" data-lim="${lim(aktualni + 1)}" rel="next">Další ${ikona('chevron-right')}</a>`
    : `<span class="neaktivni" aria-hidden="true">Další ${ikona('chevron-right')}</span>`;
  return `<p class="strankovani__info">Strana ${aktualni} z ${pocet}</p><ul class="strankovani__cisla">${cisla}</ul><div class="strankovani__krok">${pred}${dalsi}</div>`;
}

/** Řazení podle relevance (jen pro výsledky hledání): pořadí, ve kterém je vrátilo hledání. */
export const RAZENI_HLEDANI = { relevance: { label: 'Nejlepší shoda', fn: null }, ...RAZENI };
