# Nest for Lives — website redesign

A storytelling redesign of [nestforlives.com](https://nestforlives.com), built as a fast static front end. The existing
WordPress install under `/cms` stays exactly where it is and keeps doing what it does today: journal CMS, the
waitlist and contact form handler, and the media library.

The full audit, keyword map, redirect map, test results and launch checklist are in **[REPORT.md](REPORT.md)**.

```
nestforlives/
├── build.mjs              static site generator (Node ≥ 18, no dependencies)
├── data/
│   ├── content.mjs        all copy and product facts — verified against the live site; unknowns marked TBC
│   ├── images.json        generated index of responsive image sizes
│   └── wp/posts.json      journal posts synced from WordPress (HTML kept as authored)
├── src/css/main.css       design system (56 KB, ≈ 11 KB gzipped, no framework)
├── src/js/main.js         interactions + analytics events (15 KB, ≈ 5 KB gzipped, no libraries)
├── src/fonts/             Cormorant Garamond + Inter, self-hosted WOFF2 (Latin subset)
├── tools/
│   ├── fetch-media.sh     downloads the brand's own media from /cms uploads, extracts film stills, encodes the hero film
│   ├── images.py          responsive AVIF + WebP derivatives + social cards
│   ├── logo.py            transparent forest / ivory logo from the brand JPEG
│   ├── sync-wp.mjs        pulls published posts from the WordPress REST API (read-only)
│   └── qa.mjs             checks every built page: one h1, unique titles/descriptions, canonicals, JSON-LD, alt text, links
├── media/src/             source images (brand-owned)
└── site/                  ← the built website (deploy this folder)
```

## Build and preview

```bash
node tools/sync-wp.mjs
```

```bash
node build.mjs && node tools/qa.mjs
```

```bash
cd site && python3 -m http.server 8765
```

The forms need the WordPress token endpoint on the same origin, so they show "can't connect" on a local preview. That is
expected; they work once deployed beside `/cms`.

Staging build (served from a sub-folder, `noindex` on every page, `robots.txt` blocks everything):

```bash
node build.mjs --base=/preview/ --staging
```

Images (only needed when adding photography): add the file to `media/src/`, add a key in `tools/images.py`, run
`python3 tools/images.py`, then reference the key with `pic("key", …)` in `build.mjs`.

## Editing content

* **Journal:** write and publish in WordPress (`/cms/wp-admin/`) as today, add a line for the post in `journalMeta`
  in `data/content.mjs` (category, image, SEO title), then sync and rebuild.
* **Everything else:** `data/content.mjs` (facts, FAQ, product data) and the page functions in `build.mjs` (copy).
* **Going on sale:** set `site.commerce = "live"`, add the confirmed price, specs and checkout URL, and switch the Hip Seat
  CTA from waitlist to purchase. The Product/Offer schema hook is in `hipSeat()`.

## Deploying (Hostinger, Apache)

See *Deployment plan* in REPORT.md. In short: take a backup, deploy to `/preview/` with the staging build, test, then
copy `site/` to the web root **without touching `/cms`, `.htaccess` or WordPress**.
