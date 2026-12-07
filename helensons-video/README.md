# Helen & Sons — "Your ambition. Our expertise."

A 53-second storytelling film for [helensons.ae](https://helensons.ae) business setup, styled after Apple's motion language: black stage, large display type, blur-to-sharp reveals, and the brand's own gold (#BC8706 → #E5B931 → #F9E27A, sampled from the logo).

**Watch:** `helensons-story.mp4` (1920×1080, 30 fps, H.264 + AAC, with voice-over)

Without voice-over: `helensons-story-music-only.mp4`

## Story

| Time | Beat | On screen |
|---|---|---|
| 0–5s | The spark | *Every great company starts with an idea.* |
| 5–9s | Ownership | **Yours.** (gold, slow push) |
| 9–15s | The overwhelm | *Then come the questions.* Licence, visas, bank account, Emirates ID, VAT and approvals drift in, then collapse to a point |
| 15–19s | The turn | *We make it simple.* (Helen & Sons, since 2007) |
| 19–27s | The options | *Three ways to begin.* Mainland, Free Zone and Offshore cards, each lit in turn |
| 27–34s | The journey | *From idea to open for business.* A timeline lights up: jurisdiction, then trade licence, investor visa, Emirates ID, bank account |
| 34–41s | The proof | 19+ years · 3,400+ companies formed · 4.9 Google rating · 4 offices across 3 emirates |
| 41–46s | The promise | *Your ambition. Our expertise.* |
| 46–53s | The brand | The Helen and Sons emblem draws on with a clockwise sweep, glides left as the wordmark wipes in, and a light sweep crosses the logo; then "Business setup from AED 4,888" and helensons.ae |

All figures and copy come from helensons.ae, /business_setup and /business-setup-dubai (read December 2026).

## Sound: in the style of an Apple ad

**Voice.** Intimate, unhurried and close-mic'd. It says less than the screen does, and the silences carry as much as the words:

> Every great company… starts with an idea. · Yours. · Then come the questions. Which licence. Which visa. Which bank. · At Helen and Sons, we make it simple. · Mainland. Free zone. Offshore. We help you choose the right path, with a clear plan from day one. · We take care of every step. Your licence. Your visa. Your Emirates ID. Your bank account. · Since two thousand and seven. Three thousand four hundred companies. And counting. · Your ambition. Our expertise. · Helen and Sons. Let's start yours.

The voice is generated with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) (open-weights neural TTS), blending `af_heart` (warm) with `af_nicole` (soft, breathy) at a slow 0.86 speed with long phrase pauses. It is processed like a studio VO: proximity warmth, presence lift, de-essing and two-stage compression, kept almost dry.

**Music.** Minimal piano, a soft 100 bpm electronic pulse (kick, snaps, plucked arpeggio) that builds through the story, and three hard drops to silence: before "Yours.", before "simple." and before "Your ambition." Each drop is followed by a single hit. Sound design is locked to the picture: whooshes on transitions, glints as the cards light, ticks as each timeline step completes, and a chime as the seal draws.

**Mix.** The score ducks about 11 dB under the voice. Both versions are normalised to -14 LUFS for social media. To use a recorded human voice instead, drop the clips in at the same start times in `voiceover.py`.

## Files

- `index.html`: the film as a seekable web animation. Open it in a browser to play it, scrub it and hear the score.
- `score.py`: the original ambient score, synthesised in numpy with cues aligned to each scene change (`python3 score.py score.wav`).
- `helensons-score.m4a`: the score alone; `helensons-mix.m4a`: score plus voice.
- `voiceover.py`: the voice-over script, timings and mix (`python3 voiceover.py kokoro-v1.0.onnx voices-v1.0.bin score.wav mix.wav`; model files from the kokoro-onnx releases).
- `helensons-logo.png` / `helensons-logo.js`: the official logo (2× upscale), and the same logo embedded as a data URI so it can act as a CSS mask when the page is opened from disk.
- `render.js`: renders the page frame by frame through Playwright into ffmpeg (`node render.js 30 out.mp4 score.wav`).

To re-render after editing copy or timing:

```bash
python3 score.py /tmp/score.wav
node render.js 30 helensons-story.mp4 /tmp/score.wav
```

For a vertical cut (Reels or Stories), change `#stage` to 1080×1920 and adjust the layout values.
