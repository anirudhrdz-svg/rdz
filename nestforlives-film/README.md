# Nest for Lives: "Carry a Little More Life" (52-second brand film)

This is an Apple-style storytelling film for Nest for Lives. It has:

* a black stage with one accent colour, the brand gold;
* a forest-green ambient light;
* large Inter Display type;
* an original score, synthesised in code;
* a calm, close-mic voice-over.

Deliverables in this folder:

| File | What it is |
|---|---|
| `nestforlives-story.mp4` | 1920×1080, 30 fps, H.264 CRF 16, AAC 256k, with voice-over, -14 LUFS |
| `nestforlives-story-music-only.mp4` | the same picture with the score only, -14 LUFS |
| `film.html` | the film as a seekable page: one `render(t)` drives every element. Open it in a browser to scrub or play (play needs `build/mix.wav`, so run the build first) |
| `score.py` | the original score (piano, pulse, drops, sound design locked to picture) → `build/score.wav` |
| `voiceover.py` | the Kokoro TTS voice-over and its processing chain → `build/vo.wav`. Fails if a passage crosses a drop |
| `render.js` | renders the page frame by frame with Playwright into ffmpeg → `build/video.mp4`. `--sheet` renders keyframes only |
| `mix.py` | ducks the music under the voice, normalises to -14 LUFS and muxes both MP4s |
| `check_vo.py` | Whisper transcript of the voice-over, with times |
| `make_assets.py` | cuts the brand's own logo (`../nestforlives/media/src/nest-logo.jpeg`) into the two masks used on the end card |
| `contact-sheet.jpg`, `spectrogram.png` | the checks described below |

## Story

The film has no cuts. Every scene dissolves into the next, with a blur-to-sharp fade, under one continuous camera push. At the three breaths the music fades over about half a second into a soft room tail. It does not stop dead.

All times are in seconds. The beat grid is 96 bpm, anchored on the hits at 5.25, 16.5 and 41.5.

| # | Beat | Time | On screen | Sound |
|---|---|---|---|---|
| 1 | The spark | 0–4.75 | "It starts with a little one, / in your arms." | sparse solo piano |
| — | breath | 4.75–5.25 | the line dissolves into "Yours." | music breathes out |
| 2 | Ownership | 5.25–8.95 | **"Yours."** in gold | deep hit + piano chord, pad |
| 3 | The problem | 9.0–16.0 | Real carrying worries float, slightly blurred: "My back aches.", "Up, please. Again.", "Too hot to carry.", "Will it fit me?", "Can I see their face?", "Is it safe?"… They then collapse to a single gold point | the pulse enters (kick, snaps) |
| — | breath | 16.0–16.5 | only the gold point, breathing | music breathes out |
| 4 | The turn | 16.5–21.4 | NEST FOR LIVES / "A kinder way to carry." The point becomes the golden thread from the website | hit + chord, plucked arpeggio starts |
| 5 | The options | 21.5–28.9 | "Three ways to carry." Three glass cards light up in turn: The Nest Hip Seat ("For the up-and-down years."), The Nest Sling ("The everyday embrace."), The Nest Cover ("A little shelter."), each marked *In development*. Below them: "Each in handwoven Chanderi cotton." | a glint on each card |
| 6 | The journey | 29.0–36.1 | "From the loom to your arms." A gold thread draws across and ticks off each step: Woven (by hand, in Chanderi, Madhya Pradesh), Designed (guided by six disciplines), Fitted (sized for Indian bodies), Carried (close to you, every day) | a tick on each step |
| 7 | The proof | 36.25–41.0 | Counters: **3** carriers in development, **6** design disciplines, **1** handwoven cloth (Chanderi), **2028** first collection planned | pulse at full strength |
| — | breath | 41.0–41.5 | the counters dissolve into the tagline | music breathes out |
| 8 | The promise | 41.5–46.4 | "Carry a little / **more life.**" | hit + chord, piano and pad |
| 9 | The brand | 46.5–52.5 | The Nest lettering draws on, FOR LIVES wipes in and a light sweeps across. Then "Join the waitlist · nestforlives.com" and "First collection in development · 2028" | chime as the logo forms, resolving chord, fade |

## Narration script

The voice-over is Kokoro TTS: a blend of `af_heart` (62%) and the breathier `af_nicole` (38%), at 0.86 speed.

The processing chain is:

1. high-pass at 90 Hz;
2. warmth shelf, +2.5 dB at 220 Hz;
3. presence, +2.5 dB at 3.2 kHz;
4. de-esser on 5–9 kHz;
5. 3:1 compression.

The music is ducked 11 dB under the voice. These are the times printed by `voiceover.py`:

Each passage is one take, so the voice keeps its natural phrasing and breath, with no stitched fragments. Times as printed by `voiceover.py`:

| Time (s) | Passage |
|---|---|
| 0.60–2.90 | It starts with a little one, in your arms. |
| 9.30–14.14 | Every day, you carry them. And every day, it asks a little more of you. |
| 17.30–23.99 | So we're making a kinder way to carry. Three carriers, each in handwoven Chanderi cloth. |
| 29.40–35.93 | Shaped around two bodies, made with Indian summers in mind, and coming in 2028. |
| 42.10–43.69 | Carry a little more life. |
| 47.40–48.63 | Nest for Lives. |

No passage crosses a drop. "Chanderi" is fed to the TTS as "Chun-dery" so it is said the Indian way. Whisper hears it as "chundery".

## Facts used, and where they come from

Every fact is taken from what nestforlives.com publishes, as recorded in `../nestforlives/data/content.mjs`, which was audited on 6 Dec 2026. The film adds nothing beyond that.

* **Three carriers, all in development:** The Nest Hip Seat, The Nest Sling, The Nest Cover. Their one-line descriptions are the site's own.
* **Handwoven Chanderi cotton, from Chanderi, Madhya Pradesh.**
* **Six design disciplines.** "Shaped around two bodies" and "Made with Indian summers in mind" paraphrase the site's Ergonomics and Thermoregulation lines.
* **Sized for Indian bodies** (Hip Seat).
* **First collection planned for 2028.**
* **Tagline:** "Carry a Little More Life."
* **Call to action:** join the waitlist. Pre-launch, so the film shows no prices.

The film makes no safety, certification, medical or comfort-performance claims. The worries in scene 3 are questions parents ask, not claims about the product.

Numbers that differ between pages: none found. The site gives the launch as 2028 throughout.

## Rebuild

You need:

* Node 18+ with Playwright and Chromium;
* Python 3 with numpy, scipy, soundfile, kokoro-onnx, pyloudnorm and faster-whisper;
* ffmpeg.

The Kokoro model files are not committed (they are about 350 MB). Get `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the kokoro-onnx GitHub releases, then put them in `models/` or point `KOKORO_DIR` at them.

```bash
python3 make_assets.py && python3 score.py && python3 voiceover.py
```

```bash
node render.js --workers=4 && python3 mix.py
```

```bash
python3 check_vo.py
```

The steps are independent. To change the copy or the timing, edit `film.html` and re-render. To change the voice, run `voiceover.py` and `mix.py` again; nothing is re-rendered. For paid media, have a voice actor read the script to the times above, and drop the clips into `voiceover.py` in place of the TTS.
