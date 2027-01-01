"""Assemble the 10 s teaser picture from frames of the 60 s vertical film (30 fps)."""
import os, shutil, sys
src, dst = sys.argv[1], sys.argv[2]
FPS = 30
# (source start s, source end s, label)
CUTS = [
    (26.20, 26.70, "Ma'moul"), (27.20, 27.70, "Ka'ak"), (28.20, 28.70, "Knafeh"),
    (30.00, 32.00, "Maqloubeh"), (32.00, 33.00, "Vine leaves"),
    (46.60, 49.50, "Made to be shared (mostly)"),
    (57.20, 59.80, "End card"),
]
n = 0
for a, b, label in CUTS:
    for f in range(round(a * FPS), round(b * FPS)):
        shutil.copyfile(os.path.join(src, f"f{f:05d}.jpg"), os.path.join(dst, f"t{n:05d}.jpg"))
        n += 1
    print(f"{label:28s} -> ends at {n / FPS:5.2f}s")
print("frames", n, "=", n / FPS, "s")
