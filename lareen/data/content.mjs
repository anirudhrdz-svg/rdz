// LaReen Sweets — every fact below comes from the current website
// (lareensweets.com/lareensweets/, checked 30 Nov 2026) or from the brief.
// Anything marked TODO is not published anywhere yet and must be confirmed
// by LaReen before launch. The build hides empty values; it never invents them.

export const site = {
  name: "LaReen Sweets",
  short: "LaReen",
  origin: "https://lareensweets.com",
  since: 1994,
  description:
    "LaReen Sweets, Sharjah — Arabian and Egyptian sweets, baklava, kunafa, basbousa, celebration cakes, pastries and chocolates, baked fresh since 1994.",
  // The existing contact form handler on the current server (kept as-is).
  contactEndpoint: "https://lareensweets.com/lareensweets/contactformprocess.php",
  // TODO: LaReen's WhatsApp number in international format, digits only
  // (e.g. "9715XXXXXXXX"). While empty, every "Order on WhatsApp" action
  // falls back to calling the shop, and orders can be sent by email.
  whatsapp: "",
  // TODO: social profiles. Empty entries are not shown.
  instagram: "",
  facebook: "",
  // Analytics IDs (left empty for previews).
  ga4: "",
};

export const contact = {
  email: "info@lareensweets.com",
  phone: "+971 6 559 4812",
  phoneDisplay: "06 559 4812",
  fax: "+971 6 555 4257",
  poBox: "P.O. Box 23241",
};

export const locations = [
  {
    name: "Sharjah",
    title: "LaReen Sweets, Sharjah",
    street: "Jamal Abdul Nasser Street",
    city: "Sharjah",
    country: "United Arab Emirates",
    countryCode: "AE",
    poBox: "P.O. Box 23241",
    phone: "+971 6 559 4812",
    phoneDisplay: "06 559 4812",
    maps: "https://www.google.com/maps/search/?api=1&query=LaReen+Sweets+Jamal+Abdul+Nasser+Street+Sharjah",
    // TODO: opening hours are not published. Format: [["Saturday – Thursday", "08:00 – 23:00"], …]
    hours: [],
  },
];

// From the current site: "Most items can be shipped anywhere in Sharjah"
// and "call ahead and pickup your order".
export const service = {
  delivery: "Most of our sweets can be delivered anywhere in Sharjah.",
  pickup: "Call ahead and your order will be ready to collect from our shop on Jamal Abdul Nasser Street.",
  custom:
    "Have something in mind that you don’t see here — a special cake, a treat you just have to have? Call us and we will do our very best.",
};

// The brand's own words (About page), lightly edited for punctuation only.
export const story = {
  belief:
    "LaReen Sweets, since 1994, believes in using the highest quality ingredients. All cakes and pastries are baked fresh and never frozen.",
  scratch:
    "Everything is made from scratch with real butter, cream, chocolate and fruit. We are dedicated to the discipline of balancing flavour, flawless form and beautiful design.",
  invite:
    "We invite you to experience the artistry and passion of our pastry chefs, and the wide variety of tastes we delight in preparing for you each day.",
};

/* ------------------------------------------------------------------------ */
/* Collections                                                               */
/* ------------------------------------------------------------------------ */
export const collections = [
  { slug: "baklava", title: "Baklava", ar: "بقلاوة", line: "Layers of golden perfection.",
    intro: "Paper-thin pastry, nuts and syrup — the sweet every Arabian table is measured by. Ours comes with pistachio, with cashew, and mixed.",
    image: "baklava-pistachio" },
  { slug: "kunafa", title: "Kunafa", ar: "كنافة", line: "A beautiful balance of texture and sweetness.",
    intro: "Golden, crisp strands over a soft heart. We make kunafa the Egyptian way, alongside the pistachio-crowned bloria.",
    image: "kunafa" },
  { slug: "basbousa", title: "Basbousa", ar: "بسبوسة", line: "A taste of cherished tradition.",
    intro: "Egyptian basbousa, cut in diamonds and soaked until tender — the sweet many of our customers grew up with.",
    image: "basbousa" },
  { slug: "oriental-sweets", title: "Oriental Sweets", ar: "حلويات شرقية", line: "Timeless regional favourites.",
    intro: "Kol w shkor, esh el bulbul, basma and the rest of the tray — the classics of the Arabian sweet counter.",
    image: "oriental-tray" },
  { slug: "cakes", title: "Cakes", ar: "كيك", line: "Made for life’s celebrations.",
    intro: "Dessert cakes for any evening, tiered wedding cakes, heart cakes and sculpted 3D creations — every design below is one we have made, each with its own reference number.",
    image: "cake-ls600" },
  { slug: "biscuits-pastries", title: "Biscuits & Pastries", ar: "معجنات وبسكويت", line: "Little pleasures worth sharing.",
    intro: "Ma’amoul, ghorayeba, petits fours, date bracelets, croissants and pies — baked fresh every day, never frozen.",
    image: "maamoul" },
  { slug: "chocolates", title: "Chocolates", ar: "شوكولاتة", line: "Thoughtful indulgence.",
    intro: "Chocolates boxed for visits, thank-yous and celebrations.",
    image: "chocolates" },
];

