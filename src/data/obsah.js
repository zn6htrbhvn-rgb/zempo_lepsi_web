// Texty z dnešního webu, přepsané ze screenshotů mapy webu (27. 11. 2026). Beze změny obsahu,
// opravené jsou jen jazykové chyby a zápis čísel a názvu firmy (kontrola 7. 12. 2026, úpravu odsouhlasí firma).
// Před ostrým nasazením převzít texty přímo z původního webu (přepis může obsahovat překlep).

export const O_SPOLECNOSTI = {
  osloveni: 'Vážení obchodní přátelé,',
  odstavce: [
    'Vítejte ve firmě, která zachovala kontinuitu zásobování a služeb odběratelské klientele s šedesátiletou tradicí zásobovacího sortimentu. Jsme obchodní, ryze česká firma, která od roku 1993 působí na obchodním poli jako jeden z největších velkoobchodů ve svém oboru.',
    'ZEMPOMARKET a.s. Bečváry Vám nabízí široký sortiment zboží, zajímavé ceny i mimořádně zvýhodněné ceny u vybraných výrobků ve firemních akčních letácích.',
    'Ve své nabídce a zásobovacím programu jde o železářský sortiment rozdělený v centrále akciové společnosti v Bečvárech do tří obchodních středisek (železářství, hutní materiál, hutní druhovýrobky), dále středisko sortimentu elektromateriálu a v devadesátých letech rozvinuté středisko drogerie do rozsahu sortimentu a objemu dodávek srovnatelných s činností na úseku železářském.',
    'Celkem u nás máte možnost výběru z 10 000 položek. Tuto širokou nabídku najdete nejen v Bečvárech, kde naše firma sídlí, ale i v regionálních střediscích, která budujeme po České republice tak, abychom byli co nejblíže Vám, našim stálým zákazníkům, ale i Vám, zákazníkům budoucím.',
    'Prodejní regionální střediska jsou ve Velké Bystřici u Olomouce, Hrušovanech u Brna a Holicích v Čechách s kompletním obchodním sortimentem, s výjimkou hutního materiálu, který je zde odbytován pouze v omezeném sortimentu.',
    'ZEMPOMARKET a.s. se vždy orientovala výhradně na velkoobchodní činnost. Maloobchodní prodejnu má vybudovánu v obci Bečváry mimo areál velkoobchodních skladů a prodejních středisek.',
    'V současné době se zabývá i kamionovou dopravou a ubytovacími službami. Našimi zákazníky jsou obchodníci, partneři MTZ, partneři v zemědělství. Díky tradici i současnému významnému postavení u většiny výrobců Vám můžeme nabídnout maximálně výhodné ceny.',
  ],
  zaver: 'Mnoho úspěchů ve vzájemné spolupráci, pracovním i osobním životě Vám přeje',
  podpis: 'Mgr. Michael Urban, předseda představenstva',
  dotace: 'Na webové stránce zempo.cz byl realizován grafický návrh pro B2B e-shop. Výstupem projektu je kompletní vizuální řešení. Cílem projektu bylo vytvořit moderní a funkční grafické prostředí podporující přehlednost a uživatelskou přívětivost e-shopu. Tento projekt byl podpořen z finančních prostředků Evropské unie prostřednictvím Kreativních voucherů v rámci Národního plánu obnovy.',
};

// Akční letáky: platnost ze stránky /cs/letak, PDF na /docs/letaky/RR-MM.pdf
export const LETAKY = [
  ['26-11', '2026-11-09', '2026-11-20'],
  ['26-10', '2026-10-12', '2026-10-23'],
  ['26-09', '2026-09-14', '2026-09-25'],
  ['26-08', '2026-08-10', '2026-08-21'],
  ['26-07', '2026-07-13', '2026-07-24'],
  ['26-06', '2026-06-08', '2026-06-19'],
  ['26-05', '2026-05-11', '2026-05-22'],
  ['26-04', '2026-04-13', '2026-04-24'],
  ['26-03', '2026-03-09', '2026-03-20'],
  ['26-02', '2026-02-09', '2026-02-20'],
  ['26-01', '2026-01-12', '2026-01-23'],
  ['25-12', '2025-12-08', '2025-12-19'],
  ['25-11', '2025-11-10', '2025-11-21'],
].map(([kod, od, do_]) => ({
  kod, od, do: do_,
  mesic: `${Number(kod.slice(3))}/${2000 + Number(kod.slice(0, 2))}`,
  pdf: `/docs/letaky/${kod}.pdf`,
  nahled: kod === '26-11' ? '/img/letak-2026-11.png' : null,
}));

