// Nastavení konceptu na jednom místě.
export const FOTO_BASE = 'https://www.zempo.cz/img/product/'; // fotky produktů z dnešního webu (načítá je až prohlížeč)
export const ZEMPO = 'https://www.zempo.cz'; // PDF letáků a bezpečnostních listů zůstávají na dnešním webu
export const KONCEPT_TEXT = 'Koncept redesignu, není oficiální web ZEMPOMARKET a.s.';

export const KATEGORIE = [
  { slug: 'hutni-materialy', nazev: 'Hutní materiály', ikona: 'layers', soubor: 'BECV502.XLS' },
  { slug: 'hutni-druhovyrobky', nazev: 'Hutní druhovýrobky', ikona: 'fence', soubor: 'BECV504.XLS' },
  { slug: 'zelezarstvi', nazev: 'Železářství', ikona: 'hammer', soubor: 'BECV500.XLS' },
  { slug: 'drogerie', nazev: 'Drogerie', ikona: 'spray-can', soubor: 'BECV501.XLS' },
  { slug: 'elektro', nazev: 'Elektro', ikona: 'plug', soubor: 'BECV503.XLS' },
];
export const CELY = { slug: 'cely-sortiment', nazev: 'Celý sortiment', ikona: 'boxes', soubor: 'BECVARY.XLS' };
export const VSECHNY_KATEGORIE = [...KATEGORIE, CELY];

export const STITKY = {
  super: { nazev: 'Super cena', mnozne: 'Super cena', param: 'super' },
  akce: { nazev: 'Akce', mnozne: 'Akce', param: 'akce' },
  sale: { nazev: 'Výprodej', mnozne: 'Výprodej', param: 'sale' },
  new: { nazev: 'Novinka', mnozne: 'Novinky', param: 'new' },
};
export const PORADI_STITKU = ['super', 'akce', 'sale', 'new'];

export const ROZSAHY = [
  { value: 'cely-sortiment', label: 'Celý sortiment' },
  ...KATEGORIE.map((k) => ({ value: k.slug, label: k.nazev })),
  { value: 'cislo', label: 'Číslo položky' },
  { value: 'vyhodne-nabidky', label: 'Výhodné nabídky' },
];
