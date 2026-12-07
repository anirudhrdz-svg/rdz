# Helen & Sons — "Your ambition. Our expertise."

A 53-second storytelling film for [helensons.ae](https://helensons.ae) business setup, styled after Apple's motion language: black stage, large display type, blur-to-sharp reveals, and a single warm sand-gold accent.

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
| 46–53s | The brand | H&S seal draws on, Helen & Sons wordmark, "Business setup from AED 4,888" and helensons.ae |

All figures and copy come from helensons.ae, /business_setup and /business-setup-dubai (read December 2026).

## Voice-over

A calm, unhurried narrator in the style of Apple's films. It speaks only a few lines and leaves the on-screen headlines to the viewer.

> Every great company starts with an idea. · Yours. · Then come the questions. Which licence. Which visa. Which bank. Where do you even begin? · At Helen and Sons, we make it simple. · Mainland. Free zone. Offshore. We help you choose the right path, with a clear plan from day one. · Then we take care of every step. Your licence. Your visa. Your Emirates ID. Your bank account. · Since two thousand and seven, we've helped more than three thousand four hundred companies start in the UAE. · Your ambition. Our expertise. · Helen and Sons. Let's start yours.

The voice is generated with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) (open-weights neural TTS, voice `af_heart`), then EQ'd and compressed and given a small room. The score ducks by about 8 dB under the voice, and the mix is normalised to -14 LUFS for social media. To swap in a recorded human voice, replace the lines in `voiceover.py` with audio clips at the same start times.

## Files

- `index.html`: the film as a seekable web animation. Open it in a browser to play it, scrub it and hear the score.
- `score.py`: the original ambient score, synthesised in numpy with cues aligned to each scene change (`python3 score.py score.wav`).
- `helensons-score.m4a`: the score alone; `helensons-mix.m4a`: score plus voice.
- `voiceover.py`: the voice-over script, timings and mix (`python3 voiceover.py kokoro-v1.0.onnx voices-v1.0.bin score.wav mix.wav af_heart 0.92`).
- `render.js`: renders the page frame by frame through Playwright into ffmpeg (`node render.js 30 out.mp4 score.wav`).

To re-render after editing copy or timing:

```bash
python3 score.py /tmp/score.wav
node render.js 30 helensons-story.mp4 /tmp/score.wav
```

For a vertical cut (Reels or Stories), change `#stage` to 1080×1920 and adjust the layout values.
