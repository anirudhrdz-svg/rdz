// Nest for Lives — all site copy and facts in one place.
//
// RULE: every product fact below is taken from what nestforlives.com already publishes
// (homepage, collection data, FAQ, journal — audited 6 Dec 2026). Anything not yet confirmed
// is written as TBC ("To be confirmed") and listed in REPORT.md for the brand owner to approve.
// Do not add certifications, test results, reviews, prices, dimensions or age/weight limits
// here until they are confirmed in writing.

export const site = {
  name: "Nest for Lives",
  legalName: "Nest for Lives", // TBC: registered company name, for Organization schema and Privacy page
  origin: "https://nestforlives.com",
  tagline: "Carry a Little More Life.",
  philosophy: "Old wisdom. Modern design. Everyday closeness.",
  description:
    "Nest for Lives is an Indian babywearing brand developing baby carriers in handwoven Chanderi cloth: The Nest Hip Seat, The Nest Sling and The Nest Cover. The first collection is in development, with launch planned for 2028.",
  shortDescription: "Baby carriers in development, inspired by Chanderi craft and everyday family life in India.",
  // "prelaunch" = waitlist everywhere, no prices, no Product/Offer schema.
  // "live" = purchase CTAs + Offer schema (needs price, stock and checkout URL per product).
  commerce: "prelaunch",
  launch: "2028",
  locale: "en_IN",
  lang: "en-IN",
  instagram: "https://www.instagram.com/nestforlives/",
  instagramHandle: "@nestforlives",
  sameAs: ["https://www.instagram.com/nestforlives/"], // add other verified profiles only
  // Existing WordPress endpoints (kept exactly as the live site uses them)
  forms: {
    action: "/cms/wp-admin/admin-post.php",
    token: "/cms/wp-json/nest-headless/v1/token",
  },
  analytics: {
    // The live front end currently sends no analytics. Google Site Kit is installed in /cms.
    // Set ONE of these before launch (not both, to avoid double counting).
    ga4: "",
    gtm: "",
  },
  foundingLocation: "India",
  craftRegion: "Chanderi, Madhya Pradesh",
};

export const nav = [
  { label: "Our story", href: "/our-story/" },
  {
    label: "Collection",
    href: "/collection/",
    children: [
      { label: "The Nest Hip Seat", href: "/collection/hip-seat/", note: "For the up-and-down years" },
      { label: "The Nest Sling", href: "/collection/#sling", note: "The everyday embrace" },
      { label: "The Nest Cover", href: "/collection/#cover", note: "A little shelter" },
    ],
  },
  { label: "The science", href: "/science-of-carrying/" },
  { label: "Journal", href: "/journal/" },
];

/* ---------------- Products (all three are in development) ---------------- */
export const products = [
  {
    id: "hipseat",
    slug: "hip-seat",
    name: "The Nest Hip Seat",
    label: "For the up-and-down years",
    line: "For ‘up, please’ on repeat.",
    image: "concept-hipseat",
    status: "In development",
    description:
      "For little legs that love to explore, then need you again. A supportive hip seat concept with a padded belt, considered hardware and sizing developed for Indian bodies.",
    material: "Handwoven Chanderi cotton",
    features: [
      ["A padded, contoured belt", "A contoured memory-foam belt concept, designed so a seat can rest at your hips rather than hang from one arm."],
      ["Handwoven Chanderi cotton", "The outer cloth is being developed in handwoven Chanderi cotton, chosen for lightness and feel in warm weather."],
      ["Specified hardware", "YKK Japan hardware is specified for the design."],
      ["Sized for Indian bodies", "Indian body measurements are guiding the sizing direction, with adjustable fits planned."],
    ],
  },
  {
    id: "sling",
    slug: "sling",
    name: "The Nest Sling",
    label: "The everyday embrace",
    line: "For all the little moments.",
    image: "concept-sling",
    status: "In development",
    description:
      "A soft, supportive sling in handwoven Chanderi silk-cotton. A gentle introduction to babywearing, designed to feel light, close and beautifully simple.",
    material: "Chanderi silk-cotton",
    features: [
      ["Soft handwoven silk-cotton", ""],
      ["An uncomplicated, adjustable design", ""],
      ["Made for everyday closeness", ""],
    ],
  },
  {
    id: "cover",
    slug: "cover",
    name: "The Nest Cover",
    label: "Our signature design",
    line: "A little shelter. A lot of love.",
    image: "concept-cover",
    status: "In development",
    description:
      "Our full-coverage carrier concept brings a little more shelter to your shared adventures, with airflow and a clear view of your baby’s face at the heart of the design.",
    material: "Thoughtful coverage",
    features: [
      ["A distinctive coverage concept", ""],
      ["Airflow and face visibility by design", ""],
      ["Support for shared adventures", ""],
    ],
  },
];

