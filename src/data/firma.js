// Údaje o firmě, pobočkách a kontaktech. Zdroj: MAPA-WEBU.md (kap. 1, 4.3, 4.4), stav k 27. 11. 2026.
// Nic není doplněné odhadem. Co na webu chybí, je null a stránka ukáže „doplní firma“.

export const FIRMA = {
  nazev: 'ZEMPOMARKET a.s. Bečváry',
  kratce: 'ZEMPOMARKET a.s.',
  ico: '42756383',
  sidlo: 'Bečváry čp. 51, 281 43 Bečváry, okres Kolín',
  rejstrik: 'Městský soud v Praze, oddíl B, vložka 1358',
  telefon: '+420 321 734 111',
  od: 1993,
  // e-mail ze stížností v obchodních podmínkách (kap. 17)
  email: 'info@becvary.zempo.cz',
};

export const tel = (t) => `tel:${t.replace(/\s/g, '')}`;

export const POBOCKY = [
  {
    id: 'becvary', nazev: 'Bečváry', typ: 'centrála', adresa: 'Bečváry čp. 51, 281 43 Bečváry',
    telefony: ['+420 321 734 111'], fax: '+420 321 796 201', email: 'dana.benesova@becvary.zempo.cz',
    vedouci: null, sortiment: ['Železářství', 'Hutní materiál', 'Hutní druhovýrobky', 'Elektro', 'Drogerie', 'OOPP'],
    poznamka: 'vše včetně OOPP a drogerie',
  },
  {
    id: 'holice', nazev: 'Holice v Čechách', typ: 'regionální středisko', adresa: 'Hradecká 1194, 534 01 Holice',
    telefony: ['+420 466 920 736', '+420 466 682 138', '+420 602 549 197'], fax: '+420 466 681 653', email: 'ales.zbehlik@gmail.com',
    vedouci: { jmeno: 'Ing. Aleš Zběhlík', telefon: null },
    sortiment: ['Celý sortiment', 'Náhradní díly technologií TMS Pardubice'],
    poznamka: 'vše + náhradní díly technologií TMS Pardubice',
  },
  {
    id: 'hrusovany', nazev: 'Hrušovany u Brna', typ: 'regionální středisko', adresa: 'Nádražní 25, 644 62 Hrušovany u Brna',
    telefony: ['+420 547 236 121'], fax: '+420 547 236 466', email: 'hrusovany@becvary.zempo.cz',
    vedouci: { jmeno: 'Gabriela Mahovská', telefon: '+420 720 040 922' },
    sortiment: ['Celý sortiment'], poznamka: 'vše',
  },
  {
    id: 'velka-bystrice', nazev: 'Velká Bystřice u Olomouce', typ: 'regionální středisko', adresa: 'Tovární 729, 783 53 Velká Bystřice',
    telefony: ['+420 585 351 641'], fax: '+420 585 351 642', email: 'zempomarket.velkabystrice@seznam.cz',
    vedouci: { jmeno: 'Marcela Beranová', telefon: '+420 602 549 195' },
    sortiment: ['Železářství', 'Hutní druhovýrobky', 'Elektro', 'Drogerie'], poznamka: 'vše kromě hutního materiálu',
  },
];

// „čp.“ z adresy vynechat, Mapy.cz hledají adresu bez něj.
export const mapyUrl = (adresa) => `https://mapy.cz/?q=${encodeURIComponent(adresa.replace(/čp\.\s*/g, ''))}`;

