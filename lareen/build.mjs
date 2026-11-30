// LaReen Sweets — static site generator (Node ≥ 18, no dependencies).
//   node build.mjs   ->  writes the website into ./site
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./data/content.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, "site");
const IMG = JSON.parse(fs.readFileSync(process.env.IMAGES_JSON || path.join(ROOT, "data/images.json"), "utf8"));
const PHOTOS = JSON.parse(fs.readFileSync(path.join(ROOT, "data/photos.json"), "utf8"));
const CAKES = JSON.parse(fs.readFileSync(path.join(ROOT, "data/cakes.json"), "utf8"));
const { site, contact, locations, service, story } = C;
const SHOP = locations[0];
const V = Date.now().toString(36);

/* ---------- helpers ------------------------------------------------------- */
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (p) => site.origin + p;
const tel = (p) => "tel:" + p.replace(/[^+\d]/g, "");
const wa = (text) => site.whatsapp ? `https://wa.me/${site.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}` : tel(contact.phone);
const waLabel = site.whatsapp ? "Order on WhatsApp" : "Order by phone";
const ARROW = `<svg class="arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M0 6h22M17 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`;
const ICON = {
  search: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="1.4"/></svg>`,
  bag: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`,
  close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="1.4"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="1.5"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5 9 3l1.6 4.2-2 1.4a11 11 0 0 0 6.8 6.8l1.4-2L21 15l-.5 2.4A2.4 2.4 0 0 1 18 19.4 15.5 15.5 0 0 1 4.6 6 2.4 2.4 0 0 1 6.6 3.5Z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
};
const STAR = `<svg class="ornament" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5 12.4 5 16.5 3.5 15 7.6 18.5 10 15 12.4 16.5 16.5 12.4 15 10 18.5 7.6 15 3.5 16.5 5 12.4 1.5 10 5 7.6 3.5 3.5 7.6 5Z" fill="none" stroke="currentColor" stroke-width="1"/><circle cx="10" cy="10" r="2.2" fill="currentColor"/></svg>`;
const PATTERN = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 84 84'><g fill='none' stroke='#faf6f6' stroke-width='1'><path d='M42 12 50.5 24.5 65 21 61.5 35.5 74 42 61.5 48.5 65 63 50.5 59.5 42 72 33.5 59.5 19 63 22.5 48.5 10 42 22.5 35.5 19 21 33.5 24.5Z'/><circle cx='42' cy='42' r='9'/><path d='M0 0 10 10M84 0 74 10M0 84 10 74M84 84 74 74'/></g></svg>`)}")`;

