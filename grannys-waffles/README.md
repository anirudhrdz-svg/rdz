# Granny's Waffles: storytelling redesign

A static, dependency-free redesign of grannyswaffles.com built around "Every waffle has a story".
Open `index.html` through any static server (e.g. `python3 -m http.server`).

- `assets/img/`: Granny's own photography from the current site, re-encoded as WebP at 640 / 1200 / 2000 px.
- `assets/vendor/`: GSAP 3.12.5 + ScrollTrigger and Lenis 1.1.13, self-hosted.
- `assets/js/main.js`: motion, menu tabs, live "open now" (Dubai time), mobile drawer, cursor.
  The page is fully readable without JavaScript and honours `prefers-reduced-motion`.

All business facts (menu names, hours, address, phone, Instagram, Deliveroo link, founders' story)
come from the current site. The current site publishes no prices or item descriptions, so prices point to Deliveroo.
