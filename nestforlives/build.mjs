// Nest for Lives — static site generator (Node ≥ 18, no dependencies).
//
//   node build.mjs                         production build into ./site (canonical URLs on nestforlives.com)
//   node build.mjs --base=/preview/ --staging   staging build served from a sub-path, noindex everywhere
//
// WordPress (/cms) stays the CMS and form backend. Journal posts come from data/wp/posts.json
// (refresh with: node tools/sync-wp.mjs). Images come from data/images.json (python3 tools/images.py).
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./data/content.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, "site");
const IMG = JSON.parse(fs.readFileSync(path.join(ROOT, "data/images.json"), "utf8"));
const POSTS = JSON.parse(fs.readFileSync(path.join(ROOT, "data/wp/posts.json"), "utf8"));
const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}`)) || "").split("=")[1];
const BASE = (arg("base") || "/").replace(/\/?$/, "/");
const STAGING = process.argv.includes("--staging");
const { site } = C;
// Cache-busting version: a hash of the CSS + JS, so it only changes when they do
const V = createHash("sha1").update(fs.readFileSync(path.join(ROOT, "src/css/main.css"))).update(fs.readFileSync(path.join(ROOT, "src/js/main.js"))).digest("hex").slice(0, 10);
const TODAY = new Date().toISOString().slice(0, 10);

/* ---------- helpers ---------------------------------------------------------- */
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const u = (p) => (p.startsWith("/") && !p.startsWith("//") ? BASE + p.slice(1) : p); // site-internal URL
const abs = (p) => site.origin + p; // canonical (always production)
const tbc = (v) => (v === "tbc" ? `<span class="tbc">To be confirmed</span>` : v.replace(/\btbc\b/g, `<span class="tbc">to be confirmed</span>`));
const ARROW = `<svg class="i-arrow" viewBox="0 0 24 12" aria-hidden="true" focusable="false"><path d="M0 6h22M17 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`;
const PLUS = `<svg class="i-plus" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 1v14M1 8h14" stroke="currentColor" stroke-width="1.2"/></svg>`;
const fmtDate = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const label = (t, cls = "") => `<p class="label${cls ? " " + cls : ""}">${t}</p>`;
const btn = (href, text, cls = "", attrs = "") => `<a class="btn ${cls}" href="${u(href)}"${attrs}><span>${text}</span>${ARROW}</a>`;
const link = (href, text, attrs = "") => `<a class="tlink" href="${u(href)}"${attrs}>${text}${ARROW}</a>`;

/** Responsive <picture> (AVIF + WebP) from a key in data/images.json */
function pic(key, { alt = "", sizes = "100vw", eager = false, cls = "", pos = "" } = {}) {
  const m = IMG[key];
  if (!m) throw new Error("Unknown image " + key);
  const set = (ext) => m.sizes.map((w) => `${u(`/assets/img/${key}-${w}.${ext}`)} ${w}w`).join(", ");
  const mid = m.sizes.find((w) => w >= 1200) || m.sizes[m.sizes.length - 1];
  const style = pos ? ` style="object-position:${pos}"` : "";
  const load = eager ? `fetchpriority="high" decoding="async"` : `loading="lazy" decoding="async"`;
  return `<picture${cls ? ` class="${cls}"` : ""}><source type="image/avif" srcset="${set("avif")}" sizes="${sizes}"><img src="${u(`/assets/img/${key}-${mid}.webp`)}" srcset="${set("webp")}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}"${style} ${load}></picture>`;
}
const fig = (key, opts = {}, { cap = "", cls = "", reveal = true } = {}) =>
  `<figure class="fig ${cls}"${reveal ? " data-reveal" : ""}>${pic(key, opts)}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;

/** The golden thread: one hand-drawn path per use, drawn in by scroll (main.js). */
const THREADS = {
  hero: "M-20 520 C 180 470, 260 610, 430 560 S 700 380, 900 430 S 1180 560, 1460 470",
  wide: "M-20 120 C 220 40, 360 260, 620 180 S 980 30, 1180 150 S 1380 260, 1460 200",
  down: "M60 -20 C 140 160, -10 300, 90 470 S 220 760, 110 980",
  loop: "M-20 300 C 200 300, 300 120, 470 160 C 640 200, 600 400, 470 400 C 340 400, 360 200, 560 170 S 900 250, 1100 210 S 1350 120, 1460 160",
  sign: "M10 70 C 60 20, 120 20, 140 60 S 120 120, 170 100 S 260 20, 330 50",
};
const thread = (name, cls = "", vb = name === "down" ? "0 0 200 960" : name === "sign" ? "0 0 340 120" : "0 0 1440 640") =>
  `<svg class="thread thread--${name} ${cls}" viewBox="${vb}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${THREADS[name]}" pathLength="1"/></svg>`;

/* ---------- shared components ----------------------------------------------- */
const productById = Object.fromEntries(C.products.map((p) => [p.id, p]));

function header(current) {
  const item = (n) => {
    const on = current && (current === n.href || current.startsWith(n.href)) ? ` aria-current="page"` : "";
    if (!n.children) return `<li><a href="${u(n.href)}"${on}>${n.label}</a></li>`;
    return `<li class="has-menu"><a href="${u(n.href)}"${on} aria-haspopup="true">${n.label}</a>
      <button class="sub-toggle" aria-expanded="false" aria-controls="sub-${n.label.toLowerCase()}"><span class="sr">Show ${n.label} menu</span><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></button>
      <div class="submenu" id="sub-${n.label.toLowerCase()}"><ul>${n.children.map((c) => `<li><a href="${u(c.href)}"><span>${c.label}</span><small>${c.note}</small></a></li>`).join("")}</ul>
      <a class="submenu-feature" href="${u("/collection/hip-seat/")}">${pic("concept-hipseat", { alt: "", sizes: "200px" })}<span>The first collection · in development</span></a></div></li>`;
  };
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header" data-header>
  <div class="hd">
    <a class="brand" href="${u("/")}" aria-label="Nest for Lives, home">
      <img class="brand-dark" src="${u("/assets/img/logo-forest.webp")}" width="340" height="167" alt="">
      <img class="brand-light" src="${u("/assets/img/logo-ivory.webp")}" width="340" height="167" alt="">
    </a>
    <nav class="primary" aria-label="Main"><ul>${C.nav.map(item).join("")}</ul></nav>
    <div class="hd-actions">
      <a class="btn btn--sm btn--line hd-cta" href="${u("/#waitlist")}" data-track="cta_click" data-label="header_waitlist"><span>Join the waitlist</span></a>
      <button class="menu-btn" aria-expanded="false" aria-controls="menu" data-menu-open><span class="sr">Menu</span><i></i><i></i></button>
    </div>
  </div>
</header>
<dialog class="menu" id="menu" aria-label="Menu">
  <div class="menu-in">
    <div class="menu-top"><img src="${u("/assets/img/logo-ivory.webp")}" width="340" height="167" alt="Nest for Lives"><button class="menu-close" data-menu-close><span class="sr">Close menu</span>${PLUS}</button></div>
    <nav aria-label="Mobile"><ol>
      <li><a href="${u("/our-story/")}"><small>01</small>Our story</a></li>
      <li><a href="${u("/collection/hip-seat/")}"><small>02</small>The Hip Seat</a></li>
      <li><a href="${u("/collection/")}"><small>03</small>The collection</a></li>
      <li><a href="${u("/science-of-carrying/")}"><small>04</small>The science</a></li>
      <li><a href="${u("/journal/")}"><small>05</small>Journal</a></li>
      <li><a href="${u("/faq/")}"><small>06</small>Questions</a></li>
      <li><a href="${u("/contact/")}"><small>07</small>Contact</a></li>
    </ol></nav>
    <div class="menu-foot">${btn("/#waitlist", "Join the waitlist", "btn--ivory", ` data-track="cta_click" data-label="menu_waitlist"`)}<a href="${site.instagram}" rel="noopener">${site.instagramHandle}</a></div>
  </div>
</dialog>`;
}

function footer() {
  const col = (h, links) => `<div><h2 class="label">${h}</h2><ul>${links.map(([t, h2, ext]) => `<li><a href="${ext ? h2 : u(h2)}"${ext ? ' rel="noopener"' : ""}>${t}</a></li>`).join("")}</ul></div>`;
  return `<footer class="site-footer">
  <div class="wrap ft">
    <div class="ft-brand">
      <img src="${u("/assets/img/logo-ivory.webp")}" width="340" height="167" alt="Nest for Lives" loading="lazy">
      <p class="ft-tag">${site.tagline}</p>
      <p class="ft-note">${esc(site.shortDescription)}</p>
    </div>
    <nav class="ft-cols" aria-label="Footer">
      ${col("Explore", [["Our story", "/our-story/"], ["The collection", "/collection/"], ["The Hip Seat", "/collection/hip-seat/"], ["The science of carrying", "/science-of-carrying/"], ["Journal", "/journal/"]])}
      ${col("Help", [["Questions", "/faq/"], ["What is a hip seat?", "/guides/what-is-a-baby-hip-seat/"], ["Shipping & returns", "/shipping-returns/"], ["Contact", "/contact/"], ["Privacy", "/privacy/"]])}
      ${col("Stay close", [["Join the waitlist", "/#waitlist"], ["Instagram", site.instagram, true]])}
    </nav>
    <div class="ft-news">
      <h2 class="label">Letters from the loom</h2>
      <p>Launch news, early access and the occasional story. A few letters a year.</p>
      ${btn("/#waitlist", "Join the waitlist", "btn--ivory btn--sm", ` data-track="cta_click" data-label="footer_waitlist"`)}
    </div>
  </div>
  <div class="wrap ft-legal">
    <p>© ${new Date().getFullYear()} ${site.name}. Born in India.</p>
    <p>${esc(C.imageNote)}</p>
  </div>
</footer>`;
}

