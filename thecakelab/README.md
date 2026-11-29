# The Cake Lab: website redesign

A static, dependency-free build of the redesigned thecakelab.ae homepage:
**Every Celebration Has a Story.** Open `index.html` through any static
server (for example `python3 -m http.server`) to view it.

```
index.html            page markup (9 story sections + cart, product, search, enquiry dialogs)
assets/css/main.css   mobile-first styles (breakpoints 640 / 900 / 1000 / 1100 / 1200px)
assets/js/data.js     ALL content: business details, photo manifest, products, occasions, reviews
assets/js/main.js     interactions (no libraries)
```

## What works

- **Signature collection:** size selection updates the price, *Add to bag* works, and the bag persists on the device.
- **Bag / checkout:** quantities and removal work. *Send order on WhatsApp* (or email) hands over a filled-in order.
  Nothing pretends to take payment.
- **Occasions:** hover on desktop and swipe on mobile. Clicking an occasion opens its cake picks, plus a pre-filled custom enquiry.
- **Custom cake enquiry:** a 3-step form (occasion and date, cake details with a reference-image upload, contact details) with validation.
  If `business.enquiryEndpoint` is set in `data.js`, the full form, image included, is POSTed there.
  Otherwise it hands off to WhatsApp or email with every answer filled in.
- **Search** across cakes and occasions. Mobile menu, sticky mobile order bar, keyboard focus handling, reduced-motion support.
- **SEO:** semantic sections, Bakery JSON-LD, Product microdata with AED offers, canonical and OG tags.

## Before launch: what must be replaced or verified

The live site could not be reached from the build environment. Facts were collected from search-engine
listings of thecakelab.ae, and anything uncertain is flagged in `data.js`.

| Item | Status |
|---|---|
| Address, phone, WhatsApp, email | From the brief ✔ |
| Classic Chocolate AED 60–100, ½ kg (3–4) / 1 kg (6–8) | thecakelab.ae listing ✔ |
| Choco Vanilla AED 65–110, Mocha Bean AED 65–110, White Chocolate AED 70–130 | thecakelab.ae listing ✔ |
| Mapping of low price → ½ kg and high price → 1 kg | **Assumed.** Confirm against the WooCommerce variations |
| Classic Vanilla price, sizes, URL | **Not found.** It shows "Price on order" until it is filled in |
| Choco Vanilla URL and sizes | **Assumed** from the site's URL pattern |
| Instagram handle | **Unverified** (`thecakelab.ae`) |
| Google reviews | **Empty on purpose.** Paste genuine reviews verbatim into `reviews` and the section renders them |
| Photography | **Interim stock URLs.** Every slot in `images` has a `brief` describing the intended shot. Replace with The Cake Lab's own product, team and customer photos (customer photos only with permission). If an image fails, the slot shows its brief on a warm tonal plate rather than a broken icon |
| "Our story" copy | Deliberately makes no founder, award or heritage claims. Swap in verified story details if wanted |

## Integrating with the existing WooCommerce store

The product URLs keep the existing `/product/<slug>/` pattern. To move from the WhatsApp hand-off to native
checkout, replace `addToCart` in `main.js` with a call to the WooCommerce Store API
(`POST /wp-json/wc/store/v1/cart/add-item` with the product or variation ID), or port the markup and CSS into a
WordPress theme template. Analytics (GA4 / Meta Pixel) can be added in `<head>`, and the
add-to-bag, WhatsApp-order and enquiry-submit handlers are the natural conversion events.
