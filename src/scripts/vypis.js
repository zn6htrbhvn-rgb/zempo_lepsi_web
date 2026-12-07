// Výpis zboží v prohlížeči: řazení, počet na stránku, stránkování (?lim= jako dnes), filtr štítků,
// záložky výhodných nabídek (?sort= jako dnes) a výsledky hledání (?q=&rozsah=).
// První strana výchozího výpisu je už v HTML z buildu, takže katalog se stahuje až při změně.
import { nactiKatalog } from './katalog.js';
import { nacti, uloz } from './ulozeni.js';
import { radekHtml, strankovaniHtml, RAZENI, RAZENI_HLEDANI } from '../lib/render.js';
import { escapeHtml, formatCislo, formatCena, polozek, produktUrl, rozbal, sklonuj } from '../lib/format.js';
import { hledej, podobne } from '../lib/hledani.js';
import { STITKY, VSECHNY_KATEGORIE } from '../lib/config.js';

const NA_STRANKU = [100, 250, 500];
const KLIC_NA_STRANKU = 'zp-na-stranku';

export function zapniVypisy() {
  document.querySelectorAll('[data-vypis]').forEach(zapni);
  zapniPanelFiltru();
}

function zapni(el) {
  const zdroj = el.dataset.zdroj; // katalog | vlozeno | hledani
  const kat = el.dataset.kat || 'cely-sortiment';
  const telo = el.querySelector('[data-vypis-telo]');
  const tabulka = el.querySelector('.vypis');
  const pocetEl = el.querySelector('[data-vypis-pocet]');
  const strankovani = el.querySelector('[data-vypis-strankovani]');
  const prazdno = el.querySelector('[data-vypis-prazdno]');
  const razeniSel = el.querySelector('[data-vypis-razeni]');
  const naSel = el.querySelector('[data-vypis-na-stranku]');
  const razeni = zdroj === 'hledani' ? RAZENI_HLEDANI : RAZENI;
  const vychoziRazeni = zdroj === 'hledani' ? 'relevance' : 'vychozi';

  function stav() {
    const u = new URL(location.href);
    const naUrl = Number(u.searchParams.get('na-stranku'));
    const na = NA_STRANKU.includes(naUrl) ? naUrl : (NA_STRANKU.includes(nacti(KLIC_NA_STRANKU, 100)) ? nacti(KLIC_NA_STRANKU, 100) : 100);
    const r = u.searchParams.get('razeni');
    const sort = u.searchParams.get('sort');
    return {
      lim: Math.max(0, Math.floor(Number(u.searchParams.get('lim')) || 0)),
      na,
      razeni: razeni[r] ? r : vychoziRazeni,
      stitky: (u.searchParams.get('stitek') || '').split(',').filter((s) => STITKY[s]),
      sort: STITKY[sort] ? sort : null,
      q: (u.searchParams.get('q') || '').trim(),
      rozsah: u.searchParams.get('rozsah') || 'cely-sortiment',
    };
  }

  function odkaz(zmeny) {
    const u = new URL(location.href);
    for (const [k, v] of Object.entries(zmeny)) {
      if (v == null || v === '' || (k === 'lim' && !v)) u.searchParams.delete(k);
      else u.searchParams.set(k, v);
    }
    return u.pathname + u.search;
  }

  // --- data ---
  let zaklad = null; // položky výpisu před filtrem štítků
  async function nactiZaklad(s) {
    if (zdroj === 'vlozeno') {
      if (!zaklad) {
        const d = JSON.parse(el.querySelector('[data-vypis-data]').textContent);
        zaklad = d.polozky.map((r) => rozbal(r, d.kategorie));
      }
      return zaklad;
    }
    const k = await nactiKatalog();
    if (zdroj === 'hledani') return { k, vysledky: s.q ? hledej(k.index, s.q, { rozsah: s.rozsah }) : [] };
    zaklad ??= kat === 'cely-sortiment' ? k.polozky : k.polozky.filter((p) => p.kat === kat);
    return zaklad;
  }

  function jeVychozi(s) {
    return zdroj !== 'hledani' && s.lim === 0 && s.na === 100 && s.razeni === vychoziRazeni && !s.stitky.length && !s.sort;
  }

  function nastavOvladani(s) {
    if (razeniSel) razeniSel.value = s.razeni;
    if (naSel) naSel.value = String(s.na);
    document.querySelectorAll('[data-stitek-filtr]').forEach((c) => { c.checked = s.stitky.includes(c.value); });
    const n = s.stitky.length;
    document.querySelectorAll('[data-pocet-filtru]').forEach((x) => { x.textContent = n ? `(${n})` : ''; });
    document.querySelectorAll('[data-zalozky] a').forEach((a) => {
      if ((a.dataset.sort || null) === s.sort) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  async function vykresli({ posun = false } = {}) {
    const s = stav();
    nastavOvladani(s);
    if (jeVychozi(s) && el.dataset.ssr === '1') return; // HTML z buildu platí
    el.dataset.ssr = '0';
    el.setAttribute('aria-busy', 'true');
    let polozky;
    try {
      const z = await nactiZaklad(s);
      if (zdroj === 'hledani') {
        polozky = z.vysledky;
        vykresliHledani(el, s, z.k, polozky);
        if (s.q && /^\d+$/.test(s.q) && z.k.podleId.has(Number(s.q))) {
          location.replace(produktUrl(z.k.podleId.get(Number(s.q))));
          return;
        }
      } else {
        polozky = z;
      }
    } catch (chyba) {
      el.removeAttribute('aria-busy');
      if (pocetEl) pocetEl.textContent = 'Katalog se nepodařilo načíst. Zkuste obnovit stránku.';
      console.error(chyba);
      return;
    }
    if (s.sort) polozky = polozky.filter((p) => p.stitek === s.sort);
    if (s.stitky.length) polozky = polozky.filter((p) => s.stitky.includes(p.stitek));
    const fn = razeni[s.razeni]?.fn;
    if (fn) polozky = [...polozky].sort(fn);
    const celkem = polozky.length;
    const lim = s.lim >= celkem ? 0 : s.lim;
    const strana = polozky.slice(lim, lim + s.na);

    telo.innerHTML = strana.map(radekHtml).join('');
    if (pocetEl) pocetEl.textContent = polozek(celkem);
    if (strankovani) strankovani.innerHTML = strankovaniHtml(celkem, lim, s.na, (l) => odkaz({ lim: l }));
    const nic = celkem === 0;
    if (tabulka) tabulka.hidden = nic;
    if (prazdno) prazdno.hidden = !nic || (zdroj === 'hledani' && !s.q);
    el.removeAttribute('aria-busy');
    el.setAttribute('data-vykresleno', '');
    if (posun) {
      el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      pocetEl?.focus({ preventScroll: true });
    }
  }

  const prejdi = (zmeny, posun = false) => { history.pushState(null, '', odkaz(zmeny)); vykresli({ posun }); };

  strankovani?.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-lim]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    prejdi({ lim: Number(a.dataset.lim) }, true);
  });
  razeniSel?.addEventListener('change', () => prejdi({ razeni: razeniSel.value === vychoziRazeni ? null : razeniSel.value, lim: null }));
  naSel?.addEventListener('change', () => {
    const na = Number(naSel.value);
    uloz(KLIC_NA_STRANKU, na);
    prejdi({ 'na-stranku': na === 100 ? null : na, lim: null });
  });
  document.querySelectorAll('[data-stitek-filtr]').forEach((c) => c.addEventListener('change', () => {
    const vybrane = [...document.querySelectorAll('[data-stitek-filtr]:checked')].map((x) => x.value);
    prejdi({ stitek: [...new Set(vybrane)].join(','), lim: null });
  }));
  document.querySelectorAll('[data-zalozky] a').forEach((a) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    prejdi({ sort: a.dataset.sort || null, lim: null });
  }));
  window.addEventListener('popstate', () => vykresli());
  vykresli();
}

