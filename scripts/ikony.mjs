// Vyrobí sprite ikon z Lucide (licence ISC) a zástupné obrázky kategorií.
// Spuštění: node scripts/ikony.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'node_modules/lucide-static/icons');
const IKONY = ['search', 'shopping-cart', 'user', 'menu', 'x', 'phone', 'mail', 'map-pin', 'navigation', 'file-text',
  'file-spreadsheet', 'download', 'chevron-right', 'chevron-left', 'chevron-down', 'plus', 'minus', 'info', 'circle-check',
  'triangle-alert', 'circle-alert', 'arrow-up', 'arrow-right', 'sliders-horizontal', 'image', 'warehouse', 'truck', 'package',
  'log-in', 'log-out', 'external-link', 'calendar', 'building-2', 'clock', 'tag', 'hammer', 'layers', 'fence', 'spray-can',
  'plug', 'boxes', 'printer', 'trash-2', 'user-plus', 'house', 'train-track', 'eye', 'eye-off'];

const telo = (name) => {
  const svg = readFileSync(join(dir, `${name}.svg`), 'utf8');
  return svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s+/g, ' ').trim();
};

const symboly = IKONY.map((n) => `<symbol id="i-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${telo(n)}</symbol>`);
writeFileSync(join(root, 'public/img/ikony.svg'), `<svg xmlns="http://www.w3.org/2000/svg"><!-- Lucide (ISC licence), https://lucide.dev -->${symboly.join('')}</svg>`);

const KATEGORIE = { 'hutni-materialy': 'layers', 'hutni-druhovyrobky': 'fence', zelezarstvi: 'hammer', drogerie: 'spray-can', elektro: 'plug', 'cely-sortiment': 'boxes' };
mkdirSync(join(root, 'public/img/kategorie'), { recursive: true });
for (const [slug, ikona] of Object.entries(KATEGORIE)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#eef3ee"/><g transform="translate(30 30) scale(1.5)" fill="none" stroke="#346b3c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${telo(ikona)}</g></svg>`;
  writeFileSync(join(root, `public/img/kategorie/${slug}.svg`), svg);
}
console.log(`ikony: ${IKONY.length}, zástupné obrázky: ${Object.keys(KATEGORIE).length}`);
