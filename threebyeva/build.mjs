// Three by Eva — static site generator (no dependencies).
// node build.mjs  ->  writes the site into ./site
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadContent, loadCatalog } from "./tools/wp-source.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, "site");
const IMG = JSON.parse(fs.readFileSync(path.join(ROOT, "data/images.json"), "utf8"));
// Content: the WordPress dashboard when WP_URL is set, otherwise the bundled files.
const C = await loadContent();
const { catalog: RAW, source: CATALOG_SOURCE } = await loadCatalog(ROOT);
const REMOTE_META = Object.assign({}, ...RAW.map((p) => p.imageMeta || {}));
const { site, contact, locations } = C;
const ASSET_V = Date.now().toString(36);

/* ---------- helpers ------------------------------------------------------ */
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmt = (n) => new Intl.NumberFormat("en-AE", { maximumFractionDigits: 2 }).format(n);
const aed = (n) => `${fmt(n)}<small>AED</small>`;
const abs = (p) => site.origin + p;
const commerce = (p) => (/^https?:\/\//.test(p || "") ? p : site.commerceOrigin + (p || "/"));
const wa = (num, text) => `https://wa.me/${num}${text ? "?text=" + encodeURIComponent(text) : ""}`;
const tel = (p) => "tel:" + p.replace(/[^+\d]/g, "");
const SMALL = new Set(["x", "and", "&", "of", "with"]);
const titleCase = (s) => s.replace(/\u2060|\u00a0/g, "").trim().toLowerCase()
  .split(/(\s+)/).map((w, i) => (/^\s+$/.test(w) || (i && SMALL.has(w)) ? w : w.replace(/^([^a-z]*)([a-z])/, (m, a, b) => a + b.toUpperCase()))).join("")
  .replace(/'/g, "’");
const ARROW = `<svg class="arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M0 6h22M17 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`;
const lines = (arr, d = 0) => arr.map((l, i) => `<span class="line"><span style="--i:${i}">${l}</span></span>`).join("");
const revealLines = (arr, tag = "h2", cls = "h2", d = 0) => `<${tag} class="${cls}" data-reveal="lines" style="--d:${d}s">${lines(arr)}</${tag}>`;

/** A photo is either a local editorial key or a WordPress media object ({ remote, src, srcset, width, height, alt }). */
function imgRef(key) {
  if (key && typeof key === "object") {
    return { src: key.src, largest: key.src, srcset: key.srcset || `${key.src} ${key.width || 1600}w`, w: key.width || 1600, h: key.height || 1000, alt: key.alt || "" };
  }
  const m = IMG.editorial[key];
  if (!m) throw new Error("Unknown image " + key);
  const max = m.sizes[m.sizes.length - 1];
  const mid = m.sizes.find((w) => w >= 1280) || max;
  return { src: `/assets/img/${key}-${mid}.webp`, largest: `/assets/img/${key}-${max}.webp`, srcset: m.sizes.map((w) => `/assets/img/${key}-${w}.webp ${w}w`).join(", "), w: m.w, h: m.h, alt: "" };
}
const absImg = (key) => { const r = imgRef(key); return /^https?:/.test(r.src) ? r.src : abs(r.src); };

/** Responsive <img> from an editorial key or a WordPress media object. */
function img(key, { alt = "", sizes = "100vw", eager = false, cls = "", focus = "" } = {}) {
  const r = imgRef(key);
  return `<img src="${r.src}" srcset="${r.srcset}" sizes="${sizes}" width="${r.w}" height="${r.h}" alt="${esc(alt || r.alt)}"${cls ? ` class="${cls}"` : ""}${focus ? ` style="object-position:${focus}"` : ""} ${eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'}>`;
}
const srcsetOf = (key) => imgRef(key).srcset;
const media = (key, opts = {}, { ratio = "", reveal = true, parallax = 0, cap = "", zoom = false } = {}) =>
  `<figure class="media ${ratio ? "media--" + ratio : ""}${zoom ? " zoom" : ""}" style="margin:0"${reveal ? ' data-reveal="media"' : ""}${parallax ? ` data-parallax="${parallax}"` : ""}>${img(key, opts)}</figure>${cap ? `<p class="caption">${cap}</p>` : ""}`;

/** Product images */
const pimg = (url) => IMG.product[url.split("/uploads/")[1]];
function productImg(url, { alt = "", sizes = "(max-width: 900px) 50vw, 25vw", eager = false } = {}) {
  const m = pimg(url);
  if (!m) {
    // A product added in WooCommerce after the last image run: use WordPress's own sizes.
    const meta = REMOTE_META[url] || {};
    return `<img src="${url}"${meta.srcset ? ` srcset="${meta.srcset}" sizes="${sizes}"` : ""} width="800" height="1000" alt="${esc(alt)}" ${eager ? 'decoding="async"' : 'loading="lazy" decoding="async"'}>`;
  }
  const srcset = m.sizes.map((w) => `/assets/img/${m.key}-${w}.webp ${w}w`).join(", ");
  return `<img src="/assets/img/${m.key}-${m.sizes[0]}.webp" srcset="${srcset}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}" ${eager ? 'decoding="async"' : 'loading="lazy" decoding="async"'}>`;
}

/* ---------- catalogue ---------------------------------------------------- */
const catOrder = C.categories.map((c) => c.slug);
const products = RAW.filter((p) => !C.hiddenProducts.includes(p.id) && p.images.length)
  .map((p, i) => {
    const cat = C.categories.find((c) => c.slug === p.category_slug);
    const prices = p.variations.length ? p.variations.map((v) => v.price) : [p.price];
    const min = Math.min(...prices), max = Math.max(...prices);
    const name = titleCase(p.name);
    const pathName = new URL(p.permalink).pathname;
    return {
      ...p, name, order: i, cat, path: pathName, min, max, varies: min !== max,
      variations: p.variations.map((v) => ({ ...v, label: titleCase(v.label) })),
      // Bundles (the hamper) are composed on the existing WooCommerce page.
      bundle: p.type === "woosb",
    };
  })
  .sort((a, b) => catOrder.indexOf(a.category_slug) - catOrder.indexOf(b.category_slug));
const byId = Object.fromEntries(products.map((p) => [p.id, p]));
const priceHtml = (p) => (p.varies ? `<span class="muted small">From </span>${aed(p.min)}` : aed(p.min));
const ctaLabel = (p) => (p.bundle ? "Build your hamper" : site.storeStatus === "live" ? "Add to cart" : "Order on WhatsApp");

function catalogJson(list) {
  const o = {};
  for (const p of list) {
    const m = pimg(p.images[0]);
    o[p.id] = {
      id: p.id, name: p.name, url: abs(p.path), category: p.cat.title, short: p.short || p.description.slice(0, 220),
      price: p.min, priceHtml: priceHtml(p), purchasable: p.purchasable && p.in_stock && !p.bundle,
      variations: p.variations.map((v) => ({ id: v.id, label: v.label, value: v.value, price: v.price, inStock: v.in_stock })),
      variesInPrice: p.varies, attrKey: p.attribute?.key || "", attrLabel: titleCase(p.attribute?.name || ""),
      img: m ? `/assets/img/${m.key}-${m.sizes[m.sizes.length - 1]}.webp` : (p.images[0] || ""),
      srcset: m ? m.sizes.map((w) => `/assets/img/${m.key}-${w}.webp ${w}w`).join(", ") : (REMOTE_META[p.images[0]]?.srcset || ""),
      alt: p.name, cta: ctaLabel(p),
    };
  }
  return `<script type="application/json" id="catalog-data">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
}

/* ---------- chrome ------------------------------------------------------- */
const NAV = {
  left: [["Our Story", "/our-story/"], ["Restaurant", "/restaurant/", "mega-restaurant"], ["Menu", "/menu/"]],
  right: [["Masterclass", "/the-masterclass-edition/"], ["Online Store", "/shop/", "mega-store"]],
};
function header(current) {
  const item = ([label, href, mega]) => mega
    ? `<button class="nav__trigger" type="button" aria-expanded="false" aria-controls="${mega}">${label}</button>`
    : `<a href="${href}"${current.startsWith(href) && href !== "/" ? ' aria-current="page"' : ""}>${label}</a>`;
  const feat = (key, label, href) => `<a href="${href}"><figure class="media zoom" style="margin:0">${img(key, { sizes: "220px" })}</figure><span>${label}</span></a>`;
  return `
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap site-header__inner">
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="drawer" aria-label="Open menu"><span></span><span></span></button>
    <nav class="nav" aria-label="Primary">${NAV.left.map(item).join("")}</nav>
    <a class="brand" href="/" aria-label="Three by Eva, home"><span class="brand__mark" aria-hidden="true"></span></a>
    <nav class="nav nav--right" aria-label="Secondary">${NAV.right.map(item).join("")}<a class="btn" href="/restaurant/#visit" data-track="cta_reserve" data-label="Header reserve">Reserve</a></nav>
    <a class="header-bag nav" href="/restaurant/#visit" aria-label="Visit and reserve" style="display:none"></a>
  </div>
  <div class="mega" id="mega-restaurant">
    <div class="wrap mega__inner">
      <div class="mega__col"><h3>Dine with us</h3><ul><li><a href="/restaurant/">The villa, Jumeirah</a></li><li><a href="/time-out-market/">Time Out Market</a></li><li><a href="/keanus/">Keanu’s</a></li></ul></div>
      <div class="mega__col"><h3>At the table</h3><ul><li><a href="/menu/">The menu</a></li><li><a href="/menu/#signatures">Signature dishes</a></li><li><a href="/gatherings/">Catering &amp; gatherings</a></li></ul></div>
      <div class="mega__col"><h3>Visit</h3><ul><li><a href="/restaurant/#visit">Reserve a table</a></li><li><a href="/contact/">Contact</a></li><li><a href="/press/">Journal &amp; press</a></li></ul></div>
      <div class="mega__feature">${feat("villa-dining", "The villa", "/restaurant/")}${feat("tom-spread", "Time Out Market", "/time-out-market/")}</div>
    </div>
  </div>
  <div class="mega" id="mega-store">
    <div class="wrap mega__inner">
      <div class="mega__col"><h3>From the oven</h3><ul>${C.categories.slice(0, 3).map((c) => `<li><a href="/${c.slug}/">${c.title}</a></li>`).join("")}</ul></div>
      <div class="mega__col"><h3>The pantry</h3><ul>${C.categories.slice(3).map((c) => `<li><a href="/${c.slug}/">${c.title}</a></li>`).join("")}</ul></div>
      <div class="mega__col"><h3>The store</h3><ul><li><a href="/shop/">Everything</a></li><li><a href="/gatherings/#boxes">Boxes to share</a></li><li><a href="${commerce("/my-account/")}">My account</a></li></ul></div>
      <div class="mega__feature">${feat("sourdough-loaves-table", "Sourdough", "/evas-bakery/")}${feat("mamoul-gift-box", "Ma’moul", "/homemade-mamoul/")}</div>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" aria-label="Menu">
  <ul class="drawer__nav js-stagger">
    <li style="--i:0"><a href="/our-story/">Our Story <small>01</small></a></li>
    <li style="--i:1"><details><summary>Restaurant</summary><ul class="drawer__sub"><li><a href="/restaurant/">The villa, Jumeirah</a></li><li><a href="/time-out-market/">Time Out Market</a></li><li><a href="/gatherings/">Catering &amp; gatherings</a></li><li><a href="/keanus/">Keanu’s</a></li></ul></details></li>
    <li style="--i:2"><a href="/menu/">Menu <small>03</small></a></li>
    <li style="--i:3"><a href="/the-masterclass-edition/">Masterclass <small>04</small></a></li>
    <li style="--i:4"><details><summary>Online Store</summary><ul class="drawer__sub"><li><a href="/shop/">Everything</a></li>${C.categories.map((c) => `<li><a href="/${c.slug}/">${c.title}</a></li>`).join("")}</ul></details></li>
    <li style="--i:5"><a href="/press/">Journal <small>06</small></a></li>
    <li style="--i:6"><a href="/contact/">Contact <small>07</small></a></li>
  </ul>
  <div class="drawer__foot">
    <a class="btn" href="/restaurant/#visit" data-track="cta_reserve" data-label="Drawer reserve">Reserve a table</a>
    <a class="btn btn--ghost" href="${wa(contact.general.whatsapp)}" data-track="cta_whatsapp">WhatsApp us</a>
  </div>
</div>`;
}

function footer() {
  return `
<footer class="site-footer on-dark">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-sign"><span class="brand__mark" aria-hidden="true"></span><p>There’s always room at our table.</p></div>
      <div class="footer-col"><h2>Visit</h2><ul><li><a href="/restaurant/">The villa</a></li><li><a href="/time-out-market/">Time Out Market</a></li><li><a href="/menu/">Menu</a></li><li><a href="/restaurant/#visit">Reserve</a></li></ul></div>
      <div class="footer-col"><h2>Discover</h2><ul><li><a href="/our-story/">Our story</a></li><li><a href="/the-masterclass-edition/">Masterclass</a></li><li><a href="/gatherings/">Catering</a></li><li><a href="/press/">Journal</a></li></ul></div>
      <div class="footer-col"><h2>Store</h2><ul><li><a href="/shop/">Everything</a></li><li><a href="/evas-bakery/">Sourdough</a></li><li><a href="/homemade-mamoul/">Ma’moul</a></li><li><a href="/pantry/">Pantry</a></li></ul></div>
      <div class="footer-col footer-col--wide"><h2>Say hello</h2><ul>
        <li><a href="mailto:${contact.general.email}">${contact.general.email}</a></li>
        <li><a href="${tel(contact.general.phones[0])}">${contact.general.phones[0]}</a></li>
        <li><a href="${wa(contact.general.whatsapp)}" data-track="cta_whatsapp">WhatsApp ${contact.general.phones[1]}</a></li>
        <li><a href="${site.instagram}" rel="noopener" target="_blank">Instagram @threebyeva</a></li>
        <li class="small" style="opacity:.75;margin-top:6px">${esc(locations[0].address)}</li></ul></div>
    </div>
    <div class="footer-women" aria-hidden="true"></div>
    <div class="footer-bottom"><span>© <span data-year>2026</span> Three by Eva. Let the story unfold.</span>
      <ul><li><a href="${commerce("/cookie-policy/")}">Cookie policy</a></li><li><a href="${commerce("/legal-notices/")}">Legal notices</a></li><li><a href="/contact/">Contact</a></li></ul></div>
  </div>
</footer>
<div class="dock" aria-label="Quick actions"><a href="/restaurant/#visit" data-track="cta_reserve" data-label="Dock reserve">Reserve</a><a href="/shop/" data-track="cta_shop" data-label="Dock shop">Order</a></div>`;
}

const ORG = {
  "@type": "Organization", "@id": abs("/#org"), name: site.name, url: abs("/"), logo: abs("/assets/img/logo-three.png"),
  sameAs: [site.instagram], email: contact.general.email, telephone: contact.general.phones[0],
  founder: C.founders.map((f) => ({ "@type": "Person", name: f.name })),
};

function layout({ title, description = site.description, path: p, body, hero = false, jsonld = [], og = "og-three-by-eva.jpg", catalog = "", preload = "" }) {
  const fullTitle = title ? `${title} — ${site.name}` : `${site.name} — Let the story unfold`;
  const analytics = [
    site.ga4 && `<script async src="https://www.googletagmanager.com/gtag/js?id=${site.ga4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${site.ga4}');</script>`,
    site.metaPixel && `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${site.metaPixel}');fbq('track','PageView');</script>`,
  ].filter(Boolean).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(p)}">
<meta name="theme-color" content="#343C2B">
<meta property="og:type" content="website"><meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(p)}"><meta property="og:image" content="${abs("/assets/img/" + og)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400..500&family=Instrument+Sans:wght@400;500;600&family=Homemade+Apple&display=swap">
${preload}
<link rel="stylesheet" href="/assets/css/main.css?v=${ASSET_V}">
<script>document.documentElement.classList.add('js');window.TBE=${JSON.stringify({ storeStatus: site.storeStatus, commerceOrigin: site.commerceOrigin, whatsapp: contact.general.whatsapp, liveStore: process.env.LIVE_STORE === "off" ? "" : site.commerceOrigin })};</script>
${jsonld.length ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": [ORG, ...jsonld] }).replace(/</g, "\\u003c")}</script>` : `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...ORG })}</script>`}
${analytics}
<script defer src="/assets/js/main.js?v=${ASSET_V}"></script>
</head>
<body class="${hero ? "has-hero" : ""}">
${header(p)}
<main id="main">
${body}
</main>
${footer()}
${catalog}
</body>
</html>`;
}

function write(p, html) {
  const file = p.includes(".") || p.startsWith("/_") ? path.join(OUT, p) : path.join(OUT, p, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}
const pages = [];
const page = (p, opts) => { pages.push(p); write(p, layout({ ...opts, path: p })); };

const pageHero = ({ eyebrow, title, lede = "", crumbs = [], image = "", focus = "" }) => image ? `
<section class="page-hero page-hero--image">
  <div class="page-hero__bg" data-parallax="0.06">${img(image, { eager: true, sizes: "100vw", focus })}</div>
  <div class="wrap">
    <p class="eyebrow eyebrow--rule" data-reveal="text">${eyebrow}</p>
    ${revealLines(title, "h1", "h1", .1)}
    ${lede ? `<p class="lede measure" style="margin-top:24px;color:rgba(245,240,231,.88)" data-reveal="text" style="--d:.3s">${lede}</p>` : ""}
  </div>
</section>` : `
<section class="page-hero">
  <div class="wrap">
    ${crumbs.length ? `<ol class="crumbs">${crumbs.map(([l, h]) => `<li>${h ? `<a href="${h}">${l}</a>` : `<span aria-current="page">${l}</span>`}</li>`).join("")}</ol>` : ""}
    <p class="eyebrow eyebrow--rule" data-reveal="text">${eyebrow}</p>
    <div style="margin-top:22px">${revealLines(title, "h1", "h1", .05)}</div>
    ${lede ? `<p class="lede measure-wide muted" style="margin-top:26px" data-reveal="text">${lede}</p>` : ""}
  </div>
</section>`;
const chapter = (n, label) => `<p class="chapter-mark" data-reveal="text"><b>${n}</b>${label}</p>`;

/* ---------- reusable blocks --------------------------------------------- */
function productCard(p, { sizes } = {}) {
  const [a, b] = p.images;
  const opts = p.variations.length ? `${p.variations.length} ${p.attribute.name.toLowerCase().replace(/s$/, "")}s` : "";
  return `<article class="product-card" data-price="${p.min}" data-name="${esc(p.name)}" data-order="${p.order}" data-reveal="text">
  <a class="product-card__media" href="${p.path}" tabindex="-1" aria-hidden="true">${productImg(a, { alt: p.name, sizes })}${b ? productImg(b, { alt: "", sizes }) : ""}</a>
  ${p.bundle ? "" : `<button class="product-card__quick" type="button" data-product="${p.id}">Quick view</button>`}
  <div class="product-card__body">
    <span class="product-card__cat">${p.cat.short}</span>
    <a class="product-card__title" href="${p.path}">${esc(p.name)}</a>
    <div class="product-card__row"><span class="price">${priceHtml(p)}</span><span class="product-card__opts">${opts}</span></div>
  </div>
</article>`;
}

function buyForm(p, { compact = false } = {}) {
  if (p.bundle) {
    return `<div class="buy-row"><a class="btn btn--block" href="${commerce(p.path)}" data-track="hamper_build">Build your hamper ${ARROW}</a></div>
<p class="buy-note">Choose the treasures for your basket on our hamper builder.</p>`;
  }
  const opts = p.variations.length ? `<fieldset class="field"><legend>${titleCase(p.attribute.name)}</legend><div class="swatches">${p.variations.map((v) =>
    `<label><input type="radio" name="variation" value="${v.id}" ${v.in_stock ? "" : "disabled"}><span>${esc(v.label)}${p.varies ? `<em>${fmt(v.price)}</em>` : ""}</span></label>`).join("")}</div></fieldset>` : "";
  const note = site.storeStatus === "live"
    ? "You’ll continue to our secure checkout."
    : `Our online store is ${site.storeNotice.replace(/^Launching/, "launching")}. Until then, we take orders personally on WhatsApp.`;
  return `<form data-buy data-product="${p.id}">
  ${opts}
  <div class="field"><span id="qty-${p.id}">Quantity</span>
    <div class="qty"><button type="button" data-step="down" aria-label="Decrease quantity">−</button><input name="quantity" type="number" min="1" max="99" value="1" inputmode="numeric" aria-labelledby="qty-${p.id}"><button type="button" data-step="up" aria-label="Increase quantity">+</button></div></div>
  <div class="buy-row"><button class="btn btn--block" type="submit">${ctaLabel(p)} ${ARROW}</button></div>
  <p class="buy-note">${note}</p>
</form>`;
}

const quickViewDialog = `
<dialog id="quick-view" aria-label="Quick view">
  <button class="dialog-close" type="button" aria-label="Close">×</button>
  <div class="qv-slot"></div>
</dialog>
<template id="qv-template">
  <div class="qv" data-buy-scope>
    <div class="media" data-qv-img></div>
    <div class="qv__body">
      <span class="eyebrow" data-qv-cat></span>
      <h2 class="h3" style="margin:12px 0 10px" data-qv-title></h2>
      <p class="pdp__price" data-price></p>
      <p class="small muted" style="margin-top:16px" data-qv-desc></p>
      <form data-buy>
        <div data-qv-opts></div>
        <div class="field"><span>Quantity</span><div class="qty"><button type="button" data-step="down" aria-label="Decrease quantity">−</button><input name="quantity" type="number" min="1" max="99" value="1" inputmode="numeric" aria-label="Quantity"><button type="button" data-step="up" aria-label="Increase quantity">+</button></div></div>
        <div class="buy-row"><button class="btn btn--block" type="submit" data-qv-cta>Add</button></div>
      </form>
      <p style="margin-top:20px"><a class="link" data-qv-link href="#">Full details ${ARROW}</a></p>
    </div>
  </div>
</template>`;

function enquiryForm({ kind, email, whatsapp, fields }) {
  const id = kind.toLowerCase().replace(/\W+/g, "-");
  return `<form class="form" data-enquiry="${kind}" data-email="${email}" data-whatsapp="${whatsapp}" novalidate>
  ${fields.map((f) => {
    const req = f.required ? " required" : "";
    const control = f.type === "select"
      ? `<select name="${f.name}"${req}><option value="">Choose…</option>${f.options.map((o) => `<option>${o}</option>`).join("")}</select>`
      : f.type === "textarea" ? `<textarea name="${f.name}" rows="4"${req}></textarea>`
      : `<input name="${f.name}" type="${f.type || "text"}"${f.auto ? ` autocomplete="${f.auto}"` : ""}${f.min ? ` min="${f.min}"` : ""}${req}>`;
    return `<label class="input${f.full ? " full" : ""}"><span>${f.label}${f.required ? " *" : ""}</span>${control}</label>`;
  }).join("\n  ")}
  <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
  <div class="full form__send">
    <button class="btn" type="submit" name="via" value="whatsapp">Send on WhatsApp ${ARROW}</button>
    <button class="btn btn--ghost" type="submit" name="via" value="email">Send by email</button>
  </div>
  <p class="full form-note">Your enquiry opens in WhatsApp or your email app, ready to send to our ${kind.toLowerCase()} team — nothing is stored on this website.</p>
  <p class="full form-done lede" tabindex="-1" hidden id="${id}-done">Thank you. Send the message that just opened and we’ll be in touch.</p>
</form>`;
}

/* ===================================================================== */
/* HOME                                                                   */
/* ===================================================================== */

// Hero art direction: each slide carries a desktop crop, a dedicated mobile
// portrait image, and a focal point so the subject survives every viewport.
const HERO = C.hero.map((h) => ({ ...h, caption: `<i>${esc(h.caption || "")}</i> ${esc(h.detail || "")}` }));
const heroSlides = HERO.map((s, i) => `
    <div class="hero__slide${i === 0 ? " is-active" : ""}" style="--focus:${s.focus};--focus-m:${s.focusM}" data-caption="${esc(s.caption)}">
      <picture>
        <source media="(max-width: 700px) and (orientation: portrait)" srcset="${srcsetOf(s.mobile)}" sizes="100vw">
        <img src="${imgRef(s.image).largest}" srcset="${srcsetOf(s.image)}" sizes="100vw" width="${imgRef(s.image).w}" height="${imgRef(s.image).h}" alt="${esc(s.alt)}" ${i === 0 ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'}>
      </picture>
    </div>`).join("");
const heroPreload = `<link rel="preload" as="image" type="image/webp" media="(min-width: 701px), (orientation: landscape)" imagesrcset="${srcsetOf(HERO[0].image)}" imagesizes="100vw" fetchpriority="high">
<link rel="preload" as="image" type="image/webp" media="(max-width: 700px) and (orientation: portrait)" imagesrcset="${srcsetOf(HERO[0].mobile)}" imagesizes="100vw" fetchpriority="high">`;

const gather = C.gatheringProducts.map((id) => byId[id]).filter(Boolean);
const ingredientsList = [6475, 5796, 6465, 4687].map((id) => byId[id]).filter(Boolean);

const home = `
<!-- 01 — The opening -->
<section class="hero" aria-label="Three by Eva">
  <div class="hero__slides">${heroSlides}
  </div>
  <div class="wrap hero__content">
    <p class="eyebrow eyebrow--rule hero__eyebrow" data-enter style="--d:.5s">A Jordanian family kitchen · Dubai</p>
    <h1 class="hero__title" data-enter="lines" style="--d:.35s" aria-label="Three by Eva">${lines(["Three", "by Eva"])}</h1>
    <p class="hero__sub" data-enter style="--d:.85s">Let the story unfold.</p>
    <div class="hero__foot">
      <p data-enter style="--d:1.05s">Rooted in family, inspired by heritage and made for the moments that bring us together.</p>
      <div class="actions" data-enter style="--d:1.2s">
        <a class="btn btn--light" href="/our-story/" data-track="cta_story" data-label="Hero discover story">Discover our story ${ARROW}</a>
        <a class="btn btn--ghost-light" href="/menu/" data-track="cta_menu" data-label="Hero explore menu">Explore the menu</a>
      </div>
    </div>
  </div>
  <div class="wrap">
    <div class="hero__bar" data-enter style="--d:1.4s">
      <a class="scroll-cue" href="#family">Scroll</a>
      <p class="hero__caption" aria-live="polite">${HERO[0].caption}</p>
      <div class="hero__progress" role="group" aria-label="Choose photograph">${HERO.map((s, i) => `<button type="button" aria-label="Photograph ${i + 1}" aria-current="${i === 0}"></button>`).join("")}</div>
    </div>
  </div>
</section>

<!-- 02 — The family story -->
<section class="section" id="family">
  <div class="wrap">
    ${chapter("02", "The family")}
    <div class="grid family">
      <div class="family__lead">
        ${revealLines(["Three women.", "One <em>table.</em>", "A lifetime of stories."], "h2", "h1")}
      </div>
      <div class="family__img-a">${media("family-garden", { alt: "Eva with her daughters Emilie and Lilian, laughing together outdoors", sizes: "(max-width: 900px) 72vw, 40vw" }, { ratio: "portrait", parallax: 0.05 })}</div>
      <div class="family__img-b">${media("family-bw-feast", { alt: "Eva, Lilian and Emilie laughing around a table of food, in black and white", sizes: "(max-width: 900px) 100vw, 58vw" }, { ratio: "land" })}</div>
      <div class="family__text stack" data-reveal="text">
        <p class="lede">${C.story.about[0]}</p>
        <p class="muted">${C.story.about[1]}</p>
        <p class="muted">${C.story.about[2]}</p>
        <p><a class="link" href="/our-story/" data-track="cta_story" data-label="Family get to know us">Get to know us ${ARROW}</a></p>
      </div>
    </div>
    <div class="portrait-row">
      ${C.founders.map((f, i) => `<a href="/our-story/#${f.id}" data-reveal="text" style="--d:${i * .12}s"><figure>${`<div class="media media--tall zoom">${img(f.image, { alt: `Portrait of ${f.name}`, sizes: "(max-width: 900px) 84vw, 30vw" })}</div>`}<figcaption><b>${f.name}</b><span>${f.role}</span></figcaption></figure></a>`).join("")}
    </div>
  </div>
</section>

<!-- 03 — The philosophy -->
<section class="section on-dark">
  <div class="wrap">
    ${chapter("03", "The philosophy")}
    <div class="grid" style="margin-bottom:clamp(40px,6vw,96px)">
      <div style="grid-column:1/-1">${revealLines(["Food is how", "we <em>remember.</em>"], "h2", "display")}</div>
    </div>
    <div class="pillars">
      <article class="pillar">
        <span class="pillar__num">i.</span>
        <div class="pillar__text" data-reveal="text"><h3 class="pillar__word">Heritage</h3><p class="lede">The flavours, recipes and traditions that connect generations.</p><p class="muted">Our ma’moul is a cherished heirloom, passed down through generations from our grandmother’s kitchen. Our Mansaf is made with jameed that comes directly from Eva’s cousins back in Jordan.</p></div>
        <div class="pillar__media">${media("eva-mamoul", { alt: "Eva smiling, holding out a freshly pressed ma’moul", sizes: "(max-width: 900px) 100vw, 50vw" }, { ratio: "land", parallax: 0.05 })}</div>
      </article>
      <article class="pillar">
        <span class="pillar__num">ii.</span>
        <div class="pillar__text" data-reveal="text"><h3 class="pillar__word">Craft</h3><p class="lede">The care, ingredients and creativity behind every dish.</p><p class="muted">Emilie’s sourdough—made from just flour, water, and salt—anchors the menu. No yeast, no preservatives: only patience, and the magic of wild fermentation.</p></div>
        <div class="pillar__media">${media("kaak-tray", { alt: "Sesame ka’ak rings shaped on baking trays", sizes: "(max-width: 900px) 100vw, 42vw" }, { ratio: "land", parallax: 0.05 })}</div>
      </article>
      <article class="pillar">
        <span class="pillar__num">iii.</span>
        <div class="pillar__text" data-reveal="text"><h3 class="pillar__word">Togetherness</h3><p class="lede">The simple pleasure of sharing a meal around one table.</p><p class="muted">With local, seasonal ingredients at the forefront, our dishes are meant for sharing, savoring, and redefining comfort food.</p></div>
        <div class="pillar__media">${media("trio-laughing-kitchen", { alt: "Eva, Lilian and Emilie laughing together over bowls of ingredients in the kitchen", sizes: "(max-width: 900px) 100vw, 50vw" }, { ratio: "land", parallax: 0.05 })}</div>
      </article>
    </div>
  </div>
</section>

<!-- 04 — The menu -->
<section class="section">
  <div class="wrap">
    ${chapter("04", "The menu")}
    <div class="grid" style="row-gap:48px;align-items:end">
      <div style="grid-column:1/span 7">${revealLines(["From our kitchen,", "with <em>love.</em>"], "h2", "h1")}</div>
      <div style="grid-column:9/span 4" class="stack" data-reveal="text"><p class="lede">${C.story.menuIntro[0]}</p><p class="muted">${C.story.menuIntro[2]}</p></div>
    </div>
    <div class="classes" style="margin-top:clamp(56px,8vw,112px)">
      ${C.signatures.slice(0, 3).map((d, i) => `<a class="class-card" href="/menu/#${d.id}" data-reveal="text" style="--d:${i * .1}s"><div class="media zoom">${img(d.image, { alt: d.name, sizes: "(max-width: 900px) 100vw, 32vw" })}</div><div class="class-card__meta"><span>Signature</span><span>0${i + 1}</span></div><h3>${d.name}<i>${d.subtitle}</i></h3></a>`).join("")}
    </div>
    <div class="actions" style="margin-top:clamp(48px,6vw,88px)" data-reveal="text">
      <a class="btn" href="/menu/" data-track="cta_menu" data-label="Chapter menu">Explore the menu ${ARROW}</a>
      <span class="small muted">${C.marketMenu.map((c) => c.title).join(" · ")}</span>
    </div>
  </div>
</section>

<!-- 05 — The ingredients -->
<section class="section on-cream">
  <div class="wrap">
    ${chapter("05", "The ingredients")}
    <div class="grid" style="row-gap:40px;align-items:end;margin-bottom:clamp(40px,6vw,80px)">
      <div style="grid-column:1/span 7">${revealLines(["Simple things.", "<em>Extraordinary</em> flavours."], "h2", "h1")}</div>
      <p class="muted" style="grid-column:9/span 4" data-reveal="text">${C.story.philosophy}</p>
    </div>
    <div class="fws" data-reveal="text">
      <div><b>Flour</b><span>The foundation</span></div>
      <div><b>Water</b><span>The life</span></div>
      <div><b>Salt</b><span>The character</span></div>
    </div>
    <div class="macro-band">
      ${[["macro-cinnamon", "Cinnamon &amp; pistachio", "Cinnamon sticks and shelled pistachios"], ["macro-sesame", "Sesame", "Sesame-crusted ka’ak dough, close up"], ["macro-kataifi", "Kataifi", "Golden shredded kataifi pastry for knafeh"], ["macro-nuts", "Nuts &amp; dates", "Glass jars of nuts and dates on the counter"], ["macro-fruit", "The season’s fruit", "Strawberries, passion fruit and redcurrants"]]
        .map(([k, label, alt], i) => `<figure class="macro" data-reveal="text" style="--d:${i * .07}s"><div class="media zoom">${img(k, { alt, sizes: "(max-width: 900px) 46vw, 19vw" })}</div><figcaption>${label}</figcaption></figure>`).join("")}
    </div>
    <p class="eyebrow eyebrow--rule" style="margin-top:clamp(56px,7vw,104px)" data-reveal="text">Take the pantry home</p>
    <div class="ingredients">
      ${ingredientsList.map((p, i) => `<a class="ingredient" href="${p.path}" data-reveal="text" style="--d:${i * .08}s"><div class="media zoom">${productImg(p.images[0], { alt: p.name, sizes: "(max-width: 900px) 50vw, 24vw" })}</div><h3>${p.name.replace(/^Jordanian /, "")}</h3><p>${esc(p.short.split(/(?<=\.)\s/)[0])}</p></a>`).join("")}
    </div>
  </div>
</section>

<!-- 06 — The art of bread -->
<section class="section on-dark" style="padding-inline:0">
  <div class="wrap">
    ${chapter("06", "The art of bread")}
    <div class="grid" style="row-gap:32px;align-items:end;margin-bottom:clamp(40px,5vw,72px)">
      <div style="grid-column:1/span 8">${revealLines(["Some stories begin", "with flour, water", "and <em>time.</em>"], "h2", "h1")}</div>
      <div style="grid-column:10/span 3;justify-self:end" class="hscroll-controls" data-hscroll="bread"><button type="button" data-dir="prev" aria-label="Previous photograph">←</button><button type="button" data-dir="next" aria-label="Next photograph">→</button></div>
    </div>
  </div>
  <div class="hscroll" id="bread" tabindex="0" aria-label="The art of bread, photographs">
    ${[["sourdough-dough", "i.", "The dough, resting"], ["kaak-tray", "ii.", "Ka’ak, shaped and seeded"], ["sourdough-bakery-class", "iii.", "At the bench, Sourdough 101"], ["focaccia-table", "iv.", "Focaccia, out of the oven"], ["sourdough-emilie", "v.", "Torn while still warm"], ["bread-still-life", "vi.", "Loaves for the table"], ["sourdough-butter", "vii.", "Sliced, with butter"]]
      .map(([k, n, c]) => `<figure><div class="media">${img(k, { alt: c, sizes: "(max-width: 900px) 78vw, 34vw" })}</div><figcaption><b>${n}</b><span class="small">${c}</span></figcaption></figure>`).join("")}
  </div>
  <div class="wrap">
    <div class="grid" style="margin-top:clamp(40px,5vw,72px);row-gap:28px">
      <p class="lede" style="grid-column:1/span 6" data-reveal="text">Naturally leavened, with no yeast or preservatives. The distinct tang, the airy crumb, and the golden crust—baked fresh each morning.</p>
      <div style="grid-column:8/span 5;align-self:end" class="actions" data-reveal="text"><a class="btn btn--light" href="/evas-bakery/" data-track="cta_sourdough">Explore our sourdough ${ARROW}</a><a class="link" href="${commerce("/the-masterclass-edition/sourdough-101/")}">Bake with Emilie</a></div>
    </div>
  </div>
</section>

<!-- 07 — Gather around the table -->
<section class="section">
  <div class="wrap">
    ${chapter("07", "Gather around the table")}
    <div class="grid gather">
      <div class="gather__media">${media("pastry-counter", { alt: "A long counter of pastries and breads under a woven pendant light", sizes: "(max-width: 900px) 100vw, 58vw", focus: "50% 80%" }, { ratio: "land" })}</div>
      <div class="gather__text stack">
        ${revealLines(["Good food was", "always meant", "to be <em>shared.</em>"], "h2", "h2")}
        <p class="muted" data-reveal="text">${C.story.catering[1]}</p>
        <ul class="box-list" data-reveal="text">
          ${gather.slice(0, 5).map((p) => `<li><a href="${p.path}"><div class="media">${productImg(p.images[0], { alt: "", sizes: "64px" })}</div><span><b>${esc(p.name)}</b><small>${p.cat.short}</small></span><span class="price">${priceHtml(p)}</span></a></li>`).join("")}
        </ul>
        <div class="actions" data-reveal="text"><a class="btn" href="/gatherings/" data-track="cta_gathering" data-label="Chapter plan gathering">Plan your gathering ${ARROW}</a></div>
      </div>
    </div>
  </div>
</section>

<!-- 08 — The masterclass -->
<section class="section on-cream">
  <div class="wrap">
    ${chapter("08", "The Masterclass Edition")}
    <div class="grid" style="row-gap:40px;align-items:end;margin-bottom:clamp(48px,7vw,104px)">
      <div style="grid-column:1/span 7">${revealLines(["Some things are", "better when <em>shared.</em>"], "h2", "h1")}</div>
      <p class="muted" style="grid-column:9/span 4" data-reveal="text">${C.masterclass.intro[0]}</p>
    </div>
    <div class="classes">
      ${C.masterclass.classes.map((c, i) => `<a class="class-card" href="/the-masterclass-edition/#${c.id}" data-reveal="text" style="--d:${i * .1}s"><div class="media zoom">${img(c.image, { alt: `${c.title}: ${c.subtitle}`, sizes: "(max-width: 900px) 100vw, 32vw" })}</div><div class="class-card__meta"><span>With ${c.host}</span><span>Hands-on</span></div><h3>${c.title}<i>${c.subtitle}</i></h3></a>`).join("")}
    </div>
    <div class="actions" style="margin-top:clamp(48px,6vw,88px)" data-reveal="text"><a class="btn" href="/the-masterclass-edition/" data-track="cta_masterclass">Book a masterclass ${ARROW}</a><span class="small muted">Dates and seats are shown live when you book.</span></div>
  </div>
</section>

<!-- 09 — The place -->
<section class="section">
  <div class="wrap">
    ${chapter("09", "The place")}
    <div style="margin-bottom:clamp(40px,6vw,88px)">${revealLines(["A little piece", "of <em>home</em> in Dubai."], "h2", "h1")}</div>
    <div class="grid place">
      <div class="place__a">${media("villa-dining", { alt: "The light-filled dining room of the villa", sizes: "(max-width: 900px) 100vw, 66vw" }, { ratio: "land", parallax: 0.04 })}</div>
      <div class="place__b stack" data-reveal="text"><p class="lede">${C.story.setting[0].split(". ")[0]}.</p><p class="muted">${C.story.setting[1]}</p></div>
    </div>
    <div class="grid place" style="margin-top:clamp(24px,4vw,56px)">
      <div class="place__b" style="grid-column:1/span 4">${media("villa-exterior", { alt: "The white villa on Al Wasl Road with the tall three sign by the entrance", sizes: "(max-width: 900px) 70vw, 32vw" }, { ratio: "portrait" })}<p class="caption"><i>Villa 53</i> Al Wasl Road</p></div>
      <div style="grid-column:6/span 7" class="place__a">${media("villa-arches", { alt: "Tables beneath tall arched windows in the villa", sizes: "(max-width: 900px) 100vw, 58vw" }, { ratio: "land" })}</div>
    </div>
    <div class="locations">
      ${locations.map((l) => locationBlock(l)).join("")}
    </div>
  </div>
</section>

<!-- 10 — Moments and memories -->
<section class="section on-cream">
  <div class="wrap">
    ${chapter("10", "Moments &amp; memories")}
    <div class="grid" style="row-gap:32px;align-items:end;margin-bottom:clamp(48px,7vw,104px)">
      <div style="grid-column:1/span 8">${revealLines(["Every table", "has a <em>story.</em>"], "h2", "h1")}</div>
      <div style="grid-column:10/span 3;justify-self:end" data-reveal="text"><a class="link" href="${site.instagram}" target="_blank" rel="noopener">Follow @threebyeva ${ARROW}</a></div>
    </div>
    <div class="journal">${C.journal.slice(0, 6).map(entry).join("")}</div>
  </div>
</section>

<!-- 11 — The final invitation -->
<section class="invite">
  <div class="invite__bg" data-parallax="0.08">${img("sourdough-loaves-table", { alt: "", sizes: "100vw" })}</div>
  <div class="wrap wrap--narrow on-dark" style="background:none">
    <p class="eyebrow" data-reveal="text" style="justify-content:center">An open invitation</p>
    <div style="margin-top:24px">${revealLines(["There’s always room", "at our <em>table.</em>"], "h2", "display")}</div>
    <p class="lede" style="margin-top:28px" data-reveal="text">Come for the food. Stay for the feeling of home.</p>
    <div class="actions" data-reveal="text">
      <a class="btn btn--light" href="/restaurant/#visit" data-track="cta_visit" data-label="Final visit">Visit Three by Eva ${ARROW}</a>
      <a class="btn btn--ghost-light" href="/shop/" data-track="cta_shop" data-label="Final order">Order something beautiful</a>
    </div>
  </div>
</section>`;

function locationBlock(l) {
  return `<article class="location" data-reveal="text" id="loc-${l.id}">
  <span class="eyebrow">${l.kind}</span>
  <h3 class="h3" style="margin-top:14px">${l.name}</h3>
  <dl>
    <dt>Address</dt><dd>${esc(l.address)}</dd>
    <dt>Hours</dt><dd>${l.hours.length ? `<ul class="hours">${l.hours.map(([d, h]) => `<li><span>${d}</span><span>${h}</span></li>`).join("")}</ul>${l.hoursNote ? `<p class="small muted" style="margin:8px 0 0">${l.hoursNote}</p>` : ""}` : `Call or WhatsApp us for today’s hours.`}</dd>
    ${l.phone ? `<dt>Telephone</dt><dd><a href="${tel(l.phone)}">${l.phone}</a></dd>` : ""}
  </dl>
  <div class="actions">
    ${l.reserve ? `<a class="btn" href="${l.reserve}" target="_blank" rel="noopener" data-track="reserve_opentable" data-label="${esc(l.name)}">Reserve a table ${ARROW}</a>` : ""}
    <a class="${l.reserve ? "link" : "btn"}" href="${l.map}" target="_blank" rel="noopener" data-track="get_directions" data-label="${esc(l.name)}">Directions</a>
    ${l.id === "jumeirah" ? `<a class="link" href="${wa(contact.general.whatsapp, "Hello Three by Eva, I’d like to book a table.")}" data-track="cta_whatsapp" data-label="Reserve via WhatsApp">WhatsApp</a>` : `<a class="link" href="/time-out-market/">See the market menu</a>`}
  </div>
</article>`;
}
function entry(j, i) {
  return `<a class="entry" href="${j.url}" target="_blank" rel="noopener" data-reveal="text" style="--d:${(i % 2) * .1}s"><div class="media zoom">${img(j.image, { alt: j.title, sizes: "(max-width: 900px) 100vw, 50vw" })}</div><div class="entry__meta"><span>${j.kind}</span><span>${j.outlet}</span></div><h3>${j.title}</h3><p>${j.text}</p></a>`;
}

const restaurantLd = (l) => ({
  "@type": "Restaurant", "@id": abs(`/restaurant/#${l.id}`), name: l.name, image: absImg(l.image),
  url: abs(l.id === "jumeirah" ? "/restaurant/" : "/time-out-market/"), telephone: l.phone || contact.general.phones[0],
  servesCuisine: ["Jordanian", "Middle Eastern", "Levantine"], priceRange: "AED", menu: abs("/menu/"), acceptsReservations: true,
  address: { "@type": "PostalAddress", streetAddress: l.street, addressLocality: l.locality, addressCountry: "AE" },
  hasMap: l.map, parentOrganization: { "@id": abs("/#org") },
  ...(l.id === "time-out-market" ? { openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "12:00", closes: "00:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "12:00", closes: "01:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "10:00", closes: "01:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "10:00", closes: "00:00" }] } : {}),
});

page("/", { body: home, hero: true, preload: heroPreload, jsonld: [{ "@type": "WebSite", "@id": abs("/#site"), name: site.name, url: abs("/") }, ...locations.map(restaurantLd)] });

/* ===================================================================== */
/* OUR STORY                                                              */
/* ===================================================================== */
page("/our-story/", {
  title: "Our Story", description: "Three by Eva is a story of family, heritage and the quiet reinvention of tradition—founded by Eva Halasa and her daughters, Emilie and Lilian Rihani.",
  hero: true, body: `
${pageHero({ eyebrow: "Behind Three", title: ["Three women.", "One <em>table.</em>"], image: "family-kitchen", focus: "50% 40%", lede: C.story.about[0] })}
<section class="section">
  <div class="wrap wrap--narrow stack" style="--stack:1.6rem">
    <p class="lede dropcap" data-reveal="text">${C.story.long[0]}</p>
  </div>
</section>
${C.founders.map((f, i) => `
<section class="section section--tight" id="${f.id}">
  <div class="wrap grid" style="align-items:center;row-gap:40px">
    <div style="grid-column:${i % 2 ? "8 / span 5" : "1 / span 5"};${i % 2 ? "order:2" : ""}" class="founder-img${i % 2 ? " founder-img--flip" : ""}">${media(f.image, { alt: `Portrait of ${f.name}`, sizes: "(max-width: 900px) 100vw, 40vw" }, { ratio: "tall" })}<figure class="founder-candid" data-reveal="media">${img(f.candid, { alt: `${f.name}, candid`, sizes: "(max-width: 900px) 44vw, 17vw" })}</figure></div>
    <div style="grid-column:${i % 2 ? "2 / span 5" : "7 / span 5"}" class="stack">
      <p class="eyebrow eyebrow--rule" data-reveal="text">${f.role}</p>
      ${revealLines([f.name.split(" ")[0], `<em>${f.name.split(" ").slice(1).join(" ")}</em>`], "h2", "h1")}
      ${f.paragraphs.map((t, j) => `<p class="${j ? "muted" : "lede"}" data-reveal="text">${t}</p>`).join("")}
    </div>
  </div>
</section>`).join("")}
<section class="section on-dark" id="flour-water-salt">
  <div class="wrap">
    ${chapter("—", "Flour, water, salt")}
    ${revealLines(["From the simplest things,", "something <em>extraordinary.</em>"], "h2", "h1")}
    <div class="grid" style="margin-top:clamp(40px,6vw,88px);row-gap:28px">
      <p class="lede" style="grid-column:1/span 6" data-reveal="text">${C.story.philosophy}</p>
      <div style="grid-column:8/span 5" class="stack" data-reveal="text">${C.story.long.slice(1).map((t) => `<p class="muted">${t}</p>`).join("")}<p class="lede"><em>${C.story.closing}</em></p></div>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap grid" style="row-gap:32px;align-items:center">
    <div style="grid-column:1/span 7">${media("family-colour", { alt: "Lilian, Eva and Emilie laughing together on bright green chairs", sizes: "(max-width: 900px) 100vw, 58vw" }, { ratio: "land" })}</div>
    <div style="grid-column:9/span 4" class="stack" data-reveal="text"><h2 class="h2">Take your seat.</h2><p class="muted">Visit the villa in Jumeirah, find us at Time Out Market, or learn a family recipe at our table.</p><div class="actions"><a class="btn" href="/restaurant/#visit">Visit us ${ARROW}</a><a class="link" href="/the-masterclass-edition/">Masterclass</a></div></div>
  </div>
</section>`,
  jsonld: C.founders.map((f) => ({ "@type": "Person", name: f.name, jobTitle: f.role, worksFor: { "@id": abs("/#org") }, image: absImg(f.image) })),
});

/* ===================================================================== */
/* RESTAURANT (the villa)                                                 */
/* ===================================================================== */
page("/restaurant/", {
  title: "The Restaurant", description: "A beautifully restored villa in Jumeirah, Dubai, where Jordanian heritage meets a contemporary table. Reserve, find us, and discover our signature dishes.",
  hero: true, jsonld: locations.map(restaurantLd), body: `
${pageHero({ eyebrow: "The setting · Jumeirah", title: ["A little piece", "of <em>home</em> in Dubai."], image: "villa-long-room", focus: "50% 55%" })}
<section class="section">
  <div class="wrap grid" style="row-gap:40px;align-items:start">
    <div style="grid-column:1/span 6" class="stack">${C.story.setting.map((t, i) => `<p class="${i ? "muted" : "lede"}" data-reveal="text">${t}</p>`).join("")}</div>
    <div style="grid-column:8/span 5">${media("villa-neon-portrait", { alt: "Warm light on the dining tables beneath the neon three sign", sizes: "(max-width: 900px) 100vw, 40vw" }, { ratio: "portrait", parallax: 0.05 })}</div>
    <div style="grid-column:1/-1">${media("villa-golden", { alt: "The golden dining room with rattan chairs and the neon three sign", sizes: "100vw" }, { ratio: "wide", parallax: 0.04 })}</div>
    <div style="grid-column:1/span 5">${media("villa-exterior", { alt: "The villa’s white facade with the three sign by the door", sizes: "(max-width: 900px) 100vw, 40vw" }, { ratio: "square" })}<p class="caption"><i>Arriving</i> Villa 53, Al Wasl Road</p></div>
    <div style="grid-column:7/span 6;align-self:end">${media("pastry-counter", { alt: "The pastry counter, full of breads and sweets", sizes: "(max-width: 900px) 100vw, 50vw" }, { ratio: "land" })}<p class="caption"><i>The counter</i> breads and pastries from our kitchen</p></div>
  </div>
</section>
<section class="section on-cream" id="menu">
  <div class="wrap">
    ${chapter("—", "The menu")}
    <div class="grid" style="row-gap:32px;align-items:end;margin-bottom:clamp(40px,5vw,72px)">
      <div style="grid-column:1/span 7">${revealLines(["Tradition is our", "starting point, not our <em>destination.</em>"], "h2", "h2")}</div>
      <div style="grid-column:9/span 4" class="stack" data-reveal="text"><p class="muted">${C.story.menuIntro.slice(1).join(" ")}</p><a class="btn" href="/menu/">See the menu ${ARROW}</a></div>
    </div>
    <div class="classes">${C.signatures.slice(0, 3).map((d, i) => `<a class="class-card" href="/menu/#${d.id}" data-reveal="text"><div class="media zoom">${img(d.image, { alt: d.name, sizes: "(max-width: 900px) 100vw, 32vw" })}</div><h3>${d.name}<i>${d.subtitle}</i></h3></a>`).join("")}</div>
  </div>
</section>
<section class="section" id="catering">
  <div class="wrap grid" style="row-gap:40px;align-items:center">
    <div style="grid-column:1/span 6">${media("tom-spread", { alt: "Shared plates for a gathering", sizes: "(max-width: 900px) 100vw, 50vw" }, { ratio: "land" })}</div>
    <div style="grid-column:8/span 5" class="stack"><p class="eyebrow eyebrow--rule" data-reveal="text">Catering arm</p>${revealLines(["We bring the warmth", "of our home to <em>yours.</em>"], "h2", "h2")}<p class="muted" data-reveal="text">${C.story.catering[0]} ${C.story.catering[1].split(". ")[0]}.</p><div class="actions" data-reveal="text"><a class="btn" href="/gatherings/" data-track="cta_gathering">Plan your gathering ${ARROW}</a></div></div>
  </div>
</section>
<section class="section on-cream" id="visit">
  <div class="wrap">
    ${chapter("—", "Visit &amp; reserve")}
    ${revealLines(["Come as you are.", "Stay a <em>while.</em>"], "h2", "h1")}
    <div class="locations">${locations.map(locationBlock).join("")}</div>
  </div>
</section>`,
});

/* ===================================================================== */
/* MENU                                                                   */
/* ===================================================================== */
page("/menu/", {
  title: "Menu", description: "The Three by Eva menu: signature dishes from the Jumeirah villa and the full Time Out Market Dubai menu—mezze, grills, Arabic oven, salads, sandwiches and desserts.",
  jsonld: [{
    "@type": "Menu", name: "Three by Eva at Time Out Market Dubai", url: abs("/menu/"), inLanguage: "en",
    hasMenuSection: C.marketMenu.map((s) => ({ "@type": "MenuSection", name: s.title, hasMenuItem: s.items.map(([n, p, d]) => ({ "@type": "MenuItem", name: n, description: d, offers: { "@type": "Offer", price: p, priceCurrency: "AED" } })) })),
  }], body: `
${pageHero({ eyebrow: "From our kitchen, with love", title: ["The <em>menu.</em>"], lede: C.story.menuIntro[0] + " " + C.story.menuIntro[3] })}
<nav class="menu-tabs" aria-label="Menu sections">
  <div class="wrap menu-tabs__inner">
    <small>The villa</small><a href="#signatures" aria-current="false">Signatures</a>
    <small>Time Out Market</small>${C.marketMenu.map((s) => `<a href="#${s.id}" aria-current="false">${s.title}</a>`).join("")}
  </div>
</nav>
<section class="menu-chapter" id="signatures">
  <div class="wrap">
    <div class="menu-chapter__head"><div><p class="eyebrow eyebrow--rule">The villa · Jumeirah</p><h2 class="h1" style="margin-top:18px">Signature <em>dishes</em></h2><p class="muted measure" style="margin-top:18px">Each dish is a story waiting to be shared. Our full villa menu is served at the table—<a href="/restaurant/#visit">reserve</a> or <a href="${wa(contact.general.whatsapp, "Hello Three by Eva, could you share today’s villa menu?")}">ask us on WhatsApp</a>.</p></div></div>
    ${C.signatures.map((d) => `<article class="signature" id="${d.id}">${media(d.image, { alt: d.name, sizes: "(max-width: 900px) 100vw, 40vw" }, { ratio: "", reveal: true })}<div data-reveal="text"><small>Signature</small><h3>${d.name}</h3><h4>${d.subtitle}</h4><p class="muted">${d.text}</p></div></article>`).join("")}
  </div>
</section>
${C.marketMenu.map((s, i) => `
<section class="menu-chapter${i % 2 ? "" : " on-cream"}" id="${s.id}">
  <div class="wrap">
    <div class="menu-chapter__head">
      <div><p class="eyebrow eyebrow--rule">Time Out Market · ${String(i + 1).padStart(2, "0")}</p>${revealLines([s.title], "h2", "h1")}<p class="lede muted" style="margin-top:16px">${s.lede}</p></div>
      ${s.image ? media(s.image, { alt: s.title, sizes: "(max-width: 900px) 100vw, 40vw" }, { ratio: "" }) : ""}
    </div>
    <ul class="dishes">${s.items.map(([n, p, d]) => `<li class="dish" data-reveal="text"><div class="dish__row"><span class="dish__name">${n}</span><span class="dish__dots" aria-hidden="true"></span><span class="dish__price">${aed(p)}</span></div><p>${d}</p></li>`).join("")}</ul>
  </div>
</section>`).join("")}
<section class="section section--tight">
  <div class="wrap grid" style="row-gap:24px;align-items:center">
    <p class="lede" style="grid-column:1/span 7">Prices in AED as published for Time Out Market Dubai. Please tell us about any allergies when you order.</p>
    <div style="grid-column:9/span 4" class="actions"><a class="btn" href="/restaurant/#visit">Reserve ${ARROW}</a><a class="link" href="/time-out-market/">At the market</a></div>
  </div>
</section>`,
});

/* ===================================================================== */
/* GATHERINGS / CATERING                                                  */
/* ===================================================================== */
page("/gatherings/", {
  title: "Catering & Gatherings", description: "Catering, private dining and shared boxes from Three by Eva in Dubai—from intimate gatherings to corporate events.",
  hero: true, catalog: catalogJson(gather), body: `
${pageHero({ eyebrow: "Catering arm", title: ["Good food was always", "meant to be <em>shared.</em>"], image: "pastry-counter", focus: "50% 78%" })}
<section class="section">
  <div class="wrap grid" style="row-gap:40px">
    <div style="grid-column:1/span 6" class="stack">${C.story.catering.map((t, i) => `<p class="${i ? "muted" : "lede"}" data-reveal="text">${t}</p>`).join("")}</div>
    <div style="grid-column:8/span 5">${media("maqloubeh-class-3", { alt: "Preparing maqloubeh in the kitchen", sizes: "(max-width: 900px) 100vw, 40vw" }, { ratio: "tall", parallax: 0.05 })}</div>
  </div>
</section>
<section class="section section--tight">
  <div class="wrap grid" style="row-gap:28px;align-items:end">
    <div style="grid-column:1/span 4" class="stack" data-reveal="text"><p class="eyebrow eyebrow--rule">Seasonal gatherings</p><h2 class="h2">Ramadan iftar, <em>under the trees.</em></h2><p class="muted">Floor cushions on the lawn and a counter of Ramadan sweets: a glimpse of our iftar pop-up.</p></div>
    <div style="grid-column:6/span 3">${media("iftar-majlis", { alt: "Embroidered floor cushions laid out on the lawn for iftar", sizes: "(max-width: 900px) 60vw, 24vw" }, { ratio: "tall" })}</div>
    <div style="grid-column:9/span 4">${media("iftar-sweets", { alt: "A display of Ramadan sweets and lanterns", sizes: "(max-width: 900px) 100vw, 32vw" }, { ratio: "portrait" })}</div>
  </div>
</section>
<section class="section on-cream" id="boxes">
  <div class="wrap">
    ${chapter("—", "Boxes to share")}
    ${revealLines(["For the table,", "for the <em>host.</em>"], "h2", "h1")}
    <div class="products products--3" style="margin-top:clamp(40px,6vw,88px)">${gather.map((p) => productCard(p, { sizes: "(max-width: 900px) 50vw, 32vw" })).join("")}</div>
  </div>
</section>
<section class="section on-dark" id="enquire">
  <div class="wrap grid" style="row-gap:48px">
    <div style="grid-column:1/span 5" class="stack">
      ${chapter("—", "Plan your gathering")}
      ${revealLines(["Tell us about", "your <em>table.</em>"], "h2", "h1")}
      <p class="muted">Private dining, celebrations and corporate events. Our catering team will reply with ideas and a proposal.</p>
      <p class="small"><a href="mailto:${contact.catering.email}">${contact.catering.email}</a><br><a href="${tel(contact.catering.phones[0])}">${contact.catering.phones[0]}</a> · <a href="${wa(contact.catering.whatsapp)}">WhatsApp ${contact.catering.phones[1]}</a></p>
    </div>
    <div style="grid-column:7/span 6">
      ${enquiryForm({ kind: "Catering", email: contact.catering.email, whatsapp: contact.catering.whatsapp, fields: [
        { name: "name", label: "Your name", required: true, auto: "name" },
        { name: "phone", label: "Phone", type: "tel", required: true, auto: "tel" },
        { name: "email", label: "Email", type: "email", auto: "email" },
        { name: "occasion", label: "Occasion", type: "select", options: ["Private dining", "Celebration at home", "Corporate event", "Ramadan & Eid", "Something else"], required: true },
        { name: "date", label: "Date", type: "date" },
        { name: "guests", label: "Guests", type: "number", min: 1 },
        { name: "details", label: "Tell us more", type: "textarea", full: true },
      ] })}
    </div>
  </div>
</section>${quickViewDialog}`,
});

/* ===================================================================== */
/* MASTERCLASS                                                            */
/* ===================================================================== */
page("/the-masterclass-edition/", {
  title: "The Masterclass Edition", description: "Intimate, hands-on cooking masterclasses led by Eva and Emilie at Three by Eva in Dubai: maqloubeh, sourdough, vine leaves—and kids classes.",
  hero: true, body: `
${pageHero({ eyebrow: "The Masterclass Edition", title: ["Some things are", "better when <em>shared.</em>"], image: "pavlova-kitchen", focus: "50% 45%" })}
<section class="section">
  <div class="wrap grid" style="row-gap:32px">
    <p class="lede" style="grid-column:1/span 6" data-reveal="text">${C.masterclass.intro[0]}</p>
    <div style="grid-column:8/span 5" class="stack" data-reveal="text">${C.masterclass.intro.slice(1).map((t) => `<p class="muted">${t}</p>`).join("")}</div>
  </div>
</section>
${C.masterclass.classes.map((c, i) => `
<section class="section${i % 2 ? "" : " on-cream"}" id="${c.id}">
  <div class="wrap">
    <div class="grid" style="row-gap:40px;align-items:start">
      <div style="grid-column:${i % 2 ? "7 / span 6" : "1 / span 6"};${i % 2 ? "order:2" : ""}">${media(c.image, { alt: `${c.title}: ${c.subtitle}`, sizes: "(max-width: 900px) 100vw, 50vw" }, { ratio: "portrait", parallax: 0.04 })}</div>
      <div style="grid-column:${i % 2 ? "1 / span 5" : "8 / span 5"}" class="stack">
        <p class="eyebrow eyebrow--rule" data-reveal="text">Masterclass ${String(i + 1).padStart(2, "0")} · With ${c.host}</p>
        ${revealLines([c.title, `<em>${c.subtitle}</em>`], "h2", "h2")}
        <p class="muted" data-reveal="text">${c.lede}</p>
        <div class="accordion" data-reveal="text">
          <details open><summary>What you’ll learn</summary><div><ul style="padding-left:1.1em;margin:0">${c.learn.map(([h, t]) => `<li style="margin-bottom:8px"><b style="color:var(--charcoal);font-weight:500">${h}</b> — ${t}</li>`).join("")}</ul></div></details>
          <details><summary>What to expect</summary><div><ul style="padding-left:1.1em;margin:0">${c.expect.map((t) => `<li style="margin-bottom:8px">${t}</li>`).join("")}</ul></div></details>
        </div>
        <div class="actions" data-reveal="text"><a class="btn" href="${commerce(c.book)}" data-track="masterclass_book" data-label="${esc(c.subtitle)}">See dates &amp; book ${ARROW}</a><span class="small muted">Live dates and seats on the booking page.</span></div>
      </div>
    </div>
    <div class="grid" style="margin-top:clamp(28px,4vw,56px);row-gap:16px">${c.gallery.map((g, j) => `<div style="grid-column:span 4">${media(g, { alt: `${c.subtitle} masterclass moment`, sizes: "(max-width: 900px) 100vw, 30vw" }, { ratio: "portrait" })}</div>`).join("")}</div>
  </div>
</section>`).join("")}
<section class="section section--tight">
  <div class="wrap">
    ${chapter("—", "From past editions")}
    <div class="editions">
      ${C.masterclass.past.filter((e) => e.image)
        .map((e, i) => `<figure class="edition" data-reveal="text" style="--d:${i * .08}s"><div class="media zoom">${img(e.image, { alt: e.alt, sizes: "(max-width: 900px) 80vw, 25vw" })}</div><figcaption><b>${esc(e.title)}</b></figcaption></figure>`).join("")}
    </div>
  </div>
</section>
<section class="section on-dark" id="kids-classes">
  <div class="wrap">
    ${chapter("—", "Kids classes · The Playground")}
    <div class="grid" style="row-gap:32px;align-items:end;margin-bottom:clamp(40px,6vw,88px)">
      <div style="grid-column:1/span 7">${revealLines(["Little hands,", "big <em>discoveries.</em>"], "h2", "h1")}</div>
      <p class="muted" style="grid-column:9/span 4" data-reveal="text">${C.masterclass.kids.intro}</p>
    </div>
    <ol class="kids" id="book-your-kids-class">${C.masterclass.kids.classes.map((k, i) => `<li data-reveal="text" style="--d:${i * .1}s"><a href="${commerce(C.masterclass.kids.book)}" data-track="kids_class_book" data-label="${esc(k.title)}"><span class="kids__ages">${k.ages}</span><h3>${k.title}</h3><p>${k.text}</p><span class="link">Book a seat ${ARROW}</span></a></li>`).join("")}</ol>
  </div>
</section>`,
  jsonld: C.masterclass.classes.map((c) => ({ "@type": "Course", name: `${c.title}: ${c.subtitle}`, description: c.lede, provider: { "@id": abs("/#org") }, url: abs(`/the-masterclass-edition/#${c.id}`), image: absImg(c.image) })),
});

/* ===================================================================== */
/* TIME OUT MARKET, KEANU'S, PRESS, CONTACT                                */
/* ===================================================================== */
page("/time-out-market/", {
  title: "At Time Out Market Dubai", description: "Three by Eva at Time Out Market Dubai, Souk Al Bahar: Jordanian flavours, mezze, grills and manakeesh with views of the Burj Khalifa.",
  hero: true, jsonld: [restaurantLd(locations[1])], body: `
${pageHero({ eyebrow: "Our affair · Souk Al Bahar", title: ["At Time Out", "<em>Market</em> Dubai."], image: "family-garden", focus: "50% 35%" })}
<section class="section">
  <div class="wrap grid" style="row-gap:40px">
    <div style="grid-column:1/span 6" class="stack">${C.story.timeOutMarket.map((t, i) => `<p class="${i ? "muted" : "lede"}" data-reveal="text">${t}</p>`).join("")}<div class="actions" data-reveal="text"><a class="btn" href="/menu/#appetizers">See the market menu ${ARROW}</a><a class="link" href="${locations[1].map}" target="_blank" rel="noopener">Directions</a></div></div>
    <div style="grid-column:8/span 5">${media("tom-manakeesh", { alt: "Za’atar, cheese and meat manakeesh", sizes: "(max-width: 900px) 100vw, 40vw" }, { ratio: "land" })}${media("tom-knafeh", { alt: "Knafeh with pistachio", sizes: "(max-width: 900px) 100vw, 40vw" }, { ratio: "land" }).replace('style="margin:0"', 'style="margin:24px 0 0"')}</div>
  </div>
</section>
<section class="section section--tight on-cream"><div class="wrap"><div class="locations" style="margin-top:0">${locationBlock(locations[1])}<div class="stack" data-reveal="text"><p class="eyebrow">About the market</p><p class="muted">Time Out Market Dubai brings the best of the city together under one roof—17 homegrown favourites, three bars and a wraparound terrace with views of the Dubai Fountain and the Burj Khalifa.</p></div></div></div></section>`,
});

page("/keanus/", {
  title: "Keanu’s Wood-fire Pizza", description: "Keanu’s—Three’s latest family addition. Sourdough, wood-fired, and a little clandestine.", body: `
${pageHero({ eyebrow: "Keanu’s", title: ["Meet Three’s latest", "family <em>addition.</em>"] })}
<div class="wrap" style="margin-bottom:clamp(40px,6vw,80px)">${media("keanus-hero", { alt: "Keanu’s artwork: a hand rising from a manhole, with the words Keanu was here", sizes: "100vw" }, { ratio: "wide" })}</div>
<section class="section section--tight"><div class="wrap wrap--narrow stack">${C.keanus.text.slice(1).map((t, i) => `<p class="${i === 2 ? "lede" : "lede muted"}" data-reveal="text">${t}</p>`).join("")}<div class="actions"><a class="btn" href="${C.keanus.book}" target="_blank" rel="noopener" data-track="keanus_book">Book your slot ${ARROW}</a></div></div></section>`,
});

page("/press/", {
  title: "Journal & Press", description: "Moments, recognition and stories from Three by Eva: Best Chef Awards, 50 Best Discovery, CNN and more.", body: `
${pageHero({ eyebrow: "Moments &amp; memories", title: ["Every table", "has a <em>story.</em>"], lede: "Recognition, conversations and new chapters—gathered in one place." })}
<section class="section section--tight"><div class="wrap"><div class="journal">${C.journal.map(entry).join("")}</div>
<div class="actions" style="margin-top:clamp(56px,8vw,120px)"><a class="btn" href="mailto:${contact.press.email}">Press enquiries ${ARROW}</a><a class="link" href="${site.instagram}" target="_blank" rel="noopener">Instagram</a></div></div></section>`,
});

page("/contact/", {
  title: "Contact", description: "Contact Three by Eva in Jumeirah, Dubai: reservations, catering and press. Villa 53, Al Wasl Road.", body: `
${pageHero({ eyebrow: "Connect", title: ["Find us <em>here.</em>"], lede: "Villa 53, Al Wasl Road 23B, Jumeirah 2, Dubai." })}
<section class="section section--tight">
  <div class="wrap">
    <div class="locations" style="margin-top:0;grid-template-columns:repeat(3,1fr)">
      ${[["Three by Eva", contact.general], ["Catering", contact.catering], ["Press", contact.press]].map(([t, c]) => `<article class="location" data-reveal="text"><h2 class="h3">${t}</h2><dl><dt>Email</dt><dd><a href="mailto:${c.email}">${c.email}</a></dd><dt>Telephone</dt><dd>${c.phones.map((p) => `<a href="${tel(p)}">${p}</a>`).join("<br>")}</dd></dl><a class="link" href="${wa(c.whatsapp)}" data-track="cta_whatsapp" data-label="${t}">WhatsApp ${ARROW}</a></article>`).join("")}
    </div>
    <div class="locations">${locations.map(locationBlock).join("")}</div>
  </div>
</section>
<section class="section on-cream">
  <div class="wrap grid" style="row-gap:40px">
    <div style="grid-column:1/span 5">${revealLines(["Write to <em>us.</em>"], "h2", "h1")}<p class="muted" style="margin-top:18px">For reservations, orders or anything else.</p></div>
    <div style="grid-column:7/span 6">${enquiryForm({ kind: "General", email: contact.general.email, whatsapp: contact.general.whatsapp, fields: [
      { name: "name", label: "Your name", required: true, auto: "name" }, { name: "phone", label: "Phone", type: "tel", auto: "tel" },
      { name: "topic", label: "About", type: "select", options: ["A reservation", "An order", "A masterclass", "Something else"], required: true, full: true },
      { name: "message", label: "Message", type: "textarea", full: true, required: true }] })}</div>
  </div>
</section>`.replace('grid-template-columns:repeat(3,1fr)', 'grid-template-columns:repeat(auto-fit,minmax(240px,1fr))'),
});

/* ===================================================================== */
/* STORE                                                                  */
/* ===================================================================== */
const storeNotice = site.storeStatus === "live" ? "" : `<div class="store-notice">${site.storeNotice} · Order today on <a href="${wa(contact.general.whatsapp)}">WhatsApp</a></div>`;
const chips = (active) => `<nav class="filters" aria-label="Store categories"><a class="chip" href="/shop/"${active === "all" ? ' aria-current="page"' : ""}>Everything<sup>${products.length}</sup></a>${C.categories.map((c) => `<a class="chip" href="/${c.slug}/"${active === c.slug ? ' aria-current="page"' : ""}>${c.title}<sup>${products.filter((p) => p.category_slug === c.slug).length}</sup></a>`).join("")}</nav>`;
const toolbar = (active, count) => `<div class="store-toolbar">${chips(active)}<label class="small">Sort <select id="sort"><option value="featured">Featured</option><option value="price-asc">Price, low to high</option><option value="price-desc">Price, high to low</option><option value="name">A–Z</option></select></label></div>`;
const listLd = (list) => ({ "@type": "ItemList", itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(p.path), name: p.name })) });