/** Waitlist / contact form — posts to the existing WordPress handler, unchanged contract. */
function form(kind, { interest = "all", id = "", title = "", compact = false } = {}) {
  const f = (name, lbl, input, hint = "") => `<div class="field"><label for="${id}-${name}">${lbl}</label>${input}${hint ? `<p class="hint" id="${id}-${name}-hint">${hint}</p>` : ""}</div>`;
  const common = `<input type="hidden" name="action" value="nh_submit"><input type="hidden" name="kind" value="${kind}"><input type="hidden" name="_wpnonce" value=""><input type="hidden" name="_wp_http_referer" value="">
    <div class="hp" aria-hidden="true"><label for="${id}-company">Leave blank</label><input id="${id}-company" name="company" tabindex="-1" autocomplete="off"></div>`;
  const fields =
    kind === "waitlist"
      ? `${f("email", "Email address", `<input id="${id}-email" type="email" name="email" autocomplete="email" maxlength="254" required>`)}
      <div class="row2">${f("name", "Your name <span>(optional)</span>", `<input id="${id}-name" name="name" autocomplete="given-name" maxlength="80">`)}
      ${f("country", "Where is home?", `<input id="${id}-country" name="country" autocomplete="country-name" maxlength="80" required>`)}</div>
      ${f("interest", "Your little nest", `<select id="${id}-interest" name="interest">${[["all", "Still exploring"], ["hipseat", "The Nest Hip Seat"], ["sling", "The Nest Sling"], ["cover", "The Nest Cover"]].map(([v, t]) => `<option value="${v}"${v === interest ? " selected" : ""}>${t}</option>`).join("")}</select>`)}
      <div class="check"><input id="${id}-consent" type="checkbox" name="consent" value="1" required><label for="${id}-consent">Send me Nest for Lives launch updates and stories. I can unsubscribe at any time.</label></div>`
      : `<div class="row2">${f("name", "Your name", `<input id="${id}-name" name="name" autocomplete="name" maxlength="80" required>`)}
      ${f("email", "Email address", `<input id="${id}-email" type="email" name="email" autocomplete="email" maxlength="254" required>`)}</div>
      ${f("message", "Your message", `<textarea id="${id}-message" name="message" rows="5" maxlength="3000" required></textarea>`)}`;
  return `<form class="nest-form${compact ? " nest-form--compact" : ""}" method="post" action="${site.forms.action}" data-form="${kind}" novalidate>
    ${title ? `<h2 class="form-title">${title}</h2>` : ""}
    <p class="form-status" role="status" aria-live="polite"></p>
    ${common}${fields}
    <div class="form-foot"><button class="btn" type="submit" disabled><span>${kind === "waitlist" ? "Join the waitlist" : "Send message"}</span>${ARROW}</button>
    <p class="fine">We keep your details in our website system to ${kind === "waitlist" ? "send launch news" : "reply to you"}. <a href="${u("/privacy/")}">Privacy</a>.</p></div>
    <noscript><p class="fine">This form needs JavaScript to connect securely. You can also reach us on <a href="${site.instagram}">Instagram</a>.</p></noscript>
  </form>`;
}

const crumbs = (items) =>
  `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map(([t, h], i) => (i < items.length - 1 ? `<li><a href="${u(h)}">${t}</a></li>` : `<li aria-current="page">${t}</li>`)).join("")}</ol></nav>`;
const crumbLd = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([t, h], i) => ({ "@type": "ListItem", position: i + 1, name: t, item: abs(h) })),
});

/* ---------- structured data -------------------------------------------------- */
const ORG = {
  "@type": "Organization",
  "@id": site.origin + "/#organization",
  name: site.name,
  url: site.origin + "/",
  logo: { "@type": "ImageObject", url: abs("/assets/img/icon-512.png"), width: 512, height: 512 },
  description: site.description,
  slogan: site.tagline,
  sameAs: site.sameAs,
  foundingLocation: { "@type": "Place", name: site.foundingLocation },
  knowsAbout: ["Babywearing", "Baby hip seats", "Baby carriers", "Chanderi handloom", "Indian carrying traditions"],
};
const WEBSITE = { "@type": "WebSite", "@id": site.origin + "/#website", url: site.origin + "/", name: site.name, description: site.shortDescription, inLanguage: site.lang, publisher: { "@id": ORG["@id"] } };

/* ---------- page shell ------------------------------------------------------- */
function page({ path: p, title, description, body, current = p, ld = [], image = "og-default.jpg", noindex = false, heroPreload = "", type = "website", bodyClass = "", headExtra = "" }) {
  const canonical = abs(p);
  const robots = STAGING || noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large";
  const graph = { "@context": "https://schema.org", "@graph": [ORG, WEBSITE, { "@type": "WebPage", "@id": canonical + "#webpage", url: canonical, name: title, description, isPartOf: { "@id": WEBSITE["@id"] }, inLanguage: site.lang, primaryImageOfPage: abs("/assets/img/" + image) }, ...ld] };
  return `<!doctype html>
<html lang="${site.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="${robots}">
<meta name="theme-color" content="#344735">
<link rel="preload" href="${u("/assets/fonts/cormorant.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${u("/assets/fonts/inter.woff2")}" as="font" type="font/woff2" crossorigin>
${heroPreload}<link rel="stylesheet" href="${u("/assets/css/main.css?v=" + V)}">
<link rel="icon" href="${u("/assets/img/icon-32.png")}" sizes="32x32">
<link rel="apple-touch-icon" href="${u("/assets/img/icon-180.png")}">
<link rel="manifest" href="${u("/site.webmanifest")}">
<meta property="og:site_name" content="${site.name}">
<meta property="og:locale" content="${site.locale}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${abs("/assets/img/" + image)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${headExtra}<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, "\\u003c")}</script>
<script>window.NEST={base:${JSON.stringify(BASE)},token:${JSON.stringify(site.forms.token)},ga4:${JSON.stringify(site.analytics.ga4)},gtm:${JSON.stringify(site.analytics.gtm)}};document.documentElement.classList.add("js")</script>
<script defer src="${u("/assets/js/main.js?v=" + V)}"></script>
</head>
<body class="${bodyClass}">
${header(current)}
<main id="main" tabindex="-1">
${body}
</main>
${footer()}
</body>
</html>`;
}

/* ---------- reusable sections ------------------------------------------------ */
const journalCard = (post, size = "") => {
  const m = C.journalMeta[post.slug] || {};
  const cat = C.journalCategories.find((c) => c.slug === m.category);
  return `<article class="jcard ${size}" data-reveal data-cat="${m.category || ""}">
    <a class="jcard-img" href="${u("/journal/" + post.slug + "/")}" tabindex="-1" aria-hidden="true">${pic(m.image || "loom", { alt: "", sizes: size === "jcard--lead" ? "(max-width: 900px) 100vw, 58vw" : "(max-width: 900px) 100vw, 30vw" })}</a>
    <div class="jcard-body">
      <p class="label">${cat ? cat.name : "Journal"} · ${m.kind || "Story"}</p>
      <h3><a href="${u("/journal/" + post.slug + "/")}">${post.title.rendered}</a></h3>
      <p class="jcard-ex">${post.excerpt.rendered.replace(/<[^>]+>/g, "").trim()}</p>
      <p class="meta"><time datetime="${post.date.slice(0, 10)}">${fmtDate(post.date)}</time> · ${m.readingTime || 3} min read</p>
    </div>
  </article>`;
};

const waitlistSection = ({ interest = "all", heading = "Be first to carry Nest.", intro = "" } = {}) => `<section class="waitlist" id="waitlist" aria-labelledby="waitlist-title">
  ${thread("loop", "thread--ivory")}
  <div class="wrap waitlist-in">
    <div class="waitlist-copy" data-reveal>
      ${label("The next chapter starts with you", "label--light")}
      <h2 id="waitlist-title" class="h2">${heading}</h2>
      <p>${intro || "The first collection is still being woven. Join the waitlist and you’ll hear first: launch news, early access, and stories from the loom and beyond."}</p>
      <ul class="ticks-light"><li>First word on our ${site.launch} launch</li><li>Early access to the collection</li><li>No spam. Unsubscribe any time.</li></ul>
    </div>
    <div class="waitlist-form" data-reveal>${form("waitlist", { interest, id: "wl" })}</div>
  </div>
</section>`;

/* ===================================================================================
   HOME
   =================================================================================== */