export const ZPRAVY = [
  {
    slug: 'registracni-formular', datum: '2025-03-23', nadpis: 'Registrační formulář pro zákazníky',
    perex: 'Máte-li zájem o registraci k nákupu za velkoobchodní ceny (pro podnikatelské subjekty), vyplňte, prosím, formulář.',
    html: '<p>Vážení zákazníci,</p><p>máte-li zájem o registraci k nákupu za velkoobchodní ceny (pro podnikatelské subjekty), vyplňte, prosím, následující formulář.</p><p><a href="/cs/registrace">Registrační formulář</a> Děkujeme. ZEMPOMARKET a.s. Bečváry</p>',
    poznamka: 'Odkaz dnes vede na Google Form. V konceptu vede na novou stránku Registrace.',
  },
  {
    slug: 'gdpr', datum: '2018-05-24', nadpis: 'Informační povinnost společnosti ve vztahu k ochraně osobních údajů a nařízení GDPR',
    perex: 'Informační povinnost společnosti ZEMPOMARKET a.s. Bečváry ve vztahu k ochraně osobních údajů a nařízení GDPR.',
    html: '<p>Celé znění je nově jako stálá stránka <a href="/cs/ochrana-osobnich-udaju">Ochrana osobních údajů</a>.</p>',
  },
  {
    slug: 'eet', datum: '2017-03-01', nadpis: 'Oznámení o EET',
    perex: 'Podle zákona o evidenci tržeb je prodávající při platbě v hotovosti povinen vystavit kupujícímu účtenku.',
    html: '<p><strong>Podle zákona o evidenci tržeb je prodávající při platbě v hotovosti povinen vystavit kupujícímu účtenku.</strong> Zároveň je povinen zaevidovat přijatou tržbu u správce daně online; v případě technického výpadku pak nejpozději do 48 hodin.</p>',
    poznamka: 'Doporučení pro firmu: zprávu archivovat (EET je od 1. 1. 2023 zrušená). Nic jsme nesmazali.',
  },
  {
    slug: 'ubytovani', datum: '2017-02-28', nadpis: 'Ubytování: rekreační chata Horní Malá Úpa čp. 54',
    perex: 'Firemní rekreační chata v Krkonoších. Kontakt Sylvie Skývová, +420 321 734 116.',
    html: '<p>Rekreační chata Horní Malá Úpa čp. 54. Kontakt: Sylvie Skývová, tel. <a href="tel:+420321734116">+420 321 734 116</a>.</p>',
    poznamka: 'Plné znění a 2 fotky převezmeme z původního webu (ve screenshotech mapy webu tato strana zpráv není).',
  },
  {
    slug: 'e-box', datum: '2012-06-11', nadpis: 'E-box na třídění elektroodpadu',
    perex: 'Obec Bečváry a ASEKOL: e-box na třídění elektroodpadu.',
    html: '<p>E-box na třídění drobného elektroodpadu (obec Bečváry a ASEKOL).</p>',
    poznamka: 'Plné znění převezmeme z původního webu. Doporučení pro firmu: zprávu z roku 2012 archivovat.',
  },
];

