# Memories Flowers: website redesign

*Flowers fade. Feelings stay.*

A complete, responsive, art-directed redesign of memoriesflowers.ae: an editorial
floral house rather than a template shop. Static HTML/CSS/JS, no framework and no
animation library, generated from one data file.

```bash
node build.mjs                          # writes the full site into ./site
cd site && python3 -m http.server 8765  # preview at http://localhost:8765
```

## ⚠️ Read before launch: what is real and what is not

The live site **could not be reached** from the build environment (network policy),
so the audit of products, prices, photos, contact details, delivery terms and
integrations **was not done**. To respect the brief's "no fake information" rule:

| Area | Status |
|---|---|
| Products, names, prices, sizes | **Sample catalogue**: every entry is `sample: true` in `src/data.mjs`. Replace with the real catalogue. |
| Photography | **Illustrated stand-in plates** (generated SVG still-lifes), not photographs and not AI images. Every slot carries a `data-photo-brief` describing the photo it is waiting for. |
| Phone, WhatsApp, email, address, hours, Instagram | **Empty** in `brand` and shown as *"To be confirmed"*. WhatsApp links work without a number (they open the share picker) until one is set. |
| Delivery areas, same-day, fees, cut-offs | **Not stated anywhere.** Shown as *To be confirmed*. No promises invented. |
| Reviews / testimonials | **None.** No fake social proof. The Instagram section links to the real feed once `instagram` is set. |
| About / Our Story facts | Brand-philosophy copy only. No invented founders, dates or sourcing claims. |
| Privacy / Terms | Structural templates marked for legal review. |
| Payment | **Not integrated.** Checkout validates the order and hands it to WhatsApp. Wire the existing gateway in at the marked integration point. |

`brand.previewMode = true` shows a thin "Design preview" bar on every page. Set it
to `false` only once the items above are verified.

## Going live checklist

1. In `src/data.mjs`, fill `brand` (whatsapp, phone, email, address, hours, instagram).
2. Replace `products` with the real catalogue. Add photo paths to each product's
   `photos: []` array (index 0 = main, 1 = wrapped, 2 = close-up, 3 = detail); they
   override the plates automatically. Set `sample: false`.
3. Remove the Preserved Flowers collection if it isn't offered.
4. Replace hero, story, craft and memory plates with photography (search the
   generated HTML for `data-photo-brief`).
5. Fill the delivery table, FAQ answers marked `TODO`, the legal pages and the Our Story founding facts.
6. Connect the existing payment, order and contact systems (see `app.js` → *Checkout*).
7. Confirm URLs against the live site and add 301s for anything that differs (below).
8. Set `previewMode: false`, rebuild, deploy `site/`.

## Site map & URLs

WooCommerce-style paths were used because they are the most common for UAE florist
sites, so existing SEO equity is most likely to carry over. **These are unverified
against the live site**: compare them with its sitemap and add redirects for any
differences.

```
/                                 Home
/shop/                            Shop all (filters: ?c=birthday …, sort)
/collections/                     Collections index
/product-category/{slug}/         9 collection pages
/product/{slug}/                  Product pages
/about-us/  /our-story/  /contact-us/  /delivery-information/  /faqs/
/cart/  /checkout/  /privacy-policy/  /terms-and-conditions/  /404.html
/sitemap.xml  /robots.txt
```

## Design system

- **Palette:** ivory `#F8F5EF` and cream `#F1EAE0` canvas; burgundy `#552C37` and
  botanical green `#596B53` for contrast; muted rose `#C99A98` as accent;
  charcoal `#282624` text. Small rose text uses `#8E5563` for AA contrast.
- **Type:** Cormorant Garamond (display), Instrument Serif italics (editorial
  emphasis), DM Sans (function). Uppercase is reserved for labels and CTAs.
- **Layout:** asymmetric 12-column compositions. No repeated card grids and no
  three-column feature rows.

## The homepage narrative

Hero → 01 *The language of flowers* (split) → 02 *Moments worth remembering*
(asymmetric occasions) → 03 *The art of arranging* (pinned horizontal sequence on
desktop, swipe on mobile) → **A moment in bloom** (signature scroll piece: stems
draw in, leaves unfurl, blooms open, paper wraps, a handwritten card appears; pure
SVG + one CSS variable) → Collections editorial → Featured → 04 *A gift that
becomes a memory* (burgundy, cinematic) → The Memories Flowers way → *A little
happiness, delivered* → Footer: *Make someone's ordinary day unforgettable* /
*Some things are temporary. The memories are not.*

## Commerce & accessibility

- Bag persisted in `localStorage` (fails soft to memory), live badge count, and
  quantity edits and removal.
- Product page: 4-view gallery (thumbs, arrow keys, swipe), size-driven price,
  required delivery date (min today), 200-character card message, quantity,
  WhatsApp order pre-filled with the current selection, mobile sticky add-to-bag.
- Checkout: sender and recipient details, address, preferred time, surprise option,
  inline validation, and an order summary handed to WhatsApp.
- Semantic landmarks, skip link, focus styles, `aria-live` toasts, keyboard-operable
  menu (Esc closes) and gallery, and `prefers-reduced-motion` support (all motion off, the
  bloom shows complete).
- JSON-LD: Florist, Product (AggregateOffer), BreadcrumbList, FAQPage. Canonicals,
  OG tags, sitemap, robots.
- Performance: no JS framework (~9 KB app.js); above-the-fold image is
  `fetchpriority=high`, everything else `loading=lazy` with explicit dimensions; a
  single rAF scroll loop.

## Tested

Headless Chromium at 1440×900, 820×1180 and iPhone 13, across all 14 page types:
no console errors, no failed requests and no horizontal overflow. Also tested end to end:
date validation → add to bag (Grand × 2 = AED 1,090) → cart quantity →
checkout validation → WhatsApp hand-off → confirmation, plus the mobile menu.
