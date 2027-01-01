"""Original score and sound design for the Three by Eva story film, synthesised in code.

Sparse solo piano -> a breath of silence -> deep hit + chord -> a soft 100 bpm
pulse (kick, snaps, plucked arpeggio) that builds through the middle -> drop ->
hit -> quiet piano and pad under the promise and the logo. Whooshes, glints,
ticks and a chime sit on the cues in timeline.js.

  python3 score.py [out.wav]
"""
import json, re, sys, pathlib
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

HERE = pathlib.Path(__file__).parent
T = json.loads(re.sub(r"^.*?window\.TIMELINE\s*=\s*", "", (HERE / "timeline.js").read_text(), flags=re.S).rstrip().rstrip(";"))
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "build" / "score.wav"
out.parent.mkdir(parents=True, exist_ok=True)

SR = 48000
DUR = T["duration"]
N = int(DUR * SR)
rng = np.random.default_rng(7)
BEAT = 60 / T["bpm"]
BAR = 4 * BEAT
drops = T["drops"]
D1, D2, D3 = drops


def bus():
    return np.zeros((N, 2), dtype=np.float64)


piano, pad, pulse, sfx, hits = bus(), bus(), bus(), bus(), bus()


def hz(note):
    names = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
    m = re.match(r"([A-G][#b]?)(-?\d)", note)
    return 440 * 2 ** ((names[m.group(1)] + 12 * (int(m.group(2)) + 1) - 69) / 12)


def add(b, t, sig, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    b[i:i + len(sig), 0] += sig * np.sqrt(0.5 * (1 - pan))
    b[i:i + len(sig), 1] += sig * np.sqrt(0.5 * (1 + pan))


def env_ad(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(t / attack, 1) * np.exp(-t / decay)


# --- instruments ----------------------------------------------------------------
def piano_note(note, vel=0.6, length=4.0):
    f = hz(note); n = int(length * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.00035 * k * k)
        if fk > 12000:
            break
        dec = (2.8 - 0.25 * k) * (1.0 if f < 400 else 0.7)
        s += (1 / k ** 1.35) * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * np.exp(-t / max(dec, 0.25))
    s *= np.minimum(t / 0.004, 1)
    s += 0.02 * rng.standard_normal(n) * np.exp(-t / 0.01)          # hammer
    bright = 0.6 + 0.6 * vel
    s = sosfilt(butter(2, min(1800 + 5000 * bright, 20000), fs=SR, output="sos"), s)
    tail = np.ones(n); fade = int(0.4 * SR); tail[-fade:] = np.linspace(1, 0, fade)
    return s * tail * vel * 0.22


def chord(t, notes, vel=0.5, spread=0.018, length=5.0, b=None):
    for i, nm in enumerate(notes):
        add(b if b is not None else piano, t + i * spread, piano_note(nm, vel * (0.85 + 0.15 * rng.random()), length), pan=-0.35 + 0.7 * i / max(len(notes) - 1, 1))


def pad_chord(t0, t1, notes, gain=0.05):
    n = int((t1 - t0) * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for nm in notes:
        f = hz(nm)
        for det in (-0.12, 0.0, 0.12):
            ph = 2 * np.pi * f * (1 + det / 100) * t + rng.uniform(0, 6.28)
            s += np.sin(ph) + 0.18 * np.sin(2 * ph)
    s = sosfilt(butter(2, 1400, fs=SR, output="sos"), s) / (len(notes) * 3)
    a = np.minimum(t / 1.2, 1) * np.minimum((t1 - t0 - t) / 1.2, 1)
    add(pad, t0, s * a, gain)


def kick(t, vel=1.0):
    n = int(0.45 * SR); tt = np.arange(n) / SR
    f = 46 + 70 * np.exp(-tt / 0.035)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.10)
    s += 0.25 * rng.standard_normal(n) * np.exp(-tt / 0.004)
    s = sosfilt(butter(2, 50, "highpass", fs=SR, output="sos"), s)
    add(pulse, t, s, 0.21 * vel)


def snap(t, vel=1.0, pan=0.15):
    n = int(0.18 * SR); tt = np.arange(n) / SR
    s = rng.standard_normal(n) * (np.exp(-tt / 0.045) + 0.6 * np.exp(-np.maximum(tt - 0.012, 0) / 0.03) * (tt > 0.012))
    s = sosfilt(butter(2, [1400, 5200], "bandpass", fs=SR, output="sos"), s)
    add(pulse, t, s, 0.10 * vel, pan)


def pluck(t, note, vel=0.6, pan=0.0, decay=0.996):
    f = hz(note); p = int(SR / f); n = int(1.2 * SR)
    buf = rng.uniform(-1, 1, p); s = np.zeros(n)
    for i in range(n):
        s[i] = buf[i % p]
        buf[i % p] = decay * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    s = sosfilt(butter(2, 3000, fs=SR, output="sos"), s)
    add(pulse, t, s * np.exp(-np.arange(n) / SR / 0.35), 0.11 * vel, pan)


def deep_hit(t):
    n = int(1.6 * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * (52 + 30 * np.exp(-tt / 0.05)) * tt) * np.exp(-tt / 0.55)
    s += 0.35 * sosfilt(butter(2, 900, fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-tt / 0.08)
    s = sosfilt(butter(2, 34, "highpass", fs=SR, output="sos"), s)
    add(hits, t, s, 0.40)


def whoosh(t):
    n = int(0.9 * SR); tt = np.arange(n) / SR
    noise = rng.standard_normal(n)
    lo = sosfilt(butter(2, [250, 1200], "bandpass", fs=SR, output="sos"), noise)
    hi = sosfilt(butter(2, [1200, 6000], "bandpass", fs=SR, output="sos"), noise)
    x = tt / tt[-1]
    s = (lo * (1 - x) + hi * x) * np.sin(np.pi * np.clip(x, 0, 1)) ** 2
    add(sfx, t - 0.55, s * 0.6, 0.20, -0.4)
    add(sfx, t - 0.52, s * 0.6, 0.20, 0.4)


def glint(t):
    n = int(0.9 * SR); tt = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * tt) for f, a in ((2637, 1), (3951, 0.55), (5274, 0.25))) * np.exp(-tt / 0.22)
    s *= np.minimum(tt / 0.002, 1)
    add(sfx, t, s, 0.035, 0.3)


def tick(t):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * 1850 * tt) * np.exp(-tt / 0.012) + 0.4 * rng.standard_normal(n) * np.exp(-tt / 0.002)
    add(sfx, t, s, 0.09, 0.0)