// Pronájem skladů (stránka /cs/pronajem), fotky vyříznuté ze screenshotu
export const PRONAJEM = {
  uvod: 'V souladu s rozvojem regionální podnikatelské aktivity byly vytvořeny další skladovací kapacity, vhodné pro podnikatelskou činnost, které nabízíme k pronájmu.',
  kontakt: { email: 'viktorie.urbanova@becvary.zempo.cz', telefon: '+420 321 734 120' },
  arealy: [
    {
      id: 'velka-bystrice', nazev: 'Velká Bystřice u Olomouce', typ: 'regionální středisko', klic: 'sklady 720 a 460 m² na patře, vlastní vlečka',
      adresaMapy: 'Tovární 729, 783 53 Velká Bystřice',
      popis: 'Zateplený sklad o třech a pěti nadzemních podlažích',
      parametry: [
        ['1. patro skladu', 'podlahová plocha 720 m², plynové vytápění; 460 m² podlahová plocha, zatepleno; kanceláře 1–6'],
        ['2. patro skladu', 'podlahová plocha 720 m², zatepleno; 460 m², zatepleno; 1 kancelář'],
        ['„Cukerní sklad“', '1. patro: podlahová plocha 550 m²'],
        ['Výtah', 'o nosnosti 2 000 kg'],
        ['Venkovní plochy', 'zpevněné skladové plochy (panely, asfalt) o celkové výměře cca 5 000 m²'],
        ['Vlečka', 'vlastní železniční vlečka – vykládka, nakládka, stáčení chemikálií i PHM 200 bm; obsluha lokomotivy ČD'],
      ],
      fotky: ['Budova s prostory', 'Cukerní sklad', 'První patro', 'Přízemí'],
    },
    {
      id: 'hrusovany', nazev: 'Hrušovany u Brna', typ: 'regionální středisko', klic: 'až 2 700 m² na patře, 4 km od D2',
      adresaMapy: 'Nádražní 25, 644 62 Hrušovany u Brna',
      popis: 'Zateplený sklad včetně dvou nově vybudovaných kanceláří a soc. zařízení',
      parametry: [
        ['1. patro', 'podlahová plocha 1 200–2 500 m², nevytápěné'],
        ['2. patro', 'podlahová plocha 2 700 m², nevytápěné'],
        ['3. patro', 'podlahová plocha 2 700 m², plynové vytápění, zatepleno, kanceláře'],
        ['Výtah', 'o nosnosti 2 000 kg'],
        ['Podmínky', 'velmi dobré skladovací podmínky'],
        ['Umístění', '4 km od sjezdu z dálnice D2, 1 km od sjezdu z dálnice D52'],
      ],
      fotky: ['Sklad', 'Kanceláře', 'První patro', 'Druhé patro', 'Třetí patro'],
    },
    {
      id: 'sulejovice', nazev: 'Sulejovice u Lovosic', typ: 'areál k pronájmu', klic: 'dvojhala 2 × 900 m², 500 m od D8',
      adresaMapy: 'Sulejovice',
      popis: 'Komplex skladů včetně technického zázemí',
      parametry: [
        ['Dvojhala', 'podlahová plocha 2 × 900 m², zděná, zateplená, s vybudovanými prosklenými střešními světlíky'],
        ['Dílny, garáže a sklady', 'objekt s celkovou zastavěnou plochou 471 m²'],
        ['Administrativní budova', 'patrová, o výměře 2 × 140 m², zděná, s kompletním sociálním vybavením a možností vytápění přímotopy'],
        ['Venkovní plochy', 'zpevněné skladové plochy (asfalt, panely) s velmi dobrou přístupností velkými tahači'],
        ['Umístění', '500 m od sjezdu z dálnice D8'],
      ],
      fotky: ['Letecký pohled', 'Hala 2 × 900 m²', 'Objekt dílny, garáží a skladu', 'Administrativní budova'],
      adresaChybi: true,
    },
    {
      id: 'becvary', nazev: 'Bečváry, okres Kolín', typ: 'centrála', klic: '6 000 m² celkem, ceny od 13 Kč/m²',
      adresaMapy: 'Bečváry čp. 51, 281 43 Bečváry',
      popis: 'Pronájem nově vybudovaného skladu a možných dalších skladových prostor',
      text: 'Celkově se nabízí 6 000 m², přičemž se jedná o 3 různé sklady – od nové haly 800 m² přes 3 800 m² skladů splňujících podmínky pro uskladnění potravin až po zakladačový sklad 1 400 m² na 3 000 ks palet. Samozřejmostí jsou i kanceláře, šatny a sociální zázemí. Celý areál je oplocen, vybaven heliportem, velkou parkovací plochou a hlídán bezpečnostní službou. Nachází se 500 m od silnice č. 2 Praha – Kutná Hora, je tedy dobře přístupný pro kamionovou dopravu, ale je zde i železniční vlečka.',
      parametry: [
        ['Nová hala', 'nově vybudovaný jednopodlažní sklad 800 m², pouze s jedním opěrným sloupem v ploše, výška vrat 3,5 m'],
        ['Zakladačový sklad', 'regály a zakladače Transporta Chrudim, dovolené zatížení jedné buňky 1 000 kg, zakladače v pěti ulicích regálů, čtyři ulice možno převést na automatizovaný provoz zakladačů řízený počítačem, jedna ulice s ruční obsluhou zakladače'],
        ['Sklady pro potraviny', '3 800 m² skladů splňujících podmínky pro uskladnění potravin'],
        ['Areál', 'oplocený, heliport, velká parkovací plocha, bezpečnostní služba, železniční vlečka'],
        ['Umístění', '500 m od silnice č. 2 Praha – Kutná Hora'],
      ],
      ceny: [
        ['zakrytá plocha skladu', '40 Kč za m² za měsíc'],
        ['volná plocha', '13 Kč za m² za měsíc'],
        ['kancelářské prostory', '70 Kč za m² za měsíc'],
      ],
      sal: 'Objekt bývalé jídelny a kuchyně ve zvýšeném přízemí, prvé patro společenský sál s kapacitou 200 míst, salonek 30 míst, suterén vinný sklípek 25 míst, sociální zařízení přízemí i patro.',
      fotky: ['Nová hala Bečváry', 'Zakladačový sklad', 'Regály se zakladači', 'Pohled k rampám', 'Zadní část skladu', 'Společenský sál', 'První patro', 'První patro', 'Vinný sklípek'],
    },
  ],
};

