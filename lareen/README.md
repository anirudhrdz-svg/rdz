# LaReen Sweets — website redesign

An editorial redesign of [lareensweets.com](https://lareensweets.com/lareensweets/): a fast static site with a working
order flow, built from the brand's own content, logo and cake book.

```
lareen/
├── build.mjs           static site generator (Node ≥ 18, no dependencies)
├── data/
│   ├── content.mjs     copy, collections, products, occasions, contact — sourced from the current site
│   ├── cakes.json      55 cake designs from LaReen's own cake pages, by reference number (LS …)
│   ├── photos.json     editorial photography: source, licence, alt text, crop/focus
│   └── images.json     generated index of responsive sizes (written by tools/images.py)
├── src/css/main.css    design system
├── src/js/main.js      interactions + order bag (progressive enhancement, no libraries)
├── tools/images.py     downloads, cuts out and converts every image to responsive WebP
└── site/               ← the built website (deploy this folder)
```

## Build & preview

```bash
python3 tools/images.py
```

```bash
node build.mjs
```

```bash
cd site && python3 -m http.server 8765
```

`tools/images.py` only needs re-running when `data/photos.json` or `data/cakes.json` changes (it caches downloads in
`.cache/`). Requires Pillow and NumPy.

## What the current site has, and how the redesign treats it

| Current site (2012 Dreamweaver build) | Redesign |
|---|---|
| Logo: LS script monogram in a scalloped rose ring, plum “LaReen Sweets” wordmark, “Your pastry shop” | Monogram redrawn as SVG; wordmark set in Cormorant Garamond with the original tagline. Palette from the logo: plum `#6F3F52`, rose `#D581AB`, blush `#FAF6F6`, mauve `#A96580` (original panels), extended with cream/sand neutrals and a restrained gold for rules and numerals |
| About page: “since 1994 … highest quality ingredients … baked fresh and never frozen … made from scratch with real butter, cream, chocolate & fruit”, plus the list of sweets | Used verbatim as the brand voice; the product list drives the catalogue (baklava with nuts / cashew, kol w shkor, esh el bulbul, basbousa, kunafa, basma, petits fours, ghorayeba, ma’amoul, nashader biscuits, date bracelets, kaab ghazal, English cake, croissants & pies) |
| Cake pages: 3D, Heart, Dessert, Picture, Shape, Toys, Wedding — ~200 photos with LS reference numbers | 55 designs curated into Dessert / Wedding / Celebration / Heart / Sculpted. The logo band and label strip are cropped off and each cake is cut out from its grey ground. Designs with licensed characters, brand logos or customers’ names were left out. Each design can be added to an order by its number |
| “Rabi’ al-Awwal” page: shop photos of Mawlid sweet boxes | Seasonal product *Mawlid Sweets*, with the shop’s own photo |
| Contact: Jamal Abdul Nasser St., Sharjah · P.O. Box 23241 · Tel 06 559 4812 · Fax 06 555 4257 · info@lareensweets.com; form posting to `contactformprocess.php` | All kept. The new contact form posts the **same field names** (`name`, `email`, `phone`, `message`, `B1`) to the **same handler** |
| Ordering: “call ahead and pickup”, “most items can be shipped anywhere in Sharjah” | A real order bag → `/order/` (delivery or pickup, date, time, occasion, notes) that sends the order by WhatsApp, email or phone. Nothing is charged online and nothing is stored on a server |

Products named in the brief that are not on the current site (Pistachio Baklava, Mixed Baklava, Pistachio Bloria,
Signature Basbousa, Honey Cake, Premium Chocolate Boxes) are included as LaReen products, as instructed.

## Before launch — please confirm

These are not published anywhere, so the site does **not** invent them:

1. **WhatsApp number** — set `site.whatsapp` in `data/content.mjs` (digits, e.g. `9715XXXXXXXX`). Until then every
   “Order on WhatsApp” button reads **“Order by phone”** and calls the shop, and orders go by email or phone.
2. **Prices** — every option has `price: null`, shown as “Price confirmed with your order”. Fill in AED amounts to show
   them (product cards, detail pages, order total and `Product`/`AggregateOffer` structured data all pick them up).
3. **Sizes** — the options (250 g / 500 g / 1 kg, piece / half tray / full tray, small / medium / large box) are
   sensible defaults; change them per product in `data/content.mjs`.
4. **Opening hours** — `locations[0].hours`. While empty the site says “Call us for today’s opening hours”.
5. **Instagram / Facebook** — `site.instagram`, `site.facebook` (hidden while empty).
6. **The contact handler** — `https://lareensweets.com/lareensweets/contactformprocess.php` must stay online (or change
   `site.contactEndpoint`).

## Photography — important

LaReen’s own photographs are 600 px catalogue shots of cakes plus a few shop photos. There is no photography of the
baklava, kunafa, basbousa or biscuits. So:

* **Cakes**: 100 % LaReen’s own photos, cut out and re-presented, plus three still lifes composed only from those cut-outs
  (`cakes-hero`, `cakes-art`, `cake-ls600-still`).
* **Everything else** (hero, textures, collections, products): **stand-in editorial photography** from Wikimedia Commons
  (CC BY / CC BY-SA / public domain), credited on `/credits/`. They show the type of sweet, **not LaReen’s own**.
  They should be replaced by a LaReen shoot before launch: in `data/photos.json`, change a key to
  `{"source": "lareen", "path": "…"}` (or point it to a local file) and re-run the image tool. Each key's alt text
  says what the shot needs to show — the shot list is effectively `data/photos.json`.
* **Status on 30 Nov 2026:** Wikimedia rate-limited the build machine after the first few downloads, so only 7 of
  the 38 stand-in photos are in this build (the pistachio baklava series and ma’amoul). The site is built to cope:
  every slot without its photo falls back to another available image or to a typographic plate. Run
  `python3 tools/images.py` again (it resumes from its cache, waits politely and skips what is still blocked), then
  `node build.mjs` — the missing photos drop in automatically.
* Where no fitting photograph exists (ghorayeba, petits fours, nashader, date bracelets, kaab ghazal, kol w shkor,
  basma, croissants, English cake) the product shows a typographic plate with its Arabic name rather than a misleading
  photo.

## The ten sections of the home page

1. **Hero** — full viewport (`100svh/100dvh`). Pistachio baklava on dark slate, composed off-centre (the slate is
   extended on the left so the type has room). Separate portrait crop for phones. Curtain reveal, headline rises line
   by line.
2. **Brand story** — split layout, parallax photo with inset, rotating “Baked fresh · never frozen · since 1994” seal,
   drop cap, the brand’s own quote, three-point mini timeline.
3. **The art of our sweets** — an editorial index rather than tiles: oversized names with Arabic, a photograph that
   follows the cursor on desktop, thumbnails on mobile; each row opens its collection.
4. **Signature collection** — staggered horizontal rail with progress bar: name, Arabic name, description,
   price-or-“confirmed with order”, sizes, View details and Add to order.
5. **A world of textures** — pinned horizontal scroll sequence on desktop (native swipe on phones / reduced motion).
6. **Occasions** — accessible vertical tablist (birthdays, weddings, family, Ramadan, Eid, corporate, special) with a
   crossfading photo; the CTA carries the chosen occasion into the order form.
7. **Gifting** — plum section with layered collage and gifting services; custom enquiry CTA.
8. **Heritage** — archival treatment (sepia print, the original logo as a pinned card, outline “1994”), timeline using
   only documented facts.
9. **Closing** — full-bleed photo, Explore / WhatsApp (or phone) CTAs.
10. **Footer** — monogram, collections, house links, hours, address, phone, fax, email, maps, credits.

## Pages & URLs

`/`, `/our-story/`, `/collections/`, `/collections/<collection>/` ×7, `/collections/<collection>/<product>/` ×22,
`/gifting/`, `/contact/`, `/order/`, `/search/`, `/credits/`, `404.html`.

`site/_redirects` (Netlify / Cloudflare Pages syntax) 301s every old page — `/lareensweets/About.htm`, `Contact.htm`,
`sweets.htm`, the seven cake pages, `/lareensweets/` itself — to its new home. Keep
`/lareensweets/contactformprocess.php` routed to the existing server.

## SEO, accessibility, performance

* One `h1` per page, semantic landmarks, breadcrumbs, canonical URLs, Open Graph, `sitemap.xml`, `robots.txt`.
* JSON-LD: `Bakery`/`LocalBusiness` (address, phone, fax, email, founding date 1994), `WebSite` + `SearchAction`,
  `Product` per product (offers appear automatically once prices are filled in), `CollectionPage` + `ItemList`,
  `BreadcrumbList`, `AboutPage`, `ContactPage`.
* WebP at up to four widths with `srcset`/`sizes`, intrinsic dimensions, lazy loading below the fold, the hero preloaded
  per breakpoint. No frameworks; one CSS file and one ~15 KB script.
* Keyboard: skip link, focus styles, Escape closes bag/search/menu, arrow keys move between occasions, `/` or ⌘K opens
  search. All motion is disabled under `prefers-reduced-motion`.

## Design preview

`node tools/preview.mjs <dir>` writes a shareable copy labelled as a design concept: noindex, real phone/fax/email replaced with placeholders, sending orders and messages switched off, relative links so it can be hosted anywhere.
