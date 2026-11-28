import { defineConfig } from 'astro/config';

// Statický web: každá stránka je obyčejné HTML ve složce dist/. Adresy odpovídají dnešnímu zempo.cz.
export default defineConfig({
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'never' },
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 0 } },
});