// Hip Seat specification table. "tbc" rows are shown honestly as "To be confirmed".
export const hipSeatSpecs = [
  ["Status", "In development. Not yet on sale."],
  ["Launch", "Planned for 2028 (dates may change as development and testing progress)"],
  ["Price", "tbc"],
  ["Outer fabric", "Handwoven Chanderi cotton (in development)"],
  ["Belt", "Padded, contoured memory-foam belt (concept)"],
  ["Hardware", "YKK Japan (specified)"],
  ["Colour", "Terracotta is the concept shown. Final colours: tbc"],
  ["Dimensions & belt range", "tbc"],
  ["Weight of the hip seat", "tbc"],
  ["Child age & weight range", "tbc. Published only after product testing"],
  ["Care instructions", "tbc"],
  ["Testing & certification", "Targets, not yet achieved: OEKO-TEX® Standard 100 Product Class I testing of baby-contact textiles; hip-healthy review where eligible. Results will be published by product."],
  ["Made in", "tbc"],
];

/* ---------------- FAQ (from the live site, plus new questions) ---------------- */
export const faq = [
  {
    group: "The launch",
    items: [
      ["When will Nest for Lives launch?", "We are preparing a careful launch, with a global direct-to-consumer release planned for 2028. Join the waitlist for progress, launch updates and early access. Dates may change as development and testing progress."],
      ["Can I buy a Nest carrier today?", "Not yet. The Nest Hip Seat, The Nest Sling and The Nest Cover are designs in development. There are no prices or orders yet, and we will never take payment for a product that is still being tested."],
      ["Will you ship outside India?", "That is the plan. We are building toward a global direct-to-consumer launch. Tell us your country when you join the waitlist so we can keep you informed as shipping regions are confirmed."],
    ],
  },
  {
    group: "Choosing a carrier",
    items: [
      ["Which carrier should I explore for a newborn?", "The Nest Sling and The Nest Cover are our early-years concepts. The Hip Seat is being developed for later carrying stages. Final age, weight, developmental and fit guidance will be published after product testing."],
      ["What is a hip seat, and how is it different from a carrier?", "A hip seat is a waist belt with a small, firm seat that your child sits on at your hip or front. A soft-structured carrier or sling wraps around both of you and holds your child’s body against yours. Read our guide for the full comparison.", "/guides/what-is-a-baby-hip-seat/"],
      ["Will the sizes fit Indian mothers?", "Indian body measurements inform our sizing direction. We plan adjustable fits and clear measurement guidance. The final size chart and fit support will be available before orders open."],
    ],
  },
  {
    group: "Materials & safety",
    items: [
      ["How are you approaching fabric safety?", "We are working toward OEKO-TEX® Standard 100 Product Class I testing and appropriate organic textile verification. Product-specific certificates and their scope will be shared when confirmed. We want the proof to be as clear as the promise."],
      ["Will the carriers be comfortable in hot weather?", "Indian summers are part of our design brief. We are exploring breathable Chanderi weaves, considered layers and airflow. Final care and temperature guidance will be available with each product."],
      ["Is Chanderi strong enough to carry a child?", "Chanderi is known as a fine, light cloth, so strength is a question we take seriously. Every design will be tested before launch, and we will publish what was tested and how. Until then we do not make strength or safety claims."],
    ],
  },
];

/* ---------------- The six disciplines (live site's design framework) ---------------- */
export const disciplines = [
  ["Biomechanics", "Where does the weight rest?", "A lighter feeling, for the one who carries.", "We consider how a carrier shares weight across your body, and how it moves with you. Our aim is balanced support for the everyday moments you spend together."],
  ["Respiratory safety", "Can you see their face clearly?", "Their little face. Always in sight.", "Visible faces and open airways guide our design choices. Coverage must never come at the expense of being able to see and monitor your baby. Clear fit and use guidance will accompany each carrier."],
  ["Neuroscience", "Does this help you feel connected?", "There is comfort in being close.", "Familiar warmth, movement and the sound of your voice inspire a carrier made for connection. We put the shared experience of parent and baby at the centre of our work."],
  ["Ergonomics", "How does the fit support both of you?", "Thoughtfully shaped around two bodies.", "Hip positioning, back support and the changing proportions of a growing baby are part of our development process, alongside comfortable sizing for the person carrying."],
  ["Thermoregulation", "How do the fabric and layers breathe?", "Made with Indian summers in mind.", "The lightness and weave of Chanderi inform our fabric choices. We consider airflow, layering and comfort in warm weather as we develop and test each design."],
  ["Biochemistry", "What is touching your baby’s skin?", "Care begins with the fabric.", "Fibre, dyes, finishes and every skin-contact material deserve careful scrutiny. Our material programme targets independent testing appropriate for baby products."],
];

