"""Cut the logo into two ivory masks for the end card: the 'Nest' lettering (emblem) and 'FOR LIVES' (wordmark).
Source: ../nestforlives/media/src/nest-logo.jpeg (the brand's own logo file)."""
import base64, io, json, os
from PIL import Image, ImageOps
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
im = Image.open(os.path.join(HERE, "../nestforlives/media/src/nest-logo.jpeg")).convert("RGB")
# hard floor removes JPEG noise (it showed as faint lines at the crop edges); a steeper curve keeps strokes solid
alpha = ImageOps.invert(ImageOps.grayscale(im)).point(lambda v: 0 if v < 40 else min(255, int((v - 40) * 1.6)))
a = np.array(alpha)
rows = np.where((a > 20).sum(1) > 0)[0]
# split at the widest empty band between the lettering and the small caps line
gaps = [r for r in range(rows.min(), rows.max()) if (a[r] > 20).sum() == 0]
band = max((list(g) for g in np.split(np.array(gaps), np.where(np.diff(gaps) != 1)[0] + 1)), key=len)
cut = (band[0] + band[-1]) // 2
out = {}
for name, (t, b) in {"emblem": (0, cut), "wordmark": (cut, a.shape[0])}.items():
    part = alpha.crop((0, t, a.shape[1], b)); box = part.getbbox(); part = part.crop(box)
    part = ImageOps.expand(part, 12, fill=0)   # transparent margin: masks sample nothing at the element's edges
    img = Image.new("RGBA", part.size, (249, 246, 240, 255)); img.putalpha(part)
    img.save(os.path.join(HERE, f"assets/logo-{name}.png"))
    buf = io.BytesIO(); img.save(buf, "PNG", optimize=True)
    out[name] = {"w": part.width, "h": part.height, "uri": "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()}
    print(name, part.size)
with open(os.path.join(HERE, "assets/logo.js"), "w") as f:
    f.write("window.LOGO = " + json.dumps(out) + ";\n")