def chime(t):
    for i, (f, a) in enumerate(((hz("D6"), 1.0), (hz("A6"), 0.6), (hz("F#6"), 0.45))):
        n = int(3.0 * SR); tt = np.arange(n) / SR
        s = sum(r_a * np.sin(2 * np.pi * f * r * tt) for r, r_a in ((1, 1), (2.76, 0.35), (5.4, 0.12))) * np.exp(-tt / 0.9)
        add(sfx, t + 0.06 * i, s * np.minimum(tt / 0.003, 1), 0.04 * a, -0.3 + 0.3 * i)


def collapse(t):
    n = int(1.4 * SR); tt = np.arange(n) / SR
    noise = rng.standard_normal(n)
    s = sosfilt(butter(2, [300, 4000], "bandpass", fs=SR, output="sos"), noise) * (tt / tt[-1]) ** 3
    add(sfx, t - 1.4, s, 0.22)


# --- composition -----------------------------------------------------------------
# 1. Spark: sparse solo piano (B minor colour)
chord(0.25, ["B2", "F#3"], 0.40, length=4.5)
for t, nm, v in ((0.3, "F#4", 0.42), (1.45, "D5", 0.36), (2.5, "C#5", 0.32), (3.35, "B4", 0.30), (3.9, "F#4", 0.24)):
    add(piano, t, piano_note(nm, v, 3.5), pan=0.1)

# 2. Hit + chord on "Home."
deep_hit(D1["hit"])
chord(D1["hit"], ["G2", "D3", "B3", "D4", "G4"], 0.55, length=4.0)
for t, nm in ((6.3, "B4"), (7.3, "A4"), (8.0, "F#4")):
    add(piano, t, piano_note(nm, 0.28, 3.0))

# 3. Problem: low ostinato, slight tension, rising into the collapse
for i, t in enumerate(np.arange(8.6, D2["start"] - 0.1, BEAT)):
    add(piano, t, piano_note(["B2", "B2", "C3", "B2"][i % 4], 0.26 + 0.02 * i, 1.2), pan=-0.2)
    if i % 2 == 0:
        kick(t, 0.35)
chord(9.2, ["D3", "F#3", "C4"], 0.22, length=3.0)
chord(11.6, ["E3", "G3", "C#4"], 0.24, length=3.0)
pad_chord(8.6, D2["start"], ["B2", "F#3", "C4"], 0.035)

