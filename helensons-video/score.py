"""Original score for the Helen & Sons film, in the spirit of an Apple ad:
minimal piano, a soft electronic pulse that builds, hard drops to silence
before key lines, and sound design locked to the picture.

Usage: python3 score.py out.wav
All cue times match index.html.
"""
import sys
import wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
DUR = 53.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(11)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, f, o=2):
    return sosfilt(butter(o, f, fs=SR, output="sos"), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, btype="high", fs=SR, output="sos"), x)


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], btype="band", fs=SR, output="sos"), x)


def place(buf, start, sig, gain=1.0):
    i = int(round(start * SR))
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += gain * sig[: j - i]


def seg_t(d):
    return np.arange(int(d * SR)) / SR


# ---------------------------------------------------------------- instruments
def piano(m, dur=4.0, vel=1.0):
    f = midi(m)
    tt = seg_t(dur)
    out = np.zeros_like(tt)
    B = 0.0004  # slight inharmonicity
    for h in range(1, 9):
        fh = f * h * np.sqrt(1 + B * h * h)
        if fh > 16000:
            break
        amp = (1.0 / h ** 1.25) * (0.6 + 0.4 * vel)
        dec = (0.9 + 0.5 * h) * (1 + (m - 60) / 60)
        out += amp * np.sin(2 * np.pi * fh * tt + rng.uniform(0, 6.28)) * np.exp(-tt * dec)
    # two-stage decay: quick drop then long sustain
    out *= 0.55 * np.exp(-tt * 3.5) + 0.45 * np.exp(-tt * 0.55)
    hammer = bp(rng.standard_normal(len(tt)), 800, 5000) * np.exp(-tt * 120) * 0.15
    out += hammer
    out *= np.clip(tt / 0.003, 0, 1)
    out[-2400:] *= np.linspace(1, 0, 2400)
    return out * vel


def pluck(m, vel=1.0):
    f = midi(m)
    tt = seg_t(0.9)
    x = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) + 0.12 * np.sin(6 * np.pi * f * tt)) * np.exp(-tt * 9)
    x *= np.clip(tt / 0.002, 0, 1)
    return lp(x, 3500) * vel


def kick(vel=1.0):
    tt = seg_t(0.6)
    freq = 46 + 80 * np.exp(-tt * 28)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    x = np.sin(ph) * np.exp(-tt * 7.5)
    x += 0.15 * lp(rng.standard_normal(len(tt)), 2000) * np.exp(-tt * 90)
    return x * vel


def snap(vel=1.0):
    tt = seg_t(0.25)
    x = bp(rng.standard_normal(len(tt)), 1200, 4200) * (np.exp(-tt * 38) + 0.4 * np.exp(-(tt - 0.008).clip(0) * 60) * (tt > 0.008))
    return x * vel


def hat(vel=1.0):
    tt = seg_t(0.08)
    return lp(hp(rng.standard_normal(len(tt)), 7000), 11000) * np.exp(-tt * 70) * vel


def sub_boom(vel=1.0, dur=3.0):
    tt = seg_t(dur)
    freq = 38 + 30 * np.exp(-tt * 6)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    x = np.sin(ph) * np.exp(-tt * 1.4)
    x += 0.25 * lp(rng.standard_normal(len(tt)), 300) * np.exp(-tt * 5)
    return x * np.clip(tt / 0.004, 0, 1) * vel


def swell(dur, lo=200, hi=8000, curve=2.5):
    """Filtered-noise riser that peaks at its end."""
    tt = seg_t(dur)
    n = rng.standard_normal(len(tt))
    out = np.zeros_like(tt)
    chunk = int(0.04 * SR)
    for k in range(0, len(tt), chunk):
        p = k / len(tt)
        fc = lo * (hi / lo) ** p
        blk = n[max(0, k - 2048):k + chunk]
        f = bp(blk, fc * 0.6, min(fc * 1.6, 20000))
        out[k:k + chunk] = f[-len(out[k:k + chunk]):]
    return out * (tt / dur) ** curve


