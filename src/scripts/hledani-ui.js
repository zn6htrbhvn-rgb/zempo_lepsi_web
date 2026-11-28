// Našeptávač od 2 znaků (ARIA combobox) a skok na detail při zadání přesného čísla položky.
import { nactiKatalog } from './katalog.js';
import { hledej, zvyrazni } from '../lib/hledani.js';
import { escapeHtml, formatCena, produktUrl, polozek } from '../lib/format.js';
import { STITKY } from '../lib/config.js';

const MAX = 8;

export function zapniHledani() {
  document.querySelectorAll('form[data-hledani]').forEach(zapniFormular);
}

function zapniFormular(form) {
  const input = form.querySelector('input[type="search"]');
  const select = form.querySelector('select[name="rozsah"]');
  const seznam = form.querySelector('.naseptavac');
  const stav = form.querySelector('[data-hledani-stav]');
  let vybrany = -1;
  let posledni = [];
  let katalog = null;

  const nacist = () => nactiKatalog().then((k) => { katalog = k; return k; }).catch(() => null);
  input.addEventListener('focus', nacist, { once: true });
  input.addEventListener('pointerdown', nacist, { once: true });

  const nastavKlavesnici = () => { input.inputMode = select.value === 'cislo' ? 'numeric' : 'search'; };
  select.addEventListener('change', () => { nastavKlavesnici(); if (input.value) ukaz(); });
  nastavKlavesnici();

  function zavri() {
    seznam.hidden = true; seznam.innerHTML = ''; vybrany = -1;
    input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant');
  }

  async function ukaz() {
    const q = input.value.trim();
    if (q.length < 2) { zavri(); return; }
    const k = katalog || (await nacist());
    if (!k || input.value.trim() !== q) return;
    const vse = hledej(k.index, q, { rozsah: select.value });
    posledni = vse.slice(0, MAX);
    const id = seznam.id;
    if (!vse.length) {
      seznam.innerHTML = `<li class="naseptavac__info" role="presentation">Nic jsme nenašli. Zkuste jiné slovo nebo číslo položky.</li>`;
    } else {
      seznam.innerHTML = posledni.map((p, i) => `<li role="option" id="${id}-${i}" aria-selected="false" class="naseptavac__polozka" data-url="${produktUrl(p)}">
<span class="naseptavac__nazev">${zvyrazni(p.nazev, q, escapeHtml)}</span>
<span class="naseptavac__meta">č. ${p.id}${p.stitek ? ` · ${STITKY[p.stitek].nazev}` : ''}</span>
<span class="naseptavac__cena">${formatCena(p.akcni ?? p.cena)}</span></li>`).join('')
        + (vse.length > MAX ? `<li role="presentation"><a class="naseptavac__vse" href="/cs/e-shop/vysledky-vyhledavani?q=${encodeURIComponent(q)}&rozsah=${select.value}">Zobrazit všech ${polozek(vse.length)}</a></li>` : '');
    }
    seznam.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    stav.textContent = vse.length ? `${polozek(vse.length)}, šipkami vyberte` : 'Nic nenalezeno';
    vybrany = -1;
  }

  let casovac;
  input.addEventListener('input', () => { clearTimeout(casovac); casovac = setTimeout(ukaz, 90); });

  function oznac(i) {
    const volby = [...seznam.querySelectorAll('[role="option"]')];
    if (!volby.length) return;
    vybrany = (i + volby.length) % volby.length;
    volby.forEach((v, j) => v.setAttribute('aria-selected', String(j === vybrany)));
    input.setAttribute('aria-activedescendant', volby[vybrany].id);
    volby[vybrany].scrollIntoView({ block: 'nearest' });
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (seznam.hidden) ukaz(); else oznac(vybrany + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); oznac(vybrany - 1); }
    else if (e.key === 'Escape') { zavri(); }
    else if (e.key === 'Enter' && vybrany >= 0 && !seznam.hidden) {
      e.preventDefault();
      location.href = seznam.querySelectorAll('[role="option"]')[vybrany].dataset.url;
    }
  });

  seznam.addEventListener('mousedown', (e) => e.preventDefault());
  seznam.addEventListener('click', (e) => {
    const li = e.target.closest('[role="option"]');
    if (li) location.href = li.dataset.url;
  });
  input.addEventListener('blur', () => setTimeout(zavri, 120));

  // Přesné číslo položky vede rovnou na detail.
  form.addEventListener('submit', async (e) => {
    const q = input.value.trim();
    if (!q) { e.preventDefault(); input.focus(); return; }
    if (/^\d+$/.test(q)) {
      e.preventDefault();
      const k = katalog || (await nacist());
      const p = k?.podleId.get(Number(q));
      location.href = p ? produktUrl(p) : `${form.action}?q=${encodeURIComponent(q)}&rozsah=${select.value}`;
    }
  });
}
