"""Cut the Nest for Lives wordmark out of its white JPEG background (media/src/nest-logo.jpeg)
into transparent forest (original colours) and ivory versions for light/dark headers."""
import os
from PIL import Image, ImageOps
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im = Image.open(os.path.join(ROOT, "media/src/nest-logo.jpeg")).convert("RGB")
alpha = ImageOps.invert(ImageOps.grayscale(im)).point(lambda v: 0 if v < 18 else min(255, int((v - 18) * 1.35)))
l, t, r, b = alpha.getbbox(); box = (l - 10, t - 10, r + 10, b + 10)
a, src = alpha.crop(box), im.crop(box)
for name, col in (("logo-forest", None), ("logo-ivory", (249, 246, 240))):
    out = (src if col is None else Image.new("RGB", a.size, col)).convert("RGBA"); out.putalpha(a)
    out = out.resize((340, round(a.height * 340 / a.width)), Image.LANCZOS)
    out.save(os.path.join(ROOT, f"site/assets/img/{name}.png"), optimize=True)
    out.save(os.path.join(ROOT, f"site/assets/img/{name}.webp"), quality=88)