// T.I.C.K.S. — UK Sling Consortium rule, as published by Babywearing UK CIC (verified 6 Dec 2026).
export const ticks = [
  ["T", "Tight", "Tight enough to hug your baby close. Slack fabric lets a baby slump, which can hinder breathing and pull on your back."],
  ["I", "In view at all times", "You should see your baby’s face by simply glancing down, without opening any fabric."],
  ["C", "Close enough to kiss", "Their head as close to your chin as is comfortable: tip your head forward and you can kiss the top of it."],
  ["K", "Keep chin off the chest", "Never let a baby curl so their chin is pressed to their chest. Keep at least a finger’s width under the chin."],
  ["S", "Supported back", "In an upright carry, hold them close so their back is supported in its natural position, tummy and chest against you."],
];

export const sources = {
  ticks: { title: "The T.I.C.K.S. Rule for Safe Babywearing", publisher: "UK Sling Consortium, via Babywearing UK CIC", url: "https://www.babywearing.co.uk/ticks" },
  ihdiWearing: { title: "Baby Wearing", publisher: "International Hip Dysplasia Institute", url: "https://hipdysplasia.org/baby-wearing/" },
  ihdiCarriers: { title: "Baby Carriers & Other Equipment", publisher: "International Hip Dysplasia Institute", url: "https://hipdysplasia.org/baby-carriers-other-equipment/" },
  who: { title: "Child Growth Standards: weight-for-age", publisher: "World Health Organization", url: "https://www.who.int/tools/child-growth-standards/standards/weight-for-age" },
};

/* ---------------- Journal ---------------- */
// Editorial categories (content strategy). Only categories with published stories are shown on site.
export const journalCategories = [
  { slug: "art-of-babywearing", name: "The Art of Babywearing" },
  { slug: "science-of-carrying", name: "The Science of Carrying" },
  { slug: "indian-traditions", name: "Indian Parenting Traditions" },
  { slug: "modern-motherhood", name: "Modern Motherhood" },
  { slug: "everyday-fatherhood", name: "Everyday Fatherhood" },
  { slug: "craft-materials", name: "Craft and Materials" },
  { slug: "product-guides", name: "Product Guides" },
  { slug: "parenting-questions", name: "Parenting Questions" },
];

// Presentation data for the WordPress posts (content itself is synced from /cms — see tools/sync-wp.mjs).
export const journalMeta = {
  "thrissur-pooram-with-a-baby": {
    category: "indian-traditions",
    image: "pooram",
    alt: "Illustrative, AI-generated scene: a mother in a Kerala kasavu sari supports her toddler on a terracotta hip seat at Thrissur Pooram, festival parasols behind them.",
    seoTitle: "A Thrissur Pooram Story: Carrying a Toddler at the Festival | Nest Journal",
    author: "Anirudh Jayaraj",
    readingTime: 6,
    kind: "Story",
  },
  "why-your-back-hurts-when-you-carry-your-toddler": {
    category: "science-of-carrying",
    image: "backpain",
    alt: "Illustrative image of a mother holding her lower back while carrying a toddler on her hip.",
    seoTitle: "Why Your Back Hurts When You Carry Your Toddler | Nest for Lives",
    seoDescription: "Why carrying a toddler hurts your back, five warning signs, and how to carry with less strain. Weight, posture and carrier fit explained.",
    author: "Nest for Lives",
    readingTime: 7,
    kind: "Guide",
    ownsH1: true,
  },
  "the-art-of-carrying-forward": {
    category: "art-of-babywearing",
    image: "loom",
    alt: "Artisan hands guiding threads on a traditional handloom (illustrative).",
    seoTitle: "The Art of Carrying Forward: Why Nest for Lives Exists | Nest Journal",
    author: "Nest for Lives",
    readingTime: 2,
    kind: "Letter",
  },
};

/* ---------------- Image disclosure ---------------- */
export const imageNote =
  "Campaign film, photographs and product previews on this site are illustrative and include AI-generated imagery. Product designs are concepts in development.";
