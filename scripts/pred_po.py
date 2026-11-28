"""Složí páry screenshotů před (mapa webu) a po (koncept) vedle sebe. Spuštění: python3 -I scripts/pred_po.py <složka se screenshoty mapy>"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRED = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/zempo-site-map/screenshots"
PO = os.path.join(ROOT, "screenshots", "po")
OUT = os.path.join(ROOT, "screenshots", "pred-po")
os.makedirs(OUT, exist_ok=True)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

PARY = [n for n in sorted(os.listdir(PRED)) if n.endswith("-viewport.png")]
MOBIL = ["m01-uvod-mobil.png", "m08-eshop-mobil.png"]


def popisek(sirka, text, barva):
    pas = Image.new("RGB", (sirka, 56), barva)
    d = ImageDraw.Draw(pas)
    f = ImageFont.truetype(FONT, 24)
    d.text((20, 14), text, fill="white", font=f)
    return pas


def sloz(pred, po, cil, nazev):
    a = Image.open(pred).convert("RGB")
    b = Image.open(po).convert("RGB")
    if b.size[0] != a.size[0]:
        b = b.resize((a.size[0], round(b.size[1] * a.size[0] / b.size[0])), Image.LANCZOS)
    mezera = 24
    w = a.size[0] * 2 + mezera
    h = max(a.size[1], b.size[1]) + 56
    out = Image.new("RGB", (w, h), "#fcfbf6")
    out.paste(popisek(a.size[0], f"DNES  ·  {nazev}", "#5c5a57"), (0, 0))
    out.paste(popisek(b.size[0], "KONCEPT (neoficiální ukázka)", "#346b3c"), (a.size[0] + mezera, 0))
    out.paste(a, (0, 56))
    out.paste(b, (a.size[0] + mezera, 56))
    out.save(cil, optimize=True)


for n in PARY:
    zaklad = n.replace("-viewport.png", "")
    po = os.path.join(PO, f"{zaklad}-viewport@2x.png")
    if os.path.exists(po):
        sloz(os.path.join(PRED, n), po, os.path.join(OUT, f"{zaklad}.png"), zaklad[3:])
for n in MOBIL:
    zaklad = n.replace(".png", "")
    po = os.path.join(PO, f"{zaklad}-viewport@2x.png")
    if os.path.exists(po):
        sloz(os.path.join(PRED, n), po, os.path.join(OUT, f"{zaklad}.png"), zaklad[4:])
print(len(os.listdir(OUT)), "párů v", OUT)