// Kontakty po střediscích přesně podle webu. "overit" = e-mail na webu zjevně nesedí (předat firmě, neopravovat odhadem).
export const KONTAKTY = [
  {
    stredisko: 'Vedení a ekonomický úsek', lide: [
      { role: 'Sekretariát', jmeno: 'Dana Benešová', telefony: ['+420 321 734 116'], email: 'dana.benesova@becvary.zempo.cz' },
      { role: 'Ek. úsek – účtárna', jmeno: 'Dana Benešová', telefony: ['+420 321 734 116'], email: 'dana.benesova@becvary.zempo.cz' },
      { role: 'Účtárna', jmeno: 'Ivana Pokorná', telefony: ['+420 321 734 114'], email: 'ivana.pokorna@becvary.zempo.cz' },
      { role: 'Účtárna', jmeno: 'Jiřina Líšková', telefony: ['+420 321 734 114'], email: 'ivana.pokorna@becvary.zempo.cz', overit: 'e-mail jiné osoby' },
    ],
  },
  {
    stredisko: 'Železářství, železářství dovoz', lide: [
      { role: 'Vedoucí', jmeno: 'Jiří Urban', telefony: ['+420 321 734 001', '+420 602 367 172'], email: 'jiri.urban@becvary.zempo.cz' },
      { role: 'Odbyt', jmeno: 'Petra Hanzlová', telefony: ['+420 321 734 005'], email: 'jiri.urban@becvary.zempo.cz', overit: 'e-mail jiné osoby' },
    ],
  },
  {
    stredisko: 'Hutní materiál', lide: [
      { role: 'Vedoucí', jmeno: 'Zdeněk Mokrý', telefony: ['+420 321 734 020', '+420 602 549 194'], email: 'mokry.ml@becvary.zempo.cz' },
      { role: 'Odbyt', jmeno: 'Ladislava Lejnarová', telefony: ['+420 321 734 021'], email: 'hutni@becvary.zempo.cz' },
    ],
  },
  {
    stredisko: 'Hutní druhovýrobky', lide: [
      { role: 'Vedoucí', jmeno: 'Zdeněk Mokrý', telefony: ['+420 321 734 040', '+420 602 549 194'], email: 'mokry.ml@becvary.zempo.cz' },
      { role: 'Odbyt', jmeno: 'Nikola Gallistlová', telefony: ['+420 321 734 042', '+420 321 734 043'], email: 'svarcova.m@becvary.zempo.cz', overit: 'jiné jméno v adrese' },
    ],
  },
  {
    stredisko: 'Elektromateriál', lide: [
      { role: 'Vedoucí', jmeno: 'Zdeněk Mokrý', telefony: ['+420 321 734 040'], email: 'mokry.ml@becvary.zempo.cz' },
      { role: 'Odbyt', jmeno: 'Nikola Gallistlová', telefony: ['+420 321 734 042'], email: 'mokry.ml@becvary.zempo.cz', overit: 'e-mail jiné osoby' },
    ],
  },
  {
    stredisko: 'Drogerie', lide: [
      { role: 'Vedoucí', jmeno: 'Mgr. Michael Urban', telefony: ['+420 602 367 170'], email: 'michael.urban@seznam.cz', overit: 'soukromá schránka' },
      { role: 'Odbyt', jmeno: 'Helena Čermáková', telefony: ['+420 321 734 014'], email: 'helena.cermakova@becvary.zempo.cz' },
      { role: 'Odbyt', jmeno: 'Leona Urbanová', telefony: ['+420 728 734 111'], email: 'leonaurbanova@atlas.cz', overit: 'soukromá schránka' },
    ],
  },
  {
    stredisko: 'Maloprodejna Bečváry', lide: [
      { role: 'Vedoucí', jmeno: 'Iva Mrkvičková', telefony: ['+420 321 734 145'], email: 'prodejna@becvary.zempo.cz' },
      { role: 'Prodejna', jmeno: null, telefony: ['+420 321 796 202'], email: 'prodejna@becvary.zempo.cz' },
    ],
  },
  {
    stredisko: 'Doprava', lide: [
      { role: 'Dispečer', jmeno: 'Zdeněk Mokrý ml.', telefony: ['+420 602 549 194'], email: null },
    ],
  },
];

// Odbyt podle kategorie e-shopu (pro detail produktu a prázdné hledání). Odkaz do KONTAKTY podle názvu střediska.
const STREDISKO_KATEGORIE = {
  'hutni-materialy': 'Hutní materiál',
  'hutni-druhovyrobky': 'Hutní druhovýrobky',
  zelezarstvi: 'Železářství, železářství dovoz',
  drogerie: 'Drogerie',
  elektro: 'Elektromateriál',
};
export function odbytKategorie(slug) {
  const s = KONTAKTY.find((k) => k.stredisko === STREDISKO_KATEGORIE[slug]);
  const clovek = s?.lide.find((c) => c.role === 'Odbyt');
  if (!clovek) return null;
  return { stredisko: s.stredisko, jmeno: clovek.jmeno, telefon: clovek.telefony[0], email: clovek.overit ? null : clovek.email };
}
