"""Mixes the score and the voice-over.

  python3 mix.py

Reads build/score.wav and build/voiceover.wav (both from timeline.js timing),
ducks the music about 9 dB under the voice with a slow, breathing gain
(150 ms in, 900 ms out, smoothed so it never pumps between words),
and writes two masters at -14 LUFS integrated with peaks kept under -1 dBFS:

  build/story-mix.wav         voice + music
  build/story-music-only.wav  music alone

Then prints the loudness and true-ish peak of each, plus the level inside
each breath (the quiet gap before a hit: reverb tail and swell only).
"""
import json, re, pathlib
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import resample_poly, lfilter

HERE = pathlib.Path(__file__).parent
BUILD = HERE / "build"
T = json.loads(re.sub(r"^[\s\S]*?window\.TIMELINE\s*=\s*", "", (HERE / "timeline.js").read_text()).strip().rstrip(";"))
SR = 48000
DUCK_DB = 9.0
TARGET = -14.0
CEIL_DB = -1.0


def envelope(x, attack, release):
    """Peak follower with separate attack and release (seconds)."""
    a, r = np.exp(-1 / (attack * SR)), np.exp(-1 / (release * SR))
    env = np.zeros_like(x)
    e = 0.0
    for i, v in enumerate(np.abs(x)):
        c = a if v > e else r
        e = c * e + (1 - c) * v
        env[i] = e
    return env


def limit(x, ceil_db):
    """Look-ahead brickwall limiter, measured on 4x oversampled peaks."""
    ceil = 10 ** (ceil_db / 20)
    peak = np.abs(resample_poly(x, 4, 1, axis=0)).max(axis=1).reshape(-1, 4).max(axis=1)[: len(x)]
    gain = np.minimum(1.0, ceil / np.maximum(peak, 1e-9))
    look = int(0.005 * SR)  # 5 ms look-ahead: the gain drops before the peak arrives
    g = np.minimum.accumulate(np.lib.stride_tricks.sliding_window_view(np.pad(gain, (0, look), constant_values=1), look + 1)[:, ::-1], axis=1)[:, -1]
    rel = np.exp(-1 / (0.08 * SR))
    out, cur = np.empty_like(g), 1.0
    for i, v in enumerate(g):
        cur = v if v < cur else rel * cur + (1 - rel) * v
        out[i] = cur
    return x * out[:, None]


def true_peak_db(x):
    return 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max() + 1e-12)


def master(x, meter):
    for _ in range(4):  # normalise, limit, re-measure: converges in a pass or two
        x = x * 10 ** ((TARGET - meter.integrated_loudness(x)) / 20)
        x = limit(x, CEIL_DB - 0.2)
    return x


music, sr1 = sf.read(BUILD / "score.wav")
voice, sr2 = sf.read(BUILD / "voiceover.wav")
assert sr1 == sr2 == SR
n = min(len(music), len(voice))
music, voice = music[:n], voice[:n]

# Sidechain: how much the voice is speaking, 0..1, smoothed with the attack/release asked for.
env = envelope(voice, 0.150, 0.900)
active = np.clip(env / (0.08 * env.max()), 0, 1) ** 0.7  # a slow, held duck over each whole line
duck_db = DUCK_DB * active
a = np.exp(-1 / (0.12 * SR))  # extra one-pole smoothing on the gain curve itself
duck_db = lfilter([1 - a], [1, -a], duck_db)
gain = 10 ** (-duck_db / 20)
ducked = music * gain[:, None]

meter = pyln.Meter(SR)
vstereo = np.stack([voice, voice], 1)
# Sit the voice ~6 LU above the ducked bed before mastering.
vstereo *= 10 ** ((meter.integrated_loudness(ducked) + 6 - meter.integrated_loudness(vstereo)) / 20)
mix = master(ducked + vstereo, meter)
solo = master(music.copy(), meter)

sf.write(BUILD / "story-mix.wav", mix.astype(np.float32), SR, subtype="PCM_24")
sf.write(BUILD / "story-music-only.wav", solo.astype(np.float32), SR, subtype="PCM_24")

for name, x in [("story-mix.wav", mix), ("story-music-only.wav", solo)]:
    print(f"{name:24s} {meter.integrated_loudness(x):6.2f} LUFS   peak {true_peak_db(x):6.2f} dBTP")
print(f"duck: {DUCK_DB} dB under voice, 150 ms in / 900 ms out, smoothed")
for d in T["drops"]:
    a, b = int((d["start"] + 0.2) * SR), int(d["hit"] * SR) - 24
    lvl = 20 * np.log10(np.abs(mix[a:b]).max() + 1e-12)
    print(f"breath {d['start']:5.2f}-{d['hit']:5.2f}s  peak {lvl:7.1f} dBFS (reverb tail + swell)")