def whoosh(dur=0.9):
    return swell(dur, 300, 6000, 2.0)


def shimmer(notes, dur=3.0, vel=1.0):
    tt = seg_t(dur)
    out = np.zeros_like(tt)
    for k, m in enumerate(notes):
        f = midi(m)
        out += np.sin(2 * np.pi * f * tt + k) * np.exp(-tt * 1.2) * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + k) * tt))
    return out * np.clip(tt / 0.6, 0, 1) * vel / len(notes)


def pad_chord(notes, dur, attack=1.5, release=1.5):
    tt = seg_t(dur)
    out = np.zeros_like(tt)
    for m in notes:
        for d in (-0.06, 0.06):
            f = midi(m) * 2 ** (d / 12)
            out += np.sin(2 * np.pi * f * tt + rng.uniform(0, 6.28)) + 0.25 * np.sin(4 * np.pi * f * tt)
    env = np.clip(tt / attack, 0, 1) * np.clip((dur - tt) / release, 0, 1)
    return lp(out * env, 1800) / (2 * len(notes))


# ---------------------------------------------------------------- buses
music = np.zeros(N)   # gets mute "drops"
accent = np.zeros(N)  # hits that land right after a drop
drums = np.zeros(N)
sfx = np.zeros(N)

D9 = [50, 57, 62, 64, 66, 69]

# 0 – 5.3  : solo piano, very sparse, intimate
place(music, 0.0, pad_chord([38, 50, 57, 64], 5.6, 2.5, 1.0), 0.35)
for when, m, v in [(0.45, 62, 0.7), (0.47, 50, 0.45), (1.75, 66, 0.55), (2.45, 64, 0.6), (3.2, 69, 0.5), (3.95, 57, 0.4), (3.97, 66, 0.45)]:
    place(music, when, piano(m, 4.5, v), 0.5)

# 5.95 "Yours." : silence, then a single low hit and a warm chord
place(accent, 5.95, sub_boom(0.9, 3.0), 0.55)
for k, m in enumerate([38, 50, 57, 66, 69, 76]):
    place(accent, 5.95 + k * 0.012, piano(m, 5.0, 0.75), 0.42)
place(accent, 6.1, shimmer([81, 85, 88], 3.2, 1), 0.05)

# 9 – 15 : the questions. Ticking pulse that tightens, uneasy pad, riser
place(sfx, 8.35, whoosh(0.7), 0.08)
place(music, 9.0, pad_chord([35, 47, 54, 61, 62], 6.2, 1.2, 0.2), 0.42)
x = 9.4
k = 0
while x < 14.95:
    p = (x - 9.4) / 5.55
    step = 0.3 - 0.15 * p            # eighth notes accelerating to sixteenths
    place(drums, x, hat(0.35 + 0.65 * p), 0.09 + 0.06 * (k % 2 == 0))
    if k % 4 == 0:
        place(drums, x, pluck(71 if k % 8 else 66, 0.5), 0.12 + 0.12 * p)
    x += step
    k += 1
place(music, 12.6, swell(2.38, 200, 9000, 3.0), 0.09)
place(music, 13.1, sub_boom(0.4, 1.5)[::-1][: int(1.85 * SR)], 0.18)  # reverse sub into the drop

# 15.3 "We make it simple." : clean, resolving piano roll
for k, m in enumerate([43, 50, 59, 66, 69, 74]):
    place(accent, 15.3 + k * 0.06, piano(m, 5.0, 0.6), 0.4)
place(accent, 15.3, pad_chord([43, 55, 62, 66], 4.2, 1.2, 1.5), 0.28)

