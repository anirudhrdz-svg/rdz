"""Transcribe the voice-over with Whisper and print each segment with its time, to check words and the brand name."""
import sys
import numpy as np, soundfile as sf
from scipy import signal
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
y, sr = sf.read(sys.argv[1] if len(sys.argv) > 1 else "build/vo.wav", always_2d=True)
y = signal.resample_poly(y.mean(1), 16000, sr).astype(np.float32)
# no initial prompt: the brand words must be heard, not suggested
segs, _ = m.transcribe(y, beam_size=5, vad_filter=False)
for s in segs: print(f"{s.start:6.2f} - {s.end:6.2f}  {s.text.strip()}")
