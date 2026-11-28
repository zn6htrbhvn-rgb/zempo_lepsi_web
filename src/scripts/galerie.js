// Zvětšení fotek v <dialog>, šipky na klávesnici, posun prstem.
export function zapniGalerie() {
  const dlg = document.getElementById('prohlizec');
  if (!dlg) return;
  const img = dlg.querySelector('img');
  const popis = dlg.querySelector('p');
  let fotky = [], i = 0, spoustec = null;
  const ukaz = (n) => {
    i = (n + fotky.length) % fotky.length;
    img.src = fotky[i].src; img.alt = fotky[i].popis;
    popis.textContent = `${fotky[i].popis} (${i + 1} / ${fotky.length})`;
  };
  document.querySelectorAll('[data-galerie]').forEach((g) => {
    g.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-index]');
      if (!b) return;
      fotky = [...g.querySelectorAll('button[data-index]')].map((x) => ({ src: x.dataset.src, popis: x.dataset.popis }));
      spoustec = b;
      ukaz(Number(b.dataset.index));
      dlg.showModal();
    });
  });
  dlg.querySelector('[data-predchozi]').addEventListener('click', () => ukaz(i - 1));
  dlg.querySelector('[data-dalsi]').addEventListener('click', () => ukaz(i + 1));
  dlg.querySelector('[data-zavrit]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => spoustec?.focus());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') ukaz(i - 1); if (e.key === 'ArrowRight') ukaz(i + 1); });
  let x0 = null;
  dlg.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  dlg.addEventListener('pointerup', (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) ukaz(i + (dx < 0 ? 1 : -1));
  });
}
