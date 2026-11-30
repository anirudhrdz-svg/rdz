"""Fetch and prepare every image the site uses.

    python3 tools/images.py

1. Brand photography and cake designs are downloaded from the current
   LaReen website (lareensweets.com/lareensweets/…).
   Cake photos there have a logo band on top and a label strip below on a flat
   grey ground: we crop both off and cut the cake out to a transparent WebP,
   so the designs sit cleanly on the new pages.
2. Editorial stand-in photography (data/photos.json) is downloaded from
   Wikimedia Commons under the licence listed for each file. These are
   placeholders for a LaReen photo shoot — swap a key's source in
   data/photos.json and re-run to replace one.

Output: site/assets/img/*.webp and data/images.json (sizes for the build).
Downloads are cached in .cache/ (git-ignored).
"""
import json, os, sys, time, urllib.request, urllib.parse
from collections import deque
from PIL import Image, ImageOps, ImageFilter
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "site", "assets", "img")
CACHE = os.path.join(ROOT, ".cache")
LEGACY = "https://lareensweets.com/lareensweets/"
UA = {"User-Agent": "Mozilla/5.0 (site build; image preparation)"}
WIDTHS = [640, 1080, 1600, 1920]


class Unavailable(Exception):
    pass


def fetch(url, dest, patience=int(os.environ.get("PATIENCE", "900"))):
    """Download once into the cache. Waits out rate limits politely up to
    `patience` seconds in total, then gives up on this file (the build falls
    back gracefully and the next run picks it up)."""
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        return dest
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    waited = 0
    while True:
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()
            with open(dest, "wb") as fh:
                fh.write(data)
            if "wikimedia" in url:
                time.sleep(int(os.environ.get("PACE", "40")))  # be gentle with Wikimedia
            return dest
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise Unavailable(f"{e.code} {url}")
            wait = int(e.headers.get("retry-after") or 60) + 5
        except Exception as e:  # network hiccup
            wait = 20
        if waited + wait > patience:
            raise Unavailable("rate limited: " + url)
        print(f"  waiting {wait}s for {url.rsplit('/', 1)[-1]}", flush=True)
        time.sleep(wait)
        waited += wait


def emit(im, key, widths=WIDTHS, quality=76, alpha=False):
    w, h = im.size
    made = []
    for tw in widths:
        if tw >= w:
            tw = w
        th = round(h * tw / w)
        out = os.path.join(OUT, f"{key}-{tw}.webp")
        if not os.path.exists(out):
            im.resize((tw, th), Image.LANCZOS).save(out, "WEBP", quality=quality, method=6, **({"exact": True} if alpha else {}))
        made.append(tw)
        if tw == w:
            break
    return {"w": w, "h": h, "sizes": made}


# ---------------------------------------------------------------- cake cut-outs
def _plum(c):
    return abs(c[0] - 111) < 40 and abs(c[1] - 63) < 35 and abs(c[2] - 82) < 35


