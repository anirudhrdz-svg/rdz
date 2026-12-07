"""Voice-over for the Three by Eva story film.

Kokoro TTS (kokoro-onnx), a blend of a warm voice (af_heart) with a slightly
breathy one (af_bella), at 0.86 speed with longer pauses between phrases.
Each line is placed at its cue from timeline.js, then the whole track goes
through: high-pass -> warmth -> presence -> de-ess -> gentle compression.

  python3 voiceover.py <kokoro-model-dir> [out.wav]

The model dir holds model.onnx and voices.npz (kokoro-onnx v1.0 files).
Prints each line's start and end time and fails if a line runs into a
silence drop, the end of its scene or the next line.
"""
import json, re, sys, pathlib
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from kokoro_onnx import Kokoro

HERE = pathlib.Path(__file__).parent
T = json.loads(re.sub(r"^.*?window\.TIMELINE\s*=\s*", "", (HERE / "timeline.js").read_text(), flags=re.S).rstrip().rstrip(";"))
model_dir = pathlib.Path(sys.argv[1])
out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else HERE / "build" / "voiceover.wav"
out.parent.mkdir(parents=True, exist_ok=True)

SR_TTS, SR = 24000, 48000
SPEED, PAUSE = 0.86, 0.32          # pause added between sentences inside a line
k = Kokoro(str(model_dir / "model.onnx"), str(model_dir / "voices.npz"))
voice = 0.62 * k.get_voice_style("af_heart") + 0.38 * k.get_voice_style("af_bella")


def say(text):
    parts = [p for p in re.split(r"(?<=[.!?])\s+", text) if p]
    out_ = []
    for i, p in enumerate(parts):
        s, sr = k.create(p, voice=voice, speed=SPEED, lang="en-us")
        assert sr == SR_TTS
        idx = np.where(np.abs(s) > 0.008)[0]
        s = s[max(idx[0] - 200, 0): idx[-1] + 1800] if len(idx) else s
        out_.append(s)
        if i < len(parts) - 1:
            out_.append(np.zeros(int(PAUSE * SR_TTS), dtype=np.float32))
    return resample_poly(np.concatenate(out_), 2, 1).astype(np.float32)


# --- processing chain -------------------------------------------------------
def biquad_peak(f0, gain_db, q, sr=SR):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f0 / sr; al = np.sin(w) / (2 * q)
    b = np.array([1 + al * A, -2 * np.cos(w), 1 - al * A]); a = np.array([1 + al / A, -2 * np.cos(w), 1 - al / A])
    return np.concatenate([b / a[0], a / a[0]])[None, :]


def biquad_lowshelf(f0, gain_db, sr=SR):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f0 / sr; al = np.sin(w) / 2 * np.sqrt(2); c = np.cos(w)
    b = np.array([A * ((A + 1) - (A - 1) * c + 2 * np.sqrt(A) * al), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - 2 * np.sqrt(A) * al)])
    a = np.array([(A + 1) + (A - 1) * c + 2 * np.sqrt(A) * al, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - 2 * np.sqrt(A) * al])
    return np.concatenate([b / a[0], a / a[0]])[None, :]


def envelope(x, attack, release, sr=SR):
    env = np.zeros_like(x); e = 0.0
    ga, gr = np.exp(-1 / (attack * sr)), np.exp(-1 / (release * sr))
    ax = np.abs(x)
    for i in range(len(x)):
        g = ga if ax[i] > e else gr
        e = g * e + (1 - g) * ax[i]; env[i] = e
    return env


def chain(x):
    x = sosfilt(butter(4, 85, "highpass", fs=SR, output="sos"), x)          # high-pass
    x = sosfilt(biquad_lowshelf(220, 2.0), x)                                 # warmth
    x = sosfilt(biquad_peak(3800, 2.5, 0.9), x)                               # presence
    # de-ess: compress only the 5.5-9 kHz band when it gets loud
    band = sosfilt(butter(2, [5500, 9000], "bandpass", fs=SR, output="sos"), x)
    env = envelope(band, 0.001, 0.04)
    thr = np.percentile(env[env > 1e-4], 90) if np.any(env > 1e-4) else 1
    gain = np.where(env > thr, (thr / np.maximum(env, 1e-9)) ** 0.6, 1.0)
    x = x - band * (1 - gain)
    # gentle compression: 2.5:1 above -20 dBFS (relative to peak)
    x = x / (np.max(np.abs(x)) + 1e-9)
    env = envelope(x, 0.005, 0.12)
    thr = 10 ** (-20 / 20)
    g = np.where(env > thr, (thr / np.maximum(env, 1e-9)) ** (1 - 1 / 2.5), 1.0)
    x = x * g
    return (x / np.max(np.abs(x)) * 10 ** (-3 / 20)).astype(np.float32)


# --- place lines --------------------------------------------------------------
track = np.zeros(int(T["duration"] * SR), dtype=np.float32)
scenes = {s["id"]: s for s in T["scenes"]}
problems, rows = [], []
for i, line in enumerate(T["voice"]):
    s = say(line["text"])
    a = int(line["t"] * SR); b = a + len(s)
    track[a:b] += s[: len(track) - a]
    start, end = line["t"], line["t"] + len(s) / SR
    nxt = T["voice"][i + 1]["t"] if i + 1 < len(T["voice"]) else T["duration"]
    limit = min(scenes[line["scene"]]["end"], nxt)
    for d in T["drops"]:
        if start < d["hit"] and end > d["start"]:
            problems.append(f"'{line['text']}' crosses the silence drop at {d['start']}s")
    if end > limit:
        problems.append(f"'{line['text']}' ends at {end:.2f}s, after {limit:.2f}s")
    rows.append((start, end, line["scene"], line["text"]))

track = chain(track)
sf.write(out, track, SR, subtype="PCM_24")
print(f"{'start':>6} {'end':>6}  scene     line")
for a, b, sc, tx in rows:
    print(f"{a:6.2f} {b:6.2f}  {sc:<9} {tx}")
if problems:
    print("\nPROBLEMS:\n  " + "\n  ".join(problems)); sys.exit(1)
print(f"\nAll {len(rows)} lines fit their scenes and stay clear of the drops -> {out}")
