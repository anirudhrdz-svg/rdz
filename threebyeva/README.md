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

## Deployment: everything on Hostinger

```
GitHub ──(Actions build)──▶ branch hostinger-deploy ──(Hostinger Git auto-deploy)──▶ threebyeva.com       static front end
                                                                                     shop.threebyeva.com  WordPress: dashboard,
WordPress “save” ──(GitHub dispatch)──▶ GitHub Actions rebuild ──▶ …                                      checkout, bookings
```

| Address | What it is | Hostinger website |
|---|---|---|
| `threebyeva.com` | This static front end (the built `site/` folder, with its `.htaccess`) | Website 1: plain website, Git auto-deploy |
| `shop.threebyeva.com` | WordPress + WooCommerce + Amelia, with the Three Headless plugin | Website 2: WordPress |

The generated `.htaccess` (tested on Apache, which LiteSpeed follows) forces HTTPS without `www`, sends `/cart`, `/checkout`,
`/my-account`, `/wp-admin`, `/wp-login.php`, `/wp-json`, the class-booking pages and the legal pages to `shop.threebyeva.com`,
redirects retired URLs, serves the branded 404, and sets caching (HTML always fresh, CSS/JS one year with a version tag,
images 30 days), compression and security headers. Every other existing URL is preserved one-for-one, including all product
permalinks (`/shop/<category>/<product>/`). `_redirects` is also generated for Netlify/Cloudflare-style hosts.

### Step by step (about an hour, plus DNS time)

**A. Move WordPress to `shop.threebyeva.com`**
1. In hPanel, add a website for `shop.threebyeva.com` and use **Migrate website** to copy the current WordPress (SiteGround)
   into it, or install fresh and import. Do this at a quiet hour: orders placed during the move can be lost.
2. In WordPress → *Settings → General*, both addresses must read `https://shop.threebyeva.com` (the migration tool usually does
   this). Then *Settings → Permalinks → Save* once.
3. In **LiteSpeed Cache**, keep *Cache REST API* **off** (the default), so builds and live prices always get fresh data.
4. Replace WordPress's visitor-triggered cron with a real one, so rebuilds fire even when nobody browses WordPress:
   - `wp-config.php`: `define( 'DISABLE_WP_CRON', true );`
   - hPanel → *Advanced → Cron Jobs*, every minute: `wget -q -O - https://shop.threebyeva.com/wp-cron.php >/dev/null 2>&1`
5. Check from your phone on mobile data that `https://shop.threebyeva.com/wp-json/three/v1/site` opens (no firewall or bot check).

**B. Install the dashboard plugin** (see *Set it up* below): install Three Headless, run the seed script against
`https://shop.threebyeva.com`, then in *Three by Eva → Site settings*:
- *WooCommerce address*: `https://shop.threebyeva.com`
- *Front-end address*: `https://threebyeva.com`
- *Rebuild the front end*: **Start a GitHub Actions build**, repository `anirudhrdz-svg/rdz`, and in `wp-config.php`
  `define( 'THREE_HEADLESS_GITHUB_TOKEN', '…' );` (a fine-grained token with *Contents: read & write* on that repository).
- Tick *Send visitors to the front end* once the front end is live.

**C. GitHub**
1. *Settings → Secrets and variables → Actions → Variables*: add `WP_URL` = `https://shop.threebyeva.com`.
2. Merge to the default branch (or run the workflow by hand). The *Three by Eva — build & deploy* workflow builds the site
   and pushes it to the `hostinger-deploy` branch.

**D. Front end on Hostinger**
1. hPanel → add a website for `threebyeva.com` as a plain (non-WordPress) site, then *Advanced → Git*.
2. Repository `https://github.com/anirudhrdz-svg/rdz.git`, branch **`hostinger-deploy`**, install path empty (`public_html`).
   For a private repository, add the SSH key Hostinger shows under *GitHub → Settings → Deploy keys* and use the SSH address.
3. Turn on **Auto deployment** and add the webhook URL Hostinger gives you under *GitHub → Settings → Webhooks*
   (content type `application/json`, just the push event). Each publish to `hostinger-deploy` now goes live automatically.

