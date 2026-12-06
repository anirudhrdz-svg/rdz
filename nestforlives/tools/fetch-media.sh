#!/usr/bin/env bash
# Downloads the brand's existing media from the live WordPress uploads (read-only GET requests)
# and extracts stills from the brand films. Output: media/src/  (originals are not committed for the videos)
set -euo pipefail
cd "$(dirname "$0")/.."
B=https://nestforlives.com/cms/wp-content
mkdir -p media/src media/video
get() { [ -s "$2" ] || curl -fsSL -o "$2" "$1"; }
for f in collection craft hero; do get "$B/plugins/nest-headless/assets/$f.webp" media/src/$f.webp; done
get "$B/plugins/nest-hero-video/assets/nest-hero-poster.webp" media/src/nest-hero-poster.webp
for f in nest-hip-seat-concept nest-pooram-hero nest-pooram-generations toddler-carrying-back-pain; do
  get "$B/uploads/2026/10/$f.webp" media/src/$f.webp; done
get "$B/uploads/2026/10/nest-favicon-white-512.png" media/src/nest-favicon-white-512.png
get "$B/plugins/nest-headless/assets/nest-logo.jpeg" media/src/nest-logo.jpeg
# Films: the cinematic one-shot (Nov 2026) and the illustrated "ways we carry" film (Oct 2026)
get "$B/uploads/2026/11/One-continuous-unbroken-cinematic-shot.MP4" media/video/film.mp4
get "$B/uploads/2026/10/nest-scroll-final.mp4" media/video/illustrated.mp4

still() { ffmpeg -v error -y -ss "$2" -i "$1" -frames:v 1 -q:v 2 "media/src/$3.jpg"; }
# Cinematic film (1920x1080)
still media/video/film.mp4 0.5  film-doorway
still media/video/film.mp4 7.5  film-grandmother
still media/video/film.mp4 14.8 film-garden
# Illustrated film (910x512) — chapter stills for "The ways we carry"
still media/video/illustrated.mp4 4.5  ill-cloth
still media/video/illustrated.mp4 10.5 ill-grandmother
still media/video/illustrated.mp4 6.5  ill-market
still media/video/illustrated.mp4 15.5 ill-design
still media/video/illustrated.mp4 19.3 ill-nest

# Hero film for the web: H.264 (universal) + VP9 (smaller), silent, 720p, faststart
mkdir -p site/assets/video
ffmpeg -v error -y -i media/video/film.mp4 -an -vf "scale=1280:-2,fps=24" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart site/assets/video/film-720.mp4
ffmpeg -v error -y -i media/video/film.mp4 -an -vf "scale=1280:-2,fps=24" -c:v libvpx-vp9 -b:v 0 -crf 38 -row-mt 1 site/assets/video/film-720.webm
ls -la site/assets/video
