"""A quiet, warm music bed for the film: slow pad chords plus a few soft piano-like notes."""
import sys
import numpy as np
import soundfile as sf

SR = 48000
DUR = 60.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)

def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)

# D major colour: Dadd9 – Bm7 – Gmaj7 – Asus4 – A, each ~7.5 s, resolving to D at the end.
CHORDS = [
    (0.0, [50, 57, 62, 64, 66]),     # D add9
    (7.5, [47, 54, 59, 62, 66]),     # Bm7
    (15.0, [43, 50, 55, 59, 66]),    # Gmaj7
    (22.5, [45, 52, 57, 62, 64]),    # Asus4 (add9)
    (30.0, [50, 57, 62, 64, 69]),    # D
    (37.5, [47, 54, 59, 62, 66]),    # Bm7
    (45.0, [43, 50, 55, 59, 64]),    # G add9
    (52.5, [45, 52, 57, 61, 64]),    # A
    (56.0, [50, 57, 62, 66, 69]),    # D (end card)
]

pad = np.zeros(N)
for i, (start, notes) in enumerate(CHORDS):
    end = CHORDS[i + 1][0] if i + 1 < len(CHORDS) else DUR
    a, b = int(start * SR), int(min(end + 2.0, DUR) * SR)  # overlap 2 s for smooth crossfades
    seg_t = t[a:b] - start
    env = np.minimum(1.0, seg_t / 2.2) * np.minimum(1.0, np.maximum(0.0, (end + 2.0 - start - seg_t)) / 2.2)
    for n in notes:
        f = hz(n)
        for det in (-0.12, 0.0, 0.11):  # gentle chorus
            ff = f * 2 ** (det / 12)
            phase = rng.uniform(0, 2 * np.pi)
            tone = np.sin(2 * np.pi * ff * seg_t + phase) + 0.18 * np.sin(2 * np.pi * 2 * ff * seg_t + phase) + 0.05 * np.sin(2 * np.pi * 3 * ff * seg_t)
            pad[a:b] += tone * env * (0.55 if n < 52 else 0.32)
# Slow breathing movement
pad *= 0.85 + 0.15 * np.sin(2 * np.pi * t / 9.0)

def piano(midi, at, vel=1.0, length=4.5):
    f = hz(midi)
    a = int(at * SR)
    m = int(length * SR)
    tt = np.arange(m) / SR
    tone = np.zeros(m)
    for k, amp in enumerate([1.0, 0.45, 0.22, 0.12, 0.06], start=1):
        decay = np.exp(-tt * (1.4 + 0.9 * k))
        tone += amp * np.sin(2 * np.pi * f * k * 1.0008 ** k * tt) * decay
    attack = np.minimum(1.0, tt / 0.006)
    out = np.zeros(N)
    end = min(a + m, N)
    out[a:end] = (tone * attack * vel)[: end - a]
    return out

keys = np.zeros(N)
for midi, at in [(74, 6.8), (76, 8.1), (78, 9.4),          # Flour. Water. Salt.
                 (69, 15.6), (74, 21.6),                    # three women, one table
                 (78, 33.5), (76, 39.7), (74, 45.7),        # chapters
                 (66, 51.6), (74, 56.4), (78, 56.9), (81, 57.4)]:  # closing figure under the logo
    keys += piano(midi, at, vel=0.9)

music = 0.16 * pad / np.max(np.abs(pad)) + 0.22 * keys / np.max(np.abs(keys))
fade_in = np.minimum(1.0, t / 2.0)
fade_out = np.minimum(1.0, (DUR - t) / 2.5)
music *= fade_in * fade_out
# Soft low-pass (one-pole) to keep it warm
y = np.empty_like(music); acc = 0.0; alpha = 0.18
for i in range(0, N, 1):
    acc += alpha * (music[i] - acc); y[i] = acc
y = y / np.max(np.abs(y)) * 0.5
sf.write(sys.argv[1], np.stack([y, y * 0.98], axis=1), SR)
print("music", sys.argv[1], f"{DUR}s")
