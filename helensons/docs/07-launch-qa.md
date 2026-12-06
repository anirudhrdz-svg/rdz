# Launch QA sheet

For a **future, separately authorised launch**. Nothing in this repository is published. The preview carries `noindex, nofollow` in every page, `X-Robots-Tag: noindex` in `site/_headers`, and `Disallow: /` in `robots.txt`.

Columns: **Check** · **How** · **Owner** · **Result** (blank until run).

## Access and indexing

| Check | How | Owner | Result |
|---|---|---|---|
| Preview stays private until launch | Host behind basic auth or Cloudflare Access; confirm a logged-out request gets 401/403 | Dev | |
| Remove preview blocks on launch | Delete `<meta name="robots" content="noindex, nofollow">` from the template, remove `_headers` X-Robots-Tag, replace `robots.txt` | Dev | |
| Launch `robots.txt` | `User-agent: *` / `Allow: /` / `Disallow: /wp-admin/` / `Sitemap: https://helensons.ae/sitemap_index.xml` | Dev | |
| Googlebot can crawl intended public pages | GSC URL Inspection → Live test on Home, Pricing, Formation, Renewals, Contact | SEO | |
| **OAI-SearchBot** allowed on public pages (for ChatGPT search) | No `Disallow` for `OAI-SearchBot` in robots.txt; check CDN/WAF bot rules don't block it (Cloudflare “AI bots” toggle, Bot Fight Mode) | Dev | |
| **GPTBot** (training) handled separately | Decide policy with management; if opting out: `User-agent: GPTBot` / `Disallow: /`. This does not affect OAI-SearchBot | Management | |
| Other crawlers | Review CDN logs for Bingbot, Google-Extended (Gemini training control, separate from Googlebot), PerplexityBot; document decisions | SEO | |
| Canonicals | Each page's canonical is itself on `https://helensons.ae/`, trailing slash, no parameters; no canonical to staging | SEO | |
| One canonical per page | Make sure the SEO plugin doesn't emit a second canonical | Dev | |
| XML sitemap | Indexable pages only (no thank-you, preview, 404, parameter URLs); submitted in GSC | SEO | |
| Crawlable navigation | Nav and footer links are `<a href>` in the HTML (they are: menus use `<details>`; the links exist without JS) | Dev | |
| Redirects | Only the approved consolidations from `03-url-inventory-and-redirects.md`, as 301s, preserving query strings; no chains | SEO | |
| Campaign destinations | Export live Google Ads and Meta final URLs; every one returns 200 and keeps `utm_*`, `gclid`, `fbclid` | Marketing | |

## Content and claims

| Check | How | Owner | Result |
|---|---|---|---|
| Pricing record approved | `validUntil` and `approvedBy` set; conflicts 1–5 in `05-answers-and-geo.md` resolved | Finance | |
| Prices render in HTML | View source shows AED amounts (they are static HTML) | Dev | |
| Review counts current | Google rating and count rechecked on launch day | Marketing | |
| Awards and partner status | Certificates on file for Asia Business Outlook 2022, Shams 2024, RAKEZ 2025, Zoho partner tier | Marketing | |
| No implied government endorsement | “Authorities we file with” disclaimer present; no authority logos used as badges | Legal | |
| No approval promises | Search copy for “guarantee”, “100% approval”, “promise” | Copy | |
| Testimonials | Each quote verbatim, attributed, with consent where named on a client story | Marketing | |
| Reviewer bylines and dates | Every answer block shows a named reviewer and a review date | Each reviewer | |
| Banned phrases | None of: “unlock your potential”, “seamless”, “trusted partner”, “one-stop” in new templates | Copy | |
| NAP consistency | Each office's name, address, phone, hours and map link match its Google Business Profile | Ops | |

## Performance and UX (Core Web Vitals)

| Check | Target | How | Result |
|---|---|---|---|
| LCP (mobile, Home) | ≤ 2.5 s p75 | PageSpeed Insights / CrUX; the hero image has `fetchpriority="high"` and responsive `srcset` | |
| CLS | ≤ 0.1 | Every `<img>` has width/height (verified by `tools/acceptance.mjs`); fonts preloaded with `font-display: swap` | |
| INP | ≤ 200 ms | One small script (~10 KB), no libraries | |
| Story video, if added | Static `poster` image, `preload="none"`, no autoplay with sound | | |
| Mobile layout | No horizontal overflow at 320–430 px | `tools/acceptance.mjs` | |
| Tap targets | ≥ 44 px | `tools/acceptance.mjs` | |
| Keyboard | Visible focus on every control; Escape closes menus | `tools/acceptance.mjs` + manual | |
| Reduced motion | No reveal animation, no smooth scroll | `prefers-reduced-motion` honoured in CSS and JS | |
| WhatsApp does not obscure the form | Dock hides while a form is on screen and while typing | `tools/acceptance.mjs` | |
| Screen reader pass | VoiceOver iOS + NVDA: hero, route links, form errors, success state | Manual | |

## Forms, WhatsApp and CRM

See `10-forms-whatsapp-crm-mapping.md`. Before launch: set `site.staging = false` in `data/content.mjs` **and** `STAGING = false` in `src/js/main.js`. Connect the TeleCRM endpoint server-side, never from the browser with a key. Send one end-to-end test lead per route, then delete the test leads.
