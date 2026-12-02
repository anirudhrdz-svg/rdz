"""Voice (ElevenLabs take) + a short music bed for the 10 s teaser."""
import sys, numpy as np, soundfile as sf
take, SR = sf.read(sys.argv[1], dtype="float32")   # 48 kHz mono take
DUR = 10.0; N = int(DUR * SR); t = np.arange(N) / SR
vo = np.zeros(N, dtype=np.float32)
LINES = [(25.15, 28.35, 1.55, "Maqloubeh. Yes… we flip the whole pot."),
         (42.51, 43.80, 6.20, "Well… mostly."),
         (51.13, 52.95, 8.20, "Let the story unfold.")]
for a, b, at, label in LINES:
    c = take[int((a - 0.03) * SR): int(b * SR)].copy()
    fi, fo = int(0.012 * SR), int(0.06 * SR); c[:fi] *= np.linspace(0, 1, fi); c[-fo:] *= np.linspace(1, 0, fo)
    o = int(at * SR); e = min(o + len(c), N); vo[o:e] += c[: e - o]
    print(f"{at:4.2f}-{e / SR:5.2f}s {label}")
def hz(m): return 440 * 2 ** ((m - 69) / 12)
pad = np.zeros(N)
for start, end, notes in [(0, 4.6, [50, 57, 62, 64, 66]), (4.4, 7.5, [43, 50, 55, 59, 64]), (7.3, 10, [50, 57, 62, 66, 69])]:
    a, b = int(start * SR), int(end * SR); st = t[a:b] - start; L = end - start
    env = np.minimum(1, st / 0.8) * np.minimum(1, (L - st) / 0.8)
    for n in notes:
        for det in (-0.1, 0, 0.1):
            f = hz(n) * 2 ** (det / 12); pad[a:b] += np.sin(2 * np.pi * f * st) * env * (0.5 if n < 52 else 0.3)
def piano(m, at, length=2.6):
    a = int(at * SR); M = min(int(length * SR), N - a); tt = np.arange(M) / SR; f = hz(m); y = np.zeros(M)
    for k, amp in enumerate([1, .45, .22, .12], 1): y += amp * np.sin(2 * np.pi * f * k * 1.0008 ** k * tt) * np.exp(-tt * (1.6 + k))
    out = np.zeros(N); out[a:a + M] = y * np.minimum(1, tt / 0.006); return out
keys = sum(piano(m, at) for m, at in [(74, 0.0), (76, 0.5), (78, 1.0), (81, 1.5), (69, 4.5), (74, 7.4), (78, 7.9), (81, 8.4)])
music = 0.18 * pad / np.abs(pad).max() + 0.24 * keys / np.abs(keys).max()
music *= np.minimum(1, t / 0.25) * np.minimum(1, (DUR - t) / 1.2)
# Duck under the voice
env = np.convolve(np.abs(vo), np.ones(int(0.08 * SR)) / int(0.08 * SR), mode="same")
music *= 1 - 0.55 * np.clip(env / (env.max() * 0.25), 0, 1)
mix = vo / np.abs(vo).max() * 0.9 + music
mix = mix / np.abs(mix).max() * 0.89
sf.write(sys.argv[2], np.stack([mix, mix], 1), SR)