// Bezpečnostní listy: 1. strana z 28 (50 z 1 353). Číslo na začátku = číslo položky [ODVOZENO, sedí u ukázek SAVO, JAR expert].
export const BEZPECNOSTNI_LISTY_CELKEM = 1353;
// PDF, které na dnešním webu vrací chybu 404 (kontrola 7. 12. 2026). Název je přepsaný ze screenshotu, ověří firma.
const PDF_NEJDE = new Set(['20262_LAVON_Uni.disperzn_lepidlo']);
export const BEZPECNOSTNI_LISTY = [
  '2146_KRYSTAL_nadobi_ECO', '2649_KRISTALON_Okras.drev.', '2895_Hnojivo_travnik_podzimni', '3173_LAVON_odmastovac',
  '3206_KRYSTAL_olejovy_osvezovac', '20010_REAL_Green_mydlo', '20013_RIVA_dezinfekcni_gel_ruce', '20013_RIVA_dez_gel',
  '20016_Hydroxid_sodny', '20018_Pevny_podpalovac', '20037_JAR_hermanek', '20074_WOOLITE_Complete', '20122_Industrol_S2013',
  '20129_SAVO', '20130_CHLORAMIN_T', '20137_Real_MAXI_kvety', '20137_REAL_maxi_uklid_kvety', '20151_LANZA_prac_mydlo',
  '20166_LAGUNA_avivaz', '20169_REAL_spray_Kvety', '20171_PUREX_AMS', '20175_AVA_universal', '20207_AVA_nadobi',
  '20210_AVA_na_vany', '20211_AVA_na_vany', '20211_AVA_vany', '20229_Savo_original', '20230_SAVO_Prim_Kvetiny',
  '20233_MAZLAVE_mydlo', '20262_LAVON_Uni.disperzn_lepidlo', '20289_STAR_Uni_cistic', '20297_RAID_mravenci',
  '20297_RAIT_mravenci', '20320_Cif_green', '20324_BREF_kulicky', '20352_Calgonit_lestenka-lemon', '20353_JAR_expert',
  '20361_AVA_nadobi', '20361_AVA_nadobi(1)', '20392_REAL_PROFI_belici', '20423_Soda_technicka', '20434_Real_koupelna',
  '20434_REAL_koupelny', '20437_Roundup_Expres', '20450_CITRA', '20450_Citra_cistic', '20460_SODA_LUXON_kalcinovana',
  '20462_DIAVA_cervena', '20462_DIAVA_politura', '20464_Toro',
].map((soubor) => {
  const [cislo, ...zbytek] = soubor.split('_');
  return { soubor, cislo: Number(cislo), nazev: zbytek.join(' '), pdf: `/docs/bezplist/${soubor}.pdf`, nefunguje: PDF_NEJDE.has(soubor) };
});