function home() {
  const posts = POSTS.slice(0, 3);
  const hip = productById.hipseat;
  const heroPreload = `<link rel="preload" as="image" type="image/avif" imagesrcset="${IMG["film-doorway"].sizes.map((w) => `${u(`/assets/img/film-doorway-${w}.avif`)} ${w}w`).join(", ")}" imagesizes="100vw" fetchpriority="high">\n`;
  const chapters = [
    { n: "I", k: "ill-grandmother", t: "The wisdom of our grandmothers", p: "Before there were carriers, there were arms. And a length of cloth. A grandmother knew how to knot a sari’s pallu into a seat without looking down.", alt: "Illustration: a grandmother in a cotton sari wraps a length of cloth around a toddler." },
    { n: "II", k: "ill-cloth", t: "The traditions we grew up with", p: "A dupatta tied across the shoulder. A child on the hip at the vegetable market, on the bus, at every wedding. We learned care by being held.", alt: "Illustration: a mother carries her baby in a striped cotton cloth tied across her body." },
    { n: "III", k: "ill-market", t: "The changing world of parenting", p: "Nuclear homes, longer commutes, two jobs, fewer hands nearby. The child is the same weight. The day has become heavier around it.", alt: "Illustration: a mother walks through a market lane carrying her baby while her son holds her hand." },
    { n: "IV", k: "ill-design", t: "The science and design of today", p: "Weight, posture, airflow, skin-contact materials. Questions our grandmothers answered by instinct, we can now ask out loud and test.", alt: "Illustration: design sketches of a carrier with annotations around a green prototype." },
    { n: "V", k: "ill-nest", t: "A new way to carry forward", p: "Old wisdom, brought forward in handwoven cloth and careful engineering. Not to replace the arms that carried us. To give them a little help.", alt: "Illustration: a mother carries her baby in a green carrier inside a circle of woven golden thread." },
  ];
  const life = [
    { k: "film-doorway", t: "At home", p: "Between the cooker and the doorway, on one hip, for the hundredth time today.", alt: "A mother in a cream sari stands in a doorway holding her newborn, sunlight dappling the terracotta wall.", cls: "life--tall" },
    { k: "film-garden", t: "On a walk", p: "The slow walk to nowhere that finally settles them.", alt: "A mother carries her baby in a cream cloth wrap through a sunlit garden.", cls: "life--wide" },
    { t: "Travelling", p: "Platforms, airports, a cousin’s wedding three states away. Somewhere between the luggage and the tickets, a child asks to be picked up.", cls: "life--text" },
    { k: "ill-market", t: "At the market", p: "One hand for the bag of sabzi. The other for the one who wants to see the oranges.", alt: "Illustration: a mother carrying her baby at a neighbourhood market.", cls: "life--sq" },
    { k: "film-grandmother", t: "With grandparents", p: "Ammamma takes over, and shows you how it used to be done.", alt: "A grandmother cradles a baby in a stone archway while a young girl looks on.", cls: "life--wide" },
    { t: "Shared, always", p: "Amma carries on the way there. Acha carries on the way back. Carrying was never meant to be one person’s job.", cls: "life--text life--forest" },
  ];
  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="hero-media">
    ${pic("film-doorway", { alt: "", sizes: "100vw", eager: true, cls: "hero-poster", pos: "30% 50%" })}
    <video class="hero-video" muted loop playsinline preload="none" poster="${u("/assets/img/film-doorway-1200.webp")}" aria-hidden="true" data-hero-video>
      <source src="${u("/assets/video/film-720.webm")}" type="video/webm">
      <source src="${u("/assets/video/film-720.mp4")}" type="video/mp4">
    </video>
  </div>
  <div class="hero-shade" aria-hidden="true"></div>
  ${thread("hero", "thread--hero")}
  <div class="wrap hero-in">
    <p class="label label--light hero-kicker rise" style="--d:.1s">Nest for Lives · Handwoven in Chanderi</p>
    <h1 id="hero-title" class="display hero-lines"><span class="line"><span>Some things are</span></span> <span class="line"><span>meant to be <em>carried close.</em></span></span></h1>
    <p class="hero-sub rise" style="--d:.55s">Rooted in the wisdom of generations. Designed for the realities of modern parenting.</p>
    <div class="hero-cta rise" style="--d:.7s">
      ${btn("/our-story/", "Discover our story", "btn--ivory", ` data-track="cta_click" data-label="hero_story"`)}
      ${link("/collection/", "Explore our products", ` data-track="cta_click" data-label="hero_products"`)}
    </div>
  </div>
  <div class="hero-foot wrap">
    <p class="hero-tagline">${site.tagline}</p>
    <button class="hero-toggle" type="button" data-video-toggle aria-pressed="false"><span class="sr">Pause the background film</span><svg viewBox="0 0 16 16" aria-hidden="true"><path class="i-pause" d="M4 2h3v12H4zM9 2h3v12H9z"/><path class="i-play" d="M4 2l10 6-10 6z"/></svg></button>
    <p class="hero-status">First collection in development · Launch planned for ${site.launch}</p>
  </div>
</section>

<section class="s s--ivory connect" id="old-wisdom" aria-labelledby="connect-title">
  <div class="wrap connect-grid">
    <figure class="connect-img" data-reveal="media" data-parallax="0.06">${pic("film-garden-tall", { alt: "A young mother in a cream sari carries her baby close in a cloth wrap, standing in a green garden in late-afternoon light.", sizes: "(max-width: 900px) 100vw, 44vw", pos: "50% 30%" })}</figure>
    <div class="connect-copy">
      ${label("I · Closeness")}
      <h2 id="connect-title" class="h2" data-reveal="lines"><span class="line"><span>Before they take</span></span> <span class="line"><span>their first steps,</span></span> <span class="line"><span>they take <em>a thousand</em></span></span> <span class="line"><span>in your arms.</span></span></h2>
      <div class="prose prose--story" data-reveal>
        <p class="dropcap">They learn the world from your shoulder. The pressure cooker’s whistle, the neighbour’s voice on the stairs, the smell of coconut oil in your hair. Long before they can walk, they know the way you sway when you talk on the phone.</p>
        <p>Nobody counts those steps. Kitchen to doorway. Doorway to balcony. Up the stairs, down to the gate, once more round the room because they almost fell asleep.</p>
        <p>We started Nest for Lives because those steps matter, and because the person taking them matters too.</p>
      </div>
    </div>
  </div>
</section>

<section class="s s--paper problem" aria-labelledby="problem-title">
  <div class="wrap">
    <header class="sec-head sec-head--split">
      <div>${label("II · The weight of love")}<h2 id="problem-title" class="h2" data-reveal="lines"><span class="line"><span>Love should never</span></span> <span class="line"><span>have to feel <em>this heavy.</em></span></span></h2></div>
      <p class="lede" data-reveal>Most parents in India carry a child in their arms or on one hip, for most of the day, for years. Your arms tire. Your back aches by evening. That isn’t weakness or bad technique. It’s where the weight sits.</p>
    </header>
    <ol class="timeline" data-reveal>
      <li><time>7:15 a.m.</time><h3>Around the house</h3><p>Breakfast with one hand. A toddler on the other hip, who will not be put down while the dosa is on the tawa.</p></li>
      <li><time>10:40 a.m.</time><h3>Walking somewhere</h3><p>The short walk to the clinic is not short with a twelve-kilo child who stopped wanting the pram in March.</p></li>
      <li><time>4:30 p.m.</time><h3>Hands needed</h3><p>A bag, an umbrella, a gate to open, a phone ringing. Every task now needs a third hand.</p></li>
      <li><time>6:40 p.m.</time><h3>The third landing</h3><p>The lift is out again. She fell asleep on your shoulder and you don’t have the heart to wake her.</p></li>
      <li><time>10:00 p.m.</time><h3>Finally, lying down</h3><p>A fist pressed into the ache above the hip. Someone says you carry her too much. You will carry her again tomorrow.</p></li>
    </ol>
    <div class="problem-foot" data-reveal>
      <p>If pain is sharp, travels down a leg, or doesn’t ease with rest, please see a doctor or physiotherapist. A carrier can change how weight is shared; it can’t replace medical advice.</p>
      ${link("/journal/why-your-back-hurts-when-you-carry-your-toddler/", "Why your back hurts when you carry your toddler")}
    </div>
  </div>
</section>

<section class="ways" id="ways" aria-labelledby="ways-title" data-ways>
  <div class="ways-pin">
    <header class="ways-head wrap">
      ${label("III · Generations of closeness", "label--light")}
      <h2 id="ways-title" class="h2">The ways we carry.</h2>
      <p class="ways-hint" aria-hidden="true">Scroll to unfold <span></span></p>
    </header>
    <div class="ways-track" data-ways-track>
      ${thread("wide", "thread--ways")}
      ${chapters.map((c, i) => `<article class="chapter" style="--i:${i}">
        <figure>${pic(c.k, { alt: c.alt, sizes: "(max-width: 900px) 92vw, 46vw" })}</figure>
        <div class="chapter-copy"><p class="chapter-n">${c.n}</p><h3>${c.t}</h3><p>${c.p}</p></div>
      </article>`).join("")}
      <article class="chapter chapter--coda">
        <figure>${pic("courtyard", { alt: "A toddler runs across a sunlit courtyard into his mother’s open arms.", sizes: "(max-width: 900px) 92vw, 46vw", pos: "30% 50%" })}</figure>
        <div class="chapter-copy"><p class="chapter-n">VI</p><h3>And then, “Up, please.”</h3><p>A three-year-old runs across the courtyard, arms already lifted. Some things don’t change from one generation to the next.</p>${link("/our-story/", "Read our story")}</div>
      </article>
    </div>
    <p class="ways-note wrap">Illustrations from the Nest for Lives film <em>The ways we carry</em>.</p>
  </div>
</section>

<section class="s s--ivory intro" id="collection" aria-labelledby="intro-title">
  <div class="wrap">
    <header class="sec-head center">
      ${label("IV · Introducing the Nest Hip Seat")}
      <h2 id="intro-title" class="h2" data-reveal="lines"><span class="line"><span>Tradition brought forward.</span></span> <span class="line"><span><em>Comfort thoughtfully reimagined.</em></span></span></h2>
    </header>
    <div class="intro-grid">
      <figure class="intro-main" data-reveal="media">${pic("hipseat", { alt: "Concept render of the Nest Hip Seat in terracotta: a padded waist belt with a firm seat, black zip and side buckle.", sizes: "(max-width: 900px) 100vw, 60vw" })}<figcaption>Development concept in terracotta. Final design, colours and specifications will be confirmed before launch.</figcaption></figure>
      <div class="intro-copy" data-reveal>
        <p class="label">${hip.label}</p>
        <h3 class="h3">${hip.name}</h3>
        <p class="lede">${hip.line} ${hip.description}</p>
        <dl class="feature-list">${hip.features.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("")}</dl>
        <p class="status-pill"><span></span>${hip.status} · No price yet · Launch planned ${site.launch}</p>
        <div class="intro-cta">${btn("/collection/hip-seat/", "Discover the Hip Seat", "", ` data-track="cta_click" data-label="home_hipseat"`)}</div>
      </div>
    </div>
    <div class="intro-others" data-reveal>
      <p class="label">Also in the first collection</p>
      ${["sling", "cover"].map((id) => { const p = productById[id]; return `<a class="mini" href="${u("/collection/#" + id)}">${pic(p.image, { alt: "", sizes: "120px" })}<span><strong>${p.name}</strong><small>${p.label} · ${p.status.toLowerCase()}</small></span>${ARROW}</a>`; }).join("")}
    </div>
  </div>
</section>

<section class="craft" id="craft" aria-labelledby="craft-title">
  <figure class="craft-bg" data-parallax="0.1">${pic("loom", { alt: "", sizes: "100vw" })}</figure>
  <div class="craft-shade" aria-hidden="true"></div>
  <div class="wrap craft-in">
    <div class="craft-copy" data-reveal>
      ${label("V · Craft & materials · Chanderi, Madhya Pradesh", "label--light")}
      <h2 id="craft-title" class="h2"><span>Made with intention.</span> <em>Inspired by generations.</em></h2>
      <p class="lede">Before it holds your baby, it is held by a weaver. In Chanderi, a loom is more than a tool. It is knowledge passed from one pair of hands to the next.</p>
    </div>
    <ol class="craft-steps" data-reveal>
      <li><span class="n">01</span><h3>The fibre</h3><p>The collection begins with considered cotton and silk-cotton blends. Lightness, texture and the feel against skin guide every material choice.</p></li>
      <li><span class="n">02</span><h3>The loom</h3><p>Thread by thread, the rhythm of the handloom gives Chanderi its character: fine, light and quietly lustrous.</p></li>
      <li><span class="n">03</span><h3>The hands</h3><p>Our aim is a named maker behind every carrier, documented craft and lasting relationships with weaving families.</p></li>
    </ol>
    ${link("/our-story/#craft", "The craft behind the collection")}
  </div>
</section>

<section class="s s--paper life" aria-labelledby="life-title">
  <div class="wrap">
    <header class="sec-head sec-head--split">
      <div>${label("VI · Designed around real life")}<h2 id="life-title" class="h2" data-reveal="lines"><span class="line"><span>Because life doesn’t</span></span> <span class="line"><span>happen <em>in one place.</em></span></span></h2></div>
      <p class="lede" data-reveal>Every design starts with a real day: the stairs, the market, the auto-rickshaw, the wedding hall. Not a studio.</p>
    </header>
    <div class="life-grid">
      ${life.map((s) => `<figure class="life-item ${s.cls}" data-reveal>${s.k ? pic(s.k, { alt: s.alt, sizes: "(max-width: 900px) 100vw, 40vw" }) : ""}<figcaption><strong>${s.t}</strong><span>${s.p}</span></figcaption></figure>`).join("")}
    </div>
  </div>
</section>

<section class="s s--forest science" id="science" aria-labelledby="science-title">
  ${thread("down", "thread--down")}
  <div class="wrap science-grid">
    <header class="science-head">
      ${label("VII · The science of carrying", "label--light")}
      <h2 id="science-title" class="h2" data-reveal="lines"><span class="line"><span>Instinct,</span></span> <span class="line"><span><em>with intention.</em></span></span></h2>
      <p class="lede" data-reveal>Safety is the starting point. Six disciplines shape the questions we ask, the materials we choose and the designs we’re developing. Testing results and independent recognition will be published as they are confirmed. Until then, we make no claims we can’t show you.</p>
      ${btn("/science-of-carrying/", "Explore what we believe", "btn--ivory", ` data-track="cta_click" data-label="home_science"`)}
    </header>
    <ol class="disc" data-reveal>
      ${C.disciplines.map(([name, q], i) => `<li><span class="n">0${i + 1}</span><span class="d-name">${name}</span><span class="d-q">${q}</span></li>`).join("")}
    </ol>
  </div>
</section>

<section class="s s--ivory journal-home" id="journal" aria-labelledby="journal-title">
  <div class="wrap">
    <header class="sec-head sec-head--split">
      <div>${label("VIII · The Nest Journal")}<h2 id="journal-title" class="h2" data-reveal="lines"><span class="line"><span>Stories worth</span></span> <span class="line"><span><em>carrying forward.</em></span></span></h2></div>
      <div data-reveal><p class="lede">Babywearing, Indian carrying traditions, craft and the questions parents actually ask, answered with sources.</p>${link("/journal/", "All stories")}</div>
    </header>
    <div class="jgrid">${posts.map((p, i) => journalCard(p, i === 0 ? "jcard--lead" : "")).join("")}</div>
  </div>
</section>

<section class="s s--paper community" aria-labelledby="community-title">
  <div class="wrap community-grid">
    <figure class="community-img" data-reveal="media">${pic("embrace-tall", { alt: "A mother kisses her baby, who is wrapped against her chest in a sage-green cloth.", sizes: "(max-width: 900px) 100vw, 38vw" })}</figure>
    <div class="community-copy">
      ${label("IX · Community")}
      <h2 id="community-title" class="h2" data-reveal="lines"><span class="line"><span>Every parent</span></span> <span class="line"><span>has <em>a story.</em></span></span></h2>
      <div class="prose" data-reveal>
        <p>The cloth your grandmother tied. The father who learned to carry on a train to Coimbatore. The aunt who could settle any baby in the family.</p>
        <p>We haven’t launched yet, so there are no reviews here, and we won’t invent any. The first stories on this page will be real ones. Tell us how your family carried, or tag us on Instagram, and help us design for the way India actually carries.</p>
      </div>
      <div class="community-cta" data-reveal>
        ${btn("/contact/?topic=story", "Become part of our story", "", ` data-track="cta_click" data-label="community_story"`)}
        <a class="tlink" href="${site.instagram}" rel="noopener" data-track="cta_click" data-label="community_instagram">${site.instagramHandle}${ARROW}</a>
      </div>
    </div>
  </div>
</section>

<section class="s s--ivory faq-home" id="faq" aria-labelledby="faqh-title">
  <div class="wrap faq-home-grid">
    <header>${label("A little clarity")}<h2 id="faqh-title" class="h3">Questions, answered plainly.</h2>${link("/faq/", "All questions")}</header>
    <div class="acc">${C.faq.flatMap((g) => g.items).slice(0, 4).map(([q, a]) => `<details><summary>${q}${PLUS}</summary><p>${a}</p></details>`).join("")}</div>
  </div>
</section>

${waitlistSection()}

<section class="finale" aria-labelledby="finale-title">
  <div class="wrap finale-in">
    ${thread("sign", "thread--sign")}
    <h2 id="finale-title" class="finale-quote" data-reveal="lines"><span class="line"><span>Some journeys begin in your arms.</span></span> <span class="line"><span><em>Others stay there forever.</em></span></span></h2>
    <p class="finale-brand" data-reveal>Nest for Lives</p>
    <p class="finale-tag" data-reveal>${site.tagline}</p>
    <div data-reveal>${btn("/collection/", "Explore Nest for Lives", "btn--line", ` data-track="cta_click" data-label="finale_explore"`)}</div>
  </div>
</section>`;
  return page({
    path: "/",
    title: "Nest for Lives | Baby Carriers in Handwoven Chanderi, Made in India",
    description: "Nest for Lives is developing baby carriers in handwoven Chanderi: a hip seat, a sling and a cover, designed around how Indian families carry. Join the waitlist.",
    body,
    heroPreload,
    bodyClass: "is-home",
  });
}

/* ===================================================================================
   COLLECTION
   =================================================================================== */
function collection() {
  const items = [["Home", "/"], ["Collection", "/collection/"]];
  const body = `
<section class="phead wrap">
  ${crumbs(items)}
  ${label("The first collection · In development")}
  <h1 class="display display--md hero-lines"><span class="line"><span>Made to hold</span></span> <span class="line"><span><em>your world.</em></span></span></h1>
  <p class="lede" data-reveal>Three carriers, one instinct. Each design is still being developed and tested. Nothing is on sale yet: you’ll find no prices here, only what we’re making and why.</p>
</section>
<section class="wrap coll">
  ${C.products.map((p, i) => `<article class="coll-item${i % 2 ? " coll-item--rev" : ""}" id="${p.id}" data-reveal>
    <figure>${pic(p.image, { alt: `${p.name} development concept (illustrative render).`, sizes: "(max-width: 900px) 100vw, 45vw" })}</figure>
    <div class="coll-copy">
      <p class="label">0${i + 1} · ${p.label}</p>
      <h2 class="h2">${p.name}</h2>
      <p class="coll-line">${p.line}</p>
      <p>${p.description}</p>
      <ul class="dash">${p.features.map(([t]) => `<li>${t}</li>`).join("")}</ul>
      <p class="status-pill"><span></span>${p.status} · ${p.material}</p>
      <div class="coll-cta">${p.id === "hipseat" ? btn("/collection/hip-seat/", "Discover the Hip Seat") : `<a class="btn" href="#waitlist" data-interest="${p.id}" data-track="cta_click" data-label="collection_${p.id}"><span>Notify me at launch</span>${ARROW}</a>`}</div>
    </div>
  </article>`).join("")}
</section>
<section class="s s--paper finder-sec" aria-labelledby="finder-title">
  <div class="wrap finder">
    <div>${label("Find your nest")}<h2 id="finder-title" class="h2">A carrier for <em>your chapter.</em></h2><p>Two questions, one suggestion to explore. This is an introduction to the collection, not a fit or safety assessment: final suitability will be confirmed after testing.</p></div>
    <form class="finder-form" data-finder>
      <div class="field"><label for="f-age">Your chapter</label><select id="f-age" name="age"><option value="early">Expecting or early months</option><option value="growing">Growing baby</option><option value="toddler">Toddler years</option></select></div>
      <div class="field"><label for="f-moment">Your everyday</label><select id="f-moment" name="moment"><option value="simple">Close and uncomplicated</option><option value="shelter">A little more shelter</option><option value="updown">Up, down and up again</option></select></div>
      <button class="btn" type="submit"><span>Show my match</span>${ARROW}</button>
      <p class="finder-out" role="status" aria-live="polite"></p>
    </form>
  </div>
</section>
${waitlistSection({ heading: "Hear first when they’re ready." })}`;
  return page({
    path: "/collection/",
    title: "The Collection: Hip Seat, Sling & Cover in Chanderi | Nest for Lives",
    description: "Meet the first Nest for Lives collection, in development: the Nest Hip Seat, the Nest Sling and the Nest Cover, made in handwoven Chanderi cloth. Launch planned for 2028.",
    body,
    image: "og-default.jpg",
    ld: [crumbLd(items), { "@type": "ItemList", itemListElement: C.products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: abs(p.id === "hipseat" ? "/collection/hip-seat/" : "/collection/#" + p.id) })) }],
  });
}

/* ===================================================================================
   HIP SEAT (product page)
   =================================================================================== */
function hipSeat() {
  const p = productById.hipseat;
  const items = [["Home", "/"], ["Collection", "/collection/"], ["The Nest Hip Seat", "/collection/hip-seat/"]];
  const gallery = [
    ["hipseat", "The Nest Hip Seat concept in terracotta: padded waist belt, firm seat, black zip and buckle."],
    ["hipseat-detail", "Close-up of the concept’s side buckle and belt construction."],
    ["pooram", "Illustrative, AI-generated scene: the hip seat concept in use at Thrissur Pooram."],
    ["pooram-hands", "Illustrative, AI-generated scene: a grandmother’s hands examine the hip seat concept."],
  ];
  const spots = [
    [30, 20, "The seat", "A firm, rounded seat for your child to sit on at your hip. Its final shape and angle are being refined in development."],
    [60, 24, "Padded belt", "A contoured memory-foam belt concept, so weight can rest at your hips."],
    [85, 42, "Buckle", "YKK Japan hardware is specified for the design."],
    [24, 61, "Zip", "A zipped section on the seat front (concept). Its final use will be confirmed with the product."],
  ];
  const related = POSTS.filter((x) => x.slug !== "the-art-of-carrying-forward");
  const body = `
<div class="pdp">
<section class="wrap pdp-top">
  ${crumbs(items)}
  <div class="pdp-grid">
    <div class="pdp-gallery" data-gallery>
      <div class="pdp-stage" tabindex="0" role="region" aria-label="Hip Seat images, scroll sideways" data-gallery-stage>
        ${gallery.map(([k, alt], i) => `<figure id="g${i}" class="pdp-slide">${i === 0 ? `<div class="spots">${pic(k, { alt, sizes: "(max-width: 900px) 100vw, 56vw", eager: true })}${spots.map(([x, y, t, d], j) => `<button class="spot" style="left:${x}%;top:${y}%" aria-expanded="false" aria-controls="spot-${j}" data-spot><span class="sr">${t}</span></button><div class="spot-card" id="spot-${j}" role="note" hidden><strong>${t}</strong><span>${d}</span></div>`).join("")}</div>` : pic(k, { alt, sizes: "(max-width: 900px) 100vw, 56vw" })}</figure>`).join("")}
      </div>
      <div class="pdp-thumbs" role="group" aria-label="Choose image">
        ${gallery.map(([k], i) => `<button type="button" data-goto="${i}" aria-label="Image ${i + 1} of ${gallery.length}"${i === 0 ? ' aria-current="true"' : ""}>${pic(k, { alt: "", sizes: "96px" })}</button>`).join("")}
      </div>
      <p class="fine">Images are development concepts and illustrative scenes, some AI-generated. Tap the dots on the first image to explore the design.</p>
    </div>
    <div class="pdp-buy" id="buy">
      <p class="label">${p.label}</p>
      <h1 class="pdp-title">${p.name}</h1>
      <p class="pdp-line">${p.line}</p>
      <div class="pdp-price">
        <p><span class="status-pill"><span></span>In development</span></p>
        <p class="pdp-price-row"><span>Price</span><strong>To be announced</strong></p>
        <p class="pdp-price-row"><span>Availability</span><strong>Launch planned for ${site.launch}</strong></p>
      </div>
      <p>${p.description}</p>
      <a class="btn btn--block" href="#hip-waitlist" data-track="cta_click" data-label="pdp_waitlist"><span>Join the Hip Seat waitlist</span>${ARROW}</a>
      <ul class="assure">
        <li>No payment is taken before launch</li>
        <li>Specifications published before orders open</li>
        <li>Testing targets shared openly, results by product</li>
      </ul>
      <nav class="pdp-jump" aria-label="On this page"><a href="#features">Design</a><a href="#how">How it works</a><a href="#specs">Specifications</a><a href="#safety">Safety</a><a href="#pdp-faq">Questions</a></nav>
    </div>
  </div>
</section>

<section class="s s--paper" id="features" aria-labelledby="feat-title">
  <div class="wrap">
    <header class="sec-head sec-head--split"><div>${label("Design")}<h2 id="feat-title" class="h2">Considered, <em>detail by detail.</em></h2></div><p class="lede">The Hip Seat is being developed for the years when “up, please” comes every few minutes. These are the decisions we’ve made so far.</p></header>
    <div class="feat-grid">
      ${p.features.map(([t, d], i) => `<article class="feat" data-reveal><span class="n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></article>`).join("")}
    </div>
  </div>
</section>

<section class="s s--ivory" id="how" aria-labelledby="how-title">
  <div class="wrap how-grid">
    <div>
      ${label("How it works")}
      <h2 id="how-title" class="h2">A seat <em>at your hip.</em></h2>
      <p class="lede">A hip seat gives your child a firm place to sit, supported by a belt around your waist, so the weight rests at your hips instead of hanging from one arm.</p>
      <p>The steps below describe how hip seats work in general. The Nest Hip Seat will come with its own tested instructions, and those will always come first.</p>
      ${link("/guides/what-is-a-baby-hip-seat/", "Read the full hip seat guide")}
    </div>
    <ol class="steps" data-reveal>
      <li><h3>Belt first</h3><p>Fasten the belt snugly around your waist, seat facing forward, before you lift your child.</p></li>
      <li><h3>Lift and seat</h3><p>Bring your child in close and sit them on the seat, facing you, with their legs either side of your body.</p></li>
      <li><h3>Keep a hand on them</h3><p>Hip seats without a shoulder panel need your arm around your child’s back. Keep them close and high.</p></li>
      <li><h3>Swap sides</h3><p>Move the seat between hip and front through the day, so one side isn’t doing all of the work.</p></li>
    </ol>
  </div>
</section>

<section class="s s--paper" id="specs" aria-labelledby="specs-title">
  <div class="wrap specs-grid">
    <header>${label("Specifications")}<h2 id="specs-title" class="h2">What we know, <em>and what we don’t yet.</em></h2><p>We’d rather show you a blank than a guess. Anything marked “to be confirmed” will be published, with test results where relevant, before orders open.</p></header>
    <dl class="specs">${C.hipSeatSpecs.map(([k, v]) => `<div><dt>${k}</dt><dd>${tbc(v)}</dd></div>`).join("")}</dl>
  </div>
</section>

<section class="s s--forest" id="safety" aria-labelledby="safety-title">
  <div class="wrap safety-grid">
    <header>${label("Safety & usage", "label--light")}<h2 id="safety-title" class="h2">Close, visible, <em>supported.</em></h2>
    <p class="lede">Whatever you carry in, the UK Sling Consortium’s T.I.C.K.S. rule is a simple check. Age and weight limits for the Nest Hip Seat will be set by testing and printed on the product.</p>
    <p class="fine">Source: <a href="${C.sources.ticks.url}" rel="noopener">${C.sources.ticks.title}</a>, ${C.sources.ticks.publisher}.</p></header>
    <ol class="ticks">${C.ticks.map(([l, t, d]) => `<li><span class="tk">${l}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join("")}</ol>
  </div>
</section>

<section class="s s--ivory" aria-labelledby="ship-title">
  <div class="wrap pdp-info">
    <div class="info-block">${label("Care")}<h2 class="h3" id="ship-title">Care, shipping & returns</h2>
      <p>Care instructions, delivery regions, timelines and a returns policy will be published with the product, before orders open. We plan to ship within India first and build toward international delivery.</p>${link("/shipping-returns/", "Shipping & returns")}</div>
    <div class="info-block">${label("Reviews")}<h2 class="h3">No reviews yet, on purpose.</h2>
      <p>The Hip Seat isn’t on sale, so nobody has reviewed it. When parents do, their words will appear here, unedited.</p></div>
    <div class="info-block">${label("Help")}<h2 class="h3">A question we haven’t answered?</h2><p>Ask us. Your questions shape the final design.</p>${link("/contact/?topic=hipseat", "Ask the Nest team")}</div>
  </div>
</section>

<section class="s s--paper" id="pdp-faq" aria-labelledby="pfaq-title">
  <div class="wrap faq-home-grid">
    <header>${label("Questions")}<h2 class="h3" id="pfaq-title">About the Hip Seat</h2>${link("/faq/", "All questions")}</header>
    <div class="acc">
      <details><summary>When can my child use the Nest Hip Seat?${PLUS}</summary><p>We are developing the Hip Seat for later carrying stages, the “up and down” years. Final age, weight and developmental guidance will be published only after product testing. For any hip seat, follow the manufacturer’s stated limits and ask your paediatrician if you are unsure.</p></details>
      <details><summary>Is a hip seat the same as a baby carrier?${PLUS}</summary><p>Not quite. A hip seat is a belt with a seat; your arm usually supports your child’s back. A soft-structured carrier or sling holds your child’s body against yours. <a href="${u("/guides/what-is-a-baby-hip-seat/")}">See the full comparison</a>.</p></details>
      <details><summary>Will it fit me?${PLUS}</summary><p>Indian body measurements are guiding the sizing, with adjustable fits planned. The final belt range and a measuring guide will be published before orders open.</p></details>
      <details><summary>How much will it cost?${PLUS}</summary><p>Pricing hasn’t been set. Waitlist members will hear first.</p></details>
    </div>
  </div>
</section>

<section class="s s--ivory" aria-labelledby="rel-title">
  <div class="wrap">
    <header class="sec-head">${label("Read next")}<h2 class="h3" id="rel-title">From the Journal</h2></header>
    <div class="jgrid jgrid--two">${related.map((x) => journalCard(x)).join("")}</div>
  </div>
</section>

<div id="hip-waitlist">${waitlistSection({ interest: "hipseat", heading: "Be first to carry the Hip Seat.", intro: "Join the waitlist for the Nest Hip Seat: development updates, the final specifications as soon as they’re confirmed, and early access when orders open." })}</div>
</div>
<div class="sticky-cta" data-sticky-cta hidden><div><strong>${p.name}</strong><span>In development · ${site.launch}</span></div><a class="btn btn--sm" href="#hip-waitlist" data-track="cta_click" data-label="pdp_sticky"><span>Join waitlist</span></a></div>`;
  return page({
    path: "/collection/hip-seat/",
    title: "The Nest Hip Seat: Baby Hip Seat in Handwoven Chanderi | Nest for Lives",
    description: "The Nest Hip Seat is a baby hip seat in development, with a padded belt and handwoven Chanderi cotton, sized for Indian bodies. Specifications, safety and waitlist.",
    body,
    image: "og-hipseat.jpg",
    type: "product",
    bodyClass: "is-pdp",
    // Product/Offer schema is emitted only once the product has a confirmed price and is purchasable.
    ld: [crumbLd(items)],
  });
}

/* ===================================================================================
   OUR STORY
   =================================================================================== */
function ourStory() {
  const items = [["Home", "/"], ["Our story", "/our-story/"]];
  const body = `
<section class="story-hero">
  <figure class="story-hero-img">${pic("film-grandmother", { alt: "In a stone archway, a grandmother cradles a newborn while a young girl looks up at them.", sizes: "100vw", eager: true, pos: "70% 50%" })}</figure>
  <div class="story-hero-shade" aria-hidden="true"></div>
  <div class="wrap story-hero-in">
    ${crumbs(items)}
    ${label("Our story", "label--light")}
    <h1 class="display display--md hero-lines"><span class="line"><span>Every generation finds</span></span> <span class="line"><span>its own way of</span></span> <span class="line"><span><em>carrying love.</em></span></span></h1>
  </div>
</section>

<section class="s s--ivory">
  <div class="wrap essay">
    ${thread("down", "thread--essay")}
    <div class="essay-col prose prose--essay">
      <p class="dropcap">It started with an ache. Not a dramatic one. The ordinary, end-of-the-day ache that so many mothers carry along with their children: in the lower back, across one shoulder, in the wrist that has held a sleeping baby through a whole film.</p>
      <p>We noticed that nobody talked about it much. It was simply what carrying a child felt like. Grandmothers had a cloth for it. Mothers had one hip. Somewhere between the two, the knowledge of how to share a child’s weight with your body had thinned out.</p>
      <h2 class="h3">Why Nest for Lives exists</h2>
      <p>Nest for Lives exists to make carrying a child more comfortable, more beautiful and more within reach. Not by replacing the closeness that carrying gives, but by protecting it, so that holding them close doesn’t have to cost you every evening.</p>
      <blockquote class="pull">“Before there were carriers, there were arms. And a length of cloth.”</blockquote>
      <h2 class="h3">What our grandmothers knew</h2>
      <p>For generations, Indian families have carried children close, in soft handwoven cloth: the end of a sari, a dupatta, a shawl knotted at the shoulder. Children grew up on hips and backs, in kitchens and fields and markets. Care was something you learned by being held.</p>
      <p>We don’t romanticise it. Those traditions were born of necessity, and they often left the person carrying sore. But they held real wisdom: keep the child close, keep them high, let the cloth do some of the work.</p>
      <h2 class="h3" id="craft">Why Chanderi</h2>
      <p>Chanderi, in Madhya Pradesh, has woven fine cotton and silk-cotton cloth on handlooms for centuries. It is light, breathable and quietly beautiful, which is exactly what a carrier worn through an Indian summer should be.</p>
      <p>Our first collection is being developed in handwoven Chanderi cotton and silk-cotton blends. Our aim is a named maker behind every carrier, documented craft and lasting relationships with weaving families: a connection from their hands to yours.</p>
      <h2 class="h3">How we design</h2>
      <p>Beauty matters to us. So does proof. Every design passes through six questions, from where the weight rests to what touches your baby’s skin. We are working toward independent testing of our textiles, and we will publish what was tested and the results, by product. Until then, you’ll see “to be confirmed” on our pages rather than a promise we can’t yet back.</p>
      <h2 class="h3">Where we’re going</h2>
      <p>Three designs are in development: The Nest Hip Seat, The Nest Sling and The Nest Cover. We are planning a careful launch in ${site.launch}, in India first, and then for Indian families and anyone who loves handwoven cloth, wherever they live.</p>
      <p>We are building this slowly, with parents, in the open. If you have a carrying story, we would love to hear it.</p>
      <p class="sign">With love,<br><em>Nest</em></p>
    </div>
  </div>
</section>

<section class="s s--paper pillars-sec" aria-labelledby="pillars-title">
  <div class="wrap">
    <header class="sec-head center">${label("What we stand for")}<h2 id="pillars-title" class="h2">${site.philosophy.split(". ").map((x, i) => (i === 2 ? `<em>${x}</em>` : x + ".")).join(" ")}</h2></header>
    <div class="pillars">
      <article data-reveal><span class="n">01</span><h3>Old wisdom</h3><p>The instinct to hold children close, and the cloths that have always helped us do it.</p></article>
      <article data-reveal><span class="n">02</span><h3>Modern design</h3><p>Biomechanics, airflow, materials and sizing for Indian bodies, tested before we make a single claim.</p></article>
      <article data-reveal><span class="n">03</span><h3>Everyday closeness</h3><p>For mothers, fathers, grandparents: everyone who does the carrying, on ordinary days.</p></article>
    </div>
  </div>
</section>
${waitlistSection({ heading: "Come be part of the story." })}`;
  return page({
    path: "/our-story/",
    title: "Our Story: Why Nest for Lives Exists | Indian Babywearing, Chanderi Craft",
    description: "Nest for Lives began with the everyday ache of carrying a child. Our story: Indian carrying traditions, handwoven Chanderi, and carriers designed and tested with care.",
    body,
    image: "og-film-grandmother.jpg",
    bodyClass: "has-dark-hero",
    ld: [crumbLd(items), { "@type": "AboutPage", "@id": abs("/our-story/") + "#about", url: abs("/our-story/"), about: { "@id": ORG["@id"] } }],
  });
}

/* ===================================================================================
   SCIENCE OF CARRYING (what we believe) + GUIDE
   =================================================================================== */
function science() {
  const items = [["Home", "/"], ["The science of carrying", "/science-of-carrying/"]];
  const body = `
<section class="phead wrap">
  ${crumbs(items)}
  ${label("The science of carrying · What we believe")}
  <h1 class="display display--md hero-lines"><span class="line"><span>Instinct,</span></span> <span class="line"><span><em>with intention.</em></span></span></h1>
  <p class="lede" data-reveal>Carrying a child is one of the oldest things people do. Designing something to help with it is a responsibility. Here is the framework every Nest design goes through, the safety basics we believe every parent should know, and the proof we’re working toward.</p>
</section>

<section class="s s--paper" aria-labelledby="short-title">
  <div class="wrap read">
    <div class="answer" data-reveal>
      <h2 id="short-title" class="label">The short answer</h2>
      <p>Good carrying keeps your child close, high, visible and supported, and shares their weight across your body rather than one arm or shoulder. A well-designed carrier helps with that. It doesn’t replace your attention, and no carrier should claim to treat or prevent a medical condition.</p>
    </div>
  </div>
</section>

<section class="s s--ivory" aria-labelledby="six-title">
  <div class="wrap">
    <header class="sec-head sec-head--split"><div>${label("Our design framework")}<h2 id="six-title" class="h2">Six disciplines. <em>One little world.</em></h2></div><p class="lede">Each discipline is a question we ask of every design, every material and every test.</p></header>
    <div class="six">
      ${C.disciplines.map(([name, q, h, d], i) => `<article class="six-item" data-reveal><p class="label">0${i + 1} · ${name}</p><h3>${h}</h3><p>${d}</p><p class="six-q">${q}</p></article>`).join("")}
    </div>
  </div>
</section>

<section class="s s--forest" aria-labelledby="ticks-title">
  <div class="wrap safety-grid">
    <header>${label("Safe carrying basics", "label--light")}<h2 id="ticks-title" class="h2">The T.I.C.K.S. <em>rule.</em></h2><p class="lede">Five checks from the UK Sling Consortium, for slings and carriers. Worth knowing whichever carrier you use, including none of ours.</p><p class="fine">Source: <a href="${C.sources.ticks.url}" rel="noopener">${C.sources.ticks.title}</a>, ${C.sources.ticks.publisher}.</p></header>
    <ol class="ticks">${C.ticks.map(([l, t, d]) => `<li><span class="tk">${l}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join("")}</ol>
  </div>
</section>

<section class="s s--paper" aria-labelledby="pos-title">
  <div class="wrap read prose">
    ${label("Positioning & hips")}
    <h2 id="pos-title" class="h2">Thighs supported, <em>knees up.</em></h2>
    <p>The International Hip Dysplasia Institute (IHDI) recommends that, for longer carries, a carrier supports a child’s thighs to the knee, with the legs spread around the parent and the knees slightly higher than the bottom. It advises matching the carrier to the size of the child, and does not recommend narrow-based carriers that leave the thighs unsupported for prolonged use.</p>
    <p>The IHDI notes that hip dysplasia risk is greatest in the first months of life, and considers periodic short-term use of a carrier unlikely to affect hip development. If you have any concern about your child’s hips, ask your paediatrician.</p>
    <p class="fine">Sources: <a href="${C.sources.ihdiWearing.url}" rel="noopener">IHDI, Baby Wearing</a>; <a href="${C.sources.ihdiCarriers.url}" rel="noopener">IHDI, Baby Carriers &amp; Other Equipment</a>.</p>
    <h2 class="h2">Where the weight <em>rests.</em></h2>
    <p>Carry a child on one hip without help and your body improvises a seat: one hip pushed out, the trunk tilted. It works for minutes. Over an evening, it asks the same few muscles to hold the same lopsided posture. A child held close to your body, facing you, sits nearer your centre of gravity and feels lighter. That is the first question in our framework, and the one the Nest Hip Seat starts from.</p>
    ${link("/journal/why-your-back-hurts-when-you-carry-your-toddler/", "Why your back hurts when you carry your toddler")}
  </div>
</section>

<section class="s s--ivory" aria-labelledby="proof-title">
  <div class="wrap">
    <header class="sec-head sec-head--split"><div>${label("Our quality roadmap")}<h2 id="proof-title" class="h2">Care you can feel. <em>Proof you can check.</em></h2></div><p class="lede">These are goals, not achievements. Each will be published with its scope and certificate number when it is confirmed, by product.</p></header>
    <dl class="roadmap">
      <div><dt>Hip-healthy recognition</dt><dd>A goal for eligible carrier designs, following independent review by the IHDI.</dd><dd class="state">Planned</dd></div>
      <div><dt>OEKO-TEX® Standard 100, Product Class I</dt><dd>Our target for independent testing of baby-contact textiles.</dd><dd class="state">Testing target</dd></div>
      <div><dt>Organic textile verification</dt><dd>Organic sourcing and processing credentials, such as GOTS, to be verified by product.</dd><dd class="state">Verification planned</dd></div>
      <div><dt>Original design</dt><dd>Design protection and filing details will be shared when confirmed.</dd><dd class="state">In development</dd></div>
    </dl>
  </div>
</section>

<section class="s s--paper" aria-labelledby="refs-title">
  <div class="wrap read">
    <h2 id="refs-title" class="h3">References</h2>
    <ul class="refs">${Object.values(C.sources).map((s) => `<li><a href="${s.url}" rel="noopener">${s.title}</a>, ${s.publisher}</li>`).join("")}</ul>
    <p class="fine">Last reviewed ${fmtDate(TODAY)}. General information only; it does not replace advice from your doctor, physiotherapist or paediatrician.</p>
  </div>
</section>
${waitlistSection()}`;
  return page({
    path: "/science-of-carrying/",
    title: "The Science of Carrying: Safe Babywearing & Ergonomics | Nest for Lives",
    description: "How we design baby carriers: six disciplines from biomechanics to skin-safe textiles, the T.I.C.K.S. safety rule, hip-healthy positioning and our testing roadmap.",
    body,
    image: "og-loom.jpg",
    ld: [crumbLd(items)],
  });
}

function guide() {
  const items = [["Home", "/"], ["Guides", "/science-of-carrying/"], ["What is a baby hip seat?", "/guides/what-is-a-baby-hip-seat/"]];
  const qa = [
    ["what", "What is a baby hip seat?", `<p><strong>A baby hip seat is a padded belt worn around the parent’s waist with a small, firm seat attached, on which a baby or toddler sits astride the parent’s hip or front.</strong> The belt carries part of the child’s weight down through your hips, so your arm doesn’t have to hold all of it.</p><p>Some hip seats are just the belt and seat; others add a shoulder and back panel that turns them into a structured carrier.</p>`],
    ["how", "How does a baby hip seat work?", `<p>The seat gives your child somewhere to sit that isn’t your forearm. Because the seat is fixed to a belt at your waist, the weight is shared with your hips and legs rather than hanging from one arm or pulling one side of your back. With a belt-and-seat design, your arm still steadies your child’s back.</p>`],
    ["difference", "What is the difference between a baby carrier and a hip seat?", `<table class="cmp"><thead><tr><th scope="col"><span class="sr">Feature</span></th><th scope="col">Hip seat</th><th scope="col">Soft carrier or sling</th></tr></thead><tbody>
      <tr><th scope="row">What holds the child</th><td>A seat on a waist belt, plus your arm</td><td>Fabric panel or cloth around both of you</td></tr>
      <tr><th scope="row">Hands free?</th><td>Usually one hand needed (unless a shoulder panel is added)</td><td>Yes, once the child is secure</td></tr>
      <tr><th scope="row">Best suited to</th><td>Frequent ups and downs with an older baby or toddler</td><td>Longer carries; slings and wraps also suit younger babies</td></tr>
      <tr><th scope="row">Where weight goes</th><td>Mostly to your hips</td><td>Shared across shoulders and hips</td></tr></tbody></table>
      <p>In short: a hip seat is quick on, quick off, for the “up, down, up again” years. A carrier or sling is for longer stretches and hands-free time.</p>`],
    ["position", "How do you position a baby in a hip seat?", `<ol><li>Fasten the belt snugly at your waist, seat facing forward, before lifting your child.</li><li>Sit your child on the seat facing you, legs either side of your body, thighs supported by the seat.</li><li>Keep them close and high, near enough to kiss the top of their head.</li><li>Keep an arm around their back unless the hip seat has a panel designed to hold them.</li><li>Check you can see their face and that their chin is off their chest.</li></ol><p>Always follow the instructions that come with your hip seat.</p>`],
    ["when", "When can a baby use a hip seat?", `<p>There isn’t one answer for every product. Each hip seat sets its own minimum and maximum age and weight, and sometimes a developmental milestone, in its instructions. Follow those limits. If you’re unsure whether your child is ready, ask your paediatrician.</p><p>The Nest Hip Seat is being developed for later carrying stages. Its age and weight guidance will be published only after product testing.</p>`],
    ["choose", "What should parents look for when choosing a baby carrier?", `<ul><li><strong>A wide, firm base or belt</strong> that moves weight from your shoulders to your hips.</li><li><strong>Thigh support to the knee</strong>, with your child’s knees slightly above their bottom (IHDI guidance for longer carries).</li><li><strong>The right size for your child</strong>, not a newborn insert on a toddler, or the reverse.</li><li><strong>Face visible at all times</strong>, with nothing closing over your baby.</li><li><strong>Breathable cloth</strong> for warm weather.</li><li><strong>Adjustments you can make alone</strong>, ideally one-handed.</li><li><strong>Published testing</strong>: look for product-specific test results and certificates, not just claims.</li></ul>`],
    ["comfort", "How can parents make carrying a toddler more comfortable?", `<p>Carry close, high and facing you. Put the belt or base on before lifting. Swap sides through the day. Let your toddler walk the easy stretches. And use a carrier made for a toddler’s size and weight. If pain is sharp, travels down a leg or doesn’t ease with rest, see a doctor or physiotherapist.</p><p><a href="${u("/journal/why-your-back-hurts-when-you-carry-your-toddler/")}">Read: Why your back hurts when you carry your toddler</a></p>`],
    ["ergonomic", "What is ergonomic babywearing?", `<p>Ergonomic babywearing means carrying in a way that suits both bodies: your child’s hips, spine and airway, and your back, shoulders and hips. In practice that means a supported, upright position facing you, thighs supported, face visible, and the weight held close to your centre and shared across your body.</p>`],
  ];
  const body = `
<article class="guide">
<header class="phead wrap read">
  ${crumbs(items)}
  ${label("Product guides · Parenting questions")}
  <h1 class="display display--sm">What is a baby hip seat? <em>A plain-language guide.</em></h1>
  <p class="meta">By the Nest for Lives team · <time datetime="${TODAY}">Updated ${fmtDate(TODAY)}</time> · 6 min read</p>
  <div class="answer"><h2 class="label">The short answer</h2><p>A baby hip seat is a padded waist belt with a small seat for your child. It moves some of their weight from your arm and back to your hips, which helps in the years when a toddler wants to be picked up and put down all day.</p></div>
  <nav class="toc" aria-label="In this guide"><p class="label">In this guide</p><ol>${qa.map(([id, q]) => `<li><a href="#${id}">${q}</a></li>`).join("")}</ol></nav>
</header>
<div class="wrap read prose guide-body">
  ${qa.map(([id, q, a]) => `<section id="${id}" aria-labelledby="${id}-h"><h2 class="h3" id="${id}-h">${q}</h2>${a}</section>`).join("")}
  <section class="guide-note"><h2 class="h3">A note on the Nest Hip Seat</h2><p>We are developing a hip seat in handwoven Chanderi cotton with a padded, contoured belt, sized for Indian bodies. It is not on sale, and its specifications and age guidance are still to be confirmed after testing.</p>${link("/collection/hip-seat/", "Follow the Nest Hip Seat")}</section>
  <section><h2 class="h3">Sources</h2><ul class="refs"><li><a href="${C.sources.ticks.url}" rel="noopener">${C.sources.ticks.title}</a>, ${C.sources.ticks.publisher}</li><li><a href="${C.sources.ihdiWearing.url}" rel="noopener">${C.sources.ihdiWearing.title}</a>, ${C.sources.ihdiWearing.publisher}</li><li><a href="${C.sources.ihdiCarriers.url}" rel="noopener">${C.sources.ihdiCarriers.title}</a>, ${C.sources.ihdiCarriers.publisher}</li></ul>
  <p class="fine">General information only. It does not replace your hip seat’s instructions or advice from your doctor, physiotherapist or paediatrician.</p></section>
</div>
</article>
${waitlistSection({ interest: "hipseat" })}`;
  return page({
    path: "/guides/what-is-a-baby-hip-seat/",
    title: "What Is a Baby Hip Seat? How It Works & How to Use One | Nest for Lives",
    description: "A plain-language guide to baby hip seats: what they are, how they work, how they differ from carriers, how to position your child, and what to look for. With sources.",
    body,
    type: "article",
    image: "og-hipseat.jpg",
    ld: [crumbLd(items), { "@type": "Article", headline: "What is a baby hip seat? A plain-language guide", description: "What baby hip seats are, how they work, how they differ from carriers, positioning and what to look for.", datePublished: TODAY, dateModified: TODAY, inLanguage: site.lang, author: { "@id": ORG["@id"] }, publisher: { "@id": ORG["@id"] }, mainEntityOfPage: abs("/guides/what-is-a-baby-hip-seat/"), image: abs("/assets/img/og-hipseat.jpg"), about: ["Baby hip seat", "Babywearing", "Baby carriers"], citation: Object.values(C.sources).slice(0, 3).map((s) => s.url) }],
  });
}

/* ===================================================================================
   JOURNAL
   =================================================================================== */
function journalIndex() {
  const items = [["Home", "/"], ["Journal", "/journal/"]];
  const used = [...new Set(POSTS.map((p) => (C.journalMeta[p.slug] || {}).category).filter(Boolean))];
  const cats = C.journalCategories.filter((c) => used.includes(c.slug));
  const [lead, ...rest] = POSTS;
  const body = `
<section class="phead wrap">
  ${crumbs(items)}
  ${label("The Nest Journal")}
  <h1 class="display display--md hero-lines"><span class="line"><span>Stories worth</span></span> <span class="line"><span><em>carrying forward.</em></span></span></h1>
  <p class="lede" data-reveal>Craft, closeness and the questions parents ask, answered with care and sources.</p>
  <div class="chips" role="group" aria-label="Filter stories"><button type="button" aria-pressed="true" data-filter="">All</button>${cats.map((c) => `<button type="button" aria-pressed="false" data-filter="${c.slug}">${c.name}</button>`).join("")}</div>
</section>
<section class="wrap jlist" data-jlist aria-labelledby="all-stories">
  <h2 class="sr" id="all-stories">All stories</h2>
  <div class="jgrid">${journalCard(lead, "jcard--lead")}${rest.map((p) => journalCard(p)).join("")}</div>
</section>
${waitlistSection()}`;
  return page({
    path: "/journal/",
    title: "The Nest Journal: Babywearing, Carrying Traditions & Parenting Stories",
    description: "Stories and guides from Nest for Lives: babywearing, Indian carrying traditions, Chanderi craft and the questions parents ask about carrying their children.",
    body,
    ld: [crumbLd(items), { "@type": "CollectionPage", "@id": abs("/journal/") + "#collection", hasPart: POSTS.map((p) => ({ "@type": "BlogPosting", headline: p.title.rendered, url: abs("/journal/" + p.slug + "/"), datePublished: p.date })) }],
  });
}

function journalPost(post) {
  const m = C.journalMeta[post.slug] || {};
  const cat = C.journalCategories.find((c) => c.slug === m.category);
  const url = "/journal/" + post.slug + "/";
  const items = [["Home", "/"], ["Journal", "/journal/"], [post.title.rendered.replace(/<[^>]+>/g, ""), url]];
  const plainTitle = post.title.rendered.replace(/<[^>]+>/g, "").replace(/&#8217;/g, "’");
  const excerpt = post.excerpt.rendered.replace(/<[^>]+>/g, "").trim();
  let html = post.content.rendered;
  // The back-pain article injects its own Article + FAQPage JSON-LD from inline script.
  // FAQPage rich results are limited to government and health sites, and the Article is now
  // rendered server-side below, so the client-side injection is switched off (content unchanged in WordPress).
  // WordPress's REST "rendered" output encodes "&" as "&#038;" inside inline <script>/<style>; restore it.
  html = html.replace(/<(script|style)([^>]*)>([\s\S]*?)<\/\1>/g, (m, t, at, code) => `<${t}${at}>${code.replace(/&#038;/g, "&")}</${t}>`);
  html = html.replace("document.body.appendChild(sc);", "/* JSON-LD rendered server-side by the site build */");
  const others = POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);
  const author = m.author && m.author !== "Nest for Lives" ? { "@type": "Person", name: m.author, worksFor: { "@id": ORG["@id"] } } : { "@id": ORG["@id"] };
  const body = `
<article class="post${m.ownsH1 ? " post--designed" : ""}">
  <header class="post-head wrap${m.ownsH1 ? " post-head--min" : ""}">
    ${crumbs(items)}
    ${m.ownsH1 ? "" : `${label(`${cat ? cat.name : "Journal"} · ${m.kind || "Story"}`)}
    <h1 class="display display--sm">${post.title.rendered}</h1>
    <p class="post-dek">${excerpt}</p>
    <p class="meta">By ${esc(m.author || "Nest for Lives")} · <time datetime="${post.date.slice(0, 10)}">${fmtDate(post.date)}</time>${post.modified.slice(0, 10) !== post.date.slice(0, 10) ? ` · Updated <time datetime="${post.modified.slice(0, 10)}">${fmtDate(post.modified)}</time>` : ""} · ${m.readingTime || 3} min read</p>`}
  </header>
  ${!m.ownsH1 && m.image && !html.includes("<img") ? `<figure class="post-hero wrap">${pic(m.image, { alt: m.alt || "", sizes: "(max-width: 1200px) 100vw, 1200px", eager: true })}</figure>` : ""}
  <div class="post-body${html.includes("wp-block-") ? " prose prose--post wrap read" : ""}" data-read-depth>
${html}
  </div>
</article>
<section class="s s--paper" aria-labelledby="more-title">
  <div class="wrap"><header class="sec-head">${label("Keep reading")}<h2 class="h3" id="more-title">More from the Journal</h2></header>
  <div class="jgrid jgrid--two">${others.map((p) => journalCard(p)).join("")}</div></div>
</section>
${waitlistSection()}`;
  return page({
    path: url,
    title: m.seoTitle || `${plainTitle} | Nest for Lives`,
    description: m.seoDescription || excerpt,
    body,
    current: "/journal/",
    type: "article",
    image: m.image && fs.existsSync(path.join(OUT, `assets/img/og-${m.image}.jpg`)) ? `og-${m.image}.jpg` : "og-default.jpg",
    headExtra: `<meta property="article:published_time" content="${post.date}"><meta property="article:modified_time" content="${post.modified}">\n`,
    ld: [crumbLd(items), { "@type": "BlogPosting", "@id": abs(url) + "#article", headline: plainTitle, description: m.seoDescription || excerpt, datePublished: post.date, dateModified: post.modified, inLanguage: site.lang, author, publisher: { "@id": ORG["@id"] }, mainEntityOfPage: { "@id": abs(url) + "#webpage" }, image: abs(`/assets/img/${m.image ? "og-" + m.image + ".jpg" : "og-default.jpg"}`), articleSection: cat ? cat.name : "Journal" }],
  });
}

/* ===================================================================================
   FAQ, CONTACT, PRIVACY, SHIPPING, 404
   =================================================================================== */
function faqPage() {
  const items = [["Home", "/"], ["Questions", "/faq/"]];
  const body = `
<section class="phead wrap">
  ${crumbs(items)}
  ${label("A little reassurance")}
  <h1 class="display display--md">Questions, <em>answered plainly.</em></h1>
  <p class="lede">Because choosing what holds your child should feel clear. If yours isn’t here, <a href="${u("/contact/")}">ask us</a>.</p>
</section>
<section class="wrap faq-page">
  ${C.faq.map((g) => `<div class="faq-group"><h2 class="h3">${g.group}</h2><div class="acc">${g.items.map(([q, a, more]) => `<details><summary>${q}${PLUS}</summary><p>${a}${more ? ` <a href="${u(more)}">Read more</a>.` : ""}</p></details>`).join("")}</div></div>`).join("")}
</section>
${waitlistSection()}`;
  return page({ path: "/faq/", title: "Questions About Nest for Lives: Launch, Sizing, Materials & Safety", description: "Answers about Nest for Lives carriers: launch timing, which carrier suits which age, sizing for Indian bodies, Chanderi fabric, hot weather and our testing plans.", body, ld: [crumbLd(items)] });
}

function contact() {
  const items = [["Home", "/"], ["Contact", "/contact/"]];
  const body = `
<section class="wrap contact">
  <div class="contact-copy">
    ${crumbs(items)}
    ${label("Contact")}
    <h1 class="display display--md">There is room <em>for your voice.</em></h1>
    <p class="lede">A question about the collection, a carrying story from your family, an idea for a weaver we should meet. We read everything.</p>
    <dl class="contact-dl"><div><dt>Instagram</dt><dd><a href="${site.instagram}" rel="noopener">${site.instagramHandle}</a></dd></div><div><dt>Waitlist</dt><dd><a href="${u("/#waitlist")}">Join for launch news</a></dd></div><div><dt>Press & partnerships</dt><dd>Use the form and tell us who you are.</dd></div></dl>
  </div>
  <div class="contact-form">${form("contact", { id: "ct", title: "Send us a note" })}</div>
</section>`;
  return page({ path: "/contact/", title: "Contact Nest for Lives", description: "Contact Nest for Lives: questions about our baby carriers in development, carrying stories, press and partnerships. Or find us on Instagram @nestforlives.", body, ld: [crumbLd(items), { "@type": "ContactPage", url: abs("/contact/") }] });
}

function privacy() {
  const items = [["Home", "/"], ["Privacy", "/privacy/"]];
  const body = `
<section class="phead wrap read">
  ${crumbs(items)}
  ${label("Privacy")}
  <h1 class="display display--sm">Your details, <em>kept simply.</em></h1>
  <p class="meta">Last updated <time datetime="${TODAY}">${fmtDate(TODAY)}</time></p>
</section>
<section class="wrap read prose legal">
  <h2 class="h3">What we collect</h2>
  <p>We collect only what you give us through the forms on this site:</p>
  <ul><li><strong>Waitlist:</strong> your email address, the country you live in, which carrier interests you, your name if you choose to share it, and your consent to receive updates.</li><li><strong>Contact form:</strong> your name, email address and message.</li></ul>
  <h2 class="h3">Why we collect it</h2>
  <p>To send you the launch updates and stories you asked for, and to reply to your messages. Your country helps us plan where to ship. We do not sell your details.</p>
  <h2 class="h3">Where it is kept</h2>
  <p>Submissions are saved in our website’s content management system (WordPress), hosted by our web host.</p>
  <h2 class="h3">Your choices</h2>
  <p>You can leave the waitlist at any time using the link in our emails, or by asking us through the <a href="${u("/contact/")}">contact form</a>. You can also ask us what we hold about you, or ask us to correct or delete it.</p>
  <h2 class="h3">Cookies and analytics</h2>
  <p>This site does not use advertising cookies. If we add analytics to understand how the site is used, we will update this page first.</p>
  <h2 class="h3">Contact</h2>
  <p>Questions about privacy: use the <a href="${u("/contact/")}">contact form</a> and we will reply.</p>
</section>`;
  return page({ path: "/privacy/", title: "Privacy Policy | Nest for Lives", description: "How Nest for Lives collects, uses and stores the details you share through our waitlist and contact forms.", body, ld: [crumbLd(items)] });
}

function shipping() {
  const items = [["Home", "/"], ["Shipping & returns", "/shipping-returns/"]];
  const body = `
<section class="phead wrap read">
  ${crumbs(items)}
  ${label("Shipping & returns")}
  <h1 class="display display--sm">Not yet. <em>But soon, and clearly.</em></h1>
  <p class="lede">Nest for Lives isn’t selling yet. Before orders open, this page will set out delivery regions and times, costs, and a returns and exchange policy, in plain language.</p>
  <p>We plan to launch in India first and build toward international delivery. Tell us your country on the waitlist and we’ll let you know when we can ship to you.</p>
  ${btn("/#waitlist", "Join the waitlist")}
</section>`;
  // noindex: a placeholder until the policy exists (avoids a thin indexed page)
  return page({ path: "/shipping-returns/", title: "Shipping & Returns | Nest for Lives", description: "Shipping and returns information for Nest for Lives will be published before orders open.", body, noindex: true, ld: [crumbLd(items)] });
}

function notFound() {
  const body = `<section class="phead wrap read nf"><p class="label">Page not found</p><h1 class="display display--sm">This page has <em>wandered off.</em></h1><p class="lede">Let’s carry you somewhere useful.</p><ul class="nf-links"><li>${link("/", "Home")}</li><li>${link("/collection/hip-seat/", "The Nest Hip Seat")}</li><li>${link("/journal/", "The Journal")}</li><li>${link("/contact/", "Contact")}</li></ul></section>`;
  return page({ path: "/404/", title: "Page Not Found | Nest for Lives", description: "This page could not be found. Explore the Nest Hip Seat, the Journal or our story instead.", body, noindex: true });
}

/* ---------- write ------------------------------------------------------------ */
const pages = {
  "index.html": home(),
  "collection/index.html": collection(),
  "collection/hip-seat/index.html": hipSeat(),
  "our-story/index.html": ourStory(),
  "science-of-carrying/index.html": science(),
  "guides/what-is-a-baby-hip-seat/index.html": guide(),
  "journal/index.html": journalIndex(),
  "faq/index.html": faqPage(),
  "contact/index.html": contact(),
  "privacy/index.html": privacy(),
  "shipping-returns/index.html": shipping(),
  "404.html": notFound(),
};
for (const p of POSTS) pages[`journal/${p.slug}/index.html`] = journalPost(p);

for (const [f, html] of Object.entries(pages)) {
  const file = path.join(OUT, f);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

// Assets
fs.mkdirSync(path.join(OUT, "assets/css"), { recursive: true });
fs.mkdirSync(path.join(OUT, "assets/js"), { recursive: true });
fs.mkdirSync(path.join(OUT, "assets/fonts"), { recursive: true });
const css = fs.readFileSync(path.join(ROOT, "src/css/main.css"), "utf8").replace(/url\("\/assets\//g, `url("${BASE}assets/`);
fs.writeFileSync(path.join(OUT, "assets/css/main.css"), css);
fs.copyFileSync(path.join(ROOT, "src/js/main.js"), path.join(OUT, "assets/js/main.js"));
for (const f of fs.readdirSync(path.join(ROOT, "src/fonts"))) fs.copyFileSync(path.join(ROOT, "src/fonts", f), path.join(OUT, "assets/fonts", f));

// SEO files (indexable pages only)
const indexable = Object.entries(pages).filter(([f, h]) => !h.includes('content="noindex')).map(([f]) => "/" + f.replace(/index\.html$/, ""));
const lastmod = (p) => { const post = POSTS.find((x) => p === `/journal/${x.slug}/`); return (post ? post.modified : TODAY).slice(0, 10); };
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map((p) => `  <url><loc>${abs(p)}</loc><lastmod>${lastmod(p)}</lastmod></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, "robots.txt"), STAGING ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nDisallow: /cms/wp-admin/\nDisallow: /cms/wp-json/\nSitemap: ${abs("/sitemap.xml")}\n`);
fs.writeFileSync(path.join(OUT, "site.webmanifest"), JSON.stringify({ name: site.name, short_name: "Nest", start_url: BASE, display: "browser", background_color: "#F9F6F0", theme_color: "#344735", icons: [192, 512].map((s) => ({ src: `${BASE}assets/img/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })) }, null, 1));
console.log(`Built ${Object.keys(pages).length} pages (${indexable.length} indexable) → site/  base=${BASE}${STAGING ? " [staging, noindex]" : ""}`);
