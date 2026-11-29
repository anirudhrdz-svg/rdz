# Coro website (formerly Petzania)

A static, dependency-free website for Coro: a homepage built as nine chapters, plus 26 inner pages for services, destinations, experiences, the brand story and contact.

```
build/data.mjs     business facts, launch config, team and testimonials
build/build.mjs    generates every HTML page into site/
site/              the deployable website (generated HTML + hand-written assets)
site/assets/css    design system and components (coro.css)
site/assets/js     interactions, form, analytics events (coro.js)
redirects/         301 rules for the old petzaniauae.com domain
PHOTOGRAPHY.md     filename and brief for every image slot
```

Build and preview:

```bash
node build/build.mjs
```

```bash
cd site && python3 -m http.server 4173
```

Deploy the `site/` folder. It includes an `.htaccess` for Apache/LiteSpeed hosting (HTTPS, caching, 404 page).

## Pages

| Path | What it is |
|---|---|
| `/` | Homepage: hero film, philosophy, services index, destination explorer, a day at Coro, people, community, vision, three-step enquiry |
| `/services/` + 8 pages | Daycare, Boarding, Indoor Park, Grooming, Training & Behaviour, Veterinary Care, Mobile Grooming, Pet Taxi |
| `/destinations/` + 12 pages | 4 campuses, 3 studios, 3 Canadian Vet Clinic branches, Mobile Grooming, Pet Taxi. Filter by city, type, service and pet; filters are kept in the URL (`/destinations/?city=Abu+Dhabi&service=grooming`) |
| `/experiences/` | A day in five moments, community |
| `/our-story/` | What each former brand became, philosophy, vision |
| `/contact/` | Enquiry form and clinic contacts |

Any page can deep-link into the form with a preselected service and destination: `/contact/?service=grooming&destination=studio-arjan#enquire`.

## Where the facts come from

Facts in `build/data.mjs` come from search results quoting coro.ae and from petzaniauae.com itself (November 2026): the Training Center and Business Bay addresses, the shared phone and WhatsApp line (+971 58 828 3227), grooming inclusions, training formats and the seven team members. The site only states what those sources say. It has no prices and no invented testimonials. petzaniauae.com does publish rates (`/pricing-packaging`), which could be added to the service pages.

Photos in `site/assets/photos/` are the 20 images published on petzaniauae.com. Six of them are cut-outs, placed on the site's sand tone. Which photo fills which slot is set in `PHOTOS` in `data.mjs`; slots not listed there show their photography brief (see `PHOTOGRAPHY.md`).

Items marked `verify: true` in `data.mjs` need a check by the Coro team:

- Indoor Park: which campuses have it and whether it starts with an assessment.
- Little Gems: address and which services it offers.
- Studio Meena: city (assumed Abu Dhabi from the Meena vet clinic).
- Mobile Grooming: what a home groom includes.
- Which services run at which destination. Daycare is only listed at the Training Center and Business Bay because those are the only places the sources mention it.

Not yet on the site because no verified value was found: street addresses for everything except Khalidiyah, phone numbers for the campuses and studios, the Meena clinic phone, opening hours for campuses and studios, and a general enquiries WhatsApp number.

## Before launch

1. **Form delivery.** Enquiries for the Training Center and Business Bay already hand off to their WhatsApp line. For everything else, set `CONFIG.formEndpoint` (CRM webhook, Formspree or similar; receives JSON) and/or `CONFIG.whatsapp` in `build/data.mjs`, then rebuild. Until one is set, submitting the form shows an error with the 24/7 vet number. The build prints a warning while they are empty.
2. **Analytics.** Set `CONFIG.gtmId` to the existing GTM container. The site pushes these `dataLayer` events: `cta_*`, `service_click`, `destination_click`, `destination_filter`, `enquiry_step`, `enquiry_submit`, `enquiry_error`, `whatsapp_click`, `phone_click`, `map_open`, `map_click`.
3. **Photography and film.** See `PHOTOGRAPHY.md`. Add `site/assets/img/og.jpg` (1200×630) for link previews.
4. **Testimonials.** Fill `TESTIMONIALS` in `data.mjs` with real, attributed quotes. While it is empty the block is hidden. The team section uses the seven people from petzaniauae.com; confirm they're happy to appear.
5. **Redirects.** Crawl petzaniauae.com (or export indexed URLs from Search Console), add exact rules to `redirects/petzaniauae.com.htaccess`, and install it on that domain. Also map any existing coro.ae URLs whose paths change.
6. **Privacy policy.** Replace the placeholder text on `/privacy/`.
7. **Confirm the `verify: true` items above.**

## Design notes

- Type: Newsreader (display serif) and Instrument Sans (body), from Google Fonts.
- Colour tokens are on `:root` in `coro.css`: bone, sand, stone, clay, moss and ink. Swap them for Coro's official brand values once supplied.
- Motion: CSS reveals through IntersectionObserver, light parallax on large images, a cursor-following preview in the services index. No scroll hijacking. Everything is switched off under `prefers-reduced-motion`, and the hero film does not load in that mode or on Save-Data connections.
- Google Maps loads only when a visitor presses "Show on Google Maps".
- Mobile: full-screen menu, a sticky "Find their care" dock, and chip inputs sized for one-handed use.
