"""Turn Helen & Sons' own published photography into responsive WebP for the concept.

Usage:  python3 -I tools/images.py <source-dir> <output-dir>

Source files are the originals published on helensons.ae (wp-content/uploads/2026/1x/).
Every output keeps the subject's context; crops are art-directed per use below.
Approval for reuse in the redesign is still listed as pending in docs/08-materials-needed.md.
"""
import json
import sys
from pathlib import Path

from PIL import Image

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)

# key: (source file, crop box as fractions (l, t, r, b) or None, widths)
JOBS = {
    # Hero (interim): consultants in conversation at the Al Qasimia counter. Crop away the certificate.
    "hero-conversation": ("helen-sons-dtec-session.webp", (0.0, 0.0, 1.0, 1.0), [720, 1200, 1920]),
    "hero-conversation-tall": ("helen-sons-dtec-session.webp", (0.30, 0.0, 0.92, 1.0), [600, 900]),
    # Team in an identifiable UAE office (Al Qasimia, Sharjah branch signage visible)
    # Premium pass: cinematic crops that keep the conversation and cut the certificate
    "hero-cinema": ("helen-sons-dtec-session.webp", (0.0, 0.0, 1.0, 0.64), [800, 1400, 1920]),
    "team-cinema": ("helen-sons-team-office.webp", (0.0, 0.04, 1.0, 0.72), [800, 1400, 1920]),
    "team-office": ("helen-sons-team-office.webp", None, [720, 1200, 1920]),
    "team-office-tall": ("helen-sons-team-office.webp", (0.18, 0.0, 0.82, 1.0), [600, 900]),
    "founder": ("founder-anna-magritha-duplessis.webp", None, [428]),
    "p-ayesha-sana": ("team-ayesha-sana.jpg", (0.1, 0.0, 0.9, 0.8), [240, 480]),
    "p-ishfak-faizer": ("team-ishfak-faizer.jpg", (0.1, 0.0, 0.9, 0.8), [240, 480]),
    "p-renju-mohan-raj": ("team-renju-mohan-raj.jpg", (0.1, 0.0, 0.9, 0.8), [240, 480]),
    "p-mohamed-rizwan": ("team-mohamed-rizwan.jpg", (0.1, 0.0, 0.9, 0.8), [240, 480]),
    "p-mohamed-abbas": ("team-mohamed-abbas.jpg", (0.1, 0.0, 0.9, 0.8), [240, 480]),
    "p-leroy-theo-pereira": ("team-leroy-theo-pereira.jpg", (0.1, 0.0, 0.9, 0.8), [240, 480]),
    "p-kumaran-kamaraj": ("team-kumaran-kamaraj.jpg", (0.1, 0.0, 0.9, 0.8), [240, 480]),
    "p-mohamed-najath": ("team-mohamed-najath.jpg", (0.1, 0.0, 0.9, 0.8), [240, 480]),
}

index = {}
for key, (name, crop, widths) in JOBS.items():
    im = Image.open(SRC / name)
    if im.mode in ("RGBA", "LA", "P"):
        # cutouts: flatten onto the page's paper tone, not black
        bg = Image.new("RGB", im.size, (246, 243, 238))
        bg.paste(im.convert("RGBA"), mask=im.convert("RGBA").split()[3])
        im = bg
    im = im.convert("RGB")
    if crop:
        w, h = im.size
        im = im.crop((int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h)))
    sizes = []
    for target in widths:
        tw = min(target, im.width)
        th = round(im.height * tw / im.width)
        out = im.resize((tw, th), Image.LANCZOS)
        fn = f"{key}-{tw}.webp"
        out.save(OUT / fn, "WEBP", quality=78, method=6)
        sizes.append({"file": fn, "w": tw, "h": th})
    index[key] = sizes

# Brand marks: keep transparency
for name, key in (("logo-seal.webp", "logo-seal"), ("helen-site-icon.png", "icon")):
    im = Image.open(SRC / name).convert("RGBA")
    if key == "icon":
        for s in (32, 180, 512):
            im.resize((s, s), Image.LANCZOS).save(OUT / f"icon-{s}.png")
    else:
        im.save(OUT / "logo-seal.webp", "WEBP", quality=90)
        index["logo-seal"] = [{"file": "logo-seal.webp", "w": im.width, "h": im.height}]

(OUT.parent.parent.parent / "data" / "images.json").write_text(json.dumps(index, indent=1))
print(json.dumps({k: [s["file"] for s in v] for k, v in index.items()}, indent=1))