/* ------------------------------------------------------------------------ */
/* Products                                                                  */
/* Names come from the current About page and the brief. Prices are not      */
/* published anywhere, so `price` is null and the site says the price is     */
/* confirmed with the order. Fill in `price` (AED) per option to show it.    */
/* ------------------------------------------------------------------------ */
// TODO confirm: the weights LaReen sells by.
const BY_WEIGHT = [{ label: "250 g", price: null }, { label: "500 g", price: null }, { label: "1 kg", price: null }];
const BY_BOX = [{ label: "Small box", price: null }, { label: "Medium box", price: null }, { label: "Large box", price: null }];
const BY_TRAY = [{ label: "Piece", price: null }, { label: "Half tray", price: null }, { label: "Full tray", price: null }];

export const products = [
  // Baklava
  { slug: "pistachio-baklava", name: "Pistachio Baklava", ar: "بقلاوة بالفستق", collection: "baklava", signature: true,
    short: "Crisp golden layers filled and crowned with green pistachio, finished with syrup.",
    options: BY_WEIGHT, image: "baklava-pistachio" },
  { slug: "mixed-baklava", name: "Mixed Baklava", ar: "بقلاوة مشكلة", collection: "baklava", signature: true,
    short: "An assortment of our baklava shapes and fillings — the tray to bring when you are not sure what everyone likes.",
    options: BY_WEIGHT, image: "baklava-mixed" },
  { slug: "cashew-baklava", name: "Cashew Baklava", ar: "بقلاوة بالكاجو", collection: "baklava",
    short: "Baklawa with kajo: buttery cashew between thin, flaky layers.",
    options: BY_WEIGHT, image: "baklava-tray" },
  { slug: "nut-baklava", name: "Baklava with Nuts", ar: "بقلاوة بالمكسرات", collection: "baklava",
    short: "The classic — layers of pastry and chopped nuts, cut and soaked in syrup.",
    options: BY_WEIGHT, image: "baklava-rows" },

  // Kunafa
  { slug: "kunafa", name: "Egyptian Kunafa", ar: "كنافة", collection: "kunafa", signature: true,
    short: "Golden, crisp kunafa strands baked until they crackle, then sweetened with syrup.",
    options: BY_TRAY, image: "kunafa" },
  { slug: "pistachio-bloria", name: "Pistachio Bloria", ar: "بلورية بالفستق", collection: "kunafa", signature: true,
    short: "Fine kunafa strands pressed around a generous pistachio centre — as beautiful cut as it is whole.",
    options: BY_WEIGHT, image: "bloria" },

  // Basbousa
  { slug: "signature-basbousa", name: "Signature Basbousa", ar: "بسبوسة", collection: "basbousa", signature: true,
    short: "Our Egyptian basbousa: soft, golden, cut in diamonds and soaked until tender.",
    options: BY_TRAY, image: "basbousa" },
  { slug: "basbousa-with-nuts", name: "Basbousa with Nuts", ar: "بسبوسة بالمكسرات", collection: "basbousa",
    short: "Basbousa finished with nuts for a little more crunch with every piece.",
    options: BY_TRAY, image: "basbousa-nuts" },

  // Oriental sweets
  { slug: "kol-w-shkor", name: "Kol w Shkor", ar: "كل واشكر", collection: "oriental-sweets",
    short: "“Eat and give thanks” — small pastry rolls filled with nuts.",
    options: BY_WEIGHT, image: null },
  { slug: "esh-el-bulbul", name: "Esh el Bulbul", ar: "عش البلبل", collection: "oriental-sweets",
    short: "“The nightingale’s nest” — crisp pastry nests, each holding a little pile of nuts.",
    options: BY_WEIGHT, image: "nests" },
  { slug: "basma", name: "Basma", ar: "بسيمة", collection: "oriental-sweets",
    short: "A classic Egyptian sweet from our counter, cut into squares.",
    options: BY_WEIGHT, image: "oriental-assorted" },
  { slug: "mawlid-sweets", name: "Mawlid Sweets", ar: "حلاوة المولد", collection: "oriental-sweets", seasonal: "Rabi’ al-Awwal",
    short: "The boxes of halawet el mouled we prepare each year for the Prophet’s birthday.",
    options: BY_BOX, image: "own-mawlid-boxes" },

  // Biscuits & pastries
  { slug: "maamoul", name: "Ma’amoul", ar: "معمول", collection: "biscuits-pastries", signature: false,
    short: "Shortbread pressed in wooden moulds around dates or nuts.",
    options: BY_WEIGHT, image: "maamoul" },
  { slug: "ghorayeba", name: "Ghorayeba", ar: "غريبة", collection: "biscuits-pastries",
    short: "Melt-in-the-mouth butter biscuits.",
    options: BY_WEIGHT, image: "ghorayeba" },
  { slug: "petits-fours", name: "Petits Fours", ar: "بيتي فور", collection: "biscuits-pastries",
    short: "Batifore: small butter biscuits, piped, dipped and decorated — made for guests.",
    options: BY_WEIGHT, image: "petits-fours" },
  { slug: "nashader-biscuits", name: "Nashader Biscuits", ar: "بسكويت نشادر", collection: "biscuits-pastries",
    short: "Light, crisp Egyptian biscuits for tea and coffee.",
    options: BY_WEIGHT, image: "biscuits" },
  { slug: "date-bracelets", name: "Date Bracelets", ar: "أساور التمر", collection: "biscuits-pastries",
    short: "Asawer tamr — rings of pastry filled with date paste.",
    options: BY_WEIGHT, image: "date-pastry" },
  { slug: "kaab-ghazal", name: "Kaab Ghazal", ar: "كعب غزال", collection: "biscuits-pastries",
    short: "Crescent-shaped pastries filled with almond paste.",
    options: BY_WEIGHT, image: "crescents" },
  { slug: "croissants-and-pies", name: "Croissants & Pies", ar: "كرواسون وفطائر", collection: "biscuits-pastries",
    short: "Croissants and pies from our ovens each morning.",
    options: [{ label: "Piece", price: null }, { label: "Box of 6", price: null }, { label: "Box of 12", price: null }], image: "croissants" },
  { slug: "english-cake", name: "English Cake", ar: "كيك إنجليزي", collection: "biscuits-pastries",
    short: "A simple loaf cake for tea time.",
    options: [{ label: "Loaf", price: null }], image: "loaf-cake" },

  // Cakes
  { slug: "honey-cake", name: "Honey Cake", ar: "كيكة العسل", collection: "cakes", signature: true,
    short: "Thin honey layers stacked with cream — a cake to slice slowly and share.",
    options: [{ label: "Whole cake", price: null }, { label: "Slice", price: null }], image: "honey-cake" },
  { slug: "dessert-cakes", name: "Dessert Cakes", ar: "كيك الحلويات", collection: "cakes",
    short: "Chocolate, fruit, cream and caramel cakes, ready for any evening. See the designs below and order by reference number.",
    options: [{ label: "Choose a design", price: null }], image: "cake-ls600-still", gallery: "dessert" },

  // Chocolates
  { slug: "premium-chocolate-boxes", name: "Premium Chocolate Boxes", ar: "علب شوكولاتة", collection: "chocolates", signature: true,
    short: "Assorted chocolates arranged in a gift box — for visits, thank-yous and celebrations.",
    options: BY_BOX, image: "chocolates" },
];

