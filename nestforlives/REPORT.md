# Nest for Lives — redesign report

Prepared 6 December 2026. Everything below was checked against the live site on that date.

## 1. What the audit found (Phase 1)

| Area | Finding | Consequence for the redesign |
|---|---|---|
| **Business stage** | Pre-launch. The site says *"Baby carriers in development"*, *"THE FIRST CHAPTER — 2028"*. Three designs: **The Nest Sling, The Nest Cover, The Nest Hip Seat**. No prices, no cart, a waitlist. | The Hip Seat page is a full product page, but it says "In development", shows no price and asks people to join the waitlist. Purchase is a switch in `data/content.mjs`, not a rebuild. |
| **Hosting** | Hostinger (Apache, hCDN), `platform: hostinger` header. | Static files at the web root. Nothing server-side to change. |
| **CMS** | WordPress at `/cms/`, with a custom plugin `nest-headless` that renders the public pages as static HTML at the root, and `nest-hero-video` for the hero. Custom post type `nh_part` (header, footer). Plugins visible in the REST index: Hostinger tools, Google Site Kit. | WordPress, `/cms`, the plugins and `.htaccess` are untouched. Journal content is read from the REST API and rendered as authored (Gutenberg block classes, inline styles and scripts kept). |
| **Forms** | Waitlist and contact `POST` to `/cms/wp-admin/admin-post.php` with `action=nh_submit`, `kind`, `_wpnonce` (from `GET /cms/wp-json/nest-headless/v1/token?kind=…`), honeypot `company`, and fields `name, email, country, interest (all/sling/cover/hipseat), consent` or `name, email, message`. Result comes back as `?nh_status=saved|invalid|slow|error|removed`. | Same endpoint, same field names, same nonce flow, same status messages. Tested against a mock of both endpoints (section 7). |
| **Form bug** | The live forms render `_wp_http_referer` as `/cms/wp-cron.php?doing_wp_cron=…` (the page was cached during a cron run). If the handler redirects to the referer, people land on a cron URL. | The new forms set `_wp_http_referer` to the page they're on. |
| **Indexed URLs** | `sitemap.xml`: `/`, `/journal/`, `/contact/`, and three posts. WordPress also publishes `/cms/wp-sitemap.xml` with `/cms/<slug>/` duplicates of every post. | All six URLs keep the same address. See the redirect map. |
| **robots.txt** | Disallows `/cms/wp-admin/` and `/cms/wp-json/`, points to `/sitemap.xml`. | Kept line for line; the sitemap now lists 13 URLs. |
| **Broken link** | Every form links to `/privacy/`, which returns 404. | `/privacy/` now exists (draft, needs owner approval). |
| **Analytics** | No GA4, GTM or pixel on the public pages. Google Site Kit is installed in `/cms` but outputs nothing on the headless pages. | An event layer is built in (section 8). No tag is loaded until one ID is set, so nothing double-counts. |
| **Structured data** | Only on one post, injected by JavaScript, including `FAQPage`. Nothing site-wide. | Server-rendered `Organization`, `WebSite`, `WebPage`, `BreadcrumbList`, `BlogPosting`/`Article` on every page. The client-side `FAQPage` injection is switched off at render time. |
| **Imagery** | Every image and both films on the site are illustrative, and many are AI-generated. The site discloses this in captions and the footer. | Used, with the same disclosure. **Real photography is the biggest gap** (section 10). |
| **Claims** | The live site is careful: certifications are labelled as targets, suitability "to be confirmed". | Kept that standard. No certification, test result, review, rating, customer count, price, dimension or age/weight limit appears anywhere as fact. |

## 2. Pages

| URL | Status | Purpose | Primary query (intent) |
|---|---|---|---|
| `/` | redesigned | The brand story in 12 sections, waitlist | nest for lives; handwoven baby carrier India (brand / discovery) |
| `/collection/` | **new** | The three designs + "Find your nest" finder | baby carrier India (commercial) |
| `/collection/hip-seat/` | **new** | Product page for the hero product | baby hip seat; hip seat baby carrier (commercial) |
| `/our-story/` | **new** | About: why the brand exists | — (entity / brand) |
| `/science-of-carrying/` | **new** | What we believe: six disciplines, T.I.C.K.S., hips, quality roadmap | ergonomic babywearing; safe babywearing (informational) |
| `/guides/what-is-a-baby-hip-seat/` | **new** | AEO guide answering 8 parent questions | what is a baby hip seat; hip seat vs carrier (informational) |
| `/journal/` | redesigned, same URL | Journal index with category filter | babywearing stories India |
| `/journal/why-your-back-hurts-when-you-carry-your-toddler/` | same URL, new template | — | why does my back hurt carrying my toddler |
| `/journal/the-art-of-carrying-forward/` | same URL, new template | — | — |
| `/journal/thrissur-pooram-with-a-baby/` | same URL, new template | — | Thrissur Pooram with a baby |
| `/faq/` | **new** | All questions, grouped | — |
| `/contact/` | redesigned, same URL | Contact form (WordPress) | contact nest for lives |
| `/privacy/` | **new** (was 404) | What the forms collect | — |
| `/shipping-returns/` | **new**, `noindex` | Placeholder until a policy exists | — |
| `/404.html` | **new**, `noindex` | Helpful not-found page | — |

