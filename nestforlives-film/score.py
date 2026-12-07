"""Original score, synthesised from scratch (no samples, no licensed music). 96 bpm, D major.
Sparse solo piano -> soft pulse (kick, snaps, plucked arpeggio) that builds -> soft breaths (a fade into near-silence) before the
three key lines ('Yours.', the turn, the tagline), each answered by a deep hit and a piano chord.
Sound design is locked to the picture via CUES (the same times as film.html). Writes build/score.wav (48 kHz stereo)."""
import os
import numpy as np, soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
SR, DUR = 48000, 52.5
BEAT = 60 / 96                     # 0.625 s
GRID0 = 16.5                       # a downbeat; all section times sit on this grid
DROPS = [(4.75, 5.25), (16.0, 16.5), (41.0, 41.5)]   # the music breathes out into near-silence, then the hit at the end of each
CUES = {
    "whoosh": [5.05, 8.85, 16.35, 21.35, 28.85, 36.1, 46.35],
    "glint": [22.5, 24.375, 26.25],
    "tick": [30.0, 31.25, 32.5, 33.75],
    "count": [36.6, 37.2, 37.8, 38.4],
    "chime": [48.2],
}
rng = np.random.default_rng(7)
L = int(DUR * SR); mixL = np.zeros(L); mixR = np.zeros(L)
t_ = lambda n: np.arange(n) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def add(x, at, gain=1.0, pan=0.0):
    i = int(at * SR); n = min(len(x), L - i)
    for a, b in DROPS:   # anything sounding into a drop breathes out over ~0.45 s (the reverb carries the tail on)
        if at < a and at + n / SR > a:
            n = int((a - at) * SR); f = min(n, int(0.45 * SR)); x = x[:n].copy(); x[n - f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    if n <= 0: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    mixL[i:i + n] += x[:n] * gain * l * 1.414; mixR[i:i + n] += x[:n] * gain * r * 1.414

def piano(m, dur=3.0, vel=0.6):
    """Additive piano-ish tone: slightly stretched partials, two-stage decay, a soft hammer."""
    n = int(dur * SR); t = t_(n); f = hz(m); y = np.zeros(n)
    for k in range(1, 9):
        fk = f * k * (1 + 0.0004 * k * k)
        if fk > 16000: break
        dec = 1.2 + 2.2 * k + m / 30
        amp = (vel ** (0.6 + 0.25 * k)) / k ** 1.25
        detune = 1 + rng.uniform(-0.0006, 0.0006)
        y += amp * (0.7 * np.exp(-t * dec) + 0.3 * np.exp(-t * dec / 6)) * np.sin(2 * np.pi * fk * detune * t)
    ham = rng.standard_normal(int(0.012 * SR)) * np.hanning(int(0.024 * SR))[: int(0.012 * SR)] * 0.04 * vel
    y[: len(ham)] += signal.lfilter(*signal.butter(2, 2500 / (SR / 2)), ham)
    rel = np.ones(n); rel[-int(0.08 * SR):] = np.linspace(1, 0, int(0.08 * SR)); return y * rel * 0.35

def chord(notes, at, dur=3.5, vel=0.5, spread=0.012, pan=0.0):
    for j, m in enumerate(notes): add(piano(m, dur, vel), at + j * spread, 1.0, pan + (j - len(notes) / 2) * 0.08)

def kick(vel=1.0):
    n = int(0.45 * SR); t = t_(n); f = 58 + 80 * np.exp(-t * 30)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11); y[: int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR))
    return y * vel * 0.55

def snap(vel=1.0):
    n = int(0.14 * SR); t = t_(n); x = rng.standard_normal(n)
    y = signal.lfilter(*signal.butter(2, [1400 / (SR / 2), 5200 / (SR / 2)], "band"), x) * np.exp(-t * 38)
    # two quick transients like a finger snap
    y[int(0.006 * SR):] += 0.5 * y[: n - int(0.006 * SR)]; return y * vel * 0.35

def pluck(m, vel=0.5, dur=0.9):
    """Karplus-Strong plucked string."""
    f = hz(m); N = int(SR / f); buf = rng.uniform(-1, 1, N); n = int(dur * SR); y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % N]; buf[i % N] = 0.497 * (buf[i % N] + buf[(i + 1) % N])
    y = signal.lfilter(*signal.butter(2, 3800 / (SR / 2)), y); return y * vel * 0.4 * np.exp(-t_(n) * 2.5)

