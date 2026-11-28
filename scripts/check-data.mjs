// Fáze 2: kontrola dat katalogu a hledání. Spuštění: npm run check:data
// Nic nestahuje, čte jen soubory vygenerované z ceníků (npm run data).
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { pripravIndex, hledej, podobne } from '../src/lib/hledani.js';
import { produktUrl, rozbal } from '../src/lib/format.js';

const cti = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const katalog = cti('src/data/katalog.json');
const meta = cti('src/data/katalog-meta.json');
const verejny = readFileSync(new URL('../public/data/katalog.json', import.meta.url));
const kompaktni = JSON.parse(verejny);

let chyby = 0;
const ok = (podminka, text, detail = '') => {
  console.log(`${podminka ? '  ok ' : 'CHYBA'}  ${text}${detail ? `  (${detail})` : ''}`);
  if (!podminka) chyby++;
};

// Počty z výpisu dnešního e-shopu (MAPA-WEBU.md), se kterými musí ukázka sedět.
const MAPA = { 'hutni-materialy': 534, 'hutni-druhovyrobky': 2411, zelezarstvi: 4677, drogerie: 1578, elektro: 1219 };
const MAPA_CELKEM = 10419;

console.log('\nKatalog');
ok(katalog.length === MAPA_CELKEM, `načteno ${katalog.length} položek`, `mapa webu ${MAPA_CELKEM}`);
const cely = meta.kategorie.find((k) => k.slug === 'cely-sortiment');
ok(katalog.length === cely.pocet && cely.vCeniku === katalog.length + meta.skryteNaWebu.pocet,
  `BECVARY.XLS má ${cely.vCeniku} řádků, ${meta.skryteNaWebu.pocet} e-shop skrývá (názvy „${meta.skryteNaWebu.predpony.join('“, „')}“)`);
for (const k of meta.kategorie.filter((k) => k.slug !== 'cely-sortiment')) {
  const n = katalog.filter((p) => p.kat === k.slug).length;
  ok(n === k.pocet && n === MAPA[k.slug], `${k.nazev}: ${n} položek`, `mapa ${MAPA[k.slug]}, ${k.soubor} ${k.vCeniku} řádků`);
}
ok(meta.kategorie.filter((k) => k.slug !== 'cely-sortiment').reduce((s, k) => s + k.pocet, 0) === cely.pocet, 'součet 5 kategorií = celý sortiment');
ok(new Set(katalog.map((p) => p.id)).size === katalog.length, 'čísla položek jsou unikátní');
ok(new Set(katalog.map(produktUrl)).size === katalog.length, 'každá položka má vlastní adresu detailu');
ok(katalog.every((p) => p.nazev && p.nazev.trim()), 'každá položka má název');
ok(katalog.every((p) => p.mj), 'každá položka má měrnou jednotku (sloupec MJ v XLS)');
const bezCeny = katalog.filter((p) => !(p.cena > 0));
ok(bezCeny.length === 0, 'každá položka má kladnou cenu', bezCeny.length ? `${bezCeny.length} bez ceny, např. ${bezCeny.slice(0, 3).map((p) => p.id).join(', ')}` : '');

console.log('\nŠtítky (Výhodné nabídky)');
const st = {};
for (const p of katalog) if (p.stitek) st[p.stitek] = (st[p.stitek] || 0) + 1;
ok((st.super || 0) === 6, `Super cena: ${st.super || 0}`, 'na webu 6');
ok((st.sale || 0) === 92, `Výprodej: ${st.sale || 0}`, 'na webu 92');
ok(!st.akce && !st.new, 'Akce a Novinky prázdné', 'na webu 0 a 0');

console.log('\nVeřejný katalog pro prohlížeč (public/data/katalog.json)');
ok(kompaktni.polozky.length === katalog.length, `${kompaktni.polozky.length} řádků`);
const prvni = rozbal(kompaktni.polozky[0], kompaktni.kategorie);
ok(prvni.id === katalog[0].id && prvni.nazev === katalog[0].nazev && prvni.cena === katalog[0].cena, 'kompaktní tvar se rozbalí na stejná data');
console.log(`       velikost ${(verejny.length / 1024).toFixed(0)} kB, gzip ${(gzipSync(verejny).length / 1024).toFixed(0)} kB`);

console.log('\nHledání');
const index = pripravIndex(katalog);
const t0 = performance.now();
const mydlo1 = hledej(index, 'mýdlo');
const ms = performance.now() - t0;
const mydlo2 = hledej(index, 'mydlo');
const mydlo3 = hledej(index, 'MÝDLO');
ok(mydlo1.length > 0, `„mýdlo“ najde ${mydlo1.length} položek`, `${ms.toFixed(1)} ms`);
ok(mydlo1.map((p) => p.id).join() === mydlo2.map((p) => p.id).join(), '„mýdlo“ a „mydlo“ vrátí totéž');
ok(mydlo1.map((p) => p.id).join() === mydlo3.map((p) => p.id).join(), '„MÝDLO“ vrátí totéž');
const c = hledej(index, '51420');
ok(c[0] && c[0].id === 51420 && /^Souprava kotlova/i.test(c[0].nazev), '„51420“ najde jako první Souprava kotlova', c[0] ? c[0].nazev : 'nic');
const cislo = hledej(index, '514', { rozsah: 'cislo' });
ok(cislo.length > 0 && cislo.every((p) => String(p.id).startsWith('514')), `rozsah Číslo položky: „514“ → ${cislo.length} položek, všechna čísla začínají 514`);
const jar = hledej(index, 'jar');
const jarDrog = hledej(index, 'jar', { rozsah: 'drogerie' });
ok(jar.length > 0 && jarDrog.length > 0 && jarDrog.length <= jar.length && jarDrog.every((p) => p.kat === 'drogerie'), `„jar“: celý sortiment ${jar.length}, Drogerie ${jarDrog.length}`);
ok(hledej(index, 'jar', { rozsah: 'vyhodne-nabidky' }).every((p) => p.stitek), 'rozsah Výhodné nabídky vrací jen položky se štítkem');
const nic = hledej(index, 'xqzw');
ok(nic.length === 0, 'nesmysl „xqzw“ nenajde nic');
const pod = podobne(index, 'kotlovina');
ok(pod.length > 0, `prázdný výsledek nabídne podobné: „kotlovina“ → ${pod.length}`, pod[0]?.nazev);
const dve = hledej(index, 'souprava kotlova');
ok(dve.length > 0 && dve.every((p) => /souprava/i.test(`${p.nazev} ${p.erp}`) && /kotlova/i.test(`${p.nazev} ${p.erp}`)), `víc slov = všechna musí být v názvu: ${dve.length}`);

console.log('\nRozdíly proti dnešnímu webu (k předání firmě, ne chyba prototypu)');
console.log('  - Ceník XLS má 11 298 položek, e-shop 10 419. Rozdíl je jen v Drogerii: 856 názvů začíná „V-“ a 23 „D-“.');
console.log('    Po jejich vynechání sedí všechny počty s mapou přesně. Pravidlo je odvozené, potvrdit s firmou.');
console.log(`  - Ceny: prototyp ukazuje sloupec ${meta.rezimCeny === 'obch' ? 'OBCH (velkoobchodní, bez DPH)' : 'web'}; Výprodej na webu = PROD_CENA × 1,21.`);

console.log(chyby ? `\n${chyby} kontrol neprošlo.` : '\nVšechny kontroly prošly.');
process.exit(chyby ? 1 : 0);
