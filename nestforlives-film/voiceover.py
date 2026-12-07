"""Voice-over: Kokoro TTS (kokoro-onnx), a warm voice blended with a breathy one, slowed, then a dry close-mic chain.
Writes vo.wav (48 kHz mono, at the film's timeline) and vo_timing.json (each line's start and end).
Models: kokoro-v1.0.onnx and voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx releases); set KOKORO_DIR."""
import json, os, sys
import numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
DUR = 52.5
SILENCES = [(4.75, 5.25), (16.0, 16.5), (41.0, 41.5)]  # music drops: no voice may cross these

# (start in seconds, text as spoken, text as shown in the script). Says less than the screen.
LINES = [
    (0.70, "It starts with a little one,", "It starts with a little one,"),
    (2.55, "in your arms.", "in your arms."),
    (9.40, "Every day, you carry them.", "Every day, you carry them."),
    (12.30, "And every day, it asks a little more of you.", "And every day, it asks a little more of you."),
    (17.70, "So we're making a kinder way to carry.", "So we're making a kinder way to carry."),
    (22.30, "Three carriers.", "Three carriers."),
    (24.40, "Each in handwoven Chun-dery cloth.", "Each in handwoven Chanderi cloth."),
    (29.70, "Shaped around two bodies.", "Shaped around two bodies."),
    (32.30, "Made with Indian summers in mind.", "Made with Indian summers in mind."),
    (36.90, "Coming in twenty twenty-eight.", "Coming in 2028."),
    (42.30, "Carry a little more life.", "Carry a little more life."),
    (47.70, "Nest for Lives.", "Nest for Lives."),
]

def tts():
    d = os.environ.get("KOKORO_DIR", os.path.join(HERE, "models"))
    k = Kokoro(os.path.join(d, "kokoro-v1.0.onnx"), os.path.join(d, "voices-v1.0.bin"))
    voice = 0.62 * k.get_voice_style("af_heart") + 0.38 * k.get_voice_style("af_nicole")  # warm + slightly breathy
    clips = []
    for start, said, _ in LINES:
        y, sr = k.create(said, voice=voice, speed=0.86, lang="en-us")
        y = signal.resample_poly(y, SR, sr).astype(np.float64)
        # trim leading/trailing silence so the timings are true
        env = np.convolve(np.abs(y), np.ones(480) / 480, "same"); idx = np.where(env > 0.01)[0]
        y = y[max(0, idx[0] - 240): idx[-1] + 2400]
        clips.append(y)
    return clips

def biquad(kind, f, q=0.707, gain_db=0.0):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f / SR; c, s = np.cos(w), np.sin(w); al = s / (2 * q)
    if kind == "hp": b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]
    elif kind == "peak": b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]
    elif kind == "lowshelf":
        sq = 2 * np.sqrt(A) * al
        b = [A * ((A + 1) - (A - 1) * c + sq), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - sq)]
        a = [(A + 1) + (A - 1) * c + sq, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - sq]
    return np.array(b) / a[0], np.array(a) / a[0]

def chain(y):
    for k in [("hp", 90, 0.7, 0), ("lowshelf", 220, 0.7, 2.5), ("peak", 3200, 0.9, 2.5), ("peak", 11000, 0.7, 1.0)]:
        y = signal.lfilter(*biquad(*k), y)
    # de-ess: duck the 5-9 kHz band when it gets loud
    b, a = signal.butter(2, [5000, 9000], "bandpass", fs=SR); s = signal.lfilter(b, a, y)
    env = np.sqrt(signal.lfilter([0.01], [1, -0.99], s ** 2) + 1e-12)
    thr = 0.04; g = np.minimum(1, (thr / np.maximum(env, 1e-9)) ** 0.6)
    y = y - s * (1 - g)
    # gentle compression, 3:1 above -20 dBFS, soft attack/release
    lvl = np.sqrt(signal.lfilter([0.002], [1, -0.998], y ** 2) + 1e-12); db = 20 * np.log10(lvl)
    gr = np.where(db > -20, (db + 20) * (1 / 3 - 1), 0.0)
    y = y * 10 ** (gr / 20)
    return y / (np.abs(y).max() + 1e-9) * 0.7

def main():
    clips = tts()
    out = np.zeros(int(DUR * SR)); timing = []; ok = True
    for (start, _, shown), y in zip(LINES, clips):
        y = chain(y); i = int(start * SR); end = start + len(y) / SR
        out[i:i + len(y)] += y[: len(out) - i]
        hits = [s for s in SILENCES if start < s[1] and end > s[0]]
        flag = "  <-- CROSSES A SILENCE DROP" if hits else ""
        ok &= not hits
        timing.append({"start": round(start, 2), "end": round(end, 2), "text": shown})
        print(f"{start:6.2f} - {end:6.2f}  {shown}{flag}")
    sf.write(os.path.join(HERE, "build/vo.wav"), out.astype(np.float32), SR)
    json.dump(timing, open(os.path.join(HERE, "build/vo_timing.json"), "w"), indent=1)
    if not ok: sys.exit("A line crosses a silence drop: move or cut it.")

if __name__ == "__main__":
    main()