page("/shop/", {
  title: "Online Store", description: "Sourdough, signature cakes, homemade ma’moul and Jordanian pantry treasures from Three by Eva, Dubai.",
  catalog: catalogJson(products), jsonld: [listLd(products)], body: `
${storeNotice}
${pageHero({ eyebrow: "The online store", title: ["Order something", "<em>beautiful.</em>"], lede: "From our kitchen to your table: sourdough, our grandmother’s cakes, hand-pressed ma’moul and the Jordanian pantry." })}
<section class="section section--tight" style="padding-top:0">
  <div class="wrap">
    ${toolbar("all")}
    ${C.categories.map((c) => {
      const list = products.filter((p) => p.category_slug === c.slug);
      if (!list.length) return "";
      return `<div class="cat-head"><div><p class="eyebrow eyebrow--rule">${String(C.categories.indexOf(c) + 1).padStart(2, "0")}</p><h2 class="h2" style="margin-top:14px">${c.title}</h2><p class="muted" style="margin-top:10px">${c.lede}</p></div><a class="link" href="/${c.slug}/">View all ${ARROW}</a></div>
      <div class="products" data-sortable>${list.map((p) => productCard(p)).join("")}</div>`;
    }).join("")}
  </div>
</section>${quickViewDialog}`,
});

