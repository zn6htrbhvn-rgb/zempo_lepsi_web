// Pás s letákem: aktuální leták jen když platí. Rozhoduje dnešní datum v prohlížeči.
export function zapniLetak() {
  const dnes = new Date();
  const iso = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague' }).format(dnes); // RRRR-MM-DD
  document.querySelectorAll('[data-letak-od]').forEach((el) => {
    const plati = iso >= el.dataset.letakOd && iso <= el.dataset.letakDo;
    el.querySelectorAll('[data-letak-plati]').forEach((x) => { x.hidden = !plati; });
    el.querySelectorAll('[data-letak-skoncil]').forEach((x) => { x.hidden = plati; });
    el.classList.toggle('letak-pas--skoncil', !plati);
    if (el.hasAttribute('data-letak-jen-platny')) el.hidden = !plati;
  });
}