**E. DNS** (in Hostinger's DNS zone): point `threebyeva.com` and `www` at website 1 and `shop` at website 2; Hostinger issues
free SSL for both. Keep the old SiteGround site running until both addresses show the new setup.

**After that:** editors change content in WordPress → about a minute later GitHub rebuilds → Hostinger deploys. Prices and stock
also refresh live in the browser. A rollback is a re-run of an earlier workflow, or redeploying an earlier commit of
`hostinger-deploy` in hPanel.

## Headless WordPress: the dashboard

WordPress is the dashboard; this folder is the front end. Editors work in **WordPress → Three by Eva**;
the HTML site is rebuilt from it automatically, and prices and stock refresh live from WooCommerce.

```
 WordPress (dashboard)                          Front end (static HTML)
 ┌──────────────────────────────┐   feed       ┌──────────────────────────────┐
 │ Three Headless plugin        │ ───────────▶ │ build.mjs → site/            │
 │  dishes · classes · locations│ /wp-json/    │  pages, SEO, images          │
 │  founders · journal · hero   │ three/v1/site│                              │
 │  settings & page copy        │              │ main.js (in the browser)     │
 │ WooCommerce products         │ ───────────▶ │  live prices & stock         │
 │ Amelia bookings, checkout    │ Store API    │  cart → WooCommerce checkout │
 └──────────────┬───────────────┘              └──────────────▲───────────────┘
                │ on save: build hook / GitHub dispatch (debounced 60 s) │
                └────────────────────────────────────────────────────────┘
```

### What editors can change

| In WordPress | Shows on |
|---|---|
| **Dishes** (Time Out Market items with price and section; villa signature dishes with subtitle and photo) | Menu, homepage menu chapter, restaurant page |
| **Menu sections** (name, introduction line, order, photo) | Menu tabs and chapters |
| **Classes** (masterclasses, kids classes, past editions; booking links, “what you’ll learn”, gallery) | Masterclass page, homepage |
| **Locations** (address, hours, map, reservation link) | Visit blocks, contact, structured data |
| **Founders** (portrait, candid photo, role, biography) | Our story, homepage |
| **Journal** (press and moments) | Journal page, homepage |
| **Site settings** (store mode, contacts and WhatsApp numbers, hero slides with phone crops and focal points, page copy, analytics IDs, front-end address, rebuild hook) | Everywhere |
| **WooCommerce products** (existing store) | Store, product pages; price and stock also live |

Decorative editorial photos inside a few homepage chapters remain in code (`build.mjs`); everything listed above is editable.

### Set it up

1. **Install the plugin.** Zip `wordpress/three-headless/` and upload it under *Plugins → Add New → Upload*, then activate.
   It needs no other plugins.
2. **Fill the dashboard** with today’s content and photos (run once; safe to repeat):
   create an application password under *Users → Profile*, then
   ```bash
   WP_URL=https://shop.threebyeva.com WP_USER=<user> WP_APP_PASSWORD="xxxx xxxx xxxx" node tools/seed-wp.mjs
   ```
3. **Point the build at WordPress.** `WP_URL=https://shop.threebyeva.com node build.mjs` (set `STORE_URL` too if WooCommerce
   lives elsewhere). In GitHub, add the repository variable `WP_URL`; `.github/workflows/threebyeva-build.yml` uses it.
   If WordPress can’t be reached, the build falls back to the bundled content instead of failing.
4. **Switch on automatic rebuilds** in *Three by Eva → Site settings → Front end*:
   - *Call a build hook* — paste the hook URL from Netlify, Cloudflare Pages or Vercel; or
   - *Start a GitHub Actions build* — enter `owner/repo` and add a fine-grained token with *Contents: read & write* on that
     repository to `wp-config.php`: `define( 'THREE_HEADLESS_GITHUB_TOKEN', '…' );`
   Saves within a minute are combined into one rebuild. *Three by Eva → Overview* shows the last rebuild and has a
   *Rebuild the website now* button.
5. **Decide where visitors land.** Set *Front-end address*. Ticking *Send visitors to the front end* redirects public
   WordPress pages there, while cart, checkout, accounts, class booking and legal pages stay on WordPress.

### Tested

Against a local WordPress 6.4 install: plugin activation, seeding (twice, no duplicates), the feed, editing through the
admin forms, a build from WordPress that picked up an edited price and hero caption, the debounced build hook (two saves →
one call), live price and stock refresh in the browser (including *Sold out*), and a build reading the live WooCommerce
Store API (44 products). WooCommerce itself was not installed locally, so the plugin’s product-save trigger was not
exercised.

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