for (const c of C.categories) {
  const list = products.filter((p) => p.category_slug === c.slug);
  page(`/${c.slug}/`, {
    title: c.title, description: `${c.title} from Three by Eva, Dubai. ${c.lede}`, catalog: catalogJson(list), hero: true,
    jsonld: [listLd(list), { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Store", item: abs("/shop/") }, { "@type": "ListItem", position: 2, name: c.title, item: abs(`/${c.slug}/`) }] }],
    body: `
${pageHero({ eyebrow: "The online store", title: [c.title.replace(/(\S+)$/, "<em>$1</em>")], image: c.image, lede: c.lede })}
${storeNotice}
<section class="section section--tight">
  <div class="wrap">
    ${toolbar(c.slug)}
    <div class="products" data-sortable>${list.map((p) => productCard(p)).join("")}</div>
  </div>
</section>${quickViewDialog}`,
  });
}

for (const p of products) {
  const related = products.filter((q) => q.category_slug === p.category_slug && q.id !== p.id).slice(0, 4);
  const offers = p.variations.length
    ? { "@type": "AggregateOffer", priceCurrency: "AED", lowPrice: p.min, highPrice: p.max, offerCount: p.variations.length }
    : { "@type": "Offer", priceCurrency: "AED", price: p.min, url: abs(p.path) };
  offers.availability = site.storeStatus === "live" ? (p.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock") : "https://schema.org/PreOrder";
  const paragraphs = p.description.split(/(?<=[.!])\s+(?=[A-Z])/).reduce((acc, s) => { const last = acc[acc.length - 1]; if (last && last.length < 260) acc[acc.length - 1] = last + " " + s; else acc.push(s); return acc; }, []);
  page(p.path, {
    title: p.name, description: (p.short || p.description).slice(0, 155), catalog: catalogJson([p, ...related]),
    og: (pimg(p.images[0]) ? `${pimg(p.images[0]).key}-960.webp` : undefined),
    jsonld: [
      { "@type": "Product", name: p.name, description: p.description, image: p.images, sku: String(p.id), category: p.cat.title, brand: { "@type": "Brand", name: site.name }, url: abs(p.path), offers },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Store", item: abs("/shop/") }, { "@type": "ListItem", position: 2, name: p.cat.title, item: abs(`/${p.category_slug}/`) }, { "@type": "ListItem", position: 3, name: p.name, item: abs(p.path) }] },
    ],
    body: `
${storeNotice}
<div class="wrap">
  <div class="pdp" data-buy-scope>
    <div class="pdp__gallery">${p.images.slice(0, 4).map((u, i) => `<figure class="media" style="margin:0" data-lightbox>${productImg(u, { alt: i ? `${p.name}, detail ${i}` : p.name, sizes: i ? "(max-width: 900px) 88vw, 29vw" : "(max-width: 900px) 88vw, 58vw", eager: i === 0 })}</figure>`).join("")}</div>
    <div class="pdp__info">
      <ol class="crumbs"><li><a href="/shop/">Store</a></li><li><a href="/${p.category_slug}/">${p.cat.title}</a></li></ol>
      <h1 class="pdp__title">${esc(p.name)}</h1>
      <p class="pdp__price" data-price>${priceHtml(p)}</p>
      <p class="muted" style="margin-top:20px">${esc(p.short || paragraphs[0])}</p>
      ${buyForm(p)}
      <div class="accordion">
        <details open><summary>The story</summary><div>${paragraphs.map((t) => `<p>${esc(t)}</p>`).join("")}</div></details>
        <details><summary>Ingredients &amp; allergens</summary><div><p>Made by hand in our kitchen. For full ingredients and allergen information on ${esc(p.name.toLowerCase())}, please <a href="${wa(contact.general.whatsapp, `Hello, could you share the ingredients and allergens for ${p.name}?`)}">message us</a> before ordering—we’re happy to help.</p></div></details>
        <details><summary>Delivery</summary><div><p>We deliver our food products to selected areas, subject to availability; an estimated delivery time is confirmed with your order. As fresh food, products can’t be returned unless damaged or defective. <a href="${commerce("/legal-notices/")}">Full terms</a>.</p></div></details>
      </div>
    </div>
  </div>
</div>
${related.length ? `<section class="section section--tight"><div class="wrap"><div class="cat-head" style="margin-top:0"><div><h2 class="h2">From the same <em>shelf</em></h2></div><a class="link" href="/${p.category_slug}/">${p.cat.title} ${ARROW}</a></div><div class="products">${related.map((q) => productCard(q)).join("")}</div></div></section>` : ""}
<dialog class="lightbox" id="lightbox" aria-label="Enlarged image"><img alt=""></dialog>${quickViewDialog}`,
  });
}

/* ---------- 404, sitemap, robots, redirects, manifest ------------------- */
write("/404.html", layout({ title: "Page not found", path: "/404.html", body: `${pageHero({ eyebrow: "404", title: ["This page has", "left the <em>table.</em>"], lede: "Let’s find you a seat somewhere else." })}<section class="section section--tight" style="padding-top:0"><div class="wrap actions"><a class="btn" href="/">Home ${ARROW}</a><a class="link" href="/menu/">Menu</a><a class="link" href="/shop/">Store</a></div></section>` }));
const today = new Date().toISOString().slice(0, 10);
write("/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${abs(p)}</loc><lastmod>${today}</lastmod><priority>${p === "/" ? "1.0" : p.split("/").length > 3 ? "0.6" : "0.8"}</priority></url>`).join("\n")}\n</urlset>\n`);
write("/robots.txt", `User-agent: *\nAllow: /\nDisallow: /cart/\nDisallow: /checkout/\nDisallow: /my-account/\n\nSitemap: ${abs("/sitemap.xml")}\n`);
// Legacy URLs that have no direct equivalent in the new structure.
write("/_redirects", [
  "/blog/            /press/        301",
  "/coming-soon/     /             301",
  "/the-masterclass-edition/homemade-mamoul/        /the-masterclass-edition/  302",
  "/the-masterclass-edition/the-art-of-knafeh/      /the-masterclass-edition/  302",
  "/the-masterclass-edition/the-art-of-pavlova-amp-jam/ /the-masterclass-edition/  302",
].join("\n") + "\n");
// Hostinger runs LiteSpeed, which reads Apache .htaccess rules.
const shopHost = site.commerceOrigin.replace(/\/+$/, "");
const frontHost = new URL(site.origin).host.replace(/^www\./, "").replace(/\./g, "\\.");
write("/.htaccess", `# Generated by build.mjs: do not edit by hand.
# Static front end on Hostinger (LiteSpeed / Apache).
Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
RewriteEngine On

# One address: HTTPS, no www.
RewriteCond %{HTTPS} off [OR]
RewriteCond %{HTTP_HOST} ^www\\. [NC]
RewriteCond %{HTTP_HOST} ^(?:www\\.)?(.+)$ [NC]
RewriteRule ^ https://%1%{REQUEST_URI} [L,NE,R=301]

# WordPress lives on ${shopHost}: checkout, accounts, bookings, the dashboard and legal pages.
RewriteRule ^(cart|checkout|my-account|customer-dashboard|wc-api)(/.*)?$ ${shopHost}/$1$2 [L,NE,R=302]
RewriteRule ^(wp-admin|wp-login\\.php|wp-json)(.*)$ ${shopHost}/$1$2 [L,NE,R=302]
RewriteRule ^(cookie-policy|legal-notices)/?$ ${shopHost}/$1/ [L,R=301]
RewriteRule ^the-masterclass-edition/(maqloubeh|sourdough-101|vine-leaves|masterclass-booked)/?$ ${shopHost}/the-masterclass-edition/$1/ [L,R=302]

# Retired pages.
RewriteRule ^blog/?$ /press/ [L,R=301]
RewriteRule ^coming-soon/?$ / [L,R=301]
RewriteRule ^the-masterclass-edition/(homemade-mamoul|the-art-of-knafeh|the-art-of-pavlova-amp-jam)/?$ /the-masterclass-edition/ [L,R=302]
</IfModule>

<IfModule mod_headers.c>
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set X-Frame-Options "SAMEORIGIN"
Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
Header always set Strict-Transport-Security "max-age=31536000"
# HTML always revalidates so edits show at once; CSS/JS carry a ?v= version so they can be cached for a year.
<FilesMatch "\\.html$">
Header set Cache-Control "public, max-age=0, must-revalidate"
</FilesMatch>
<FilesMatch "\\.(css|js)$">
Header set Cache-Control "public, max-age=31536000, immutable"
</FilesMatch>
<FilesMatch "\\.(webp|png|jpe?g|svg|ico|woff2)$">
Header set Cache-Control "public, max-age=2592000"
</FilesMatch>
</IfModule>

<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml text/xml text/plain
</IfModule>
<IfModule mod_mime.c>
AddType image/webp .webp
AddType application/manifest+json .webmanifest
</IfModule>
`);
write("/site.webmanifest", JSON.stringify({ name: site.name, short_name: "Three", start_url: "/", display: "standalone", background_color: "#F5F0E7", theme_color: "#343C2B", icons: [{ src: "/assets/img/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/assets/img/icon-512.png", sizes: "512x512", type: "image/png" }] }, null, 1));

/* ---------- assets ------------------------------------------------------- */
fs.mkdirSync(path.join(OUT, "assets/css"), { recursive: true });
fs.mkdirSync(path.join(OUT, "assets/js"), { recursive: true });
fs.copyFileSync(path.join(ROOT, "src/css/main.css"), path.join(OUT, "assets/css/main.css"));
fs.copyFileSync(path.join(ROOT, "src/js/main.js"), path.join(OUT, "assets/js/main.js"));

console.log(`Built ${pages.length} pages (${products.length} products) into ${path.relative(process.cwd(), OUT) || "."}\n  content: ${C.source}\n  products: ${CATALOG_SOURCE}`);
