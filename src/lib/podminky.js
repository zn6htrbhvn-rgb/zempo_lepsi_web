// Obchodní podmínky z data/manual/obchodni-podminky.md (přepis ze screenshotu, text beze změny).
// Jednoduchý převod: "## N. Název" = kapitola, "### " = podkapitola, "- " = odrážka, jinak odstavec.
import md from '../../data/manual/obchodni-podminky.md?raw';
import { escapeHtml as e } from './format.js';

export function nactiPodminky() {
  const podpis = (md.match(/<!--\s*podpisy:\s*([\s\S]*?)-->/) || [])[1]?.trim().split('·').map((s) => s.trim()) ?? [];
  const cisty = md.replace(/<!--[\s\S]*?-->/g, '');
  const kapitoly = [];
  let uvod = [];
  let akt = null;
  for (const blok of cisty.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean)) {
    const h2 = blok.match(/^## (\d+)\. (.+)$/);
    if (h2) { akt = { cislo: Number(h2[1]), nazev: h2[2].trim(), html: [] }; kapitoly.push(akt); continue; }
    const cil = akt ? akt.html : uvod;
    if (blok.startsWith('### ')) cil.push(`<h3>${e(blok.slice(4))}</h3>`);
    else if (blok.split('\n').every((r) => r.startsWith('- '))) cil.push(`<ul>${blok.split('\n').map((r) => `<li>${e(r.slice(2))}</li>`).join('')}</ul>`);
    else cil.push(`<p>${e(blok.replace(/\n/g, ' '))}</p>`);
  }
  return { kapitoly: kapitoly.map((k) => ({ ...k, html: k.html.join('\n') })), uvod: uvod.join('\n'), podpis };
}
