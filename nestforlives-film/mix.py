"""Mix the score and the voice-over, duck the music ~11 dB under the voice, normalise to -14 LUFS (peaks under -1 dBFS),
then mux with build/video.mp4. Writes nestforlives-story.mp4 and nestforlives-story-music-only.mp4."""
import os, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__)); B = lambda f: os.path.join(HERE, "build", f)
music, sr = sf.read(B("score.wav")); vo, sr2 = sf.read(B("vo.wav")); assert sr == sr2
n = min(len(music), len(vo)); music, vo = music[:n], vo[:n]

# sidechain: a smoothed voice envelope (fast attack, slow release) drives up to 11 dB of gain reduction
env = np.abs(vo); att, rel = np.exp(-1 / (0.03 * sr)), np.exp(-1 / (0.45 * sr))
e = np.zeros(n); prev = 0.0
for i in range(0, n, 64):                      # block-wise for speed
    x = env[i:i + 64].max(); c = att if x > prev else rel; prev = c * prev + (1 - c) * x; e[i:i + 64] = prev
duck = 10 ** (-11 * np.clip(e / 0.05, 0, 1) / 20)
duck = signal.savgol_filter(duck, 4801, 2)      # no zipper noise

def normalise(x, target=-14.0):
    meter = pyln.Meter(sr); x = pyln.normalize.loudness(x, meter.integrated_loudness(x), target)
    peak = np.abs(x).max()
    if peak > 0.89:   # keep sample peaks under -1 dBFS with a soft knee rather than a clip
        x = np.sign(x) * np.where(np.abs(x) > 0.7, 0.7 + (0.89 - 0.7) * np.tanh((np.abs(x) - 0.7) / (0.89 - 0.7)), np.abs(x))
    print(f"  loudness {meter.integrated_loudness(x):.1f} LUFS, peak {20 * np.log10(np.abs(x).max()):.1f} dBFS")
    return x

print("with voice-over:"); mix = normalise(music * duck[:, None] + vo[:, None] * 0.95)
print("music only:"); mo = normalise(music.copy())
sf.write(B("mix.wav"), mix.astype(np.float32), sr); sf.write(B("music.wav"), mo.astype(np.float32), sr)

for wav, out in (("mix.wav", "nestforlives-story.mp4"), ("music.wav", "nestforlives-story-music-only.mp4")):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", B("video.mp4"), "-i", B(wav), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest", "-movflags", "+faststart",
                    os.path.join(HERE, out)], check=True)
    print("wrote", out)
