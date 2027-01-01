"""Voice-over for the Three by Eva story film.

Kokoro TTS (kokoro-onnx), a blend of a warm voice (af_heart) with a slightly
breathy one (af_bella), at 0.88 speed. Each line is a whole thought spoken in
one breath (one synthesis call), so the intonation carries through commas and
full stops instead of restarting. Lines get soft fades and keep their natural
decay, and the track gets a small room so nothing ends bone-dry. Each line is
placed at its cue from timeline.js, then the whole track goes through:
high-pass -> warmth -> presence -> de-ess -> gentle compression -> room.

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
SPEED = 0.88
k = Kokoro(str(model_dir / "model.onnx"), str(model_dir / "voices.npz"))
voice = 0.62 * k.get_voice_style("af_heart") + 0.38 * k.get_voice_style("af_bella")


def say(text):
    s, sr = k.create(text, voice=voice, speed=SPEED, lang="en-us")  # one breath: no stitching
    assert sr == SR_TTS
    idx = np.where(np.abs(s) > 0.002)[0]
    s = s[max(idx[0] - 480, 0): idx[-1] + int(0.35 * SR_TTS)] if len(idx) else s
    s = resample_poly(s, 2, 1).astype(np.float32)
    fi, fo = int(0.025 * SR), int(0.22 * SR)  # raised-cosine fades: no clicks, no chopped tails
    s[:fi] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, fi))
    s[-fo:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, fo))
    return s


def room(x, sec=0.9, wet=0.10):
    """Small synthetic room: decaying filtered noise, convolved."""
    from scipy.signal import fftconvolve
    rng = np.random.default_rng(7); n = int(sec * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * sec / 6.5))
    ir = sosfilt(butter(2, [300, 6000], "bandpass", fs=SR, output="sos"), ir); ir /= np.sqrt(np.sum(ir ** 2))
    y = fftconvolve(x, ir)[: len(x)]
    return x + wet * y / (np.max(np.abs(y)) + 1e-9) * np.max(np.abs(x))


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
    x = room(x * g)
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
