# Prompt: Apple-style storytelling film for any business

Copy the prompt below into a new Claude Code session, fill in the `[brackets]`, and attach the logo. It reproduces the Helen & Sons film pipeline: a story script, a seekable HTML animation, an original score, an AI voice-over, a rendered MP4, and checks on the result.

---

## The prompt

```text
Create a ~50-second storytelling motion-design video for [BUSINESS NAME], in the style of an Apple ad.

BUSINESS
- Website(s) to read first: [https://example.com, https://example.com/services]
- What they do, in one line: [e.g. "UAE business setup consultancy"]
- Audience: [e.g. "first-time founders and investors moving to Dubai"]
- Location/market: [e.g. "Dubai, UAE"]
- Logo: [attached PNG/SVG] (use it for the end card, and sample the brand colours from it)
- Brand colours if known: [hex codes, or "sample from logo"]
- Must-say facts (only real ones from the site): [years in business, customers served, rating, offices, starting price]
- Call to action and URL for the end card: [e.g. "Packages from AED 4,888 · example.com"]
- Language and accent of the voice-over: [e.g. "English, warm American female"] (optional: [Arabic version too])
- Formats needed: [16:9 1080p] (optional: [9:16 for Reels/Stories], [15s cut])

STORY (adapt the beats to this business; keep the arc)
1. The spark: a universal opening line about the customer's dream (e.g. "Every great company starts with an idea.").
2. Ownership: one huge word in brand colour (e.g. "Yours.").
3. The problem: the customer's real worries float around the screen, slightly blurred, then collapse to a point.
4. The turn: "[Brand] makes it simple." (or the brand's own promise).
5. The options: 3 glass cards for the main products/services, each lighting up in turn.
6. The journey: a timeline whose line draws across and ticks off each step from start to result.
7. The proof: 3-4 animated counters with real stats.
8. The promise: the brand's tagline, as two lines (the second in brand colour).
9. The brand: the logo animates on (the emblem draws on, then the wordmark wipes in, then a light sweep across it), with the CTA and URL.

VISUAL STYLE (Apple)
- Black stage, 1920x1080, one accent colour (the brand gold or blue etc.) used sparingly as gradient text and glows.
- Large display type (Inter Display / SF-like), tight letter-spacing, one idea per screen.
- Motion: blur-to-sharp fade-ups with expo-out easing, a slow camera push, soft drifting ambient light, a vignette.
- No stock photos and no clutter. Line icons only.

SOUND (Apple)
- Original score, synthesised in code (no licensed music): sparse solo piano opening, a soft ~100 bpm pulse
  (kick, snaps, plucked arpeggio) that builds through the middle, and HARD DROPS TO SILENCE right before the
  2-3 key lines, each followed by a single deep hit + piano chord. Sound design locked to picture: whooshes on
  scene changes, glints on cards, ticks on timeline steps, a chime when the logo forms.
- Voice-over: intimate, unhurried, close-mic and dry. Says LESS than the screen; silence does half the work.
  Use Kokoro TTS (kokoro-onnx), blending a warm voice with a slightly breathy one at about 0.86 speed with
  longer phrase pauses. Chain: high-pass, warmth, presence, de-ess, gentle compression. Duck the music about 11 dB
  under the voice. Never let a line cross a silence drop; cut words rather than rush.
- Loudness: normalise the final mix to -14 LUFS.

BUILD
- Make the film a seekable HTML page: one render(t) function drives every element, so any frame is reproducible.
  It plays in a browser with a scrubber.
- Render frame by frame with Playwright into ffmpeg (H.264 CRF 16, yuv420p, faststart) at 30 fps, then mux the audio.
- Keep the score, voice-over and render as separate scripts so copy, timing and voice can change without redoing
  everything.
- Embed the logo as a data URI if it's used as a CSS mask (file:// pages can't mask with external images).

CHECK BEFORE DELIVERING
- Use only facts found on the website; list any numbers that differ between pages and say which you used.
- Look at a contact sheet of keyframes: no overlapping text, nothing cropped, logo crisp.
- Look at a spectrogram of the score: no muddy sub-bass, and clean silences at the drops.
- Transcribe the voice-over with Whisper to confirm every word and the brand name are pronounced correctly.
- Confirm the voice lines fit their scenes (print each line's start and end times).

DELIVER
- [business]-story.mp4 (with voice-over) and [business]-story-music-only.mp4
- The HTML source, score.py, voiceover.py, render.js and a README with the story table and the narration script.
- Commit to a new folder in the repo and send me the MP4.
```

---

## Short version

For when the business is simple and you trust the defaults:

```text
Make a 50-second Apple-style storytelling video for [BUSINESS] ([WEBSITE]), the same way as
helensons-video/ in this repo: read the site for real facts, use the attached logo and its
colours, follow the 9-beat story arc (spark, "Yours.", the problem, the turn, 3 options, the journey,
proof, the promise, the logo end card), with an original piano-and-pulse score that drops to silence
before key lines and a calm, close-mic Kokoro voice-over. Render to 1080p MP4 with and without the
voice-over, check it (contact sheet, Whisper transcript, -14 LUFS) and send it to me.
```

## Tips

- **Give it real numbers.** The proof scene only works with true stats. If the site has none, use years in business, the number of locations, or a rating.
- **Keep the voice-over short.** 15-18 short lines is the ceiling for 50 seconds. If a line gets pushed late, cut it.
- **For paid ads,** have a voice actor read the final script to the printed timings and drop the clips into `voiceover.py` in place of the TTS.
- **Vertical cut:** ask for "a 1080x1920 version with the layout restacked for 9:16", not just a crop.
- **Arabic or bilingual:** Kokoro has no Arabic voice, so ask for an Arabic script and a recorded VO, or an Arabic TTS model the session can download.
