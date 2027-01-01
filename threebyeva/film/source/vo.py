import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
d, voice, lang, out = sys.argv[1:5]
SCRIPT = [
    (0.4, "Every good story starts somewhere."), (3.3, "Ours starts with three things."),
    (6.8, "Flour."), (8.1, "Water."), (9.4, "Salt."),
    (11.8, "Oh, and time. Sourdough doesn't do rush hour."),
    (15.6, "Then there are the other three."), (17.6, "A mother, and her two daughters."),
    (21.6, "And one table, where it all comes together."),
    (26.25, "Mah-mool."), (27.25, "Kahk."), (28.25, "Kuh-nah-feh."), (29.2, "Feta brulay."),
    (30.25, "Mak-loo-bah. Yes, we flip the whole pot."),
    (33.5, "These are recipes from our grandmother's kitchen."), (36.6, "Some things, you simply don't change."),
    (39.7, "Come and learn them, at our table."), (42.1, "A little mess is part of the lesson."),
    (45.7, "Everything here is made to be shared."), (48.3, "Well... mostly."),
    (51.6, "Because there's always room at our table."), (54.2, "Maybe not for leftovers, though."),
    (57.0, "Three by Eva."), (58.4, "Let the story unfold."),
]
k = Kokoro(f"{d}/model.onnx", f"{d}/voices.npz")
SR = 24000
track = np.zeros(int(SR * 60.0), dtype=np.float32)
report = []
for i, (at, text) in enumerate(SCRIPT):
    s, sr = k.create(text, voice=voice, speed=0.95, lang=lang)
    assert sr == SR
    # Trim leading/trailing near-silence so lines land exactly on cue.
    idx = np.where(np.abs(s) > 0.01)[0]
    s = s[max(idx[0] - 240, 0): idx[-1] + 2400] if len(idx) else s
    start = int(at * SR)
    end = min(start + len(s), len(track))
    track[start:end] += s[: end - start]
    nxt = SCRIPT[i + 1][0] if i + 1 < len(SCRIPT) else 60.0
    report.append((at, round(len(s) / SR, 2), round(nxt - at - len(s) / SR, 2), text))
peak = np.max(np.abs(track))
track = track / peak * 0.89  # about -1 dBFS peak
sf.write(out, track, SR)
for r in report: print(f"{r[0]:5.1f}s  {r[1]:4.2f}s long  {r[2]:+5.2f}s gap  {r[3]}")
