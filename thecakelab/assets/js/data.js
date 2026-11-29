/* ==========================================================================
   The Cake Lab — content & catalogue data
   --------------------------------------------------------------------------
   Everything the page renders comes from here, so the business can update
   prices, photos and reviews without touching layout code.

   `verified` flags record where each fact came from (see README.md).
   ========================================================================== */

window.CAKELAB = {
  business: {
    name: "The Cake Lab",
    address: "Lake Terrace Tower, Cluster D, JLT, Dubai, UAE",
    phone: "+971 4 368 3326",
    phoneHref: "tel:+97143683326",
    whatsapp: "+971 52 689 7786",
    whatsappNumber: "971526897786",
    email: "sales@thecakelab.ae",
    // UNVERIFIED: confirm the handle before launch.
    instagram: "https://www.instagram.com/thecakelab.ae/",
    maps: "https://www.google.com/maps/search/?api=1&query=The+Cake+Lab+Lake+Terrace+Tower+JLT+Dubai",
    reviewsUrl: "https://www.google.com/maps/search/?api=1&query=The+Cake+Lab+Lake+Terrace+Tower+JLT+Dubai",
    shopUrl: "https://www.thecakelab.ae/shop/",
    // Where the custom-cake form POSTs. Leave empty to hand off via WhatsApp/email only.
    // e.g. a WooCommerce/Contact Form 7 REST endpoint or Formspree URL.
    enquiryEndpoint: ""
  },

  /* ----------------------------------------------------------------------
     Photography manifest.
     `src`  : interim image (replace with The Cake Lab's own photography)
     `brief`: the shot this slot is art-directed for — also shown as the
              caption if the image fails to load.
     ---------------------------------------------------------------------- */
  images: {
    hero:        { src: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=2000&q=80", brief: "Signature cake on a sculptural plinth, low side light from a window, long soft shadow." },
    cream:       { src: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1200&q=80", brief: "Macro: freshly whipped cream folding off a whisk." },
    pour:        { src: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=80", brief: "Ganache being poured over a chilled sponge, glossy drip mid-fall." },
    hands:       { src: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1400&q=80", brief: "Two hands smoothing the side of a cake with a palette knife." },
    piping:      { src: "https://images.unsplash.com/photo-1587668178277-295251f900ce?auto=format&fit=crop&w=1000&q=80", brief: "Piping bag mid-swirl, shallow depth of field." },
    ingredients: { src: "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=1000&q=80", brief: "Flour, eggs, butter and vanilla pods on raw linen, overhead." },
    presented:   { src: "https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=1400&q=80", brief: "Finished cake carried out on a stand, motion slightly blurred." },

    occ_birthday:    { src: "https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=1400&q=80", brief: "Birthday cake with lit candles, faces just out of frame." },
    occ_wedding:     { src: "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=1400&q=80", brief: "Tiered white wedding cake, garden light." },
    occ_babyshower:  { src: "https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=1400&q=80", brief: "Pastel baby-shower cake with soft florals." },
    occ_reveal:      { src: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1400&q=80", brief: "First slice cut, coloured sponge revealed." },
    occ_anniversary: { src: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=1400&q=80", brief: "Dark chocolate cake for two, candlelight." },
    occ_graduation:  { src: "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=1400&q=80", brief: "Graduation cake on a table among cards and flowers." },
    occ_corporate:   { src: "https://images.unsplash.com/photo-1557925923-cd4648e211a0?auto=format&fit=crop&w=1400&q=80", brief: "Logo cake on a boardroom table, clean daylight." },

    step_inspire: { src: "https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=1200&q=80", brief: "A customer's inspiration photo pinned beside fabric swatches." },
    step_sketch:  { src: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80", brief: "Baker sketching the cake in pencil, notes in the margin." },
    step_colour:  { src: "https://images.unsplash.com/photo-1559620192-032c4bc4674e?auto=format&fit=crop&w=1200&q=80", brief: "Tinted buttercreams in small bowls, colour being chosen." },
    step_shape:   { src: "https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&w=1200&q=80", brief: "Stacked tiers being crumb-coated on a turntable." },
    step_final:   { src: "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=1200&q=80", brief: "The finished custom cake, photographed head-on." },

    people_main:  { src: "https://images.unsplash.com/photo-1607478900766-efe13248b125?auto=format&fit=crop&w=1400&q=80", brief: "Team member at the bench in apron, natural light — real staff only." },
    people_hands: { src: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=1000&q=80", brief: "Close-up of floury hands boxing a cake." },

    gal_1: { src: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80", brief: "Customer birthday cake (with permission)." },
    gal_2: { src: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80", brief: "Styled dessert table at a customer event." },
    gal_3: { src: "https://images.unsplash.com/photo-1522767131594-6b7e96848fba?auto=format&fit=crop&w=1000&q=80", brief: "Wedding cake at the venue." },
    gal_4: { src: "https://images.unsplash.com/photo-1602351447937-745cb720612f?auto=format&fit=crop&w=1000&q=80", brief: "Children's party cake, kids' hands reaching in." },
    gal_5: { src: "https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?auto=format&fit=crop&w=1000&q=80", brief: "Custom design cake, detail crop." },

    finale: { src: "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?auto=format&fit=crop&w=2000&q=80", brief: "Cake at the centre of a lived-in celebration table, warm evening light." },

    p_chocolate:      { src: "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=1200&q=80", brief: "Product shot: Classic Chocolate Cake (use thecakelab.ae product photo)." },
    p_vanilla:        { src: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1200&q=80", brief: "Product shot: Classic Vanilla Cake (use thecakelab.ae product photo)." },
    p_chocovanilla:   { src: "https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=1200&q=80", brief: "Product shot: Choco Vanilla Cake (use thecakelab.ae product photo)." },
    p_mocha:          { src: "https://images.unsplash.com/photo-1542826438-bd32f43d626f?auto=format&fit=crop&w=1200&q=80", brief: "Product shot: Mocha Bean Cake (use thecakelab.ae product photo)." },
    p_whitechocolate: { src: "https://images.unsplash.com/photo-1627834377411-8da5f4f09de8?auto=format&fit=crop&w=1200&q=80", brief: "Product shot: White Chocolate Cake (use thecakelab.ae product photo)." }
  },

  /* ----------------------------------------------------------------------
     Signature collection.
     Prices: thecakelab.ae lists a range per product; the low end is mapped
     to ½ kg and the high end to 1 kg. Confirm against WooCommerce variations.
     ---------------------------------------------------------------------- */
  products: [
    {
      id: "classic-chocolate",
      name: "Classic Chocolate Cake",
      url: "https://www.thecakelab.ae/product/classic-chocolate-cake/",
      image: "p_chocolate",
      note: "The one people come back for",
      description: "Deep, dark chocolate sponge layered with chocolate cream. Simple, generous and exactly what a chocolate cake should be.",
      sizes: [
        { label: "½ kg", serves: "3–4 servings", price: 60 },
        { label: "1 kg", serves: "6–8 servings", price: 100 }
      ],
      verified: { price: true, sizes: true, url: true }
    },
    {
      id: "classic-vanilla",
      name: "Classic Vanilla Cake",
      url: "https://www.thecakelab.ae/product/classic-vanilla-cake/",
      image: "p_vanilla",
      note: "Soft, light, never plain",
      description: "Light vanilla sponge with smooth vanilla cream. A quiet classic that suits every table and every age.",
      sizes: [
        { label: "½ kg", serves: "3–4 servings", price: null },
        { label: "1 kg", serves: "6–8 servings", price: null }
      ],
      verified: { price: false, sizes: false, url: false }
    },
    {
      id: "choco-vanilla",
      name: "Choco Vanilla Cake",
      url: "https://www.thecakelab.ae/product/choco-vanilla-cake/",
      image: "p_chocovanilla",
      note: "Best of both",
      description: "Chocolate sponge with vanilla cream between the layers, for anyone who refuses to choose.",
      sizes: [
        { label: "½ kg", serves: "3–4 servings", price: 65 },
        { label: "1 kg", serves: "6–8 servings", price: 110 }
      ],
      verified: { price: true, sizes: false, url: false }
    },
    {
      id: "mocha-bean",
      name: "Mocha Bean Cake",
      url: "https://www.thecakelab.ae/product/mocha-bean-cake/",
      image: "p_mocha",
      note: "For coffee people",
      description: "Coffee and chocolate together in one cake: rich, roasted and gently bittersweet.",
      sizes: [
        { label: "½ kg", serves: "3–4 servings", price: 65 },
        { label: "1 kg", serves: "6–8 servings", price: 110 }
      ],
      verified: { price: true, sizes: true, url: true }
    },
    {
      id: "white-chocolate",
      name: "White Chocolate Cake",
      url: "https://www.thecakelab.ae/product/white-chocolate-cake/",
      image: "p_whitechocolate",
      note: "Rich and smooth",
      description: "A rich, smooth white chocolate cake: creamy, sweet and made for celebrating.",
      sizes: [
        { label: "½ kg", serves: "3–4 servings", price: 70 },
        { label: "1 kg", serves: "6–8 servings", price: 130 }
      ],
      verified: { price: true, sizes: false, url: true }
    }
  ],

  occasions: [
    { id: "birthday",    name: "Birthdays",               line: "Candles, wishes and the first slice.",          image: "occ_birthday",    picks: ["classic-chocolate", "choco-vanilla", "classic-vanilla"] },
    { id: "wedding",     name: "Weddings & engagements",  line: "Made to stand at the centre of the room.",      image: "occ_wedding",     picks: ["white-chocolate", "classic-vanilla"] },
    { id: "babyshower",  name: "Baby showers",            line: "Soft colours for a gentle afternoon.",          image: "occ_babyshower",  picks: ["classic-vanilla", "white-chocolate"] },
    { id: "reveal",      name: "Gender reveals",          line: "The answer is inside. Cut carefully.",          image: "occ_reveal",      picks: ["classic-vanilla", "choco-vanilla"] },
    { id: "anniversary", name: "Anniversaries",           line: "Another year, worth a proper cake.",            image: "occ_anniversary", picks: ["classic-chocolate", "mocha-bean"] },
    { id: "graduation",  name: "Graduations",             line: "For the ones who finally made it.",             image: "occ_graduation",  picks: ["choco-vanilla", "classic-chocolate"] },
    { id: "corporate",   name: "Corporate celebrations",  line: "Launches, milestones and Friday afternoons.",   image: "occ_corporate",   picks: ["mocha-bean", "white-chocolate"] }
  ],

  /* ----------------------------------------------------------------------
     Google reviews.
     Intentionally empty: only paste genuine reviews, verbatim, with the
     reviewer's name as shown on Google and the month posted.
     { quote: "…", author: "First L.", date: "Month YYYY", rating: 5 }
     ---------------------------------------------------------------------- */
  reviews: []
};