// --- Výsledky hledání: nadpis, rozpad podle kategorií, podobné názvy ---
function vykresliHledani(el, s, k, vysledky) {
  const nadpis = document.querySelector('[data-hledani-nadpis]');
  const kategorie = document.querySelector('[data-hledani-kategorie]');
  const podobneEl = document.querySelector('[data-hledani-podobne]');
  const bezDotazu = document.querySelector('[data-hledani-bez-dotazu]');
  const lista = el.querySelector('.vypis-lista');
  if (bezDotazu) bezDotazu.hidden = !!s.q;
  document.documentElement.toggleAttribute('data-hledani-q', !!s.q); // CSS podle toho schová velké hledání ještě před načtením skriptu
  // hledací pole v hlavičce ukáže, co se hledá
  document.querySelectorAll('form[data-hledani]').forEach((f) => {
    const i = f.querySelector('input[type="search"]');
    const r = f.querySelector('select[name="rozsah"]');
    if (i && !i.value) i.value = s.q;
    if (r && [...r.options].some((o) => o.value === s.rozsah)) r.value = s.rozsah;
  });
  if (lista) lista.hidden = !s.q || !vysledky.length;
  if (!s.q) {
    if (nadpis) nadpis.textContent = 'Hledání v katalogu';
    document.title = 'Hledání v katalogu | Zempomarket – koncept';
    if (kategorie) kategorie.hidden = true;
    return;
  }
  const rozsah = [...VSECHNY_KATEGORIE, { slug: 'cislo', nazev: 'Číslo položky' }, { slug: 'vyhodne-nabidky', nazev: 'Výhodné nabídky' }].find((r) => r.slug === s.rozsah);
  if (nadpis) {
    nadpis.innerHTML = `Hledáte „${escapeHtml(s.q)}“: ${polozek(vysledky.length)}`;
  }
  document.title = `Hledáte „${s.q}“ | Zempomarket – koncept`;
  if (kategorie) {
    // kde všude se dotaz najde (v celém sortimentu), aby šlo rozsah jedním klikem změnit
    const vsude = s.rozsah === 'cely-sortiment' ? vysledky : hledej(k.index, s.q);
    const pocty = new Map();
    for (const p of vsude) pocty.set(p.kat, (pocty.get(p.kat) || 0) + 1);
    const odkazy = VSECHNY_KATEGORIE.filter((x) => x.slug === 'cely-sortiment' ? vsude.length : pocty.get(x.slug)).map((x) => {
      const n = x.slug === 'cely-sortiment' ? vsude.length : pocty.get(x.slug);
      const href = `?q=${encodeURIComponent(s.q)}&rozsah=${x.slug}`;
      const akt = x.slug === s.rozsah;
      return `<li><a href="${href}"${akt ? ' aria-current="page"' : ''}>${x.nazev} <span class="pocet">${formatCislo(n)}</span></a></li>`;
    });
    kategorie.innerHTML = odkazy.length > 1 ? `<span class="hledani-kategorie__popis">Hledat v:</span><ul>${odkazy.join('')}</ul>` : '';
    kategorie.hidden = odkazy.length <= 1;
    if (rozsah && s.rozsah !== 'cely-sortiment' && !pocty.size) kategorie.hidden = true;
  }
  if (podobneEl) {
    if (vysledky.length) { podobneEl.innerHTML = ''; return; }
    const pod = podobne(k.index, s.q, 8);
    const jinde = s.rozsah !== 'cely-sortiment' ? hledej(k.index, s.q).length : 0;
    podobneEl.innerHTML = (jinde ? `<p>V celém sortimentu ${sklonuj(jinde, ['je', 'jsou', 'je'])} <a href="?q=${encodeURIComponent(s.q)}">${polozek(jinde)}</a>.</p>` : '')
      + (pod.length ? `<h2 class="h3">Podobné názvy</h2><ul class="podobne">${pod.map((p) => `<li><a href="${produktUrl(p)}">${escapeHtml(p.nazev)}</a> <span class="tlumene">č. ${p.id} · ${formatCena(p.akcni ?? p.cena)}</span></li>`).join('')}</ul>` : '');
  }
}

// --- Filtry na telefonu a tabletu: spodní panel, do kterého se přesune stejný blok filtrů ---
function zapniPanelFiltru() {
  const panel = document.getElementById('panel-filtru');
  const filtry = document.querySelector('[data-filtry]');
  if (!panel || !filtry) return;
  const misto = document.createComment('filtry');
  filtry.before(misto);
  document.querySelectorAll('[data-otevrit-filtry]').forEach((b) => b.addEventListener('click', () => {
    panel.querySelector('.spodni-panel__telo').append(filtry);
    panel.showModal();
  }));
  panel.addEventListener('close', () => misto.after(filtry));
  panel.querySelectorAll('[data-zavrit-filtry]').forEach((b) => b.addEventListener('click', () => panel.close()));
  panel.addEventListener('click', (e) => { if (e.target === panel) panel.close(); });
}