### The homepage, section by section

1. **Cinematic hero.** The brand's own one-shot film (originally 24 MB HEVC, now 0.8 MB WebM / 1.3 MB MP4, 720p, silent), a still from it as the poster, headline *"Some things are meant to be carried close."*, both CTAs, the tagline, a pause control and an honest status line ("First collection in development · Launch planned for 2028"). The film loads after the page is idle, never on Save-Data or 2G, and not at all with reduced motion.
2. **The emotional connection.** *"Before they take their first steps, they take a thousand in your arms."*
3. **The problem.** *"Love should never have to feel this heavy."* A day told as a timeline (7:15 a.m. to 10 p.m.), a pointer to see a doctor for sharp pain, and a link to the back-pain article. No medical claims.
4. **The ways we carry.** Five chapters plus a coda, pinned and scrolled sideways on desktop, swipeable on phones, a plain vertical list with reduced motion. Stills come from the brand's illustrated film, which already draws a golden thread through every frame; the site's own thread runs across the track.
5. **Introducing the Hip Seat.** Concept render, the four design decisions the live site has already published, status, CTA.
6. **Craft and materials.** Chanderi, Madhya Pradesh; fibre, loom, hands.
7. **Designed around real life.** An asymmetric mosaic: home, walk, travel, market, grandparents, shared carrying. Two scenes are typographic on purpose, because there is no honest image for them yet.
8. **The science of carrying.** The six disciplines from the live site, framed as questions. CTA *Explore what we believe*.
9. **Journal.** *"Stories worth carrying forward."*
10. **Community.** *"Every parent has a story."* No testimonials, and it says why. CTA *Become part of our story* opens the contact form with a story prompt.
11. **FAQ teaser and waitlist**, then the **final statement**.
12. **Footer** with every link the brief asked for that has a real destination.

Old homepage anchors still work: `#collection`, `#science`, `#craft`, `#journal`, `#faq`, `#waitlist`, `#old-wisdom`. Existing posts link to `/#waitlist` and `/#collection`, and both land in the right place.

## 3. Design system (Phase 3)

* **Colour.** Forest `#344735` and ivory `#F9F6F0` carry the site; paper `#F3EEE4` and deep forest `#263526` add depth. Gold `#958365` is used only as line and thread. Terracotta `#C85A32` appears in a few places: the timeline, the status pulse and focus rings.
* **Accessible tints**, because three brand colours fail AA for small text on ivory (gold 3.4:1, sage 3.7:1, terracotta 3.9:1): gold-ink `#7A6948` (4.9:1) for labels, terra-ink `#A84722` (5.4:1), and gold-pale `#D9C9A8` on forest (6.1:1). The brand colours are kept for display type and decoration.
* **Type.** Cormorant Garamond for display, set large, light and tight, with italics in sage for the second clause of each headline. Inter for body and small uppercase labels with wide tracking. Both are self-hosted (125 KB total), preloaded, `font-display: swap`, with metric-adjusted fallbacks so text doesn't shift when the fonts arrive.
* **Components.** Square-cornered buttons whose fill wipes in on hover, underlined text links, hairline-ruled lists in place of card grids, accordions, chips, the waitlist block, the spec table, hotspots, a full-screen menu built on `<dialog>`.
* **Motion.** Headlines rise line by line, images unmask, a little parallax, the golden thread draws itself as you scroll. Above-the-fold text animates in CSS only, so the largest paint never waits on JavaScript. Everything is off under `prefers-reduced-motion`.

## 4. SEO (Phase 6)