/* Cake designs: the brand's own photographs, by reference number. */
export const cakeGalleries = [
  { key: "dessert", title: "Dessert cakes", line: "For any evening that needs a cake." },
  { key: "wedding", title: "Wedding cakes", line: "Tiered, dressed in flowers, made for the day." },
  { key: "celebration", title: "Celebration cakes", line: "Birthdays, anniversaries, graduations, babies." },
  { key: "heart", title: "Heart cakes", line: "For the people you love." },
  { key: "sculpted", title: "Sculpted 3D cakes", line: "Baskets, instruments, numbers — whatever you can imagine." },
];

export const occasions = [
  { key: "birthdays", ar: "عيد ميلاد", title: "Birthdays", image: "cake-ls238",
    text: "A cake with their name, a number they will remember, a tray of sweets for everyone who came." },
  { key: "weddings", ar: "زفاف", title: "Weddings", image: "cake-ls13",
    text: "Tiered cakes dressed in sugar flowers, and trays of sweets for the guests — from the engagement to the wedding night." },
  { key: "family", ar: "لمّة العائلة", title: "Family gatherings", image: "baklava-mixed",
    text: "The Friday visit, the long lunch at grandmother’s — never arrive empty-handed." },
  { key: "ramadan", ar: "رمضان كريم", title: "Ramadan", image: "kunafa",
    text: "Kunafa, basbousa and baklava for iftar tables and the long evenings after." },
  { key: "eid", ar: "عيد مبارك", title: "Eid", image: "maamoul",
    text: "Ma’amoul, ghorayeba and petits fours, boxed and ready for every visit of the holiday." },
  { key: "corporate", ar: "هدايا", title: "Corporate gifting", image: "chocolates",
    text: "Sweets and chocolates for clients, teams and partners. Tell us how many and when." },
  { key: "special", ar: "مناسبات", title: "Special celebrations", image: "cake-ls51",
    text: "Anniversaries, graduations, new babies, a first day at work — if it is worth celebrating, it is worth something sweet." },
];

// Heritage: only what is documented. No invented milestones.
export const heritage = [
  { year: "1994", title: "The first tray", text: "LaReen Sweets opens its doors, with a simple belief: the highest-quality ingredients, everything baked fresh and never frozen." },
  { year: "Sharjah", title: "Jamal Abdul Nasser Street", text: "Our shop in Sharjah, where families have come for Arabian sweets, Egyptian classics and celebration cakes ever since." },
  { year: "Every day", title: "Made from scratch", text: "Real butter, cream, chocolate and fruit. Baklava, kunafa, basbousa, biscuits, pastries and cakes — prepared each day by our pastry chefs." },
  { year: "Today", title: "Your pastry shop", text: "Still the same promise that has been on our sign from the beginning: your pastry shop, for every moment worth sharing." },
];