# 4-7. The turn onwards: 100 bpm pulse, building, anchored at the second hit
deep_hit(D2["hit"])
chord(D2["hit"], ["D3", "A3", "F#4", "A4"], 0.55, length=5.0)
PROG = [["D3", "F#3", "A3"], ["A2", "E3", "C#4"], ["B2", "F#3", "D4"], ["G2", "D3", "B3"]]
ARP = [["D4", "F#4", "A4", "D5"], ["C#4", "E4", "A4", "E5"], ["B3", "D4", "F#4", "D5"], ["B3", "D4", "G4", "B4"]]
start, end = D2["hit"], D3["start"]
beat_i = 0
t = start
while t < end - 0.01:
    bar = int(beat_i // 4); b = beat_i % 4
    stage = 0 if t < 20.2 else 1 if t < 28.2 else 2 if t < 35.0 else 3
    prog = PROG[bar % 4]
    if b == 0:
        pad_chord(t, min(t + BAR + 0.6, end), prog, 0.03 + 0.01 * stage)
        if stage >= 1:
            add(piano, t, piano_note(prog[0][:-1] + "2", 0.30, 2.6), pan=-0.3)   # bass note an octave down
    kv = [0.55, 0.75, 0.9, 1.0][stage]
    if b in (0, 2) or stage >= 2:
        kick(t, kv * (1.0 if b in (0, 2) else 0.6))
    if stage >= 1 and b in (1, 3):
        snap(t, [0, 0.7, 0.9, 1.0][stage], pan=0.2 if b == 1 else -0.2)
    # plucked arpeggio, eighths, gets denser and brighter
    arp = ARP[bar % 4]
    for h in (0, 1):
        if stage == 0 and h == 1:
            continue
        nt = arp[(2 * b + h) % 4]
        pluck(t + h * BEAT / 2, nt, 0.45 + 0.15 * stage, pan=(-0.35 if h == 0 else 0.35))
    if stage == 3 and b == 3:
        pluck(t + BEAT * 0.75, arp[3].replace("5", "6").replace("4", "5"), 0.5, 0.5)
    beat_i += 1
    t = start + beat_i * BEAT

# swell into the third drop
n = int(2.5 * SR); tt = np.arange(n) / SR
add(sfx, D3["start"] - 3.2, sosfilt(butter(2, [500, 7000], "bandpass", fs=SR, output="sos"), rng.standard_normal(n)) * np.sin(np.pi * tt / tt[-1]) ** 2, 0.10)

# 8. Promise: hit + chord, quiet piano
deep_hit(D3["hit"])
chord(D3["hit"], ["G2", "D3", "A3", "B3", "F#4"], 0.55, length=5.0)
for t, nm in ((43.0, "A4"), (44.2, "B4"), (45.3, "D5")):
    add(piano, t, piano_note(nm, 0.30, 3.0), pan=0.15)
pad_chord(41.6, 46.8, ["G2", "D3", "B3"], 0.035)

# 9. Brand: resolve to D major, chime when the logo forms
chord(46.5, ["D3", "A3", "D4", "F#4", "A4"], 0.42, spread=0.03, length=5.5)
pad_chord(46.4, DUR, ["D3", "A3", "F#4"], 0.04)
add(piano, 49.9, piano_note("D5", 0.22, 2.2), pan=0.2)

for e in T["sfx"]:
    {"whoosh": whoosh, "glint": glint, "tick": tick, "chime": chime, "collapse": collapse}[e["kind"]](e["t"])


# --- space, drops, master ---------------------------------------------------------
def reverb(x, secs=2.4, wet=0.28):
    n = int(secs * SR); tt = np.arange(n) / SR
    ir = np.stack([rng.standard_normal(n), rng.standard_normal(n)], 1) * np.exp(-tt / (secs / 5))[:, None]
    ir = sosfilt(butter(2, 5000, fs=SR, output="sos"), ir, axis=0)
    ir /= np.sqrt(np.sum(ir ** 2, 0))
    y = np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in range(2)], 1)
    return x * (1 - wet) + y * wet


hp = lambda x, f: sosfilt(butter(2, f, "highpass", fs=SR, output="sos"), x, axis=0)

# Breaths, not cuts: before each drop the dry music eases out over 0.7 s
# (equal-power curve) and the reverb is left to ring on into the gap, so the
# silence arrives as a natural decay. A soft swell then breathes in through
# the gap and lands on the hit.
mask = np.ones(N)
for d in drops:
    a, b = int(d["start"] * SR), int(d["hit"] * SR)
    f = int(0.7 * SR)
    mask[a - f:a] = np.minimum(mask[a - f:a], np.cos(np.linspace(0, np.pi / 2, f)) ** 2)
    mask[a:b] = 0
    n = b - a + int(0.05 * SR); tt = np.arange(n) / SR
    air = sosfilt(butter(2, [400, 3500], "bandpass", fs=SR, output="sos"), rng.standard_normal(n))
    add(hits, d["start"], air * (tt / tt[-1]) ** 3 * np.exp(-np.maximum(tt - (b - a) / SR, 0) / 0.02), 0.05)
m2 = mask[:, None]
music = reverb((hp(piano, 75) + hp(pad, 110)) * m2, 2.6, 0.32) + reverb(pulse * m2, 1.4, 0.16) + reverb(sfx * m2, 1.8, 0.28)
music = sosfilt(butter(2, 30, "highpass", fs=SR, output="sos"), music, axis=0)
music += reverb(hits, 2.2, 0.25)

# fade out
fo = int(1.6 * SR); music[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
music /= np.max(np.abs(music)) / 10 ** (-1 / 20)
sf.write(out, music.astype(np.float32), SR, subtype="PCM_24")
print("score ->", out, f"{DUR}s")
for d in drops:
    seg = music[int((d["hit"] - 0.25) * SR): int((d["hit"] - 0.1) * SR)]
    print(f"drop {d['start']:.2f}-{d['hit']:.2f}s  level just before the hit: {20*np.log10(np.max(np.abs(seg))+1e-12):.0f} dBFS")