* A unique title (≤ 75 characters) and meta description (70–170 characters) on every page, one `<h1>`, a logical H2/H3 order, canonical URLs on the production domain, Open Graph and Twitter cards with a 1200×630 image per page type, and breadcrumbs (visible and in `BreadcrumbList`).
* `sitemap.xml` lists the 13 indexable URLs with `lastmod` (posts use their WordPress modified date). `robots.txt` is unchanged apart from the sitemap now being complete.
* Images: AVIF with WebP fallback, 3–5 widths each, `srcset`/`sizes`, intrinsic width and height, lazy below the fold, descriptive alt text written per use (empty alt only where an image is decorative next to its own caption).
* **Structured data**, validated as JSON by `tools/qa.mjs` on every build: `Organization` (logo, slogan, `sameAs` Instagram, `knowsAbout`), `WebSite`, `WebPage`, `AboutPage`, `ContactPage`, `CollectionPage`, `ItemList`, `BreadcrumbList`, `Article` (guide), and `BlogPosting` with `Person` author for the bylined post.
* **Deliberately not used:** `Product`/`Offer` (there is no price or availability yet; a Product without offers, reviews or ratings is an invalid rich-result item), `FAQPage` (Google limits FAQ rich results to authoritative government and health sites), `AggregateRating`/`Review` (none exist).
* **Internal linking:** problem → back-pain article; Hip Seat → guide, science, journal; guide → product and article; every page → waitlist; the footer reaches every indexable page.

### Keyword map

I could not reach a keyword-volume tool from this environment. The map below comes from reading the live Indian results pages for each topic. **Validate volumes in Google Keyword Planner and Search Console before committing content budget.**

What the results pages show (Dec 2026): "baby hip seat" and "hip seat baby carrier" in India are dominated by marketplace listings (Nykaa Fashion, BigBasket, Meesho) and Indian mass brands (LuvLap, Baybee, R for Rabbit, Chicco), priced roughly ₹1,700–9,000. Informational queries ("hip seat vs carrier") are answered almost entirely by foreign brands' blogs (Ergobaby, Tushbaby, Momcozy). Content about Indian carrying traditions is thin and scattered across old news features. **That gap is Nest's opportunity: an Indian, sourced, non-marketplace voice on carrying.**

| Cluster | Target page | Supporting queries |
|---|---|---|
| Baby hip seat | `/collection/hip-seat/` | hip seat baby carrier, baby hip seat India, hip seat for toddler |
| What is a hip seat | `/guides/what-is-a-baby-hip-seat/` | how does a hip seat work, hip seat vs baby carrier, when can baby use hip seat, how to use a hip seat |
| Baby carrier in India | `/collection/` | baby carrier India, handwoven baby carrier, cotton baby carrier for summer |
| Ergonomic babywearing | `/science-of-carrying/` | safe babywearing, TICKS rule, hip-healthy carrier, M position |
| Toddler carrying comfort | back-pain article | back pain carrying toddler, how to carry a toddler comfortably |
| Indian carrying traditions | Pooram story, future posts | babywearing in India, carrying baby in sari, traditional Indian baby carrying |
| Buying guide | *to write* | how to choose a baby carrier, baby carrier buying guide India |
| Positioning | *to write* | baby carrier positioning, forward facing vs facing in |

## 5. AEO: answer engines

* The Hip Seat guide and the science page open with a boxed **short answer**, then one H2 per real question, each answered in its first sentence: what it is, how it works, hip seat vs carrier (as a comparison table), positioning steps, when a baby can use one, what to look for, toddler comfort, and ergonomic babywearing.
* Answers stay medically careful: product limits first, a paediatrician for hip worries, a doctor or physio for pain. We don't claim a carrier prevents or treats anything.
* **Sources.** The T.I.C.K.S. rule was read directly from the UK Sling Consortium PDF published by Babywearing UK. The IHDI statements are the ones the brand already published in its back-pain article. **I could not open hipdysplasia.org from here (bot check), so re-read both IHDI pages before launch** and confirm the wording on `/science-of-carrying/` and the guide.

## 6. GEO: entity clarity for AI search

* One brand description, used everywhere: in `Organization` JSON-LD, the footer, the About page and the meta tags. It covers what Nest is, what it is making, the material and the launch year.
* The facts are identical across pages because they all come from `data/content.mjs`: three products, Chanderi cotton and silk-cotton, Chanderi in Madhya Pradesh, launch planned for 2028, India first and international later.
* Author, publish date and updated date on every article; external citations on every educational page; semantic HTML (`article`, `nav`, `dl` spec tables, `details`) and crawlable links (the horizontal chapter scroll is plain HTML).
* No `llms.txt` or other AI-only files. Clear pages do this job better.

## 7. Test results (Phase 7–8)

Measured on the built site in headless Chromium, emulating a Moto G4 with 4× CPU slowdown, 1.6 Mbps and 150 ms latency, without server compression (production with Brotli and hCDN will be faster).