def pad(notes, dur, vel=0.12):
    n = int(dur * SR); t = t_(n); y = np.zeros(n)
    for m in notes:
        for d in (-0.08, 0.08):
            ph = 2 * np.pi * hz(m) * (1 + d / 100) * t
            y += np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph)
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2)
    return signal.lfilter(*signal.butter(2, 1800 / (SR / 2)), y * env) * vel / len(notes)

def hit(at):
    n = int(2.6 * SR); t = t_(n); f = 46 + 34 * np.exp(-t * 10)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4)
    thump = signal.lfilter(*signal.butter(2, 180 / (SR / 2)), rng.standard_normal(n)) * np.exp(-t * 18) * 2
    y = sub + thump; y[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
    add(y, at, 0.6)

def whoosh(at, dur=1.3, gain=0.11):
    n = int(dur * SR); t = t_(n); x = rng.standard_normal(n); out = np.zeros(n); blk = 512
    for i in range(0, n, blk):   # a band-pass that sweeps up as it swells
        fc = 300 + 4200 * (i / n) ** 1.5
        b, a = signal.butter(2, [fc * 0.6 / (SR / 2), min(0.99, fc * 1.6 / (SR / 2))], "band")
        out[i:i + blk] = signal.lfilter(b, a, x[i:i + blk])
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    add(out * env, at - dur * 0.6, gain, -0.3); add(out[::-1] * env, at - dur * 0.6, gain * 0.7, 0.3)

def glint(at, m=93, gain=0.16):
    n = int(1.6 * SR); t = t_(n); f = hz(m)
    y = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 3.2)
    add(y, at, gain, 0.35); add(y, at + 0.09, gain * 0.35, -0.35)

def tick(at, gain=0.22):
    n = int(0.05 * SR); t = t_(n); y = np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 140) + 0.4 * rng.standard_normal(n) * np.exp(-t * 300)
    add(signal.lfilter(*signal.butter(2, 900 / (SR / 2), "high"), y), at, gain, 0.1)

def chime(at):
    for j, (m, g) in enumerate([(86, 0.2), (90, 0.15), (93, 0.13), (98, 0.1)]):
        n = int(4 * SR); t = t_(n); f = hz(m)
        y = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 4)) * np.exp(-t * 0.9)
        add(y, at + j * 0.07, g, (j - 1.5) * 0.3)

# ---------------- harmony (D major): Dmaj9 | Bm11 | Gmaj9 | A6sus ----------------
PROG = [[50, 57, 61, 64, 66], [47, 54, 57, 61, 64], [43, 50, 54, 59, 62], [45, 52, 57, 59, 64]]
ARP = [[62, 66, 69, 73, 76, 73, 69, 66], [59, 62, 66, 69, 73, 69, 66, 62], [55, 59, 62, 66, 71, 66, 62, 59], [57, 61, 64, 69, 71, 69, 64, 61]]
bar = 4 * BEAT
chord_at = lambda t: PROG[int(np.floor((t - GRID0) / bar)) % 4]

# 0 - 4.75: sparse solo piano, a few single notes over one held chord
for at, m, v in [(0.15, 62, 0.45), (0.15, 50, 0.35), (1.4, 66, 0.4), (2.5, 69, 0.42), (3.4, 73, 0.36), (3.95, 71, 0.3)]:
    add(piano(m, 4.0, v), at, 0.9, 0.1 if m > 60 else -0.2)

# 5.25 'Yours.' hit + chord, then piano and pad until the pulse starts
hit(5.25); chord([38, 50, 57, 62, 66, 69], 5.25, 4.5, 0.55)
add(pad([50, 57, 64, 66], 11.0, 0.10), 5.6)
for at, m in [(6.5, 73), (7.4, 71), (8.0, 69), (9.6, 66), (10.6, 69), (11.6, 71), (12.8, 74), (13.9, 73), (14.9, 69)]:
    add(piano(m, 3.0, 0.38), at, 0.8, 0.15)

