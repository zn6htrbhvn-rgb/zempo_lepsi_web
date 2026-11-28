// Struktura webu podle plánu (sekce „Struktura webu“). Z ní se generuje mapa stránek a kontrola adres (scripts/check-pages.mjs).
import { VSECHNY_KATEGORIE } from '../lib/config.js';

export const STRUKTURA = [
  { href: '/', nazev: 'Úvod' },
  {
    href: '/cs/e-shop', nazev: 'E-shop: výhodné nabídky', deti: [
      ...VSECHNY_KATEGORIE.map((k) => ({ href: `/cs/e-shop/${k.slug}`, nazev: k.nazev })),
      { href: '/cs/e-shop/vysledky-vyhledavani', nazev: 'Výsledky hledání' },
      { href: '/cs/e-shop/jak-objednat', nazev: 'Jak nakoupit' },
      { href: '/cs/kosik', nazev: 'Košík' },
      { href: '/cs/prihlaseni', nazev: 'Přihlášení' },
      { href: '/cs/registrace', nazev: 'Registrace' },
    ],
  },
  { href: '/cs/letak', nazev: 'Akční leták' },
  { href: '/cs/ceniky', nazev: 'Ceníky' },
  { href: '/cs/pobocky', nazev: 'Pobočky' },
  { href: '/cs/kontakty', nazev: 'Kontakty' },
  { href: '/cs/o-spolecnosti', nazev: 'O společnosti' },
  { href: '/cs/pronajem', nazev: 'Pronájem skladů' },
  { href: '/cs/zpravy', nazev: 'Zprávy' },
  { href: '/cs/obchodni-podminky', nazev: 'Obchodní podmínky' },
  { href: '/cs/bezpecnostni-listy', nazev: 'Bezpečnostní listy' },
  { href: '/cs/ochrana-osobnich-udaju', nazev: 'Ochrana osobních údajů' },
  { href: '/cs/mapa-stranek', nazev: 'Mapa stránek' },
];

export const KONCEPT_STRANKY = [
  { href: '/koncept', nazev: 'O konceptu' },
  { href: '/koncept/komponenty', nazev: 'Komponenty' },
];

export const vsechnyAdresy = () => [...STRUKTURA, ...KONCEPT_STRANKY].flatMap((s) => [s, ...(s.deti || [])]);