| Page | LCP | CLS | Transfer | axe-core (WCAG 2.0–2.2 A/AA + best practice) |
|---|---|---|---|---|
| `/` | 1.6 s | 0 | 1.1 MB incl. film (≈ 290 KB without) | 0 violations |
| `/collection/` | 1.4 s | 0 | 310 KB | 0 |
| `/collection/hip-seat/` | 1.5 s | 0 | 420 KB | 0 |
| `/our-story/` | 1.5 s | 0 | 270 KB | 0 |
| `/science-of-carrying/` | 1.4 s | 0 | 255 KB | 0 |
| `/guides/what-is-a-baby-hip-seat/` | 1.4 s | 0 | 255 KB | 0 |
| `/journal/` and 3 posts | 1.4–1.7 s | 0 | 270–430 KB | 0 |
| `/faq/`, `/contact/`, `/privacy/`, `/shipping-returns/` | 1.4 s | 0 | ≈ 245 KB | 0 |

* **INP.** 15 KB of JavaScript (≈ 5 KB gzipped), no libraries, scroll work batched in `requestAnimationFrame`, passive listeners. No long tasks were seen on any page.
* **Overflow.** No horizontal scroll at 390 px or 1440 px on any page.
* **Keyboard.** The skip link is first; there are visible focus rings everywhere; the dropdown opens on focus and closes with Esc; the menu dialog traps focus; the gallery responds to arrow keys; the hotspots are buttons with `aria-expanded`; tabbing into the horizontal chapters scrolls them into view.
* **Reduced motion.** No film, no pinning, every reveal visible immediately, threads fully drawn.
* **Forms (tested against a mock of both WordPress endpoints).** The nonce is fetched per form, client-side validation shows field-level messages, and the POST body is exactly `action, kind, _wpnonce, _wp_http_referer, company, email, name, country, interest, consent`. After the redirect, `?nh_status=saved` shows the thank-you message and fires `sign_up`.
* **Fixes made during QA:**
  * WordPress's REST output encodes `&` as `&#038;` inside the back-pain article's inline script, which broke its chart in the new template. It is decoded at render time.
  * The Pooram story's inline terracotta labels failed contrast; they are darkened with CSS only, and the WordPress content is unchanged.
  * The back-pain article's CSS asks for "Cormorant Garamond", so the self-hosted font now uses that family name and the article renders in the intended face.

## 8. Analytics and conversion

The live front end tracks nothing. In `data/content.mjs` set **either** `analytics.gtm` **or** `analytics.ga4`, not both, and don't also turn on Site Kit's front-end snippet. Events pushed to `dataLayer` (and to `gtag` when GA4 is used directly):

| Event | When |
|---|---|
| `cta_click` (`cta`, `link_url`) | any tracked CTA: hero, header, menu, product, science, community, finale, sticky bar |
| `view_item` | Hip Seat page view (`item_status: prelaunch`) |
| `gallery_select`, `hotspot_open` | product image and design-detail interaction |
| `finder_result` | carrier finder suggestion |
| `faq_open` | an accordion opened |
| `journal_click`, `read_depth` (25/50/75/100) | journal discovery and engagement |
| `waitlist_submit` → `sign_up` | submitted → confirmed saved |
| `contact_submit` → `generate_lead` | submitted → confirmed saved |
| *reserved* `add_to_cart`, `begin_checkout`, `purchase` | wire up when `commerce = "live"` |

Mark `sign_up` as the key conversion in GA4. Update the Privacy page before switching analytics on; it currently says no analytics are used.

## 9. Redirect map

No 301s are needed: every indexed URL keeps its address.

| Old URL | New URL | Action |
|---|---|---|
| `/` | `/` | same URL, new page |
| `/journal/` | `/journal/` | same |
| `/journal/why-your-back-hurts-when-you-carry-your-toddler/` | same | same |
| `/journal/the-art-of-carrying-forward/` | same | same |
| `/journal/thrissur-pooram-with-a-baby/` | same | same |
| `/contact/` | `/contact/` | same |
| `/privacy/` (404) | `/privacy/` | now exists |
| `/#collection`, `#science`, `#craft`, `#journal`, `#faq`, `#waitlist` | same anchors on the new home | kept |
| `/cms/<post-slug>/` (WordPress duplicates, in `/cms/wp-sitemap.xml`) | `/journal/<post-slug>/` | **Recommended:** 301 inside WordPress (for example the Redirection plugin), or set a canonical there. Not done here, because it changes WordPress. |

## 10. Remaining issues: owner decisions needed