def cutout(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    a = np.asarray(im).astype(int)
    xs = range(20, w - 20, 10)
    label = [y for y in range(int(h * .6), h) if sum(_plum(a[y, x]) for x in xs) / len(xs) > .6]
    bottom = (min(label) if label else h) - 3
    top = int(h * .165)
    crop = a[top:bottom, 6:w - 6]
    H, W, _ = crop.shape
    edge = np.concatenate([crop[:4].reshape(-1, 3), crop[:, :4].reshape(-1, 3), crop[:, -4:].reshape(-1, 3)])
    bg = np.median(edge, axis=0)
    dist = np.abs(crop - bg).sum(axis=2)
    mask = np.zeros((H, W), bool)
    seen = np.zeros((H, W), bool)
    q = deque([(y, x) for x in range(W) for y in (0, H - 1)] + [(y, x) for y in range(H) for x in (0, W - 1)])
    while q:
        y, x = q.popleft()
        if y < 0 or x < 0 or y >= H or x >= W or seen[y, x]:
            continue
        seen[y, x] = True
        if dist[y, x] > 16:
            continue
        mask[y, x] = True
        q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    alpha = Image.fromarray(np.where(mask, 0, 255).astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    out = Image.fromarray(crop.astype("uint8")).convert("RGBA")
    out.putalpha(alpha)
    bb = alpha.point(lambda v: 255 if v > 40 else 0).getbbox()
    if bb:
        p = 6
        out = out.crop((max(0, bb[0] - p), max(0, bb[1] - p), min(W, bb[2] + p), min(H, bb[3] + p)))
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    photos = json.load(open(os.path.join(ROOT, "data", "photos.json")))
    cakes = json.load(open(os.path.join(ROOT, "data", "cakes.json")))
    index = {"photo": {}, "cake": {}}

    for c in cakes:
        src = fetch(LEGACY + c["path"], os.path.join(CACHE, "lareen", c["path"]))
        key = "cake-" + c["code"].lower().replace(" ", "")
        cut = cutout(src)
        cut.save(os.path.join(CACHE, key + ".png"))
        index["cake"][key] = emit(cut, key, widths=[320, 640], quality=82, alpha=True)
    print(len(index["cake"]), "cakes")

    # Composed still lifes from the real cake designs (no stock imagery).
    def compose(key, size, placements, ground):
        W, H = size
        bg = Image.new("RGB", size, ground[0])
        # soft radial light
        grad = Image.radial_gradient("L").resize((W * 2, H * 2)).crop((W // 2, H // 3, W // 2 + W, H // 3 + H))
        light = Image.new("RGB", size, ground[1])
        bg = Image.composite(bg, light, grad)
        for ck, cx, base, height in placements:
            cut = Image.open(os.path.join(CACHE, ck + ".png"))
            sc = height * H / cut.height
            cut = cut.resize((round(cut.width * sc), round(cut.height * sc)), Image.LANCZOS)
            x, y = round(cx * W - cut.width / 2), round(base * H - cut.height)
            shadow = Image.new("RGBA", (cut.width, cut.height // 6), (0, 0, 0, 0))
            sh = Image.new("L", shadow.size, 0)
            from PIL import ImageDraw
            ImageDraw.Draw(sh).ellipse((cut.width * .12, 0, cut.width * .88, shadow.height), fill=70)
            sh = sh.filter(ImageFilter.GaussianBlur(14))
            bg.paste(Image.new("RGB", shadow.size, (70, 40, 52)), (x, y + cut.height - shadow.height // 2), sh)
            bg.paste(cut, (x, y), cut)
        index["photo"][key] = emit(bg, key, widths=[640, 1080, 1600, 2400], quality=80)
    ground = ((250, 246, 246), (228, 210, 205))
    compose("cakes-hero", (2400, 1350), [("cake-ls13", .6, .88, .5), ("cake-ls275", .76, .9, .4), ("cake-ls600", .89, .92, .25)], ((236, 222, 220), (120, 70, 90)))
    compose("cakes-art", (1080, 1350), [("cake-ls275", .5, .8, .52)], ground)
    compose("cake-ls600-still", (1080, 1350), [("cake-ls600", .5, .72, .5)], ground)

    missing = []
    for key, p in photos.items():
      try:
        if p["source"] == "lareen":
            src = fetch(LEGACY + urllib.parse.quote(p["path"]), os.path.join(CACHE, "lareen", p["path"]))
        else:
            name = p["file"].replace("File:", "").replace(" ", "_")
            # Original file on upload.wikimedia.org (path is derived from the MD5 of the name).
            h = __import__("hashlib").md5(name.encode()).hexdigest()
            url = f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{urllib.parse.quote(name)}"
            src = fetch(url, os.path.join(CACHE, "commons", name))
        im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        if p.get("crop"):  # [left, top, right, bottom] as fractions
            W, H = im.size
            l, t, r, b = p["crop"]
            im = im.crop((round(l * W), round(t * H), round(r * W), round(b * H)))
        if p.get("extend_left"):  # widen the plain background so the subject sits right of centre
            W, H = im.size
            add = round(W * p["extend_left"])
            sw = round(W * p.get("clean", .14))  # a strip of the left edge that is background only
            strip = im.crop((0, 0, sw, H))
            canvas = Image.new("RGB", (W + add, H))
            x, flip = add, True
            while x > 0:
                piece = ImageOps.mirror(strip) if flip else strip
                canvas.paste(piece, (x - sw, 0)); x -= sw; flip = not flip
            canvas.paste(im, (add, 0))
            mask = Image.linear_gradient("L").rotate(90, expand=True).resize((120, H))  # soften each seam
            for sx in range(add, 0, -sw):
                seam = canvas.crop((sx - 60, 0, sx + 60, H)).filter(ImageFilter.GaussianBlur(10))
                canvas.paste(seam, (sx - 60, 0))
            im = canvas
        if p.get("grade") == "bw":
            im = ImageOps.grayscale(im).convert("RGB")
        index["photo"][key] = emit(im, key, quality=p.get("q", 76))
        print("photo", key, index["photo"][key]["sizes"], flush=True)
      except Unavailable as e:
        missing.append(key)
        print("SKIPPED", key, e, flush=True)

    # logo (upscaled from the original PNG) and icons
    logo = Image.open(fetch(LEGACY + "images/Logo.png", os.path.join(CACHE, "lareen", "images/Logo.png"))).convert("RGBA")
    logo.resize((logo.width * 2, logo.height * 2), Image.LANCZOS).save(os.path.join(OUT, "logo-lareen.png"))
    from PIL import ImageDraw, ImageFont
    def icon(n, path):
        im = Image.new("RGBA", (n, n), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
        dr.ellipse((0, 0, n - 1, n - 1), fill=(111, 63, 82))
        w = max(1, n // 24); dr.ellipse((n * .07, n * .07, n * .93, n * .93), outline=(213, 129, 171), width=w)
        try: f = ImageFont.truetype("DejaVuSerif-Italic.ttf", int(n * .38))
        except OSError: f = ImageFont.load_default()
        dr.text((n / 2, n / 2), "LS", font=f, fill=(250, 246, 246), anchor="mm")
        im.save(os.path.join(OUT, path))
    icon(32, "favicon-32.png"); icon(180, "apple-touch-icon.png"); icon(512, "icon-512.png")

    # social sharing image
    og = os.path.join(OUT, "og-lareen.jpg")
    hero = photos.get("hero")
    if hero:
        big = max(index["photo"]["hero"]["sizes"])
        ImageOps.fit(Image.open(os.path.join(OUT, f"hero-{big}.webp")).convert("RGB"), (1200, 630), centering=(.7, .5)).save(og, quality=84)

    with open(os.path.join(ROOT, "data", "images.json"), "w") as fh:
        json.dump(index, fh, indent=1)
    if missing:
        print(f"{len(missing)} photos not downloaded yet (re-run later): {', '.join(missing)}")


if __name__ == "__main__":
    main()
