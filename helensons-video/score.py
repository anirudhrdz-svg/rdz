"""Original ambient score for the Helen & Sons film, synthesised from scratch.

Usage: python3 score.py out.wav
Cues are aligned to the scene timings in index.html.
"""
import sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
DUR = 53.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env_window(a, b, fade_in=1.8, fade_out=1.8):
    e = np.clip((t - a) / fade_in, 0, 1) * np.clip((b - t) / fade_out, 0, 1)
    return np.sin(e * np.pi / 2) ** 2


def pad_voice(freq, detune=0.07):
    out = np.zeros(N)
    for d in (-detune, 0.0, detune):
        f = freq * 2 ** (d / 12)
        ph = rng.uniform(0, 2 * np.pi)
        for h, amp in ((1, 1.0), (2, 0.35), (3, 0.18), (4, 0.08)):
            out += amp * np.sin(2 * np.pi * f * h * t + ph * h)
    return out / 3


# Chord plan (midi notes) aligned to scenes
D, B, G, A, E = 50, 47, 43, 45, 52
chords = [
    (0.0, 9.6, [38, 45, 54, 57, 61, 64]),      # Dmaj9  - opening / "Yours."
    (8.6, 15.6, [35, 42, 50, 54, 57, 61]),     # Bm9    - the questions
    (14.6, 27.6, [31, 38, 47, 54, 57, 62]),    # Gmaj7(9) - we make it simple / paths
    (26.6, 34.6, [33, 40, 49, 52, 57, 59]),    # Asus/add9 - the journey
    (33.6, 41.6, [35, 42, 50, 54, 57, 62]),    # Bm(add11) - proof
    (40.6, 46.6, [31, 38, 47, 50, 54, 59]),    # Gmaj7  - ambition
    (45.6, 53.0, [38, 45, 50, 54, 57, 64]),    # Dadd9  - resolve on brand
]

pad = np.zeros(N)
for a, b, notes in chords:
    w = env_window(a, b, 2.2, 2.2 if b < DUR else 3.5)
    for i, m in enumerate(notes):
        level = 0.45 if i == 0 else 0.6
        pad += w * level * pad_voice(midi(m))
# slow filter movement: blend dark and bright versions
dark = sosfilt(butter(2, 700, fs=SR, output="sos"), pad)
bright = sosfilt(butter(2, 2600, fs=SR, output="sos"), pad)
open_amt = np.clip((t - 14) / 6, 0, 1) * 0.6 + np.clip((t - 41) / 3, 0, 1) * 0.4
pad = dark * (1 - open_amt) + bright * open_amt
pad *= 0.12

# Sub swells and soft impacts on scene changes
cuts = [5.5, 9.0, 15.0, 19.0, 27.0, 34.0, 41.0, 46.0]
impact = np.zeros(N)
for c in cuts:
    # reverse swell leading in
    sw = np.clip((t - (c - 1.6)) / 1.6, 0, 1) * (t < c)
    noise = sosfilt(butter(2, [300, 4000], btype="band", fs=SR, output="sos"), rng.standard_normal(N))
    impact += 0.018 * (sw ** 3) * noise
    # sub hit
    dt = t - c
    m = dt >= 0
    hit = np.zeros(N)
    hit[m] = np.sin(2 * np.pi * (46 * dt[m] + 18 * (1 - np.exp(-dt[m] * 18)) / 18)) * np.exp(-dt[m] * 2.6)
    impact += 0.14 * hit

# Bell arpeggio from "We make it simple." onward (~96 bpm eighths, sparse)
bells = np.zeros(N)
step = 60 / 96 / 2
pattern = [0, 2, 4, 3, 5, 4, 2, 3]
for a, b, notes in chords[2:]:
    tones = [n + 24 for n in notes[2:]]
    k = 0
    x = max(a + 1.0, 15.2)
    while x < b - 1.0 and x < 52.0:
        if rng.random() < 0.72:
            f = midi(tones[pattern[k % len(pattern)] % len(tones)])
            dt = t - x
            m = (dt >= 0) & (dt < 3.0)
            vel = 0.5 + 0.5 * rng.random()
            bells[m] += vel * (np.sin(2 * np.pi * f * dt[m]) + 0.25 * np.sin(2 * np.pi * f * 2.76 * dt[m]) * np.exp(-dt[m] * 6)) * np.exp(-dt[m] * 2.2)
        k += 1
        x += step
bells *= 0.035 * np.clip((t - 15) / 4, 0, 1) * (1 - 0.6 * ((t > 41) & (t < 46)))


# Ticks when timeline nodes light up (mirrors index.html timing)
def in_out_cubic(p):
    return 4 * p ** 3 if p < 0.5 else 1 - (-2 * p + 2) ** 3 / 2


def inv(y):
    lo, hi = 0.0, 1.0
    for _ in range(40):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if in_out_cubic(mid) < y else (lo, mid)
    return (lo + hi) / 2


ticks = np.zeros(N)
for i in range(5):
    x = 28.6 + 4.0 * inv(i / 4)
    dt = t - x
    m = (dt >= 0) & (dt < 0.6)
    f = midi(74 + [0, 2, 4, 7, 9][i])
    ticks[m] += np.sin(2 * np.pi * f * dt[m]) * np.exp(-dt[m] * 9)
# counter shimmer on stats
for i in range(4):
    x = 34.6 + i * 0.35
    dt = t - x
    m = (dt >= 0) & (dt < 0.8)
    ticks[m] += 0.6 * np.sin(2 * np.pi * midi(81 + [0, 2, 4, 9][i]) * dt[m]) * np.exp(-dt[m] * 7)
ticks *= 0.06

dry = pad + impact + bells + ticks
# tame the low end for small speakers
dry = sosfilt(butter(2, 45, btype="high", fs=SR, output="sos"), dry)
low = sosfilt(butter(2, 160, fs=SR, output="sos"), dry)
dry = dry - 0.45 * low

# Simple stereo convolution reverb
ir_len = int(SR * 3.2)
ir_t = np.arange(ir_len) / SR
irL = rng.standard_normal(ir_len) * np.exp(-ir_t * 2.1)
irR = rng.standard_normal(ir_len) * np.exp(-ir_t * 2.1)
irL = sosfilt(butter(1, 5000, fs=SR, output="sos"), irL)
irR = sosfilt(butter(1, 5000, fs=SR, output="sos"), irR)
irL /= np.sqrt(np.sum(irL ** 2)); irR /= np.sqrt(np.sum(irR ** 2))
wetL = fftconvolve(dry, irL)[:N]
wetR = fftconvolve(dry, irR)[:N]
L = 0.72 * dry + 0.5 * wetL
R = 0.72 * dry + 0.5 * wetR
# gentle width on bells
L += 0.3 * np.roll(bells, 240); R += 0.3 * bells

st = np.stack([L, R], axis=1)
st *= np.clip(t / 0.8, 0, 1)[:, None] * np.clip((DUR - t) / 2.0, 0, 1)[:, None]
st = np.tanh(st * 1.4) / 1.4
st /= np.max(np.abs(st)) / 0.89

import wave
pcm = (st * 32767).astype("<i2")
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", sys.argv[1])
