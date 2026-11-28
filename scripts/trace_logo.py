"""Obkreslí rastrové logo ZEMPOMARKET (495x100 PNG) do SVG.

Dočasná náhrada pro koncept. Pro ostrý web si vyžádat vektorové logo od firmy.
Postup: 8x zvětšení, rozdělení pixelů podle nejbližší barvy loga, potrace pro každou barvu.
Spuštění: python3 scripts/trace_logo.py <logo.png> <výstup.svg>
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
import potrace

SRC, OUT = sys.argv[1], sys.argv[2]
SCALE = 8
PALETTE = {
    "white": (255, 255, 255),
    "green": (0, 143, 54),     # zp-green-brand #008f36
    "yellow": (254, 203, 5),   # emblém #fecb05
    "black": (35, 31, 32),
}
FILL = {"green": "#008f36", "yellow": "#fecb05", "black": "#231f20"}

im = Image.open(SRC).convert("RGB")
w, h = im.size
big = im.resize((w * SCALE, h * SCALE), Image.LANCZOS).filter(ImageFilter.GaussianBlur(SCALE / 3))
arr = np.asarray(big).astype(np.int32)
names = list(PALETTE)
cols = np.array([PALETTE[n] for n in names])
dist = ((arr[:, :, None, :] - cols[None, None, :, :]) ** 2).sum(-1)
label = dist.argmin(-1)

def trace(mask):
    bmp = potrace.Bitmap(~mask)  # potracer bere tmavé (0) pixely jako kreslené
    path = bmp.trace(turdsize=12, alphamax=1.0, opticurve=True, opttolerance=0.3)
    parts = []
    for curve in path:
        s = curve.start_point
        d = [f"M{s.x / SCALE:.2f},{s.y / SCALE:.2f}"]
        for seg in curve.segments:
            if seg.is_corner:
                d.append(f"L{seg.c.x / SCALE:.2f},{seg.c.y / SCALE:.2f}L{seg.end_point.x / SCALE:.2f},{seg.end_point.y / SCALE:.2f}")
            else:
                d.append(
                    f"C{seg.c1.x / SCALE:.2f},{seg.c1.y / SCALE:.2f} {seg.c2.x / SCALE:.2f},{seg.c2.y / SCALE:.2f} {seg.end_point.x / SCALE:.2f},{seg.end_point.y / SCALE:.2f}"
                )
        d.append("Z")
        parts.append("".join(d))
    return "".join(parts)

layers = []
for n in ("yellow", "black", "green"):
    mask = label == names.index(n)
    layers.append(f'<path fill="{FILL[n]}" fill-rule="evenodd" d="{trace(mask)}"/>')

# bílá plocha uvnitř rámečku emblému, aby logo fungovalo i na barevném pozadí
svg = (
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-labelledby="zp-logo-t">'
    f'<title id="zp-logo-t">ZEMPOMARKET akciová společnost Bečváry, velkoobchod</title>'
    f'<rect x="1" y="12" width="27" height="73" fill="#fff"/>'
    + "".join(layers)
    + "</svg>"
)
open(OUT, "w").write(svg)
print(OUT, len(svg), "bytes")
