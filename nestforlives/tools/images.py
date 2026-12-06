"""Turn the brand's own imagery (media/src) into responsive AVIF + WebP.

Usage: python3 tools/images.py        (run tools/fetch-media.sh first)
Writes site/assets/img/<key>-<w>.{avif,webp} and data/images.json (sizes + intrinsic dimensions).
Every source is Nest for Lives' own published media; several are AI-generated or illustrative,
which is recorded in IMAGES[key]["kind"] so captions can disclose it.
"""
import json, os
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "media", "src")
OUT = os.path.join(ROOT, "site", "assets", "img")
WIDTHS = [480, 800, 1200, 1600, 2000]

# key: (source file, kind, optional crop box as fractions (l, t, r, b))
IMAGES = {
    "film-doorway":      ("film-doorway.jpg", "film", None),
    "film-grandmother":  ("film-grandmother.jpg", "film", None),
    "film-garden":       ("film-garden.jpg", "film", None),
    "film-garden-tall":  ("film-garden.jpg", "film", (0.38, 0, 0.86, 1)),
    "courtyard":         ("nest-hero-poster.webp", "illustrative", None),
    "embrace-tall":      ("hero.webp", "illustrative", (0.30, 0, 0.82, 1)),
    "loom":              ("craft.webp", "illustrative", None),
    "concept-sling":     ("collection.webp", "concept", (0.0, 0, 1/3, 1)),
    "concept-cover":     ("collection.webp", "concept", (1/3, 0, 2/3, 1)),
    "concept-hipseat":   ("collection.webp", "concept", (2/3, 0, 1, 1)),
    "hipseat":           ("nest-hip-seat-concept.webp", "concept", None),
    "hipseat-detail":    ("nest-hip-seat-concept.webp", "concept", (0.45, 0.25, 1, 0.95)),
    "pooram":            ("nest-pooram-hero.webp", "ai", None),
    "pooram-hands":      ("nest-pooram-generations.webp", "ai", None),
    "backpain":          ("toddler-carrying-back-pain.webp", "ai", None),
    "ill-cloth":         ("ill-cloth.jpg", "illustration", None),
    "ill-grandmother":   ("ill-grandmother.jpg", "illustration", None),
    "ill-market":        ("ill-market.jpg", "illustration", None),
    "ill-design":        ("ill-design.jpg", "illustration", None),
    "ill-nest":          ("ill-nest.jpg", "illustration", None),
}

def main():
    os.makedirs(OUT, exist_ok=True)
    index = {}
    for key, (fn, kind, crop) in IMAGES.items():
        im = ImageOps.exif_transpose(Image.open(os.path.join(SRC, fn))).convert("RGB")
        if crop:
            w, h = im.size
            im = im.crop((round(crop[0] * w), round(crop[1] * h), round(crop[2] * w), round(crop[3] * h)))
        w, h = im.size
        sizes = [x for x in WIDTHS if x < w] + [w if w <= WIDTHS[-1] else WIDTHS[-1]]
        sizes = sorted(set(sizes))
        for sw in sizes:
            r = im.resize((sw, round(h * sw / w)), Image.LANCZOS) if sw != w else im
            r.save(os.path.join(OUT, f"{key}-{sw}.webp"), "WEBP", quality=78, method=6)
            r.save(os.path.join(OUT, f"{key}-{sw}.avif"), "AVIF", quality=55, speed=6)
        index[key] = {"w": w, "h": h, "sizes": sizes, "kind": kind}
        print(key, w, h, sizes)
    # Brand marks
    logo = Image.open(os.path.join(SRC, "nest-favicon-white-512.png")).convert("RGBA")
    for s in (32, 180, 192, 512):
        logo.resize((s, s), Image.LANCZOS).save(os.path.join(OUT, f"icon-{s}.png"))
    # Social card (1200x630) from the film still
    og = Image.open(os.path.join(SRC, "film-garden.jpg")).convert("RGB")
    og = ImageOps.fit(og, (1200, 630), Image.LANCZOS, centering=(0.55, 0.4))
    og.save(os.path.join(OUT, "og-default.jpg"), quality=82)
    for k in ("hipseat", "pooram", "backpain", "loom", "film-grandmother"):
        src = os.path.join(SRC, IMAGES[k][0])
        o = ImageOps.fit(Image.open(src).convert("RGB"), (1200, 630), Image.LANCZOS)
        o.save(os.path.join(OUT, f"og-{k}.jpg"), quality=82)
    with open(os.path.join(ROOT, "data", "images.json"), "w") as f:
        json.dump(index, f, indent=1)

if __name__ == "__main__":
    main()
