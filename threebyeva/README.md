# Three by Eva — website redesign

A cinematic, editorial redesign of [threebyeva.com](https://threebyeva.com), built as a fast static front end that keeps the
existing WordPress / WooCommerce / Amelia systems doing what they already do (cart, checkout, accounts, class bookings).

```
threebyeva/
├── build.mjs           static site generator (Node ≥ 18, no dependencies)
├── data/
│   ├── content.mjs     all copy, menus, locations, classes — verified against the live site
│   ├── catalog.json    the WooCommerce catalogue (44 products, variants, AED prices) from the public Store API
│   └── images.json     generated index of responsive image sizes
├── src/css/main.css    design system
├── src/js/main.js      interactions (progressive enhancement, ~10 KB, no libraries)
├── tools/images.py     turns the brand's original photography into responsive WebP
└── site/               ← the built website (deploy this folder)
```

## Build & preview

```bash
node build.mjs
```

```bash
cd site && python3 -m http.server 8765
```

To refresh products or prices, re-export `data/catalog.json` from
`https://threebyeva.com/wp-json/wc/store/v1/products?per_page=100` (plus each variation), then rebuild. To add photography,
add a key to `EDITORIAL` in `tools/images.py`, run it, and reference the key in `build.mjs`.

## Audit of the current site (29 Nov 2026)

| Area | Finding | How the redesign treats it |
|---|---|---|
| Platform | WordPress + Elementor 4.4 + XTemos theme | Replaced by static templates; WordPress stays for commerce and booking |
| Store | WooCommerce, 44 products, AED, multi-currency switcher; every buy button relabelled **“Available soon”**, banner **“Launching soon across MENA”** | `site.storeStatus = "soon"` mirrors this: buttons send a pre-filled WhatsApp order. Set to `"live"` to add straight to the WooCommerce cart (`/cart/?add-to-cart=…&variation_id=…`) |
| Bookings | Amelia booking plugin on `/the-masterclass-edition/<class>/` | “See dates & book” links to those pages, where live dates and seats are shown; no dates are hard-coded |
| Keanu’s | Stripe payment link for slots | Kept as-is |
| Tracking | GA4 `G-DD0W159674`, Meta Pixel `1321015656049803` (PixelYourSite) | Hooks built in (`dataLayer`, `gtag`, `fbq` events for CTAs, add-to-cart, leads). IDs are left empty in `data/content.mjs` so previews don’t pollute production data — **set both before launch** |
| Forms | Contact details only | Catering and contact enquiry forms compose a WhatsApp or email message to the correct team; nothing is stored, no backend needed |

## Deployment

1. Serve `site/` at the domain root (Netlify, Cloudflare Pages, Vercel, or nginx).
2. Route these paths to the existing WordPress origin (they must keep working exactly as today):
   `/cart/*`, `/checkout/*`, `/my-account/*`, `/customer-dashboard/*`, `/wp-*`, `/the-masterclass-edition/*/` (class booking sub-pages),
   `/cookie-policy/`, `/legal-notices/`.
   If WordPress moves to a sub-domain, change `site.commerceOrigin` in `data/content.mjs` and rebuild.
3. `site/_redirects` (Netlify syntax) handles retired URLs (`/blog/`, `/coming-soon/`, past masterclass pages).
   All other existing URLs are preserved one-for-one: `/our-story/`, `/restaurant/`, `/time-out-market/`, `/keanus/`, `/press/`,
   `/contact/`, `/shop/`, the six category URLs (`/evas-bakery/` …) and every product permalink (`/shop/<category>/<product>/`).
4. New URLs: `/menu/`, `/gatherings/`.

## SEO & performance

* Semantic HTML, one `h1` per page, canonical URLs, Open Graph, `sitemap.xml`, `robots.txt`.
* JSON-LD: `Organization`, `Restaurant` ×2 (Time Out Market with opening hours), `Menu` with priced items, `Product` /
  `AggregateOffer` per product, `BreadcrumbList`, `ItemList`, `Course` for masterclasses, `Person` for the founders.
* Images: 47 editorial + 123 product images converted to WebP at 2–3 widths with `srcset`/`sizes`, intrinsic dimensions
  (no layout shift), lazy-loaded below the fold; the hero preloads the right image per device.
* Motion: reveal-on-scroll via `IntersectionObserver`, rAF-throttled parallax, CSS cross-document view transitions,
  no scroll hijacking, everything disabled under `prefers-reduced-motion`.

## The hero

Full-bleed, `100svh`/`100dvh`, edge to edge, four real photographs in a slow crossfade. Each slide has its own focal point
(`--focus`) and a dedicated portrait image for phones (`<picture>` + `media`). The photograph is revealed like a curtain
once it has decoded, the title rises line by line, and on scroll the image sinks while the type lifts and fades.
The grade is directional, darkening only where type sits. Controls: progress bars, caption, scroll cue.

## To confirm before launch

* **Store is set to `live` — enable WooCommerce cart & checkout first.** “Add to cart” sends shoppers to
  `/cart/?add-to-cart=…`. Tested 29 Nov 2026: WooCommerce accepts the item (it appears in the session cart), but the
  current WordPress setup redirects `/cart/` and `/checkout/` to the homepage, so nobody can pay. Remove that redirect
  (likely the “launching soon” setting / theme option) before deploying, or set `storeStatus` back to `"soon"`
  (WhatsApp ordering).

* **Villa opening hours** — third-party listings disagree, so none are shown (“Call or WhatsApp us for today’s hours”).
  Fill `locations[0].hours` in `data/content.mjs`.
* **Reservations** — an OpenTable listing exists (`opentable.com/r/three-by-eva-dubai`) and is used for “Reserve a table”;
  confirm it is the channel you want, or swap the URL.
* **Villa menu prices** are not published online, so the villa’s signature dishes are shown without prices. The priced
  menu is the Time Out Market menu, exactly as published.
* **Allergens & ingredients** are not in the product data, so product pages invite customers to ask. Add them to the
  catalogue when available.
* **Analytics IDs** — see above.
* **Photography gaps** — breakfast, interiors at dusk, and macro ingredient shots would strengthen chapters 05 and 09.
  Every image used today is the brand’s own; none are stock or AI-generated.
