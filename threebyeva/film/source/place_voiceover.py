import sys, numpy as np, soundfile as sf
take, sr = sf.read(sys.argv[1], dtype="float32")
# Find where speech really ends at the tail.
env = np.abs(take); idx = np.where(env > 0.02)[0]; print("last speech at", round(idx[-1] / sr, 2), "s of", round(len(take) / sr, 2))
# (source start, source end, cue in film, label)
CLIPS = [
    (0.00, 2.26, 0.4, "Every good story starts somewhere."), (2.83, 4.97, 3.3, "Ours starts with three things."),
    (5.45, 6.07, 6.8, "Flour."), (6.50, 7.01, 8.1, "Water."), (7.40, 7.95, 9.4, "Salt."),
    (8.34, 12.15, 11.6, "Oh, and time. Sourdough doesn't do rush hour."),
    (12.74, 14.32, 15.6, "Then there are the other three."), (14.88, 16.94, 17.6, "A mother… and her two daughters."),
    (17.47, 20.45, 21.6, "And one table, where it all comes together."),
    (20.96, 21.68, 26.2, "Ma'moul"), (22.06, 22.93, 27.15, "Ka'ak"), (22.93, 23.54, 28.2, "Knafeh"), (23.83, 24.90, 29.05, "Feta brûlée"),
    (25.15, 28.35, 30.32, "Maqloubeh. Yes… we flip the whole pot."),
    (28.90, 31.41, 33.72, "These are recipes from our grandmother's kitchen."), (31.88, 34.42, 36.5, "Some things, you simply don't change."),
    (34.90, 36.89, 39.7, "Come and learn them, at our table."), (37.33, 39.25, 42.1, "A little mess is part of the lesson."),
    (39.70, 42.06, 45.7, "Everything here is made to be shared."), (42.51, 43.80, 48.3, "Well… mostly."),
    (44.22, 46.49, 51.6, "Because there's always room at our table."), (46.93, 48.58, 54.2, "Maybe not for leftovers, though."),
    (49.16, 50.66, 56.5, "Three by… Eva."), (51.13, None, 58.15, "Let the story unfold."),
]
out = np.zeros(int(60.0 * sr), dtype=np.float32)
prev_end = 0
for a, b, at, label in CLIPS:
    b = b if b is not None else (idx[-1] / sr + 0.25)
    s0, s1 = max(int((a - 0.03) * sr), 0), min(int((b + 0.12) * sr), len(take))
    clip = take[s0:s1].copy()
    fi, fo = int(0.012 * sr), int(0.06 * sr)
    clip[:fi] *= np.linspace(0, 1, fi); clip[-fo:] *= np.linspace(1, 0, fo)
    o0 = int(at * sr); o1 = min(o0 + len(clip), len(out))
    out[o0:o1] += clip[: o1 - o0]
    flag = "  OVERLAP" if o0 < prev_end else ""
    print(f"{at:5.2f}–{o1 / sr:5.2f}s  {label}{flag}"); prev_end = o1
sf.write(sys.argv[2], out, sr)
