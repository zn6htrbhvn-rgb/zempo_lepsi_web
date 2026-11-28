// Lokální server pro ukázku (bez závislostí). Spuštění: node server.mjs [port]
// - skutečná chyba 404 (dnešní web vrací u neznámé adresy stav 200)
// - /cs a /cs/uvod přesměruje na / (301), zempo.cz duplicitu tu neřešíme
// - přijme i staré hledání POST /cs/e-shop/vysledky-vyhledavani (needle, haystack) a přesměruje na sdílitelnou adresu ?q=
// - každá odpověď nese X-Robots-Tag: noindex, nofollow
// - textové soubory posílá zkomprimované gzipem, jako by to dělal každý běžný hosting
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), 'dist');
const PORT = Number(process.argv[2] || process.env.PORT || 4321);
const HOST = process.env.HOST || '127.0.0.1'; // jen tento počítač; ukázka se nemá vystavovat do sítě
const TYPY = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xls': 'application/vnd.ms-excel', '.ico': 'image/x-icon',
};
const PRESMEROVANI = { '/cs': '/', '/cs/': '/', '/cs/uvod': '/', '/cs/uvod/': '/' };
const HAYSTACK = { 'Hutní materiály': 'hutni-materialy', 'Hutní druhovýrobky': 'hutni-druhovyrobky', 'Železářství': 'zelezarstvi', Drogerie: 'drogerie', Elektro: 'elektro', ID: 'cislo' };

async function soubor(cesta) {
  const cil = normalize(join(ROOT, decodeURIComponent(cesta)));
  if (!cil.startsWith(ROOT)) return null;
  for (const kandidat of [cil, join(cil, 'index.html')]) {
    try {
      const s = await stat(kandidat);
      if (s.isFile()) return kandidat;
    } catch { /* další */ }
  }
  return null;
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const hlavicky = { 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff' };

  if (PRESMEROVANI[url.pathname]) {
    res.writeHead(301, { ...hlavicky, Location: PRESMEROVANI[url.pathname] + url.search }).end();
    return;
  }
  if (req.method === 'POST' && url.pathname.replace(/\/$/, '') === '/cs/e-shop/vysledky-vyhledavani') {
    let telo = '';
    for await (const kus of req) { telo += kus; if (telo.length > 1e5) break; }
    const f = new URLSearchParams(telo);
    const rozsah = HAYSTACK[f.get('haystack')] || 'cely-sortiment';
    res.writeHead(303, { ...hlavicky, Location: `/cs/e-shop/vysledky-vyhledavani?q=${encodeURIComponent(f.get('needle') || '')}&rozsah=${rozsah}` }).end();
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { ...hlavicky, Allow: 'GET, HEAD' }).end();
    return;
  }
  const cesta = await soubor(url.pathname);
  if (!cesta) {
    const stranka404 = await readFile(join(ROOT, '404.html')).catch(() => 'Stránka nenalezena');
    res.writeHead(404, { ...hlavicky, 'Content-Type': TYPY['.html'] }).end(req.method === 'HEAD' ? undefined : stranka404);
    return;
  }
  const typ = TYPY[extname(cesta).toLowerCase()] || 'application/octet-stream';
  const cache = cesta.includes('/_astro/') || cesta.includes('/fonts/') ? 'public, max-age=31536000, immutable' : 'no-cache';
  const gzip = KOMPRIMOVAT.test(typ) && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  const telo = gzip ? await zkomprimovany(cesta) : await readFile(cesta);
  res.writeHead(200, { ...hlavicky, 'Content-Type': typ, 'Cache-Control': cache, 'Vary': 'Accept-Encoding', ...(gzip ? { 'Content-Encoding': 'gzip' } : {}) });
  res.end(req.method === 'HEAD' ? undefined : telo);
});

const KOMPRIMOVAT = /^(text\/|application\/json|image\/svg)/;
const gzCache = new Map(); // cesta -> { mtime, data }; build mění soubory, proto se hlídá čas změny
async function zkomprimovany(cesta) {
  const { mtimeMs } = await stat(cesta);
  const v = gzCache.get(cesta);
  if (v && v.mtime === mtimeMs) return v.data;
  const data = gzipSync(await readFile(cesta), { level: 9 });
  if (gzCache.size > 2000) gzCache.clear();
  gzCache.set(cesta, { mtime: mtimeMs, data });
  return data;
}

server.listen(PORT, HOST, () => console.log(`Koncept zempo.cz běží na http://localhost:${PORT} (jen na tomto počítači)`));