1. **Photography.** Every image is illustrative or AI-generated. The brief asks for real Indian families, and the brand needs it to earn trust. Shot list in priority order:
   - hero film or stills of a real parent carrying in warm natural light;
   - **a Kerala courtyard scene with a three-year-old running to a parent in kasavu sari and mundu** (asked for in the brief; there is no asset for it, so the coda uses the existing courtyard image);
   - a father carrying;
   - travel: a railway platform or an airport;
   - macro shots of Chanderi weave, selvedge and thread;
   - the weaver's hands, and the weaver, named and with consent;
   - hip seat prototype: product on white plus in use;
   - grandparents.

   Drop each into `media/src`, add a key in `images.py`, and swap the key in `build.mjs`.
2. **Facts to confirm** (shown as "To be confirmed" on the site): Hip Seat price, dimensions and belt range, product weight, age and weight range (only after testing), care, final colours, country of manufacture, the zip's purpose, the registered company name and an address for Organization schema.
3. **Founder story.** The About page is written in the brand's voice without names. Adding the real founder, photo and story would strengthen it a great deal. Anirudh Jayaraj is credited on the Pooram story; confirm whether he should be named as founder.
4. **Privacy page.** Drafted only from what the forms collect. Needs legal review, plus a contact email and retention period.
5. **IHDI citations.** Re-verify them in a browser (section 5).
6. **Journal links.** Two posts link to `https://nestforlives.com/#collection`. Consider changing them in WordPress to `/collection/hip-seat/`. The back-pain article's CSS asks for "Jost", which isn't loaded; change it to Inter in WordPress for a consistent look.
7. **Other socials.** Only Instagram is verified. Add others to `site.sameAs` and the footer once they exist.
8. **Static publishing.** `nest-headless` writes the current pages. Before go-live, stop it from regenerating root HTML (or point it elsewhere), or it may overwrite the new files.
9. **Keyword volumes.** Validate them (section 4).

## 11. Deployment plan and launch checklist

**Before anything:**
- [ ] Full Hostinger backup: files (including `.htaccess` and `/cms`) and the database. Download a copy.
- [ ] Note the current `nest-headless` settings, and how and when it writes root HTML.

**Staging:**
- [ ] `node tools/sync-wp.mjs && node build.mjs --base=/preview/ --staging && node tools/qa.mjs`
- [ ] Upload `site/` to `public_html/preview/`, leaving the root, `/cms` and `.htaccess` as they are.
- [ ] Check every page on a phone and a desktop; submit the waitlist and contact forms on staging and confirm both entries in WordPress; test `?nh_status` messages and unsubscribe.
- [ ] Owner approves copy, facts and the Privacy page.

**Go-live:**
- [ ] Stop `nest-headless` from regenerating root HTML (item 8 above).
- [ ] `node build.mjs && node tools/qa.mjs`, then upload `site/` to the web root (`index.html`, `assets/`, page folders, `sitemap.xml`, `robots.txt`, `site.webmanifest`, `404.html`).
- [ ] Never delete or overwrite `/cms`, `.htaccess`, `wp-*` or anything not in `site/`.
- [ ] If Apache isn't already serving `/404.html` for missing pages, add `ErrorDocument 404 /404.html` to `.htaccess` (one line, after backing it up).
- [ ] Confirm `/cms/wp-admin/`, the token endpoint and form posts still work on production.
- [ ] Set the analytics ID, update the Privacy page, rebuild, and verify events in GA4 DebugView.
- [ ] Search Console: submit `sitemap.xml`, inspect `/`, `/collection/hip-seat/` and the guide; run the Rich Results Test on a post and the guide.
- [ ] Re-run PageSpeed Insights on production (mobile) and record the field data after 28 days.
- [ ] Cache: long-lived `Cache-Control` for `/assets/` (file names carry a version query), short for HTML.

## 12. Content strategy

There are eight editorial categories in `data/content.mjs`. A category is shown only once it has a published story, so there are no empty archive pages. Proposed next pieces, each with a clear search intent and a short answer at the top:

1. *How to choose a baby carrier in India: a buying guide* (Product guides)
2. *Carrying in a sari: what our grandmothers knew* (Indian parenting traditions; interview real grandmothers)
3. *Facing in or facing out? Carrier positions explained* (Science of carrying)
4. *Carrying in an Indian summer: fabric, layers, airflow* (Craft and materials)
5. *Dads who carry* (Everyday fatherhood; real parents, with consent)
6. *A day at the loom in Chanderi* (Craft and materials; a named weaver)
7. *Carrying a toddler on stairs, buses and autos* (Parenting questions)
8. *From prototype to product: how we test the Hip Seat* (The art of babywearing; publish actual test steps as they happen)

Each piece should name a real author, cite its sources and link to one product or waitlist CTA. Don't publish anything we can't stand behind.