# 19 – 40.6 : the groove (100 bpm, bars of 2.4 s)
BEAT = 0.6
BAR = 2.4
bars = [  # root, chord tones for arp
    (43, [55, 59, 62, 66]),   # Gmaj7
    (38, [54, 57, 62, 64]),   # D/F#-ish add9
    (35, [54, 59, 62, 66]),   # Bm
    (45, [57, 61, 64, 69]),   # A
    (43, [55, 59, 62, 66]),
    (38, [54, 57, 62, 64]),
    (35, [54, 59, 62, 66]),
    (45, [57, 61, 64, 69]),
    (45, [57, 62, 64, 69]),   # Asus4 lift
]
place(sfx, 18.3, whoosh(0.75), 0.09)
arp_order = [0, 2, 1, 3, 2, 1, 3, 2]
for b, (root, tones) in enumerate(bars):
    t0 = 19.0 + b * BAR
    intensity = b / (len(bars) - 1)
    # pad and bass
    place(music, t0, pad_chord([root + 12] + tones[:3], BAR + 0.4, 0.3, 0.4), 0.2 + 0.12 * intensity)
    bass = np.sin(2 * np.pi * midi(root) * seg_t(BAR)) * np.clip(seg_t(BAR) / 0.02, 0, 1) * np.exp(-seg_t(BAR) * 0.6)
    place(music, t0, lp(bass, 400), 0.2)
    for s in range(8):  # eighth-note arpeggio
        tone = tones[arp_order[s]] + (12 if (b >= 4 and s in (3, 7)) else 0)
        place(music, t0 + s * BEAT / 2, pluck(tone, 0.55 + 0.25 * (s % 2 == 0)), 0.16 + 0.06 * intensity)
    for q in range(4):  # drums
        bt = t0 + q * BEAT
        if q in (0, 2):
            place(drums, bt, kick(1.0), 0.42 if b >= 1 else 0.28)
        if q in (1, 3) and b >= 2:
            place(drums, bt, snap(1.0), 0.13 + 0.05 * intensity)
        if b >= 6:  # stats section: offbeat hats
            place(drums, bt + BEAT / 2, hat(0.8), 0.12)
    # piano top-line from the stats section on
    if b >= 6:
        place(music, t0, piano(tones[-1] + 12, 3.0, 0.5), 0.22)
        place(music, t0 + BEAT * 1.5, piano(tones[-2] + 12, 2.5, 0.4), 0.18)

# sound design on the picture
for at in (20.1, 20.32, 20.54):                      # cards rise
    place(sfx, at - 0.5, whoosh(0.6), 0.045)
for at in (22.6, 23.6, 24.6):                        # card focus glints
    place(sfx, at + 0.35, shimmer([88, 93], 1.2, 1), 0.035)
place(sfx, 26.3, whoosh(0.7), 0.08)


# timeline node ticks (mirrors index.html)
def in_out_cubic(p):
    return 4 * p ** 3 if p < 0.5 else 1 - (-2 * p + 2) ** 3 / 2


def inv(y):
    lo, hi = 0.0, 1.0
    for _ in range(40):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if in_out_cubic(mid) < y else (lo, mid)
    return (lo + hi) / 2


for i in range(5):
    x = 28.6 + 4.0 * inv(i / 4)
    tt = seg_t(0.5)
    tick = np.sin(2 * np.pi * midi(86 + [0, 2, 4, 7, 9][i]) * tt) * np.exp(-tt * 14)
    tick += 0.3 * hp(rng.standard_normal(len(tt)), 6000) * np.exp(-tt * 200)
    place(sfx, x, tick, 0.06)
place(sfx, 33.3, whoosh(0.7), 0.08)
for i in range(4):  # stat counters land
    place(sfx, 34.6 + i * 0.35 + 1.2, shimmer([93 + [0, 2, 4, 7][i]], 0.8, 1), 0.03)

# 40.6 – 41.7 : riser, then silence for "Your ambition."
place(music, 38.95, swell(1.9, 250, 10000, 3.2), 0.1)
# 41.75 "Your ambition." : one quiet piano chord in space
for k, m in enumerate([35, 47, 54, 62, 66]):
    place(accent, 41.75 + k * 0.03, piano(m, 4.0, 0.5), 0.36)
