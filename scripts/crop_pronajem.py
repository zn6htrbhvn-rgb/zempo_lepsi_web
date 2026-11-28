"""Vyřízne náhledy fotek areálů ze screenshotu stránky Pronájem (mapa webu, 27. 11. 2026).

Fotky v původní velikosti (~98 x 65 px) jsou jediné, které máme bez dalšího stahování z webu.
Pro ostrý web je potřeba dodat fotky ve vysokém rozlišení.
Spuštění: python3 scripts/crop_pronajem.py <06-pronajem.png> <výstupní složka>
"""
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
a = np.asarray(im).astype(int)
# jen obsahový sloupec
x0, x1 = 340, 950
bands = {  # y rozsahy řad galerií (ze screenshotu)
    "velka-bystrice": [(740, 830)],
    "hrusovany": [(1130, 1225)],
    "sulejovice": [(1565, 1655), (1700, 1790)],
    "becvary": [(2355, 2445), (2470, 2560)],
}
def is_bg(px):
    yel = (abs(px[..., 0] - 255) < 8) & (abs(px[..., 1] - 243) < 14) & (abs(px[..., 2] - 181) < 30)
    paper = (px.min(-1) > 238)
    return yel | paper
result = {}
for area, rows in bands.items():
    n = 0
    for (y0, y1) in rows:
        sub = a[y0:y1, x0:x1]
        mask = ~is_bg(sub)
        mask = ndimage.binary_opening(mask, iterations=2)
        lab, k = ndimage.label(mask)
        boxes = [s for s in ndimage.find_objects(lab) if (s[0].stop - s[0].start) > 40 and (s[1].stop - s[1].start) > 60]
        boxes.sort(key=lambda s: s[1].start)
        top = min(s[0].start for s in boxes)  # světlé nebe u některých fotek zkracuje detekci, řada má jednotnou výšku
        for s in boxes:
            n += 1
            box = (x0 + s[1].start, y0 + top, x0 + s[1].start + 98, y0 + top + 66)
            im.crop(box).save(f"{out}/{area}-{n}.jpg", quality=92)
            result.setdefault(area, []).append({"soubor": f"{area}-{n}.jpg", "box": box})
print(json.dumps({k: [(r["soubor"], r["box"]) for r in v] for k, v in result.items()}, indent=1))
