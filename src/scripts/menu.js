// Rozbalovací menu E-shop, mobilní zásuvka a tlačítko hledání na telefonu.
export function zapniMenu() {
  const polozka = document.querySelector('[data-menu-polozka="eshop"]');
  if (polozka) {
    const tl = polozka.querySelector('.hlavni-menu__rozbalit');
    const pod = polozka.querySelector('.podmenu');
    const nastav = (otevrit) => { tl.setAttribute('aria-expanded', String(otevrit)); pod.hidden = !otevrit; };
    tl.addEventListener('click', () => nastav(tl.getAttribute('aria-expanded') !== 'true'));
    let casovac;
    polozka.addEventListener('mouseenter', () => { clearTimeout(casovac); if (matchMedia('(hover: hover)').matches) nastav(true); });
    polozka.addEventListener('mouseleave', () => { casovac = setTimeout(() => nastav(false), 180); });
    polozka.addEventListener('focusout', (e) => { if (!polozka.contains(e.relatedTarget)) nastav(false); });
    polozka.addEventListener('keydown', (e) => { if (e.key === 'Escape') { nastav(false); tl.focus(); } });
  }

  const zasuvka = document.getElementById('zasuvka');
  document.querySelectorAll('[data-otevrit-menu]').forEach((b) => b.addEventListener('click', () => zasuvka?.showModal()));
  zasuvka?.querySelector('[data-zavrit-menu]')?.addEventListener('click', () => zasuvka.close());
  zasuvka?.addEventListener('click', (e) => { if (e.target === zasuvka) zasuvka.close(); });

  const prepinac = document.querySelector('[data-prepnout-hledani]');
  const hledani = document.getElementById('hlavicka-hledani');
  prepinac?.addEventListener('click', () => {
    const otevrit = !hledani.classList.contains('je-otevrene');
    hledani.classList.toggle('je-otevrene', otevrit);
    prepinac.setAttribute('aria-expanded', String(otevrit));
    if (otevrit) hledani.querySelector('input[type="search"]')?.focus();
  });
}