// The LaReen monogram: a scalloped medallion with the script "LS", after the logo.
const scallop = (cx, cy, r, n, depth) => {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const x = (cx + r * Math.cos(a)).toFixed(2), y = (cy + r * Math.sin(a)).toFixed(2);
    d += i ? ` A${depth} ${depth} 0 0 1 ${x} ${y}` : `M${x} ${y}`;
  }
  return d + "Z";
};
const MARK_SYMBOL = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="mark" viewBox="0 0 100 100">
<circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="3.2"/>
<path d="${scallop(50, 50, 37, 16, 7.6)}" fill="none" stroke="currentColor" stroke-width="1.4"/>
<text x="50" y="61" text-anchor="middle" font-family="Cormorant Garamond, serif" font-style="italic" font-size="34" fill="currentColor" letter-spacing="-1">LS</text>
</symbol></svg>`;
const mark = (cls = "brand__mark") => `<svg class="${cls}" aria-hidden="true"><use href="#mark"/></svg>`;

/* ---------- images -------------------------------------------------------- */
function photo(key, { alt = "", sizes = "100vw", eager = false, focus = "", cls = "" } = {}) {
  const m = IMG.photo[key];
  if (!m) throw new Error("Unknown photo " + key);
  const srcset = m.sizes.map((w) => `/assets/img/${key}-${w}.webp ${w}w`).join(", ");
  const mid = m.sizes.find((w) => w >= 1080) || m.sizes[m.sizes.length - 1];
  const f = focus || PHOTOS[key]?.focus || "";
  return `<img src="/assets/img/${key}-${mid}.webp" srcset="${srcset}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt || PHOTOS[key]?.alt || "")}"${cls ? ` class="${cls}"` : ""}${f ? ` style="object-position:${f}"` : ""} ${eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'}>`;
}
const photoSrc = (key, w = 640) => { const m = IMG.photo[key]; return `/assets/img/${key}-${m.sizes.find((s) => s >= w) || m.sizes[m.sizes.length - 1]}.webp`; };
function cakeImg(key, { alt = "", sizes = "(max-width: 760px) 45vw, 240px" } = {}) {
  const m = IMG.cake[key];
  if (!m) throw new Error("Unknown cake " + key);
  return `<img src="/assets/img/${key}-${m.sizes[0]}.webp" srcset="${m.sizes.map((w) => `/assets/img/${key}-${w}.webp ${w}w`).join(", ")}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
}
const cakeSrc = (key) => `/assets/img/${key}-${IMG.cake[key].sizes[0]}.webp`;
const media = (key, opts = {}, { ratio = "", reveal = true, parallax = 0, zoom = false, cls = "", d = 0 } = {}) =>
  `<figure class="media${cls ? " " + cls : ""}${zoom ? " zoom" : ""}"${ratio ? ` style="aspect-ratio:${ratio}${d ? `;--d:${d}s` : ""}"` : d ? ` style="--d:${d}s"` : ""}${reveal ? ' data-reveal="media"' : ""}>${parallax ? `<div data-parallax="${parallax}" style="position:absolute;inset:-12% 0">${photo(key, opts)}</div>` : photo(key, opts)}</figure>`;

const has = (k) => !!(k && IMG.photo[k]);
const pick = (...ks) => ks.find(has) || null;
const COL_FALLBACK = { baklava: ["baklava-pistachio", "baklava-single"], cakes: ["cakes-art"] };
const colKey = (c) => pick(c.slug === "cakes" ? "cakes-art" : c.image, ...(COL_FALLBACK[c.slug] || []));
/** A photograph when we have one, otherwise a typographic plate with the Arabic name. */
const visual = (key, { ar = "", en = "", sizes = "100vw", alt = "", eager = false } = {}) =>
  key ? photo(key, { sizes, alt, eager }) : `<div class="plate" role="img" aria-label="${esc(en)}"><span class="ar" lang="ar">${ar}</span>${STAR}${en ? `<span class="plate__en">${esc(en)}</span>` : ""}</div>`;
const colVisual = (c, sizes) => visual(colKey(c), { ar: c.ar, en: c.title, sizes });

/* ---------- text helpers -------------------------------------------------- */
const lines = (arr) => arr.map((l, i) => `<span class="line"><span style="--i:${i}">${l}</span></span>`).join("");
const heading = (arr, tag = "h2", cls = "h2", d = 0) => `<${tag} class="${cls}" data-reveal="lines"${d ? ` style="--d:${d}s"` : ""}>${lines(arr)}</${tag}>`;
const chapter = (n, label) => `<p class="chapter" data-reveal="text"><b>${n}</b>${label}</p>`;

/* ---------- catalogue ----------------------------------------------------- */
const colBySlug = Object.fromEntries(C.collections.map((c) => [c.slug, c]));
const products = C.products.map((p, i) => ({ ...p, order: i, col: colBySlug[p.collection], url: `/collections/${p.collection}/${p.slug}/` }));
const prodImg = (p) => (p.image && IMG.photo[p.image] ? p.image : null);
const priced = (p) => p.options.some((o) => typeof o.price === "number");
const priceHTML = (p) => {
  if (!priced(p)) return `<span class="price price--ask">Price confirmed with your order</span>`;
  const ps = p.options.map((o) => o.price).filter((n) => typeof n === "number");
  const min = Math.min(...ps);
  return `<span class="price">${ps.length > 1 && Math.max(...ps) !== min ? "From " : ""}${min}<small>AED</small></span>`;
};
const cakes = CAKES.map((c) => ({ ...c, key: "cake-" + c.code.toLowerCase().replace(/\s/g, "") }));
const cakeTitle = Object.fromEntries(C.cakeGalleries.map((g) => [g.key, g.title]));

function catalogScript() {
  const o = {};
  for (const p of products) {
    const k = prodImg(p);
    o[p.slug] = { id: p.slug, name: p.name, url: p.url, img: k ? photoSrc(k, 300) : "", options: p.options };
  }
  for (const c of cakes) {
    o[c.key] = { id: c.key, name: `${cakeTitle[c.cat].replace(/s$/, "")} — design ${c.code}`, url: `/collections/cakes/#${c.cat}`, img: cakeSrc(c.key), cutout: true, options: [{ label: "Size & message to confirm", price: null }] };
  }
  return `<script type="application/json" id="catalog">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
}

/* ---------- chrome ------------------------------------------------------- */
const NAV = [["Home", "/"], ["Our Story", "/our-story/"], ["Collections", "/collections/"], ["Cakes", "/collections/cakes/"], ["Gifting", "/gifting/"], ["Contact", "/contact/"]];
const brand = () => `<a class="brand" href="/" aria-label="LaReen Sweets, home">${mark()}<span class="brand__word"><span class="brand__name">LaReen Sweets</span><span class="brand__tag">Your pastry shop</span></span></a>`;

function header(current) {
  const isCur = (h) => (h === "/" ? current === "/" : current.startsWith(h) && !(h === "/collections/" && current.startsWith("/collections/cakes")));
  return `
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap site-header__inner">
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="drawer" aria-label="Open menu"><span></span><span></span></button>
    ${brand()}
    <nav class="nav" aria-label="Primary">${NAV.map(([l, h]) => `<a href="${h}"${isCur(h) ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>
    <div class="header-actions">
      <a class="icon-btn" href="/search/" data-open-search aria-label="Search">${ICON.search}</a>
      <a class="icon-btn" href="/order/" data-open-bag aria-label="Your order">${ICON.bag}<span class="bag-count" aria-live="polite">0</span></a>
      <a class="btn" href="/order/" data-track="cta_order" data-label="Header order">Order now</a>
    </div>
  </div>
</header>
<nav class="drawer" id="drawer" aria-label="Menu">
  <ul class="drawer__nav">
    ${[["Home", "/", "الرئيسية"], ["Our Story", "/our-story/", "قصتنا"], ["Collections", "/collections/", "المجموعات"], ["Cakes", "/collections/cakes/", "الكيك"], ["Gifting", "/gifting/", "الهدايا"], ["Contact", "/contact/", "تواصل"]]
      .map(([l, h, ar], i) => `<li style="--i:${i}"><a href="${h}">${l} <small class="ar" lang="ar">${ar}</small></a></li>`).join("")}
  </ul>
  <div class="drawer__foot">
    <a class="btn btn--light" href="/order/" data-track="cta_order" data-label="Drawer order">Order your favourites</a>
    <a class="btn btn--line-light" href="${tel(contact.phone)}">${ICON.phone} Call ${contact.phoneDisplay}</a>
    <p>${esc(SHOP.street)}, ${SHOP.city}</p>
  </div>
</nav>`;
}

function footer() {
  const social = [site.instagram && ["Instagram", site.instagram], site.facebook && ["Facebook", site.facebook]].filter(Boolean);
  const hours = SHOP.hours.length ? SHOP.hours.map(([d, h]) => `<li>${d}: ${h}</li>`).join("") : `<li>Call us for today’s opening hours</li>`;
  return `
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-brand">${mark("brand__mark")}<p>Arabian sweets, Egyptian classics and celebration cakes — baked fresh in Sharjah since ${site.since}.</p></div>
      <div class="footer-col"><h2>Collections</h2><ul>${C.collections.map((c) => `<li><a href="/collections/${c.slug}/">${c.title}</a></li>`).join("")}</ul></div>
      <div class="footer-col"><h2>The house</h2><ul><li><a href="/our-story/">Our story</a></li><li><a href="/gifting/">Gifting</a></li><li><a href="/order/">Order</a></li><li><a href="/contact/">Contact</a></li>${social.map(([l, u]) => `<li><a href="${u}" rel="noopener" target="_blank">${l}</a></li>`).join("")}</ul></div>
      <div class="footer-col"><h2>Hours</h2><ul>${hours}<li><a href="${wa("Hello LaReen Sweets")}" data-track="cta_whatsapp" data-label="Footer">${waLabel}</a></li></ul></div>
      <div class="footer-col footer-col--wide"><h2>Visit &amp; contact</h2><ul>
        <li>${esc(SHOP.street)}<br>${SHOP.city}, ${SHOP.country}<br>${SHOP.poBox}</li>
        <li><a href="${SHOP.maps}" rel="noopener" target="_blank">Open in maps</a></li>
        <li>Tel <a href="${tel(contact.phone)}">${contact.phoneDisplay}</a> · Fax ${contact.fax.replace("+971 ", "0")}</li>
        <li><a href="mailto:${contact.email}">${contact.email}</a></li></ul></div>
    </div>
    <div class="footer-word" aria-hidden="true">LaReen Sweets</div>
    <div class="footer-bottom"><span>© <span data-year>2026</span> LaReen Sweets. All rights reserved. Since ${site.since}.</span>
      <ul><li><a href="/credits/">Photography credits</a></li><li><a href="/contact/">Delivery &amp; pickup</a></li><li><a href="/sitemap.xml">Sitemap</a></li></ul></div>
  </div>
</footer>
<div class="dock" aria-label="Quick actions"><a href="/collections/">Collections</a><a href="/order/" data-open-bag>Your order</a></div>
<div class="scrim" aria-hidden="true"></div>
<aside class="bag" id="bag" aria-label="Your order" aria-hidden="true">
  <div class="bag__head"><h2>Your order</h2><button class="icon-btn" type="button" data-close-bag aria-label="Close your order">${ICON.close}</button></div>
  <div class="bag__items" data-bag-items></div>
  <div class="bag__foot" data-bag-has hidden>
    <p>Prices are confirmed by our team when you send your order. ${esc(service.delivery)}</p>
    <a class="btn btn--block" href="/order/" data-track="checkout_start">Review &amp; send order ${ARROW}</a>
  </div>
</aside>
<div class="search" id="search" role="dialog" aria-modal="true" aria-label="Search">
  <button class="icon-btn search__close" type="button" aria-label="Close search">${ICON.close}</button>
  <div class="search__inner">
    <label class="search__field"><span class="sr-only">Search LaReen Sweets</span>${ICON.search.replace("<svg", '<svg width="28" height="28"')}<input type="search" placeholder="Search sweets, cakes, LS numbers…" autocomplete="off" enterkeyhint="search"></label>
    <p class="search__hint">Try <button type="button" data-suggest>Baklava</button><button type="button" data-suggest>Kunafa</button><button type="button" data-suggest>Wedding</button><button type="button" data-suggest>LS 600</button></p>
    <div class="search__results" aria-live="polite"></div>
  </div>
</div>
<div class="toast" role="status"><span></span><button type="button">View order</button></div>`;
}

/* ---------- structured data ---------------------------------------------- */
const BUSINESS = {
  "@type": ["Bakery", "LocalBusiness"], "@id": abs("/#business"), name: site.name, url: abs("/"),
  logo: abs("/assets/img/logo-lareen.png"), image: abs("/assets/img/og-lareen.jpg"),
  description: site.description, foundingDate: String(site.since), email: contact.email, telephone: contact.phone, faxNumber: contact.fax,
  servesCuisine: ["Arabic sweets", "Egyptian desserts", "Cakes", "Pastries"], priceRange: "AED",
  address: { "@type": "PostalAddress", streetAddress: SHOP.street, addressLocality: SHOP.city, addressCountry: SHOP.countryCode, postOfficeBoxNumber: "23241" },
  areaServed: { "@type": "City", name: "Sharjah" },
  sameAs: [site.instagram, site.facebook].filter(Boolean),
  ...(SHOP.hours.length ? {} : {}),
};

function layout({ title, description = site.description, path: p, body, hero = false, jsonld = [], og = "og-lareen.jpg", preload = "", noindex = false }) {
  const full = title ? `${title} | ${site.name}` : `${site.name} — Arabian Sweets, Baklava & Cakes in Sharjah since ${site.since}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(p)}">
${noindex ? '<meta name="robots" content="noindex">' : ""}
<meta name="theme-color" content="#6f3f52">
<meta property="og:type" content="website"><meta property="og:site_name" content="${site.name}"><meta property="og:locale" content="en_AE">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(p)}"><meta property="og:image" content="${og.startsWith("http") ? og : abs("/assets/img/" + og)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml"><link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,400&family=Manrope:wght@400;500;600;700&display=swap">
${preload}
<link rel="stylesheet" href="/assets/css/main.css?v=${V}">
<script>document.documentElement.classList.add('js');window.LAREEN=${JSON.stringify({ whatsapp: site.whatsapp, email: contact.email, phone: contact.phone.replace(/\s/g, ""), phoneDisplay: contact.phoneDisplay })};</script>
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": [BUSINESS, { "@type": "WebSite", "@id": abs("/#site"), url: abs("/"), name: site.name, potentialAction: { "@type": "SearchAction", target: abs("/search/?q={q}"), "query-input": "required name=q" } }, ...jsonld] }).replace(/</g, "\\u003c")}</script>
${site.ga4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${site.ga4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${site.ga4}');</script>` : ""}
<script defer src="/assets/js/main.js?v=${V}"></script>
<style>:root{--pattern:${PATTERN.replace(/"/g, "'")}}</style>
</head>
<body class="${hero ? "has-hero" : ""}">
${MARK_SYMBOL}
${header(p)}
<main id="main">
${body}
</main>
${footer()}
${catalogScript()}
</body>
</html>`;
}

const pages = [];
function write(p, html) {
  const file = /\.[a-z]+$/.test(p) ? path.join(OUT, p) : path.join(OUT, p, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}
const page = (p, opts) => { if (!opts.noindex) pages.push(p); write(p, layout({ ...opts, path: p })); };
const crumbsLD = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: abs(u) })) });
const crumbs = (items) => `<ol class="crumbs">${items.map(([l, h], i) => `<li>${i < items.length - 1 ? `<a href="${h}">${l}</a>` : `<span aria-current="page">${l}</span>`}</li>`).join("")}</ol>`;

/* ---------- reusable blocks ----------------------------------------------- */
function plate(p) { // typographic plate for sweets awaiting photography
  return `<div class="plate" role="img" aria-label="${esc(p.name)}"><span class="ar" lang="ar">${p.ar}</span>${STAR}<span class="plate__en">${esc(p.name)}</span></div>`;
}
function pcard(p, { sizes = "(max-width: 760px) 80vw, 30vw", tag = "" } = {}) {
  const k = prodImg(p);
  const opts = p.options.map((o) => o.label).join(" · ");
  return `<article class="pcard" data-reveal="text">
  <a class="pcard__media" href="${p.url}" aria-label="${esc(p.name)}">${k ? photo(k, { alt: p.name, sizes }) : plate(p)}${tag ? `<span class="pcard__tag">${tag}</span>` : ""}${k ? `<span class="pcard__ar ar" lang="ar">${p.ar}</span>` : ""}</a>
  <div class="pcard__body">
    <h3 class="pcard__title"><a href="${p.url}">${esc(p.name)}</a></h3>
    <p class="pcard__desc">${esc(p.short)}</p>
    <div class="pcard__meta">${priceHTML(p)}<span class="pcard__sizes">${esc(opts)}</span></div>
    <div class="pcard__actions"><a class="btn btn--ghost btn--sm" href="${p.url}">View details</a><button class="btn btn--sm" type="button" data-quick-add="${p.slug}">Add to order</button></div>
  </div>
</article>`;
}
function cakeCard(c) {
  return `<article class="cake" data-cat="${c.cat}" id="design-${c.code.replace(/\s/g, "").toLowerCase()}">
  <div class="cake__img">${cakeImg(c.key, { alt: `${cakeTitle[c.cat].replace(/s$/, "")}, design ${c.code}` })}</div>
  <div class="cake__row"><p class="cake__code"><small>${cakeTitle[c.cat].replace(/ cakes?$/i, "")}</small>${c.code}</p><button class="cake__add" type="button" data-quick-add="${c.key}" aria-label="Add design ${c.code} to your order">${ICON.plus}</button></div>
</article>`;
}

/* ===================================================================== */
/* HOME                                                                   */
/* ===================================================================== */
function home() {
  const sig = products.filter((p) => p.signature);
  const heroM = IMG.photo["hero-m"] ? "hero-m" : "hero";
  const preload = `<link rel="preload" as="image" href="${photoSrc("hero", 1600)}" imagesrcset="${IMG.photo.hero.sizes.map((w) => `/assets/img/hero-${w}.webp ${w}w`).join(", ")}" imagesizes="100vw" media="(min-width: 761px)" fetchpriority="high">
<link rel="preload" as="image" href="${photoSrc(heroM, 1080)}" imagesrcset="${IMG.photo[heroM].sizes.map((w) => `/assets/img/${heroM}-${w}.webp ${w}w`).join(", ")}" imagesizes="100vw" media="(max-width: 760px)" fetchpriority="high">`;

  const textures = [
    ["baklava-macro", "Layers", "Dozens of sheets, each thinner than paper."],
    ["pistachio-sprinkle", "Pistachio", "Green, crushed, scattered by hand."],
    ["kunafa-strands", "Strands", "Kunafa set down on the hot plate."],
    ["kunafa-pour", "Batter", "The fine stream that becomes kunafa."],
    ["syrup", "Syrup", "Warm syrup, poured at the last moment."],
    ["basbousa-macro", "Soaked", "Basbousa drinking in its syrup."],
    ["maamoul-macro", "Pressed", "Ma’amoul out of the wooden mould."],
    ["baklava-tray", "The tray", "Arranged, ring by ring."],
    ["kunafa-box", "The box", "Ready to be carried to someone’s door."],
  ].filter(([k]) => has(k));
  if (textures.length < 5) textures.push(...[
    ["baklava-single", "Layers", "Cut open: every sheet of pastry visible."],
    ["baklava-pistachio", "Pistachio", "Green, crushed, scattered by hand."],
    ["cakes-art", "Sugar flowers", "Roses and ribbons, shaped one by one."],
    ["own-mawlid-boxes", "The counter", "Boxes stacked high at our shop for Mawlid."],
    ["closing", "The tray", "A little of everything, ready to share."],
  ].filter(([k]) => has(k) && !textures.some(([t]) => t === k)));

  const body = `
<!-- 01 HERO -->
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__media" style="--focus:${PHOTOS.hero.focus || "70% 50%"};--focus-m:${PHOTOS[heroM].focusM || PHOTOS[heroM].focus || "60% 50%"}">
    <picture>
      ${heroM !== "hero" ? `<source media="(max-width: 760px)" srcset="${IMG.photo[heroM].sizes.map((w) => `/assets/img/${heroM}-${w}.webp ${w}w`).join(", ")}" sizes="100vw">` : ""}
      ${photo("hero", { eager: true, sizes: "100vw" })}
    </picture>
  </div>
  <span class="hero__ar ar" lang="ar" aria-hidden="true">لارين للحلويات · منذ ١٩٩٤</span>
  <div class="wrap hero__inner">
    <p class="eyebrow eyebrow--rule">LaReen Sweets · Sharjah · Since ${site.since}</p>
    <h1 class="display" id="hero-title" data-reveal="lines" style="--d:.55s">${lines(["Some moments", "deserve something", "<em>sweeter.</em>"])}</h1>
    <p class="lede hero__lede">From treasured traditions to beautiful new creations, discover the art of making every moment delicious.</p>
    <div class="hero__ctas">
      <a class="btn btn--light" href="/collections/" data-track="cta_explore" data-label="Hero">Explore our collection ${ARROW}</a>
      <a class="btn btn--line-light" href="/order/" data-track="cta_order" data-label="Hero">Order your favourites</a>
    </div>
    <div class="hero__foot"><span>Baklava · Kunafa · Basbousa · Cakes</span><span class="hide-sm">${esc(SHOP.street)}, ${SHOP.city}</span><a class="scroll-cue" href="#story"><i></i>Scroll</a></div>
  </div>
</section>

<!-- 02 STORY -->
<section class="section" id="story" aria-labelledby="story-title">
  <div class="wrap story">
    <div class="story__media">
      ${media(pick("baklava-mixed", "maamoul", "closing"), { sizes: "(max-width: 1024px) 92vw, 48vw" }, { cls: "media--main", parallax: 0.06 })}
      ${media(pick("maamoul-hands", "baklava-single"), { sizes: "(max-width: 760px) 46vw, 22vw" }, { cls: "media--inset", d: 0.3 })}
      <svg class="story__stamp" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="circ" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><circle cx="60" cy="60" r="56" fill="var(--blush)"/><text font-family="Manrope" font-size="9.2" letter-spacing="3.4" fill="currentColor"><textPath href="#circ">BAKED FRESH · NEVER FROZEN · SINCE 1994 ·</textPath></text><use href="#mark" x="38" y="38" width="44" height="44"/></svg>
    </div>
    <div class="story__text">
      ${chapter("02", "The brand story")}
      ${heading(["Made with tradition.", "<em>Shared with love.</em>"], "h2", "h2")}
      <p class="lede" data-reveal="text">${esc(story.belief)}</p>
      <p class="muted" data-reveal="text">${esc(story.scratch)} The recipes are the ones families across the Arab world have shared for generations — the baklava you take to a new neighbour, the basbousa that ends a Friday lunch, the ma’amoul that means Eid has arrived.</p>
      <blockquote class="quote" data-reveal="text">“${esc(story.invite)}”<cite>LaReen Sweets</cite></blockquote>
      <ol class="mini-timeline" data-reveal="text">
        <li><b>1994</b><span>Our first trays, in Sharjah</span></li>
        <li><b>Daily</b><span>Baked fresh, never frozen</span></li>
        <li><b>Today</b><span>Still your pastry shop</span></li>
      </ol>
      <p style="margin-top:34px" data-reveal="text"><a class="link" href="/our-story/">Read our story ${ARROW}</a></p>
    </div>
  </div>
</section>

<!-- 03 THE ART OF OUR SWEETS -->
<section class="section art" aria-labelledby="art-title">
  <div class="wrap">
    <div class="art__head">
      <div>${chapter("03", "The art of our sweets")}${heading(["Seven ways", "to say <em>welcome.</em>"], "h2", "h2")}</div>
      <p class="lede muted measure" data-reveal="text">Every collection begins with a tradition. Choose one to see everything we make in it — or come to the counter and let us fill a box for you.</p>
    </div>
    <ol class="art__list" id="art-title">
      ${C.collections.map((c, i) => `<li class="art__item"><a href="/collections/${c.slug}/">
        <span class="art__thumb" style="position:relative">${colVisual(c, "96px")}</span>
        <span class="art__num">0${i + 1}</span>
        <span class="art__title">${c.title}<span class="ar" lang="ar">${c.ar}</span></span>
        <span class="art__line">${c.line}</span>
        <span class="art__go" aria-hidden="true">${ARROW}</span>
      </a></li>`).join("")}
    </ol>
  </div>
  <div class="art__float" aria-hidden="true">${C.collections.map((c) => colKey(c) ? photo(colKey(c), { sizes: "340px" }) : `<img alt="" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'><rect width='400' height='500' fill='#6f3f52'/><text x='200' y='270' text-anchor='middle' font-family='Amiri,serif' font-size='64' fill='#d8bd94'>${c.ar}</text></svg>`)}">`).join("")}</div>
</section>

<!-- 04 SIGNATURE COLLECTION -->
<section class="section" aria-labelledby="sig-title" data-rail>
  <div class="wrap">
    <div class="sig__head">
      <div>${chapter("04", "Signature collection")}<h2 class="h2" id="sig-title" data-reveal="lines">${lines(["The ones you’ll", "<em>always remember.</em>"])}</h2></div>
      <div class="rail-ctrl"><button type="button" data-prev aria-label="Previous">${ARROW}</button><button type="button" data-next aria-label="Next">${ARROW}</button></div>
    </div>
    <div class="rail" tabindex="0" aria-label="Signature sweets">
      ${sig.map((p) => pcard(p, { tag: p.col.title })).join("")}
    </div>
    <div class="rail-progress" aria-hidden="true"><i></i></div>
  </div>
</section>

<!-- 05 A WORLD OF TEXTURES -->
<section class="textures" aria-labelledby="tex-title">
  <div class="textures__pin">
    <div class="textures__stage">
      <div class="wrap textures__head">
        <div>${chapter("05", "A world of textures")}<h2 class="h2" id="tex-title">${lines(["Close enough", "to <em>taste.</em>"])}</h2></div>
        <p class="muted measure" style="max-width:26em">Crisp, soft, glossy, crumbly. Scroll slowly — this is what happens between the oven and your table.</p>
      </div>
      <div class="textures__track">
        ${textures.map(([k, t, s], i) => `<figure class="tex">${media(k, { sizes: "(max-width: 760px) 78vw, 38vw", alt: s }, { reveal: false })}<figcaption><b>0${i + 1}</b><span>${t}<small>${s}</small></span></figcaption></figure>`).join("")}
      </div>
      <div class="textures__bar" aria-hidden="true"><i></i></div>
    </div>
  </div>
</section>

<!-- 06 OCCASIONS -->
<section class="section" aria-labelledby="occ-title">
  <div class="wrap occ" data-tabs>
    <div class="occ__intro">
      ${chapter("06", "Made for every occasion")}
      <h2 class="h2" id="occ-title" data-reveal="lines">${lines(["Sweetness belongs", "in every <em>celebration.</em>"])}</h2>
      <p class="muted measure" data-reveal="text" style="margin-top:22px">From the first birthday to the last night of Ramadan, there is a LaReen tray for it. Tell us the day, the number of guests and what you love — we will take care of the rest.</p>
      <div class="occ__list" role="tablist" aria-label="Occasions" aria-orientation="vertical">
        ${C.occasions.map((o, i) => `<button type="button" role="tab" id="occ-t-${o.key}" aria-controls="occ-p-${o.key}" aria-selected="${i === 0}" data-label="${o.title}"${i ? ' tabindex="-1"' : ""}><small>0${i + 1}</small>${o.title}</button>`).join("")}
      </div>
      <div class="occ__cta"><a class="btn" href="/order/?occasion=${encodeURIComponent(C.occasions[0].title)}" data-occasion-link data-track="cta_celebration">Let’s make your celebration sweeter ${ARROW}</a></div>
    </div>
    <div class="occ__stage">
      <div class="occ__frame">
        ${C.occasions.map((o, i) => {
          const isCake = o.image.startsWith("cake-");
          if (!isCake && !has(o.image)) return `<div class="occ__panel" role="tabpanel" id="occ-p-${o.key}" aria-labelledby="occ-t-${o.key}">${visual(null, { ar: o.ar, en: "" })}<div class="occ__copy"><h3>${o.title}</h3><p>${esc(o.text)}</p></div></div>`;
          return `<div class="occ__panel${isCake ? " occ__panel--cake" : ""}${i === 0 ? " is-active" : ""}" role="tabpanel" id="occ-p-${o.key}" aria-labelledby="occ-t-${o.key}">
          ${isCake ? cakeImg(o.image, { alt: `${o.title}: a LaReen cake`, sizes: "40vw" }) : photo(o.image, { sizes: "(max-width: 1024px) 92vw, 50vw", alt: o.title })}
          <div class="occ__copy"><h3>${o.title}</h3><p>${esc(o.text)}</p></div></div>`;
        }).join("")}
      </div>
    </div>
  </div>
</section>

<!-- 07 GIFTING -->
<section class="section gift on-dark" aria-labelledby="gift-title">
  <div class="wrap gift__grid">
    <div class="gift__collage">
      ${media(pick("kunafa-box", "baklava-pistachio"), { sizes: "(max-width: 1024px) 70vw, 34vw" }, { cls: "g1" })}
      ${media(pick("chocolates", "own-mawlid-boxes"), { sizes: "(max-width: 1024px) 46vw, 22vw" }, { cls: "g2", d: 0.2 })}
      ${media("baklava-single", { sizes: "180px" }, { cls: "g3", d: 0.35 })}
    </div>
    <div>
      ${chapter("07", "The gift of sweetness")}
      <h2 class="h2" id="gift-title" data-reveal="lines">${lines(["Some gifts are", "meant to be <em>shared.</em>"])}</h2>
      <ul class="gift__list" data-reveal="text">
        <li>${STAR}<div><h3>Gift boxes</h3><p>Baklava, ma’amoul and petits fours, boxed and tied for a visit.</p></div></li>
        <li>${STAR}<div><h3>Assorted sweets</h3><p>A little of everything from the counter, for when you can’t decide.</p></div></li>
        <li>${STAR}<div><h3>Celebration collections</h3><p>Trays and cakes together for weddings, Eid and the big birthdays.</p></div></li>
        <li>${STAR}<div><h3>Custom gifting</h3><p>Corporate orders, favours and anything made to measure — tell us the brief.</p></div></li>
      </ul>
      <div class="hero__ctas" style="opacity:1;transform:none"><a class="btn btn--light" href="/gifting/">Discover gifting ${ARROW}</a><a class="btn btn--line-light" href="/contact/?topic=gifting#enquiry">Custom gifting enquiry</a></div>
    </div>
  </div>
</section>

<!-- 08 HERITAGE -->
<section class="section heritage" aria-labelledby="her-title">
  <div class="heritage__big" aria-hidden="true">1994</div>
  <div class="wrap heritage__grid">
    <div class="archive" data-reveal="text">
      <figure class="a1">${media("own-shop", { sizes: "(max-width: 1024px) 80vw, 36vw" }, { reveal: false })}<figcaption>Our counter in Sharjah.</figcaption></figure>
      <figure class="a2"><div class="media"><img src="/assets/img/logo-lareen.png" width="930" height="140" alt="The LaReen Sweets logo: LS monogram, Your pastry shop" loading="lazy"></div><figcaption>Our sign: “Your pastry shop”.</figcaption></figure>
    </div>
    <div>
      ${chapter("08", "Our heritage")}
      <h2 class="h2" id="her-title" data-reveal="lines">${lines(["Since 1994.", "A tradition", "<em>worth sharing.</em>"])}</h2>
      <ol class="timeline">
        ${C.heritage.map((h) => `<li data-reveal="text"><b>${h.year}</b><h3>${h.title}</h3><p>${esc(h.text)}</p></li>`).join("")}
      </ol>
    </div>
  </div>
</section>

<!-- 09 CLOSING -->
<section class="closing on-dark" aria-labelledby="close-title">
  <div class="closing__bg" data-parallax="0.08">${photo("closing", { sizes: "100vw" })}</div>
  <div class="wrap">
    <span class="rule-orn" aria-hidden="true">${STAR}</span>
    <h2 class="h1" id="close-title" data-reveal="lines">${lines(["Your next favourite", "sweet is <em>waiting.</em>"])}</h2>
    <p class="lede" data-reveal="text">Discover something beautiful, delicious and made to be shared.</p>
    <div class="closing__ctas" data-reveal="text"><a class="btn btn--light" href="/collections/" data-track="cta_explore" data-label="Closing">Explore the collection ${ARROW}</a><a class="btn btn--line-light" href="${wa("Hello LaReen Sweets, I would like to order:")}" data-track="cta_whatsapp" data-label="Closing"${site.whatsapp ? ' target="_blank" rel="noopener"' : ""}>${waLabel}</a></div>
  </div>
</section>`;
  page("/", {
    body, hero: true, preload,
    jsonld: [{ "@type": "ItemList", name: "Signature collection", itemListElement: sig.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(p.url), name: p.name })) }],
  });
}

/* ===================================================================== */
/* COLLECTIONS                                                            */
/* ===================================================================== */
function collectionsIndex() {
  const body = `
<section class="page-hero">
  <div class="wrap collection-intro">
    <div>${crumbs([["Home", "/"], ["Collections", "/collections/"]])}<p class="eyebrow eyebrow--rule" data-reveal="text">The collections</p>
    <div style="margin-top:22px">${heading(["Every sweet", "has a <em>story.</em>"], "h1", "h1")}</div></div>
    <p class="lede muted" data-reveal="text">Arabian and Egyptian classics, celebration cakes, biscuits for guests and chocolates for gifts. ${esc(story.belief.split(". ").slice(1).join(". "))}</p>
  </div>
</section>
<section class="section--tight" style="padding-top:0">
  <div class="wrap collections-index">
    ${C.collections.map((c) => `<a class="cx" href="/collections/${c.slug}/">${colKey(c) ? media(colKey(c), { sizes: "(max-width: 760px) 92vw, 50vw", alt: "" }, { zoom: true }) : `<div class="media" style="height:100%">${colVisual(c)}</div>`}<div class="cx__body"><h2>${c.title}</h2><p>${c.line}</p><span class="ar" lang="ar">${c.ar}</span></div></a>`).join("")}
  </div>
</section>
${orderBand()}`;
  page("/collections/", { title: "Collections — Baklava, Kunafa, Basbousa, Cakes & More", description: "Explore LaReen Sweets: baklava, kunafa, basbousa, oriental sweets, cakes, biscuits, pastries and chocolates, made fresh in Sharjah.", body,
    jsonld: [crumbsLD([["Home", "/"], ["Collections", "/collections/"]])] });
}

function orderBand(text = "Order by the tray, by the box or by the kilo. We confirm the price and timing personally.") {
  return `<section class="section--tight" style="background:var(--cream)">
  <div class="wrap" style="display:flex;flex-wrap:wrap;gap:30px;justify-content:space-between;align-items:center">
    <div><p class="eyebrow eyebrow--rule">Delivery &amp; pickup</p><p class="h3" style="margin-top:14px;max-width:22em">${text}</p></div>
    <div class="hero__ctas" style="opacity:1;transform:none"><a class="btn" href="/order/">Start your order ${ARROW}</a><a class="btn btn--ghost" href="${tel(contact.phone)}">${ICON.phone} ${contact.phoneDisplay}</a></div>
  </div>
</section>`;
}

function collectionPage(c) {
  const list = products.filter((p) => p.collection === c.slug);
  const isCakes = c.slug === "cakes";
  const heroKey = isCakes ? pick("cakes-hero") : pick(c.image, ...(COL_FALLBACK[c.slug] || []).filter((k) => k !== "cakes-art"));
  const gallery = isCakes ? `
<section class="section" id="designs" aria-labelledby="designs-title" style="background:var(--blush-2)">
  <div class="wrap">
    <div class="sig__head"><div><p class="chapter"><b>${cakes.length}</b>designs from our cake book</p><h2 class="h2" id="designs-title" data-reveal="lines">${lines(["Choose a design,", "<em>make it yours.</em>"])}</h2></div>
    <p class="muted measure">Every cake below is one we have made. Add a design to your order — we will talk through size, flavour and the message on top when we confirm it.</p></div>
    <div class="filters" role="group" aria-label="Filter cake designs" data-filter-group=".cake">
      <button type="button" data-filter="all" aria-pressed="true">All designs</button>
      ${C.cakeGalleries.map((g) => `<button type="button" data-filter="${g.key}" aria-pressed="false">${g.title}</button>`).join("")}
    </div>
    <p class="small muted" style="margin:-24px 0 26px"><span data-filter-count>${cakes.length}</span> designs</p>
    <div class="cakes">${cakes.map(cakeCard).join("")}</div>
    <p class="muted" style="margin-top:40px;max-width:40em">${esc(service.custom)} <a class="link" href="/contact/?topic=cake#enquiry">Describe your cake ${ARROW}</a></p>
  </div>
</section>` : "";
  const body = `
<section class="page-hero page-hero--image">
  <div class="page-hero__bg${heroKey ? "" : " page-hero__bg--plate"}" data-parallax="0.05">${heroKey ? photo(heroKey, { eager: true, sizes: "100vw" }) : `<span class="ar" lang="ar" aria-hidden="true">${c.ar}</span>`}</div>
  <div class="wrap">
    ${crumbs([["Home", "/"], ["Collections", "/collections/"], [c.title, `/collections/${c.slug}/`]])}
    <p class="eyebrow eyebrow--rule">Collection · ${String(C.collections.indexOf(c) + 1).padStart(2, "0")}</p>
    <div style="margin-top:20px">${heading([c.title], "h1", "h1")}</div>
    <span class="page-hero__ar ar" lang="ar">${c.ar}</span>
    <p class="lede measure" style="margin-top:20px;color:rgba(250,246,246,.88)">${c.line}</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="collection-intro" style="margin-bottom:clamp(50px,7vw,90px)"><h2 class="h3" data-reveal="text">${esc(c.intro)}</h2><p class="muted" data-reveal="text">${esc(story.scratch)}</p></div>
    <div class="grid-products${list.length < 3 ? " is-flat" : ""}">${list.map((p) => pcard(p, { sizes: "(max-width: 760px) 92vw, (max-width: 1024px) 46vw, 30vw" })).join("")}</div>
  </div>
</section>
${gallery}
<section class="section--tight">
  <div class="wrap">
    <p class="eyebrow eyebrow--rule" style="margin-bottom:26px">More collections</p>
    <div class="art__list">${C.collections.filter((x) => x !== c).slice(0, 4).map((x, i) => `<div class="art__item"><a href="/collections/${x.slug}/"><span class="art__thumb" style="position:relative">${colVisual(x, "96px")}</span><span class="art__num">→</span><span class="art__title" style="font-size:clamp(1.9rem,3.4vw,3rem)">${x.title}<span class="ar" lang="ar">${x.ar}</span></span><span class="art__line">${x.line}</span><span class="art__go" aria-hidden="true">${ARROW}</span></a></div>`).join("")}</div>
  </div>
</section>
${orderBand()}`;
  const url = `/collections/${c.slug}/`;
  page(url, {
    title: `${c.title}${isCakes ? " — Celebration, Wedding & 3D Cakes" : ""} in Sharjah`,
    description: `${c.title} from LaReen Sweets, Sharjah. ${c.intro}`.slice(0, 158),
    body, og: heroKey ? `${heroKey}-${IMG.photo[heroKey].sizes[1] || IMG.photo[heroKey].sizes[0]}.webp` : "og-lareen.jpg",
    jsonld: [crumbsLD([["Home", "/"], ["Collections", "/collections/"], [c.title, url]]),
      { "@type": "CollectionPage", name: c.title, url: abs(url), mainEntity: { "@type": "ItemList", itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(p.url), name: p.name })) } }],
  });
}

function productPage(p) {
  const k = prodImg(p);
  const related = products.filter((x) => x.collection === p.collection && x !== p).concat(products.filter((x) => x.signature && x.collection !== p.collection)).slice(0, 3);
  const showGallery = p.gallery ? cakes.filter((c) => c.cat === p.gallery) : [];
  const body = `
<section class="wrap pdp">
  <div class="pdp__media">${k ? media(k, { eager: true, sizes: "(max-width: 1024px) 92vw, 54vw", alt: p.name }, { reveal: false }) : `<div class="media" style="aspect-ratio:4/5">${plate(p)}</div>`}</div>
  <div class="pdp__body">
    ${crumbs([["Home", "/"], [p.col.title, `/collections/${p.collection}/`], [p.name, p.url]])}
    <p class="eyebrow eyebrow--rule">${p.col.title}${p.seasonal ? ` · Seasonal: ${p.seasonal}` : ""}</p>
    <h1 class="h1">${esc(p.name)}</h1>
    <p class="pdp__ar ar" lang="ar">${p.ar}</p>
    <div class="pdp__price">${priceHTML(p)}</div>
    <p class="pdp__desc">${esc(p.short)}</p>
    <form data-add="${p.slug}">
      <fieldset class="field"><legend>${p.options.length > 1 ? "Choose" : "Option"}</legend><div class="swatches">${p.options.map((o, i) => `<label><input type="radio" name="option" value="${esc(o.label)}"${i === 0 ? " checked" : ""}><span>${esc(o.label)}${typeof o.price === "number" ? ` · ${o.price} AED` : ""}</span></label>`).join("")}</div></fieldset>
      <div class="field"><span id="q-${p.slug}">Quantity</span><div class="qty"><button type="button" data-step="down" aria-label="Decrease quantity">−</button><input name="quantity" type="number" min="1" max="99" value="1" inputmode="numeric" aria-labelledby="q-${p.slug}"><button type="button" data-step="up" aria-label="Increase quantity">+</button></div></div>
      <div class="buy-row"><button class="btn btn--block" type="submit">Add to order ${ARROW}</button></div>
      <p class="buy-note">Send your order on the next step by ${site.whatsapp ? "WhatsApp, " : ""}email or phone. We confirm the price and the time it will be ready.</p>
    </form>
    <div class="pdp__facts">
      <details open><summary>Fresh, never frozen</summary><div>${esc(story.belief)} ${esc(story.scratch.split(". ")[0])}.</div></details>
      <details><summary>Delivery &amp; pickup</summary><div>${esc(service.delivery)} ${esc(service.pickup)}</div></details>
      <details><summary>Ingredients &amp; allergies</summary><div>Our sweets are made with butter and cream, and many contain nuts and wheat. If you have an allergy, please call us on <a href="${tel(contact.phone)}">${contact.phoneDisplay}</a> before ordering and we will talk you through it.</div></details>
    </div>
  </div>
</section>
${showGallery.length ? `<section class="section" style="background:var(--blush-2)"><div class="wrap"><h2 class="h2" style="margin-bottom:34px">Choose a design</h2><div class="cakes">${showGallery.map(cakeCard).join("")}</div></div></section>` : ""}
<section class="section">
  <div class="wrap">
    <div class="sig__head"><h2 class="h2">You may also <em>love</em></h2><a class="link" href="/collections/${p.collection}/">All ${p.col.title.toLowerCase()} ${ARROW}</a></div>
    <div class="grid-products">${related.map((r) => pcard(r, { sizes: "(max-width: 760px) 92vw, 30vw" })).join("")}</div>
  </div>
</section>`;
  const ld = {
    "@type": "Product", name: p.name, alternateName: p.ar, description: p.short, category: p.col.title, url: abs(p.url),
    brand: { "@type": "Brand", name: site.name }, ...(k ? { image: abs(photoSrc(k, 1080)) } : {}),
    ...(priced(p) ? { offers: { "@type": "AggregateOffer", priceCurrency: "AED", lowPrice: Math.min(...p.options.map((o) => o.price).filter(Number.isFinite)), highPrice: Math.max(...p.options.map((o) => o.price).filter(Number.isFinite)), offerCount: p.options.length, seller: { "@id": abs("/#business") } } } : {}),
  };
  page(p.url, { title: `${p.name} (${p.ar})`, description: `${p.name} from LaReen Sweets, Sharjah — ${p.short}`.slice(0, 158), body,
    og: k ? `${k}-${IMG.photo[k].sizes[1] || IMG.photo[k].sizes[0]}.webp` : "og-lareen.jpg",
    jsonld: [ld, crumbsLD([["Home", "/"], [p.col.title, `/collections/${p.collection}/`], [p.name, p.url]])] });
}

/* ===================================================================== */
/* STORY, GIFTING, CONTACT, ORDER, SEARCH, CREDITS                        */
/* ===================================================================== */
function storyPage() {
  const body = `
<section class="page-hero page-hero--image">
  <div class="page-hero__bg" data-parallax="0.05">${photo(pick("story-hero", "closing"), { eager: true, sizes: "100vw" })}</div>
  <div class="wrap">${crumbs([["Home", "/"], ["Our Story", "/our-story/"]])}<p class="eyebrow eyebrow--rule">Our story · Since ${site.since}</p><div style="margin-top:20px">${heading(["Made with tradition.", "<em>Shared with love.</em>"], "h1", "h1")}</div><span class="page-hero__ar ar" lang="ar">كل حلوى لها حكاية</span></div>
</section>
<section class="section">
  <div class="wrap story">
    <div class="story__text">
      ${chapter("I", "What we believe")}
      <p class="h3" data-reveal="text">${esc(story.belief)}</p>
      <p class="lede muted drop" style="margin-top:30px" data-reveal="text">${esc(story.scratch)}</p>
      <blockquote class="quote" data-reveal="text">“${esc(story.invite)}”<cite>LaReen Sweets</cite></blockquote>
    </div>
    <div class="story__media">${media(pick("baklava-mixed", "baklava-pistachio"), { sizes: "(max-width: 1024px) 92vw, 46vw" }, { cls: "media--main" })}</div>
  </div>
</section>
<section class="section heritage">
  <div class="heritage__big" aria-hidden="true">1994</div>
  <div class="wrap heritage__grid">
    <div>${chapter("II", "Our heritage")}<h2 class="h2" data-reveal="lines">${lines(["Since 1994.", "A tradition", "<em>worth sharing.</em>"])}</h2>
      <p class="muted measure" style="margin-top:24px" data-reveal="text">We would rather tell you what we know than what sounds good. These are the things that have been true at LaReen from the first day.</p></div>
    <ol class="timeline">${C.heritage.map((h) => `<li data-reveal="text"><b>${h.year}</b><h3>${h.title}</h3><p>${esc(h.text)}</p></li>`).join("")}</ol>
  </div>
</section>
<section class="section">
  <div class="wrap">
    ${chapter("III", "From our counter")}
    <h2 class="h2" style="margin-bottom:40px" data-reveal="lines">${lines(["What you’ll find", "<em>every day.</em>"])}</h2>
    <div class="info-cards">
      <div>${STAR}<h3>Arabian sweets</h3><p>Kol w shkor, esh el bulbul, baklava with nuts and baklava with cashew.</p></div>
      <div>${STAR}<h3>Egyptian classics</h3><p>Basbousa, kunafa, basma — and halawet el mouled every Rabi’ al-Awwal.</p></div>
      <div>${STAR}<h3>Biscuits &amp; pastries</h3><p>Petits fours, ghorayeba, ma’amoul, nashader biscuits, date bracelets, kaab ghazal, croissants and pies.</p></div>
      <div>${STAR}<h3>Cakes</h3><p>Dessert cakes, English cake, and cakes designed for weddings, birthdays and every celebration.</p></div>
      <div>${STAR}<h3>Made to order</h3><p>${esc(service.custom)}</p></div>
      <div>${STAR}<h3>To your door</h3><p>${esc(service.delivery)} ${esc(service.pickup)}</p></div>
    </div>
  </div>
</section>
${orderBand("Come by the shop on Jamal Abdul Nasser Street, or let us bring the sweets to you.")}`;
  page("/our-story/", { title: "Our Story — Sweets Baked Fresh in Sharjah since 1994", description: `${story.belief} ${story.scratch}`.slice(0, 158), body,
    jsonld: [crumbsLD([["Home", "/"], ["Our Story", "/our-story/"]]), { "@type": "AboutPage", url: abs("/our-story/"), about: { "@id": abs("/#business") } }] });
}

function giftingPage() {
  const gifts = products.filter((p) => ["premium-chocolate-boxes", "mixed-baklava", "maamoul", "petits-fours", "pistachio-baklava", "mawlid-sweets"].includes(p.slug));
  const body = `
<section class="page-hero page-hero--image">
  <div class="page-hero__bg" data-parallax="0.05">${photo(pick("kunafa-box", "baklava-pistachio"), { eager: true, sizes: "100vw" })}</div>
  <div class="wrap">${crumbs([["Home", "/"], ["Gifting", "/gifting/"]])}<p class="eyebrow eyebrow--rule">The gift of sweetness</p><div style="margin-top:20px">${heading(["Some gifts are meant", "to be <em>shared.</em>"], "h1", "h1")}</div><span class="page-hero__ar ar" lang="ar">هدية من القلب</span></div>
</section>
<section class="section">
  <div class="wrap">
    <div class="collection-intro" style="margin-bottom:60px"><h2 class="h3" data-reveal="text">In our part of the world, nobody arrives empty-handed. A box of sweets says congratulations, thank you, welcome home and Eid Mubarak — often all at once.</h2><p class="muted" data-reveal="text">Choose a box below for a visit, or tell us about a bigger occasion — corporate gifts, wedding favours, Ramadan and Eid orders — and we will prepare it with you.</p></div>
    <div class="grid-products">${gifts.map((p) => pcard(p, { sizes: "(max-width: 760px) 92vw, 30vw" })).join("")}</div>
  </div>
</section>
<section class="section gift on-dark" id="custom">
  <div class="wrap gift__grid">
    <div class="gift__collage">${media(pick("kunafa-box-mixed", "closing"), { sizes: "(max-width: 1024px) 70vw, 34vw" }, { cls: "g1" })}${media(pick("chocolates-rows", "own-mawlid-boxes"), { sizes: "22vw" }, { cls: "g2" })}${media(pick("maamoul-dish", "baklava-single"), { sizes: "180px" }, { cls: "g3" })}</div>
    <div>
      ${chapter("✦", "Custom & corporate gifting")}
      <h2 class="h2" data-reveal="lines">${lines(["Tell us who it’s for.", "<em>We’ll do the rest.</em>"])}</h2>
      <ul class="gift__list">
        <li>${STAR}<div><h3>Corporate gifts</h3><p>For clients, partners and teams — any quantity, with your timing.</p></div></li>
        <li>${STAR}<div><h3>Weddings &amp; engagements</h3><p>Trays for the guests and boxes to take home.</p></div></li>
        <li>${STAR}<div><h3>Ramadan &amp; Eid</h3><p>Order early for iftar gatherings and Eid visits.</p></div></li>
      </ul>
      <div class="hero__ctas" style="opacity:1;transform:none"><a class="btn btn--light" href="/contact/?topic=gifting#enquiry">Send a gifting enquiry ${ARROW}</a><a class="btn btn--line-light" href="${tel(contact.phone)}">${ICON.phone} ${contact.phoneDisplay}</a></div>
    </div>
  </div>
</section>`;
  page("/gifting/", { title: "Gifting — Sweet Boxes, Chocolates & Corporate Gifts in Sharjah", description: "Gift boxes of baklava, ma’amoul, petits fours and chocolates from LaReen Sweets, plus custom and corporate gifting for weddings, Ramadan and Eid.", body,
    jsonld: [crumbsLD([["Home", "/"], ["Gifting", "/gifting/"]])] });
}

function contactPage() {
  const hours = SHOP.hours.length ? `<ul>${SHOP.hours.map(([d, h]) => `<li>${d}: ${h}</li>`).join("")}</ul>` : `<p>Please call us for today’s opening hours.</p>`;
  const body = `
<section class="page-hero">
  <div class="wrap collection-intro">
    <div>${crumbs([["Home", "/"], ["Contact", "/contact/"]])}<p class="eyebrow eyebrow--rule" data-reveal="text">Contact · Visit · Order</p>
    <div style="margin-top:22px">${heading(["Come by,", "or let us <em>come to you.</em>"], "h1", "h1")}</div></div>
    <p class="lede muted" data-reveal="text">${esc(service.custom)}</p>
  </div>
</section>
<section class="section--tight" style="padding-top:0">
  <div class="wrap info-cards">
    <div>${STAR}<h3>The shop</h3><p>${esc(SHOP.street)}<br>${SHOP.city}, ${SHOP.country}<br>${SHOP.poBox}</p><p style="margin-top:12px"><a href="${SHOP.maps}" target="_blank" rel="noopener">Open in maps</a></p></div>
    <div>${STAR}<h3>Call or write</h3><p>Tel <a href="${tel(contact.phone)}">${contact.phoneDisplay}</a><br>Fax ${contact.fax.replace("+971 ", "0")}<br><a href="mailto:${contact.email}">${contact.email}</a>${site.whatsapp ? `<br><a href="${wa("Hello LaReen Sweets")}" target="_blank" rel="noopener">WhatsApp</a>` : ""}</p></div>
    <div>${STAR}<h3>Opening hours</h3>${hours}</div>
    <div>${STAR}<h3>Delivery</h3><p>${esc(service.delivery)} Tell us the address and the time when you order, and we will confirm.</p></div>
    <div>${STAR}<h3>Pickup</h3><p>${esc(service.pickup)}</p></div>
    <div>${STAR}<h3>Special orders</h3><p>Wedding cakes, celebration trays and corporate gifts are best ordered a few days ahead — call us to check the date.</p></div>
  </div>
</section>
<section class="section" id="enquiry" style="background:var(--cream)">
  <div class="wrap order-grid">
    <div>${chapter("✉", "Write to us")}<h2 class="h2" data-reveal="lines">${lines(["Send us", "<em>a message.</em>"])}</h2>
      <p class="muted measure" style="margin-top:22px">Questions, cake ideas, gifting briefs or feedback — we read every message and reply by phone or email.</p></div>
    <form class="form" data-contact action="${site.contactEndpoint}" method="post">
      <label class="input"><span>Full name *</span><input name="name" autocomplete="name" required></label>
      <label class="input"><span>Contact number *</span><input name="phone" type="tel" autocomplete="tel" required></label>
      <label class="input full"><span>Email address *</span><input name="email" type="email" autocomplete="email" required></label>
      <label class="input full"><span>Message *</span><textarea name="message" rows="5" required></textarea></label>
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <div class="full form__send"><button class="btn" type="submit" name="B1" value="Submit">Send message ${ARROW}</button><a class="btn btn--ghost" href="mailto:${contact.email}">Or email us</a></div>
      <p class="full form-note">Sent securely to the LaReen team through our existing contact form.</p>
    </form>
  </div>
</section>`;
  page("/contact/", { title: "Contact, Delivery & Pickup — Jamal Abdul Nasser St, Sharjah", description: `Visit LaReen Sweets on ${SHOP.street}, Sharjah, call ${contact.phoneDisplay} or email ${contact.email}. Delivery across Sharjah and pickup from the shop.`, body,
    jsonld: [crumbsLD([["Home", "/"], ["Contact", "/contact/"]]), { "@type": "ContactPage", url: abs("/contact/"), about: { "@id": abs("/#business") } }] });
}

function orderPage() {
  const body = `
<section class="page-hero" style="padding-bottom:40px">
  <div class="wrap">${crumbs([["Home", "/"], ["Your order", "/order/"]])}<p class="eyebrow eyebrow--rule">Your order</p><div style="margin-top:22px">${heading(["Almost ready", "to be <em>shared.</em>"], "h1", "h1")}</div></div>
</section>
<section class="section--tight" style="padding-top:0">
  <div class="wrap order-grid">
    <aside class="order-summary">
      <h2>Your sweets</h2>
      <p class="small muted">Prices are confirmed by our team when you send the order.</p>
      <div data-bag-items></div>
      <div data-bag-has hidden style="display:flex;justify-content:space-between;padding-top:16px;border-top:1px solid var(--line);margin-top:8px"><span class="small">Total</span><span class="price" data-bag-total></span></div>
      <p style="margin-top:18px"><a class="link" href="/collections/">Add more sweets ${ARROW}</a></p>
    </aside>
    <form class="form" data-order novalidate>
      <fieldset class="full" style="border:0;padding:0;margin:0"><legend class="input" style="margin-bottom:10px"><span>How would you like it?</span></legend>
        <div class="seg"><label><input type="radio" name="fulfilment" value="delivery" checked><span><b>Delivery</b><small>${esc(service.delivery)}</small></span></label><label><input type="radio" name="fulfilment" value="pickup"><span><b>Pickup</b><small>From our shop on ${esc(SHOP.street)}</small></span></label></div></fieldset>
      <label class="input"><span>Your name *</span><input name="name" autocomplete="name" required></label>
      <label class="input"><span>Mobile number *</span><input name="phone" type="tel" autocomplete="tel" required></label>
      <label class="input full" data-when="delivery"><span>Delivery address in Sharjah</span><input name="address" autocomplete="street-address" placeholder="Area, street, building"></label>
      <label class="input"><span>Date</span><input name="date" type="date"></label>
      <label class="input"><span>Preferred time</span><input name="time" type="time"></label>
      <label class="input full"><span>Occasion</span><select name="occasion"><option value="">—</option>${C.occasions.map((o) => `<option>${o.title}</option>`).join("")}</select></label>
      <label class="input full"><span>Notes — size, message on the cake, anything else</span><textarea name="details" rows="4"></textarea></label>
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <div class="full form__send">
        ${site.whatsapp ? `<button class="btn" type="submit" value="whatsapp">Send on WhatsApp ${ARROW}</button>` : ""}
        <button class="btn${site.whatsapp ? " btn--ghost" : ""}" type="submit" value="email">Send by email ${ARROW}</button>
        <button class="btn btn--ghost" type="submit" value="phone">${ICON.phone} Call to order</button>
      </div>
      <p class="full form-note">Your order opens in ${site.whatsapp ? "WhatsApp or " : ""}your email app, ready to send to LaReen — nothing is charged online. We reply to confirm the price, the date and the time.</p>
      <p class="full form-status" data-order-status tabindex="-1" hidden></p>
    </form>
  </div>
</section>`;
  page("/order/", { title: "Your Order", description: "Review your LaReen Sweets order and send it for delivery in Sharjah or pickup from our shop.", body, noindex: true });
}

function searchPage() {
  const body = `<section class="page-hero"><div class="wrap"><p class="eyebrow eyebrow--rule">Search</p><form action="/search/" style="margin-top:26px" role="search"><label class="search__field" style="display:flex"><span class="sr-only">Search</span><input name="q" type="search" placeholder="Baklava, kunafa, LS 600…" style="flex:1"></label><button class="btn" style="margin-top:20px">Search ${ARROW}</button></form></div></section>`;
  page("/search/", { title: "Search", body, noindex: true });
}

function creditsPage() {
  const rows = Object.entries(PHOTOS).filter(([k]) => has(k)).map(([k, p]) => p.source === "lareen"
    ? `<li><b>${esc(p.alt || k)}</b> — LaReen Sweets</li>`
    : `<li><b>${esc(p.alt || k)}</b> — ${esc(p.author)}, <a href="https://commons.wikimedia.org/wiki/${encodeURIComponent(p.file.replace(/ /g, "_"))}" rel="noopener">${esc(p.file.replace("File:", ""))}</a>, ${esc(p.license)}${p.edits ? ` (${p.edits})` : ""}</li>`).join("");
  const body = `<section class="page-hero"><div class="wrap">${crumbs([["Home", "/"], ["Credits", "/credits/"]])}<h1 class="h1">Photography credits</h1><p class="lede muted measure" style="margin-top:20px">Cake designs and shop photographs are LaReen Sweets’ own. Editorial photographs are used under the Creative Commons licences listed, via Wikimedia Commons.</p></div></section><section class="section--tight" style="padding-top:0"><div class="wrap"><ul class="credits">${rows}</ul></div></section>`;
  page("/credits/", { title: "Photography credits", body });
}

function notFound() {
  const body = `<section class="page-hero" style="min-height:70vh"><div class="wrap"><p class="eyebrow eyebrow--rule">404</p><div style="margin-top:22px">${heading(["This tray", "is <em>empty.</em>"], "h1", "h1")}</div><p class="lede muted" style="margin:24px 0 34px">The page you are looking for has moved or no longer exists.</p><div class="hero__ctas" style="opacity:1;transform:none"><a class="btn" href="/">Back home ${ARROW}</a><a class="btn btn--ghost" href="/collections/">See the collections</a></div></div></section>`;
  write("/404.html", layout({ title: "Page not found", body, path: "/404.html", noindex: true }));
}

/* ===================================================================== */
/* BUILD                                                                  */
/* ===================================================================== */
fs.mkdirSync(path.join(OUT, "assets/css"), { recursive: true });
fs.mkdirSync(path.join(OUT, "assets/js"), { recursive: true });
fs.copyFileSync(path.join(ROOT, "src/css/main.css"), path.join(OUT, "assets/css/main.css"));
fs.copyFileSync(path.join(ROOT, "src/js/main.js"), path.join(OUT, "assets/js/main.js"));
fs.writeFileSync(path.join(OUT, "assets/img/favicon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#6f3f52"/><circle cx="50" cy="50" r="43" fill="none" stroke="#d581ab" stroke-width="4"/><path d="${scallop(50, 50, 34, 16, 7)}" fill="none" stroke="#faf6f6" stroke-width="1.6"/><text x="50" y="62" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="32" fill="#faf6f6">LS</text></svg>`);

home();
collectionsIndex();
C.collections.forEach(collectionPage);
products.forEach(productPage);
storyPage();
giftingPage();
contactPage();
orderPage();
searchPage();
creditsPage();
notFound();

// search index
const index = [
  ...C.collections.map((c) => ({ t: c.title, s: c.line, ar: c.ar, u: `/collections/${c.slug}/`, i: colKey(c) ? photoSrc(colKey(c), 300) : "", k: "collection " + c.intro })),
  ...products.map((p) => ({ t: p.name, s: p.col.title, ar: p.ar, u: p.url, i: prodImg(p) ? photoSrc(prodImg(p), 300) : "", k: p.short + " " + p.slug })),
  ...cakes.map((c) => ({ t: `Design ${c.code}`, s: cakeTitle[c.cat], u: `/collections/cakes/#${c.cat}`, i: cakeSrc(c.key), c: 1, k: `${c.code.replace(" ", "")} ${c.code} cake ${c.cat}` })),
  { t: "Our story", s: `Since ${site.since}`, u: "/our-story/", k: "about history heritage 1994" },
  { t: "Gifting", s: "Boxes, corporate gifts", u: "/gifting/", k: "gift box corporate eid ramadan wedding favours" },
  { t: "Contact, delivery & pickup", s: SHOP.street, u: "/contact/", k: "address phone email hours delivery pickup map location" },
];
fs.writeFileSync(path.join(OUT, "search-index.json"), JSON.stringify(index));

fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${abs(p)}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /order/\nDisallow: /search/\n\nSitemap: ${abs("/sitemap.xml")}\n`);
fs.writeFileSync(path.join(OUT, "site.webmanifest"), JSON.stringify({ name: site.name, short_name: site.short, start_url: "/", display: "standalone", background_color: "#faf6f6", theme_color: "#6f3f52", icons: [{ src: "/assets/img/apple-touch-icon.png", sizes: "180x180", type: "image/png" }, { src: "/assets/img/icon-512.png", sizes: "512x512", type: "image/png" }] }, null, 1));

// 301s from the 2012 site (lareensweets.com/lareensweets/*.htm) to the new URLs
const R = [
  ["/lareensweets", "/"], ["/lareensweets/", "/"], ["/lareensweets/index.html", "/"], ["/lareensweets/index.htm", "/"],
  ["/lareensweets/About.htm", "/our-story/"], ["/lareensweets/Contact.htm", "/contact/"], ["/lareensweets/sweets.htm", "/collections/oriental-sweets/mawlid-sweets/"],
  ["/lareensweets/3d-Cakes.htm", "/collections/cakes/#sculpted"], ["/lareensweets/Heart-Cakes.htm", "/collections/cakes/#heart"],
  ["/lareensweets/Dessert-Cakes.htm", "/collections/cakes/#dessert"], ["/lareensweets/Picture-Cakes.htm", "/collections/cakes/#celebration"],
  ["/lareensweets/Shape-Cakes.htm", "/collections/cakes/#celebration"], ["/lareensweets/Toys-Cakes.htm", "/collections/cakes/#celebration"],
  ["/lareensweets/Wedding-Cakes.htm", "/collections/cakes/#wedding"], ["/lareensweets/Feedback.htm", "/contact/#enquiry"],
  ["/cakes/", "/collections/cakes/"], ["/cakes", "/collections/cakes/"], ["/about/", "/our-story/"],
];
fs.writeFileSync(path.join(OUT, "_redirects"), "# Netlify / Cloudflare Pages syntax. The legacy contact handler stays on the origin:\n# /lareensweets/contactformprocess.php must keep working.\n" + R.map(([a, b]) => `${a}  ${b}  301`).join("\n") + "\n/*  /404.html  404\n");
console.log(`Built ${pages.length} indexable pages + order, search, 404 → ${path.relative(process.cwd(), OUT) || "."}`);
