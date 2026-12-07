"""Voice-over for the Helen & Sons film.

Generates each line with Kokoro (open-weights neural TTS), places it on the
film's timeline, gives it a warm "close-mic" finish, and mixes it over the
score with gentle ducking.

Usage:
  python3 voiceover.py <kokoro.onnx> <voices.bin> <score.wav> <out_mix.wav> [voice] [speed]
"""
import sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
from kokoro_onnx import Kokoro

model, voices, score_path, out_path = sys.argv[1:5]
VOICE = sys.argv[5] if len(sys.argv) > 5 else "af_heart"
SPEED = float(sys.argv[6]) if len(sys.argv) > 6 else 0.92
SR = 48000

# (start time in seconds, line). Short, calm phrases, with room to breathe.
SCRIPT = [
    (0.75, "Every great company"),
    (2.4, "starts with an idea."),
    (6.0, "Yours."),
    (9.3, "Then come the questions."),
    (11.0, "Which licence. Which visa. Which bank."),
    (13.95, "Where do you even begin?"),
    (15.75, "At Helen and Sons, we make it simple."),
    (19.7, "Mainland. Free zone. Offshore."),
    (22.2, "We help you choose the right path,"),
    (24.15, "with a clear plan from day one."),
    (27.45, "Then we take care of every step."),
    (29.3, "Your licence. Your visa. Your Emirates ID. Your bank account."),
    (34.7, "Since two thousand and seven,"),
    (36.3, "we've helped more than three thousand four hundred companies start in the U.A.E."),
    (41.75, "Your ambition."),
    (42.95, "Our expertise."),
    (47.7, "Helen and Sons."),
    (49.7, "Let's start yours."),
]

kokoro = Kokoro(model, voices)


def trim(x, thr=0.004):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    a = max(idx[0] - int(0.02 * SR), 0)
    b = min(idx[-1] + int(0.12 * SR), len(x))
    return x[a:b]


score, ssr = sf.read(score_path)
assert ssr == SR
N = len(score)
vo = np.zeros(N)
report = []
prev_end = 0.0
for start, text in SCRIPT:
    samples, sr = kokoro.create(text, voice=VOICE, speed=SPEED, lang="en-us")
    x = resample_poly(samples.astype(np.float64), SR, sr)
    x = trim(x)
    # soft fades so nothing clicks
    f = int(0.012 * SR)
    x[:f] *= np.linspace(0, 1, f)
    x[-f:] *= np.linspace(1, 0, f)
    i = int(start * SR)
    end = start + len(x) / SR
    report.append((start, end, text, "OVERLAP" if start < prev_end - 0.02 else ""))
    prev_end = end
    vo[i:i + len(x)] += x[: max(0, min(len(x), N - i))]

for s, e, txt, flag in report:
    print(f"{s:6.2f} - {e:6.2f}  ({e - s:4.2f}s)  {txt} {flag}")

# ---- Voice finish: clean lows, a touch of warmth and presence, gentle compression
vo = sosfilt(butter(2, 85, btype="high", fs=SR, output="sos"), vo)
warm = sosfilt(butter(2, [180, 400], btype="band", fs=SR, output="sos"), vo)
pres = sosfilt(butter(2, [2500, 5500], btype="band", fs=SR, output="sos"), vo)
vo = vo + 0.18 * warm + 0.22 * pres
air = sosfilt(butter(2, 14000, fs=SR, output="sos"), vo)  # tame harsh top
vo = air


def envelope(x, att=0.005, rel=0.12):
    a, r = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))
    env = np.zeros_like(x)
    lvl = 0.0
    ax = np.abs(x)
    for k in range(len(x)):
        c = a if ax[k] > lvl else r
        lvl = c * lvl + (1 - c) * ax[k]
        env[k] = lvl
    return env


# compressor (3:1 above threshold), computed at reduced rate for speed
dec = 48
env = envelope(vo[::dec], 0.005 * 1, 0.12)
env = np.repeat(env, dec)[:N]
thr = 0.12
gain = np.where(env > thr, (thr + (env - thr) / 3) / np.maximum(env, 1e-9), 1.0)
vo *= gain
vo /= np.max(np.abs(vo)) / 0.8

# small, warm room: short early reflections so it sits in the space, not dry
rng = np.random.default_rng(3)
ir_t = np.arange(int(0.45 * SR)) / SR
ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 11)
ir = sosfilt(butter(1, 4000, fs=SR, output="sos"), ir)
ir /= np.sqrt(np.sum(ir ** 2))
wet = fftconvolve(vo, ir)[:N]
voL = vo + 0.10 * wet
voR = vo + 0.10 * np.roll(wet, 180)

# ---- Duck the score under the voice (about -8 dB, smooth)
venv = envelope(np.abs(vo[::dec]), 0.05, 0.6)
venv = np.repeat(venv, dec)[:N]
duck_amt = np.clip(venv / 0.05, 0, 1)
duck = 1 - duck_amt * (1 - 10 ** (-8 / 20))
mix = score * duck[:, None] * 0.9
mix[:, 0] += 0.95 * voL
mix[:, 1] += 0.95 * voR
mix /= np.max(np.abs(mix)) / 0.93

sf.write(out_path, mix, SR, subtype="PCM_16")
sf.write(out_path.replace(".wav", "_vo-only.wav"), np.stack([voL, voR], 1) / max(np.max(np.abs(voL)), 1e-9) * 0.9, SR, subtype="PCM_16")
print("wrote", out_path)