# the pulse: 9.0 -> 16.0 (light), 16.5 -> 41.0 (building), with the bar grid anchored at GRID0
def pulse(t0, t1, level0, level1, arp_on):
    k = int(np.ceil((t0 - GRID0) / BEAT)); t = GRID0 + k * BEAT
    while t < t1 - 1e-6:
        lv = level0 + (level1 - level0) * (t - t0) / max(1e-6, t1 - t0); beat = k % 4
        if beat in (0, 2) or (lv > 0.7 and beat == 3 and k % 8 == 7): add(kick(0.55 + 0.45 * lv), t, 0.8)
        if beat in (1, 3): add(snap(0.4 + 0.6 * lv), t, 0.9, 0.25 if beat == 1 else -0.25)
        if arp_on:
            notes = ARP[int(np.floor((t - GRID0) / bar)) % 4]
            for h in (0, 1):
                tt = t + h * BEAT / 2
                if tt < t1: add(pluck(notes[(beat * 2 + h) % 8], 0.3 + 0.4 * lv), tt, 0.7, 0.35 * np.sin(k + h))
        k += 1; t = GRID0 + k * BEAT

pulse(9.0, 16.0, 0.15, 0.45, arp_on=False)
hit(16.5); chord([38, 50, 57, 61, 64, 69], 16.5, 4.0, 0.6)
pulse(16.5, 41.0, 0.45, 1.0, arp_on=True)
for i in range(int((41.0 - 16.5) / bar) + 1):   # held chords under the pulse, a bar each
    at = 16.5 + i * bar
    if at < 40.5: add(pad(PROG[i % 4], min(bar + 0.6, 41.0 - at), 0.09 + 0.05 * i / 10), at)
    if at < 40.5 and i % 2 == 1: chord([m + 12 for m in PROG[i % 4][2:]], at, 2.2, 0.32, pan=0.2)

# 41.5 tagline hit, then piano and pad; 46.5 resolve for the logo; fade to the end
hit(41.5); chord([38, 50, 57, 62, 66, 69, 74], 41.5, 5.0, 0.62)
add(pad([50, 57, 62, 66, 69], 11.0, 0.11), 41.7)
for at, m in [(43.0, 78), (43.9, 76), (44.8, 74), (45.7, 73)]: add(piano(m, 3.0, 0.34), at, 0.75, 0.2)
chord([38, 45, 50, 57, 62, 64, 66], 46.5, 6.0, 0.5)

for at in CUES["whoosh"]: whoosh(at)
for j, at in enumerate(CUES["glint"]): glint(at, [90, 93, 97][j])
for at in CUES["tick"]: tick(at)
for at in CUES["count"]: tick(at, 0.12)
for at in CUES["chime"]: chime(at)

# ---------------- master: a soft room, a gentle bus, fade-out ----------------
mix = np.stack([mixL, mixR], 1)
mix = signal.sosfilt(signal.butter(4, 36, "high", fs=SR, output="sos"), mix, axis=0)   # no sub rumble below ~36 Hz
mix = signal.sosfilt(signal.butter(2, [90, 260], "bandstop", fs=SR, output="sos"), mix, axis=0) * 0.25 + mix * 0.75   # a gentle low-mid dip against mud
fade = np.ones(L); fo = int(3.0 * SR); fade[-fo:] = np.linspace(1, 0, fo) ** 2; mix *= fade[:, None]
# a soft room: a few diffuse feedback delays, so phrases and the drops decay naturally instead of stopping dead
def room(x, decay=1.6, wet=0.16):
    out = np.zeros_like(x)
    for d, pan in [(0.0297, 0), (0.0371, 1), (0.0411, 0), (0.0437, 1), (0.0533, 0), (0.0619, 1)]:
        k = int(d * SR); g = 10 ** (-3 * d / decay)
        y = signal.lfilter([1.0], np.r_[1.0, np.zeros(k - 1), -g], x[:, pan])
        out[:, pan] += signal.lfilter(*signal.butter(1, 5000 / (SR / 2)), y)
    return x + wet * out / 3
mix = room(mix)
mix = np.tanh(mix * 0.9) / 0.9   # soft saturation as a gentle limiter
mix *= 0.5 / np.abs(mix).max()
sf.write(os.path.join(HERE, "build/score.wav"), mix.astype(np.float32), SR)
print("score.wav", mix.shape[0] / SR, "s")
