"""Apple-ad-style voice-over for the Helen & Sons film.

Narration: intimate and unhurried, with long pauses, close-mic'd and dry,
sitting well above a quiet score.

Generates each line with Kokoro (open-weights neural TTS) using a blend of a
warm voice and a soft, breathy one, places each line on the film's timeline
(pushing a line later if the one before runs long), processes it like a
studio VO, and mixes it over the score with deep, smooth ducking.

Usage:
  python3 voiceover.py <kokoro.onnx> <voices.bin> <score.wav> <out_mix.wav>
"""
import sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
from kokoro_onnx import Kokoro

model, voices, score_path, out_path = sys.argv[1:5]
SR = 48000
SPEED = 0.86          # unhurried
BLEND = {"af_heart": 0.72, "af_nicole": 0.28}   # warm + a touch of breathy intimacy
MIN_GAP = 0.3

# (earliest start, line). Short phrases; silence does half the work.
SCRIPT = [
    (0.7, "Every great company"),
    (2.35, "starts with an idea."),
    (6.25, "Yours."),
    (9.3, "Then come the questions."),
    (11.05, "Which licence. Which visa. Which bank."),
    (15.75, "At Helen and Sons, we make it simple."),
    (19.6, "Mainland. Free zone. Offshore."),
    (22.3, "We help you choose the right path,"),
    (24.2, "with a clear plan from day one."),
    (27.4, "We take care of every step."),
    (29.3, "Your licence. Your visa. Your Emirates ID. Your bank account.", 0.95),
    (34.65, "Since two thousand and seven."),
    (36.5, "Three thousand four hundred companies."),
    (39.35, "And counting."),
    (41.85, "Your ambition."),
    (43.05, "Our expertise."),
    (47.85, "Helen and Sons."),
    (49.75, "Let's start yours."),
]

kokoro = Kokoro(model, voices)
style = sum(w * kokoro.get_voice_style(v) for v, w in BLEND.items())


def lp(x, f, o=2):
    return sosfilt(butter(o, f, fs=SR, output="sos"), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, btype="high", fs=SR, output="sos"), x)


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], btype="band", fs=SR, output="sos"), x)


def trim(x, thr=0.004):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    return x[max(idx[0] - int(0.02 * SR), 0): min(idx[-1] + int(0.15 * SR), len(x))]


def follower(x, att, rel, dec=24):
    """Envelope follower computed at a reduced rate, then held back up."""
    xs = np.abs(x[::dec])
    a, r = np.exp(-1 / (att * SR / dec)), np.exp(-1 / (rel * SR / dec))
    env = np.empty_like(xs)
    lvl = 0.0
    for k, v in enumerate(xs):
        c = a if v > lvl else r
        lvl = c * lvl + (1 - c) * v
        env[k] = lvl
    return np.repeat(env, dec)[: len(x)]


score, ssr = sf.read(score_path)
assert ssr == SR
N = len(score)
vo = np.zeros(N)
prev_end = 0.0
for start, text, *opt in SCRIPT:
    samples, sr = kokoro.create(text, voice=style, speed=opt[0] if opt else SPEED, lang="en-us",
                                sentence_pause=0.42, clause_pause=0.22)
    x = trim(resample_poly(samples.astype(np.float64), SR, sr))
    f = int(0.015 * SR)
    x[:f] *= np.linspace(0, 1, f)
    x[-f:] *= np.linspace(1, 0, f)
    s = max(start, prev_end + MIN_GAP) if prev_end else start
    end = s + len(x) / SR
    flag = f"  (pushed +{s - start:.2f}s)" if s > start + 1e-3 else ""
    print(f"{s:6.2f} - {end:6.2f}  {text}{flag}")
    i = int(s * SR)
    vo[i:i + len(x)] += x[: max(0, min(len(x), N - i))]
    prev_end = end

# ---- Studio VO chain: dry, close, warm, clear
vo = hp(vo, 70)
vo = vo + 0.30 * bp(vo, 120, 280)          # proximity warmth
vo = vo - 0.18 * bp(vo, 350, 700)          # clear the boxiness
vo = vo + 0.20 * bp(vo, 3000, 6000)        # presence and articulation
# de-ess: duck 5.5-9.5 kHz when sibilance spikes
ess = bp(vo, 5500, 9500)
e_env = follower(ess, 0.001, 0.04, 8)
b_env = follower(vo, 0.005, 0.08, 8)
ratio = np.clip(e_env / (b_env + 1e-6), 0, None)
deess = np.where(ratio > 0.35, 0.35 / np.maximum(ratio, 1e-6), 1.0)
vo = vo - ess * (1 - deess)
vo = lp(vo, 15000)
# two-stage compression for a polished, even read
for thr, ratio_c, att, rel in ((0.18, 2.5, 0.01, 0.15), (0.28, 6.0, 0.002, 0.06)):
    env = follower(vo, att, rel)
    gain = np.where(env > thr, (thr + (env - thr) / ratio_c) / np.maximum(env, 1e-9), 1.0)
    vo *= gain
vo /= np.max(np.abs(vo)) / 0.85
# only a whisper of space: Apple VO is dry
rng = np.random.default_rng(3)
ir_t = np.arange(int(0.25 * SR)) / SR
ir = lp(rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 22), 3500, 1)
ir /= np.sqrt(np.sum(ir ** 2))
wet = fftconvolve(vo, ir)[:N]
voL = vo + 0.05 * wet
voR = vo + 0.05 * np.roll(wet, 150)

# ---- Duck the score ~11 dB under speech, smooth in and out
venv = follower(vo, 0.04, 0.9)
duck_amt = np.clip(venv / 0.04, 0, 1)
duck = 1 - duck_amt * (1 - 10 ** (-11 / 20))
mix = score * duck[:, None] * 0.85
mix[:, 0] += voL
mix[:, 1] += voR
mix /= np.max(np.abs(mix)) / 0.93

sf.write(out_path, mix, SR, subtype="PCM_16")
sf.write(out_path.replace(".wav", "_vo-only.wav"), np.stack([voL, voR], 1) / max(np.max(np.abs(voL)), 1e-9) * 0.9, SR, subtype="PCM_16")
print("wrote", out_path)