# 43.25 "Our expertise." : the lift
place(accent, 43.25, sub_boom(1.0, 3.0), 0.5)
for k, m in enumerate([38, 50, 57, 62, 66, 69, 74]):
    place(accent, 43.25 + k * 0.015, piano(m, 4.5, 0.8), 0.38)
place(accent, 43.25, pad_chord([50, 57, 62, 66, 69], 3.1, 0.4, 1.6), 0.4)
place(accent, 43.4, shimmer([86, 90, 93], 2.8, 1), 0.05)

# 46 – 53 : the brand
place(sfx, 45.4, whoosh(0.8), 0.08)
place(accent, 46.3, shimmer([81, 86, 88, 93], 2.0, 1), 0.06)  # ring drawing
tt = seg_t(1.2)
ping = (np.sin(2 * np.pi * midi(93) * tt) + 0.3 * np.sin(2 * np.pi * midi(93) * 2.76 * tt) * np.exp(-tt * 8)) * np.exp(-tt * 3)
place(accent, 47.45, ping, 0.07)                                         # monogram appears
place(accent, 47.7, sub_boom(0.7, 3.5), 0.35)
for k, m in enumerate([38, 45, 54, 57, 62, 64, 69]):
    place(accent, 47.7 + k * 0.05, piano(m, 6.0, 0.65), 0.36)
place(accent, 47.7, pad_chord([38, 50, 57, 62, 66, 69], 5.3, 1.0, 2.5), 0.34)
place(accent, 50.3, piano(78, 3.0, 0.45), 0.25)                           # final high note

# ---------------------------------------------------------------- drops
drop = np.ones(N)
for a, b in [(5.25, 5.95), (14.97, 15.3), (40.75, 41.75)]:
    fade = 0.12
    m = (t >= a - fade) & (t < a)
    drop[m] = np.minimum(drop[m], (a - t[m]) / fade)
    drop[(t >= a) & (t < b)] = 0.0
    m = (t >= b) & (t < b + 0.05)
    drop[m] = np.minimum(drop[m], (t[m] - b) / 0.05)

# ---------------------------------------------------------------- reverb + mix
def reverb(x, secs=2.6, decay=2.4, bright=5000, seed=1):
    r = np.random.default_rng(seed)
    n = int(secs * SR)
    it = np.arange(n) / SR
    irs = []
    for _ in range(2):
        ir = r.standard_normal(n) * np.exp(-it * decay)
        ir = lp(ir, bright, 1)
        ir[: int(0.012 * SR)] *= 0.3
        irs.append(ir / np.sqrt(np.sum(ir ** 2)))
    return [fftconvolve(x, ir)[:N] for ir in irs]


music_wet = reverb(music, 3.0, 2.0, 5000, 1)
accent_wet = reverb(accent, 3.4, 1.7, 6000, 2)
drums_room = reverb(drums, 0.8, 9.0, 6000, 3)
sfx_wet = reverb(sfx, 2.4, 2.4, 7000, 4)

L = (music * 0.8 + 0.42 * music_wet[0]) * drop + accent * 0.85 + 0.45 * accent_wet[0] + (drums + 0.18 * drums_room[0]) * drop + sfx * 0.8 + 0.4 * sfx_wet[0]
R = (music * 0.8 + 0.42 * music_wet[1]) * drop + accent * 0.85 + 0.45 * accent_wet[1] + (drums + 0.18 * drums_room[1]) * drop + sfx * 0.8 + 0.4 * sfx_wet[1]

st = np.stack([L, R], axis=1)
st = hp(st.T, 30).T
st *= np.clip(t / 0.3, 0, 1)[:, None] * np.clip((DUR - t) / 1.8, 0, 1)[:, None]
st = np.tanh(st * 1.6) / 1.6
st /= np.max(np.abs(st)) / 0.89

pcm = (st * 32767).astype("<i2")
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", sys.argv[1])
