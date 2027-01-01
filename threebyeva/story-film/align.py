"""Times the picture to the spoken words.

  python3 align.py

Transcribes build/voiceover.wav with faster-whisper (word timestamps), finds
the cue words below, and writes their times into timeline.js as "cues".
story.html reads them to light up Flour / Water / Salt, the three cards, the
journey ticks and the second promise line exactly as each word is spoken;
the matching glint and tick SFX for score.py are rewritten from the same
times. Run after voiceover.py and before score.py.
"""
import json, re, pathlib, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel

HERE = pathlib.Path(__file__).parent
P = HERE / "timeline.js"
src = P.read_text()
T = json.loads(re.sub(r"^[\s\S]*?window\.TIMELINE\s*=\s*", "", src).strip().rstrip(";"))

# cue name -> (word to find, search after this time)
WANT = {
    "flour": ("flour", 15), "water": ("water", 15), "salt": ("salt", 15),
    "dine": ("sit", 20), "learn": ("learn", 20), "take": ("take", 20),
    "j0": ("hand", 28), "j1": ("mother", 28), "j2": ("daughters", 28), "j3": ("table", 28),
    "seat": ("take", 41.5), "unfold": ("let", 41.5),
}

a, sr = sf.read(HERE / "build" / "voiceover.wav", dtype="float32")
a = resample_poly(a, 1, sr // 16000).astype(np.float32)
m = WhisperModel("small.en", device="cpu", compute_type="int8")
words = [(w.word.strip(" ,.").lower(), w.start, w.end) for s in m.transcribe(a, word_timestamps=True)[0] for w in s.words]

cues, missing = {}, []
for name, (word, after) in WANT.items():
    hit = next((s for w, s, e in words if w == word and s >= after and s not in cues.values()), None)
    if hit is None: missing.append(name)
    else: cues[name] = round(hit, 2)
if missing:
    sys.exit(f"could not find cue words: {missing}\nheard: {words}")

sfx = [x for x in T["sfx"] if x["kind"] not in ("glint", "tick")]
sfx += [{"t": cues[k], "kind": "glint"} for k in ("flour", "water", "salt", "dine", "learn", "take")]
sfx += [{"t": cues[k], "kind": "tick"} for k in ("j0", "j1", "j2", "j3")]
T["sfx"] = sorted(sfx, key=lambda x: x["t"])
T["cues"] = cues


def dump(T):
    out = ["{", f'  "duration": {T["duration"]},', f'  "fps": {T["fps"]},', f'  "bpm": {T["bpm"]},']
    for k in ("scenes", "drops", "sfx", "voice"):
        out.append(f'  "{k}": [\n' + ",\n".join("    " + json.dumps(x) for x in T[k]) + "\n  ],")
    out.append(f'  "cues": {json.dumps(T["cues"])}')
    return "\n".join(out) + "\n}"


P.write_text(src[: src.index("window.TIMELINE")] + "window.TIMELINE = " + dump(T) + ";\n")
for k, v in cues.items():
    print(f"{k:7s} {v:6.2f}")
