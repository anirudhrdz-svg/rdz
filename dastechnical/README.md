# DAS Technical Services: website redesign

A single-page redesign of [dastechnicalservices.com](http://dastechnicalservices.com/), modelled on the layout and pacing of [oneworthservice.com](https://oneworthservice.com/) but built on DAS's own brand, copy, photos and projects.

Plain HTML, CSS and JavaScript. No build step and no dependencies apart from two Google Fonts (Mona Sans and Geist Mono).

## Run it

```bash
cd dastechnical && python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from disk also works.

## Page sections

1. **Hero**: a full-width "DAS Technical" wordmark with the photo card tucked under it. The card widens to the full screen as you scroll.
2. **Walkthrough**: a sticky, scroll-driven sequence from bare shell to fit-out, acoustics, glass and "your project", with hotspot labels and a numbered index on the side.
3. **Enquiry**: a three-step form (services, then space/emirate/timing, then contact details).
4. **About**: intro plus the 50+ / 25+ / 10+ figures from the current contact page.
5. **Services** (dark): a sticky heading beside six service cards.
6. **Why DAS**: a horizontal card slider with line drawings.
7. **Projects**: six featured projects with scope, plus a before/after slider.
8. **Process**: Consult, Plan, Design, Deliver, Handover, Support.
9. **Sectors**: six tabs (offices, retail, hospitality, healthcare, education, industrial).
10. **Testimonial**, **FAQ**, **closing call to action**, **footer** and a floating WhatsApp button.

## The enquiry form

The site has no server, so the form doesn't post anywhere. When it's filled in, it builds a message and gives two buttons: **Send on WhatsApp** (wa.me link to +971 58 582 2986) and **Send by email** (mailto to info@dastechnicalservices.com). To store leads instead, point the form at a backend (for example a WordPress/Contact Form 7 endpoint, Formspree or a small Node/PHP handler) in the submit handler in `assets/js/main.js`.

## Files

```
index.html               All markup and content
assets/css/style.css     Styles (colour and type tokens are at the top in :root)
assets/js/main.js        Wordmark fitting, scroll effects, walkthrough, slider, tabs, form
assets/img/              DAS's own photos from the current site, resized to WebP, plus the logo
```

## Editing

- **Colours**: `--stone` (background), `--ink` (text), `--gold` (accent, taken from the DAS logo).
- **Phone, email and WhatsApp**: search `585822986` and `info@dastechnicalservices.com` in `index.html` and `main.js`.
- **Projects**: each project is an `<article class="pcard">` block in the Projects section. `pcard--wide` spans two thirds of a row and `pcard--half` spans half.
- Motion is switched off for visitors who have turned on "reduce motion" in their system settings.
