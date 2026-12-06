# Helen & Sons: website redesign concept (private preview)

A responsive, navigable staging prototype for helensons.ae, built around one founder's first year: the first decision, the costs, life after the licence, and the next renewal. It also gives owners who already run a company a one-tap route to renewal support.

**Status: private concept.** The live site was used read-only on 6 December 2026. Nothing here is deployed or indexed. Forms are demos, and WhatsApp and CRM are disabled (staging integrations are marked in the UI). Publishing requires a separate instruction.

```
helensons/
├── build.mjs              static generator (Node ≥ 18, no dependencies): templates + copy
├── data/
│   ├── content.mjs        single source: pricing record, offices, people, services, client story (each fact sourced; ⚑ = confirm)
│   ├── live-urls.txt      170 URLs from the live sitemaps
│   ├── images.json        responsive image index (generated)
│   └── acceptance-results.json
├── src/css/main.css       design system (navy / warm white / graphite / gold; Newsreader + Instrument Sans)
├── src/js/main.js         progressive enhancement: menus, annotations, form, WhatsApp staging dialog, renewal checker
├── tools/
│   ├── images.py          the firm's published photos → responsive WebP
│   ├── copydeck.py        built pages → docs/copy/*.md
│   ├── preview.mjs        screenshots (desktop + mobile)
│   └── acceptance.mjs     the three tasks + mobile, markup and accessibility checks
├── docs/                  handover (see below)
└── site/                  the built preview
```

## Run it

```bash
cd helensons && node build.mjs
```

```bash
cd helensons/site && python3 -m http.server 8790
```

Then open `http://localhost:8790/preview/`. Use **Show annotations** in the top bar to see each frame's heading, source, canonical destination, test and status.

```bash
cd helensons && NODE_PATH=$(npm root -g) node tools/acceptance.mjs
```

## Pages in the preview

`/` · `/services/` · `/company-formation-in-uae/` · `/company-formation-in-uae/trade-license-renewal-dubai/` (existing owner) · `/accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/` (second template example) · `/pricing/` · `/about/` · `/contact/` (+ `/contact/thank-you/`, `/preview/`, 404)

## Handover documents

| Doc | Contents |
|---|---|
| `docs/01-sitemap-and-routes.md` | Sitemap with the three visitor routes; homepage sequence; templates |
| `docs/02-homepage-copy.md` → `docs/copy/` | Full copy decks for every built page |
| `docs/03-url-inventory-and-redirects.md` | All 170 live URLs, treatment, new URLs, consolidation redirects (hypotheses) |
| `docs/04-seo-page-query-map.md` | Intent, title, H1, meta, internal links, next action per priority URL |
| `docs/05-answers-and-geo.md` | Completed answer sections, sourced price comparison, live-site conflicts, citable-material plan |
| `docs/06-structured-data.md` | Organization, 4 × office LocalBusiness, BreadcrumbList samples from the build |
| `docs/07-launch-qa.md` | Launch QA sheet: access, crawlers (Googlebot, OAI-SearchBot, GPTBot), canonicals, CWV, forms |
| `docs/08-materials-needed.md` | Decisions, content and the photo shot brief |
| `docs/09-service-template-and-content-plan.md` | Five-question template, opening question per service, rollout waves |
| `docs/10-forms-whatsapp-crm-mapping.md` | Current → proposed form, WhatsApp reference, TeleCRM field mapping |
| `docs/11-measurement-plan.md` | Baseline, 30/60/90-day reporting, AI-answer sample log |
| `docs/12-test-results.md` | 63 automated checks, all passing |

## Before anyone launches this

1. Resolve the items in `docs/08-materials-needed.md`, above all pricing approval and the two phone-number and visa conflicts.
2. Set `site.staging = false` (data) and `STAGING = false` (JS), and connect the form to a server-side TeleCRM handler.
3. Remove the preview `noindex`, `_headers` and `robots.txt` blocks as described in `docs/07-launch-qa.md`.
