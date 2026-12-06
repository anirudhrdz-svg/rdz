// Helen & Sons — concept redesign. Static site generator (Node ≥ 18, no dependencies).
// node build.mjs  →  writes ./site
import { mkdirSync, writeFileSync, readFileSync, copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { site, pricing, offices, people, nav, services, story, reviews, milestones, CAPTURED } from "./data/content.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, "site");
const IMG = JSON.parse(readFileSync(join(ROOT, "data/images.json"), "utf8"));
const VERSION = Date.now().toString(36);

// ---------- helpers ----------
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const aed = (n) => (n == null ? "On request" : "AED " + n.toLocaleString("en-US"));
const dateLong = (iso) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const pkg = (k) => pricing.packages.find((p) => p.key === k);
const abs = (p) => site.origin + p;

function img(key, { alt, sizes = "100vw", cls = "", eager = false } = {}) {
  const set = IMG[key];
  if (!set) throw new Error("missing image " + key);
  const big = set[set.length - 1];
  const srcset = set.map((s) => `/assets/img/${s.file} ${s.w}w`).join(", ");
  return `<img src="/assets/img/${big.file}" srcset="${srcset}" sizes="${sizes}" width="${big.w}" height="${big.h}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ""} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

// Staging annotation: heading, source, canonical destination and test for a frame.
function note({ frame, source, canonical, test, status }) {
  return `<aside class="note" aria-label="Design annotation">
  <p class="note__frame">${esc(frame)}</p>
  <dl>
    ${source ? `<dt>Source</dt><dd>${source}</dd>` : ""}
    ${canonical ? `<dt>Canonical</dt><dd>${esc(canonical)}</dd>` : ""}
    ${test ? `<dt>Test</dt><dd>${esc(test)}</dd>` : ""}
    ${status ? `<dt>Status</dt><dd>${status}</dd>` : ""}
  </dl>
</aside>`;
}

const placeholder = (label, brief) =>
  `<figure class="placeholder" role="img" aria-label="${esc("Placeholder: " + label)}"><span class="placeholder__tag">Editorial placeholder</span><strong>${esc(label)}</strong><span>${esc(brief)}</span></figure>`;

function waLink(text, label = "Message us on WhatsApp", cls = "btn btn--wa") {
  const href = `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(text)}`;
  return `<a class="${cls}" href="${href}" data-wa data-wa-text="${esc(text)}" rel="noopener">${waIcon}<span>${esc(label)}</span></a>`;
}
const waIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3a.4.4 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z"/></svg>`;
const arrow = `<span aria-hidden="true" class="arr">→</span>`;
const sparkle = `<svg class="chip__ic" aria-hidden="true" viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z"/></svg>`;
const goSvg = `<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M7 17 17 7M8 7h9v9"/></svg>`;
const goIcon = `<span class="btn__ic" aria-hidden="true">${goSvg}</span>`;

// ---------- layout ----------
function header(path) {
  const group = (g) => `<details class="nav-group">
      <summary>${esc(g.label)}</summary>
      <div class="nav-panel">
        <a class="nav-panel__hub" href="${g.href}">${g.label === "Business Setup" ? "Start here: compare your setup options" : "All corporate services"} ${arrow}</a>
        <ul>${g.items.map(([t, u]) => `<li><a href="${u}">${esc(t)}</a></li>`).join("")}</ul>
      </div>
    </details>`;
  const cur = (u) => (path === u ? ' aria-current="page"' : "");
  return `<div class="stagebar" role="note">
  <p><strong>Concept preview</strong><span class="stagebar__long"> · Forms are demos. WhatsApp and CRM are disabled. Not indexed.</span></p>
  <div class="stagebar__tools"><button type="button" class="stagebar__btn" data-toggle-notes aria-pressed="false">Show annotations</button><a href="/preview/">Preview index</a></div>
</div>
<header class="masthead">
  <div class="masthead__in">
    <a class="brand" href="/" aria-label="Helen & Sons, home">
      <img src="/assets/img/logo-seal.webp" width="40" height="40" alt="">
      <span class="brand__name">Helen <span>&amp;</span> Sons</span>
    </a>
    <p class="descriptor">UAE business setup &amp; corporate services consultancy</p>
    <nav class="nav" aria-label="Main">
      ${group(nav.setup)}
      ${group(nav.corporate)}
      <a class="nav-link" href="/pricing/"${cur("/pricing/")}>Pricing</a>
      <a class="nav-link" href="/about/"${cur("/about/")}>About</a>
      <a class="nav-link" href="/contact/"${cur("/contact/")}>Contact</a>
    </nav>
    <div class="masthead__cta">
      <a class="btn btn--pill btn--primary btn--sm" href="/contact/">Talk to a consultant${goIcon}</a>
    </div>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu"><span class="menu-btn__bars" aria-hidden="true"></span><span>Menu</span></button>
  </div>
  <div class="mobile-menu" id="mobile-menu" hidden>
    <a class="mobile-menu__owner" href="/services/#run">I already have a UAE company ${arrow}</a>
    ${[nav.setup, nav.corporate]
      .map((g) => `<p class="mobile-menu__h"><a href="${g.href}">${esc(g.label)}</a></p><ul>${g.items.map(([t, u]) => `<li><a href="${u}">${esc(t)}</a></li>`).join("")}</ul>`)
      .join("")}
    <ul class="mobile-menu__top"><li><a href="/pricing/">Pricing</a></li><li><a href="/about/">About</a></li><li><a href="/contact/">Contact and offices</a></li></ul>
    <a class="btn btn--primary btn--block" href="/contact/">Talk to a consultant</a>
  </div>
</header>`;
}

function footer() {
  return `<footer class="footer">
  <div class="wrap footer__grid">
    <div class="footer__brand">
      <p class="brand__name">Helen <span>&amp;</span> Sons</p>
      <p>${esc(site.descriptor)}. Company formation, renewals, visas, PRO, banking support, accounting and tax for UAE businesses.</p>
      <p><a href="tel:${site.phone.tel}">${site.phone.display}</a><br><a href="mailto:${site.email}">${site.email}</a><br>${esc(site.hours)}</p>
    </div>
    <div><p class="footer__h">Start</p><ul>${services.filter((s) => s.r === "start").slice(0, 6).map((s) => `<li><a href="${s.u}">${esc(s.t)}</a></li>`).join("")}</ul></div>
    <div><p class="footer__h">Run your company</p><ul>${services.filter((s) => s.r === "run").slice(0, 7).map((s) => `<li><a href="${s.u}">${esc(s.t)}</a></li>`).join("")}<li><a href="/services/">All services</a></li></ul></div>
    <div><p class="footer__h">Offices</p><ul>${offices.map((o) => `<li><a href="/contact/#${o.key}">${esc(o.short)}</a></li>`).join("")}</ul>
      <p class="footer__h">Company</p><ul><li><a href="/about/">About</a></li><li><a href="/case-studies/">Client stories</a></li><li><a href="/blog/">Guides</a></li><li><a href="/privacy-policy/">Privacy policy</a></li></ul></div>
  </div>
  <div class="wrap footer__legal">
    <p>© 2026 ${esc(site.legalHeadOffice)} and associated Helen &amp; Sons entities. Helen &amp; Sons is a private consultancy. It isn’t a government body, and it doesn’t decide licence, visa or bank applications.</p>
  </div>
</footer>
<div class="dock" data-dock>
  <a class="btn btn--primary" href="/contact/">Talk to a consultant</a>
  ${waLink("Hi Helen & Sons, I'd like to talk to a consultant about my UAE company.", "WhatsApp", "btn btn--wa")}
</div>
<dialog class="wa-dialog" data-wa-dialog aria-labelledby="wa-title">
  <form method="dialog">
    <p class="tag tag--stage">Staging integration</p>
    <h2 id="wa-title">This would open WhatsApp</h2>
    <p>In the live site this button opens a chat with ${site.whatsapp.display}. You can edit the message first.</p>
    <label for="wa-msg">Message</label>
    <textarea id="wa-msg" rows="5" data-wa-msg></textarea>
    <p class="small" data-wa-href></p>
    <div class="row"><button class="btn btn--ghost" value="close">Close</button><button class="btn btn--wa" value="copy" data-wa-copy>Copy message</button></div>
  </form>
</dialog>`;
}

function crumbsHtml(crumbs) {
  if (!crumbs) return "";
  return `<nav class="crumbs wrap" aria-label="Breadcrumb"><ol>${crumbs
    .map(([t, u], i) => (i === crumbs.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${u}">${esc(t)}</a></li>`))
    .join("")}</ol></nav>`;
}
const crumbsLd = (crumbs) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map(([t, u], i) => ({ "@type": "ListItem", position: i + 1, name: t, item: abs(u) })),
});

const pages = [];
function page({ path, title, description, body, crumbs, jsonld = [], bodyClass = "", noindex = false }) {
  const ld = [...jsonld, ...(crumbs ? [crumbsLd(crumbs)] : [])];
  const html = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(path)}">
<!-- PREVIEW: keep noindex until a separate launch instruction. Remove on launch for indexable pages. -->
<meta name="robots" content="noindex, nofollow">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Helen &amp; Sons">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(path)}">
<meta property="og:image" content="${abs("/assets/img/team-office-1920.webp")}">
<meta name="theme-color" content="#030058">
<link rel="icon" href="/assets/img/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/img/icon-180.png">
<link rel="preload" href="/assets/fonts/instrument-sans-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/newsreader-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/main.css?v=${VERSION}">
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
${header(path)}
${crumbsHtml(crumbs)}
<main id="main">
${body}
</main>
${footer()}
<script src="/assets/js/main.js?v=${VERSION}" defer></script>
</body>
</html>`;
  pages.push({ path, title, description, noindex });
  const file = join(OUT, path === "/404/" ? "404.html" : path, path === "/404/" ? "" : "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// ---------- shared blocks ----------
const routes = [
  { key: "start", label: "I’m starting my first company", sub: "Setup options, first-year and renewal costs", href: "/services/#start" },
  { key: "expand", label: "I’m expanding into the UAE", sub: "Market entry, local operations and staffing", href: "/services/#expand" },
  { key: "run", label: "I already run a UAE business", sub: "Renewals, accounting, tax, visas and PRO", href: "/services/#run" },
];
const routeLinks = (cls = "") =>
  `<ul class="routes ${cls}">${routes
    .map((r) => `<li><a href="${r.href}" data-route="${r.key}"><span class="routes__label">${r.label}&nbsp;${arrow}</span><span class="routes__sub">${r.sub}</span></a></li>`)
    .join("")}<li class="routes__all"><a href="/services/">See all services</a></li></ul>`;

function personCard(p, line) {
  return `<figure class="person">
    ${img(p.img, { alt: `${p.name}, ${p.role}`, sizes: "72px", cls: "person__img" })}
    <figcaption><strong>${esc(p.name)}</strong><span>${esc(p.role)}</span>${line ? `<span class="person__line">${esc(line)}</span>` : ""}</figcaption>
  </figure>`;
}

function priceMeta() {
  return `<p class="price-meta">${esc(pricing.label)}, in ${pricing.currency}. From the published price list on helensons.ae/pricing, read ${dateLong(pricing.capturedOn)}. <span class="flag">Validity date pending confirmation</span></p>`;
}

function packageCards(keys, { compact = false } = {}) {
  return `<div class="plans${compact ? " plans--compact" : ""}">${keys
    .map((k) => {
      const p = pkg(k);
      const num = (n) => (n == null ? `<span class="plan__num plan__num--text">On request</span>` : `<span class="plan__cur">AED</span><span class="plan__num">${n.toLocaleString("en-US")}</span>`);
      return `<article class="plan" id="pkg-${p.key}">
      <p class="plan__jur">${esc(p.jurisdiction)}</p>
      <h3 class="plan__name">${esc(p.name)}</h3>
      <p class="plan__for">${esc(p.bestFor)}</p>
      <dl class="plan__money">
        <div><dt>First year</dt><dd>${num(p.firstYear)}</dd></div>
        <div><dt>Renewal</dt><dd>${num(p.renewal)}<small>${esc(p.renewalNote)}</small>${p.renewalStatus === "confirm" ? '<span class="flag">confirm</span>' : ""}</dd></div>
      </dl>
      <p class="plan__visa"><strong>${p.visas === 0 ? "No visa" : p.visas + " investor visa"}.</strong> ${esc(p.visaProcessing)}${p.visaStatus === "confirm" ? ' <span class="flag">confirm</span>' : ""}</p>
      ${
        compact
          ? ""
          : `<ul class="plan__list">${p.covers.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
      <p class="plan__extra"><span>Costs extra:</span> ${p.extra.map(esc).join(", ")}.</p>`
      }
      <a class="textlink" href="/contact/?need=start&amp;topic=quote&amp;package=${p.key}">Request an itemised quote ${arrow}</a>
    </article>`;
    })
    .join("")}</div>`;
}

function comparisonTable() {
  const rows = [
    ["Where your customers are", "Anywhere in the UAE, including shops, homes and government buyers", "Mostly outside the UAE, online, or other free zone companies; mainland sales usually need a distributor or extra permit", "Outside the UAE only"],
    ["Business activity", "Widest list, some activities need approval from another authority", "Set by each free zone’s activity list", "Holding, investment and international trade"],
    ["Premises", "Office or shop with an Ejari-registered lease; virtual office for some activities", "Flexi-desk, shared or dedicated office inside the zone", "Registered agent address, no UAE office"],
    ["Residence visas", "Linked to office size and activity", "Linked to the package and office type", "None"],
  ];
  return `<div class="table-wrap" role="region" aria-label="Mainland, free zone and offshore compared" tabindex="0"><table class="compare">
    <caption>How the three setup routes answer the same four questions. General guidance, not eligibility advice for your activity.</caption>
    <thead><tr><th scope="col">Question</th><th scope="col">Mainland</th><th scope="col">Free zone</th><th scope="col">Offshore</th></tr></thead>
    <tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c, i) => `<td data-label="${["Mainland", "Free zone", "Offshore"][i]}">${c}</td>`).join("")}</tr>`).join("")}</tbody>
    <tfoot><tr><th scope="row">Read the guide</th>
      <td data-label="Mainland"><a href="/company-formation-in-uae/mainland-company-formation-dubai/">Mainland company formation</a></td>
      <td data-label="Free zone"><a href="/company-formation-in-uae/free-zone-company-formation-dubai/">Free zone company formation</a></td>
      <td data-label="Offshore"><a href="/company-formation-in-uae/offshore-business-setup-dubai/">Offshore company setup</a></td></tr></tfoot>
  </table></div>`;
}

// Enquiry form. preset = { need, topic, wa }
const needs = [
  { v: "start", label: "Start a company", hint: "What will you sell, and who to? Do you need a visa?" },
  { v: "expand", label: "Expand into the UAE", hint: "Where is your business today, and what would the UAE entity do?" },
  { v: "support", label: "Get support for my company", hint: "Which authority issued your licence, and what needs doing?" },
];
function enquiry({ id = "talk", heading = "What are you trying to get done?", intro, preset = {}, compact = false, photo = "" } = {}) {
  const need = preset.need || "";
  return `<section class="enquiry${compact ? " enquiry--compact" : ""}${photo ? " enquiry--photo" : ""}" id="${id}" aria-labelledby="${id}-h" data-enquiry>
  ${photo ? `<div class="enquiry__media">${img(photo, { alt: "", sizes: "100vw" })}</div>` : ""}
  <div class="wrap enquiry__in">
    <div class="enquiry__head">
      <p class="chip chip--light">${sparkle}Get started</p>
      <h2 id="${id}-h" class="display">${esc(heading)}</h2>
      <p>${intro || "Choose one, tell us a few lines about it, and say how you’d like us to reply. A consultant answers during office hours, Mon–Sat 9:00–18:00."}</p>
      <p class="small">Prefer to talk now? Call <a href="tel:${site.phone.tel}">${site.phone.display}</a>.</p>
    </div>
    <form class="form" data-form novalidate action="/contact/thank-you/" method="get">
      <fieldset class="needs">
        <legend>I want to</legend>
        ${needs
          .map(
            (n) => `<label class="need"><input type="radio" name="need" value="${n.v}" ${need === n.v ? "checked" : ""} required data-hint="${esc(n.hint)}"><span>${n.label}</span></label>`
          )
          .join("")}
      </fieldset>
      <input type="hidden" name="topic" value="${esc(preset.topic || "")}">
      <input type="hidden" name="package" value="">
      <input type="hidden" name="source_page" value="">
      <input type="hidden" name="utm" value="">
      <div class="field"><label for="${id}-name">Your name</label><input id="${id}-name" name="name" autocomplete="name" required></div>
      <fieldset class="field method">
        <legend>Reply to me by</legend>
        <label><input type="radio" name="method" value="whatsapp" checked> WhatsApp</label>
        <label><input type="radio" name="method" value="phone"> Phone call</label>
        <label><input type="radio" name="method" value="email"> Email</label>
      </fieldset>
      <div class="field"><label for="${id}-contact" data-contact-label>WhatsApp number</label><input id="${id}-contact" name="contact" type="tel" autocomplete="tel" inputmode="tel" required placeholder="+971 5x xxx xxxx"></div>
      <div class="field"><label for="${id}-msg">What do you need?</label><textarea id="${id}-msg" name="message" rows="4" required data-msg placeholder="${esc((needs.find((n) => n.v === need) || needs[0]).hint)}"></textarea></div>
      <p class="form__error" role="alert" hidden data-error></p>
      <button class="btn btn--pill btn--primary btn--block" type="submit">Send to a consultant${goIcon}</button>
      <p class="small">We use these details only to reply to this enquiry. <a href="/privacy-policy/">Privacy policy</a>. <span class="demo">Demo form: nothing is sent.</span></p>
    </form>
    <div class="success" hidden data-success tabindex="-1">
      <p class="tag">Received</p>
      <h3 class="display">Thank you, <span data-s-name></span>. Here’s what happens next.</h3>
      <ol class="steps">
        <li>A consultant reads your note and replies by <strong data-s-method></strong> during office hours, Mon–Sat 9:00–18:00.</li>
        <li data-s-next></li>
        <li>You’ll get a written, itemised quote before you pay anything.</li>
      </ol>
      <p class="small">Your reference: <strong data-s-ref></strong></p>
      <div class="success__wa">
        <label for="${id}-wa">Want to continue on WhatsApp? Edit the message, then open the chat.</label>
        <textarea id="${id}-wa" rows="4" data-s-wa></textarea>
        <a class="btn btn--wa" href="#" data-wa data-wa-from="#${id}-wa">${waIcon}<span>Open WhatsApp</span></a>
      </div>
      <details class="stage-payload"><summary>Staging: payload that would go to TeleCRM</summary><pre data-s-payload></pre></details>
    </div>
  </div>
</section>`;
}

// ---------- HOME ----------
function home() {
  const ayesha = people.ayesha, renju = people.renju, abbas = people.abbas;
  const moments = [
    {
      when: "Weeks 1–2", title: "Prepare the bank application",
      lead: "Banks look for one consistent story about your activity, your customers and where your money comes from.",
      spec: [["You decide", "Which bank to approach, and how you describe the business."], ["We prepare", "Licence, MOA, activity description, sample contracts and source-of-funds documents, checked against each other."], ["You leave with", "A complete application. The bank makes its own decision, and no consultant can promise an account."]],
      who: `<p class="moment__team">Banking support team</p>`,
      links: [["Corporate bank account support", "/bank-account-opening-assistance-uae/corporate-bank-account-opening/"]],
    },
    {
      when: "The first invoice", title: "Set up the books",
      lead: "Your first invoice is also your first accounting record.",
      spec: [["You decide", "Who records invoices and expenses, and when to register for VAT and corporate tax."], ["We set up", "Zoho Books, an invoice template with the details customers ask for, and a monthly bank reconciliation."], ["You leave with", "Books that are current from invoice one, and your tax dates in writing."]],
      who: personCard(renju),
      links: [["Accounting and bookkeeping", "/accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/"]],
    },
    {
      when: "Months 3–6", title: "Hire the first employee",
      lead: "Before the offer letter goes out, check that your premises and licence allow another visa.",
      spec: [["You decide", "The role, the salary and the start date."], ["We handle", "Work permit, entry permit, medical, Emirates ID, labour contract and WPS payroll."], ["You leave with", "A hiring timeline you can share with your new starter."]],
      who: `<p class="moment__team">Visa and PRO team</p>`,
      links: [["Employment visas", "/uae-residence-visa/investor-partner-employment-visa-uae/"], ["PRO services", "/pro-services-uae/"]],
    },
    {
      when: "Months 10–11", title: "Renew the licence",
      lead: "Sixty days before expiry is the time to check the lease, the approvals and any fines.",
      spec: [["You decide", "Renew as it is, or add an activity, a partner or a trade name at the same time."], ["We file", "The renewal and any changes, in one application."], ["You leave with", "A renewal quote before you commit, and a licence that stays valid."]],
      who: personCard(abbas),
      links: [["Licence renewals and amendments", "/company-formation-in-uae/trade-license-renewal-dubai/"]],
    },
  ];
  const founders = [
    { name: "A solo adviser", who: "Advises companies in Europe from a laptop, and wants to live in the UAE.", rows: [["Customers", "Outside the UAE"], ["Activity", "Management consultancy"], ["Premises", "A flexi-desk is enough"], ["Visas", "One, for themselves"]], ask: "Can I invoice overseas clients from a free zone company, and what does the visa add to year one?" },
    { name: "A retailer", who: "Plans a homeware shop in Sharjah with two staff.", rows: [["Customers", "Walk-in shoppers in the UAE"], ["Activity", "Retail trading"], ["Premises", "A shop with an Ejari lease"], ["Visas", "Three: owner and two staff"]], ask: "Which approvals does the shop need before the licence, and how does the lease affect the visa quota?" },
  ];
  const team = [
    [ayesha, "Leads first meetings with founders", "/about/#team"],
    [renju, "Sets up books, VAT and corporate tax", "/about/#team"],
    [abbas, "Leads renewals and the follow-up after setup", "/about/#team"],
  ];
  const facts = [
    ["2007", "Year the firm opened"],
    ["4", "Offices in Sharjah, Dubai and Ajman"],
    [`AED ${pkg("zero-visa").firstYear.toLocaleString("en-US")}`, "Lowest published first-year package"],
  ];
  const body = `
<section class="xhero">
  ${note({ frame: "Home · Hero", source: "Brief headline and sub-copy. Image: helen-sons-dtec-session.webp from the live site (interim)", canonical: "/", test: "Existing owner reaches renewal support from the first screen via “I already have a UAE company”.", status: "Image interim → replace with Shot A (adviser listening across a desk)" })}
  <div class="xhero__media">${img("hero-cinema", { alt: "Two Helen & Sons consultants listening to a client at the Al Qasimia office", sizes: "100vw", eager: true })}</div>
  <div class="xhero__in wrap wrap--wide">
    <div class="xhero__copy">
      <p class="chip chip--light">${sparkle}UAE business setup and corporate services, since 2007</p>
      <h1 class="display display--xl">Your first UAE client is waiting. Let’s get your company ready.</h1>
      <p class="xhero__lede">Tell us what you’ll sell, who you’ll sell to and whether you need a visa. We’ll walk you through your setup options, first-year costs and what to expect at renewal.</p>
    </div>
    <div class="xhero__actions">
      <a class="btn btn--pill btn--light" href="#talk" data-preset-need="start">Talk to a consultant${goIcon}</a>
      <a class="textlink textlink--light" href="/services/#run">I already have a UAE company ${arrow}</a>
    </div>
  </div>
</section>

<section class="sec sec--paper sec--tight" aria-labelledby="routes-h">
  <div class="wrap wrap--wide">
    <header class="head head--center">
      <p class="chip">${sparkle}Where are you starting from?</p>
      <h2 id="routes-h" class="statement">“Can you send the proposal from your UAE company?” Most of our clients start with a question like this. Pick the one closest to yours.</h2>
    </header>
    <ul class="rcards">${routes
      .map(
        (r, i) => `<li><a class="rcard" href="${r.href}" data-route="${r.key}">
        <span class="rcard__n">0${i + 1}</span>
        <span class="rcard__label">${r.label}</span>
        <span class="rcard__sub">${r.sub}</span>
        <span class="rcard__go" aria-hidden="true">${goSvg}</span>
      </a></li>`
      )
      .join("")}</ul>
    <p class="center-actions"><a class="textlink" href="/services/">See all services ${arrow}</a></p>
  </div>
</section>

<section class="sec sec--white" id="where">
  ${note({ frame: "Home · First decision", source: "Comparison factors from live /company-formation-in-uae/ and homepage jurisdiction copy. Founder examples are illustrative.", canonical: "/company-formation-in-uae/", test: "First-time founder can tell which questions apply to them and open the matching jurisdiction guide.", status: "Consultant explanation: review by a named setup consultant before launch" })}
  <div class="wrap wrap--wide">
    <header class="head head--split">
      <div>
        <p class="chip">${sparkle}The first decision</p>
        <h2 class="display display--lg">Where will your customers be?</h2>
      </div>
      <p class="head__lede">It’s the first thing a consultant asks, because the answer decides the licence, the premises and the visas you can hold.</p>
    </header>
    <div class="where">
      <article class="card card--intro">
        <p>Customers in the UAE, whether shoppers, local companies or government buyers, usually point to a mainland licence. Customers abroad or online usually point to a free zone, which costs less to start.</p>
        <p>Three details settle it: the activity on the licence, the premises the authority expects, and how many visas you need in year one. Your consultant confirms what your activity allows before you pay anything.</p>
        ${personCard(ayesha, "Leads first meetings with founders")}
      </article>
      ${founders
        .map(
          (f) => `<article class="card founder">
        <p class="founder__tag">Illustrative founder</p>
        <h3>${f.name}</h3>
        <p class="founder__who">${f.who}</p>
        <dl class="spec">${f.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        <p class="founder__ask">“${f.ask}”</p>
      </article>`
        )
        .join("")}
    </div>
    <div class="card card--table">${comparisonTable()}</div>
    <p class="fineprint">General rules. Final eligibility depends on your activity and the authority, and your consultant confirms it in the consultation. <a class="textlink" href="/company-formation-in-uae/">Compare the three setups in detail ${arrow}</a></p>
  </div>
</section>

<section class="sec sec--paper" id="cost">
  ${note({ frame: "Home · Costs", source: `Pricing record ${pricing.id} (data/content.mjs), read from helensons.ae/pricing/ on ${dateLong(CAPTURED)}`, canonical: "/pricing/", test: "First-time founder compares first-year and renewal costs side by side, then opens the pricing page.", status: "Published figures · validity date and mainland visa processing to confirm" })}
  <div class="wrap wrap--wide">
    <header class="head head--center">
      <p class="chip">${sparkle}Packages and costs</p>
      <h2 class="display display--lg">What will it cost to open, and what will it cost to renew?</h2>
      <p class="head__lede">Three common starting points, each with the renewal for the same package beside the first-year price.</p>
      <p class="center-actions"><a class="btn btn--pill btn--primary" href="/contact/?need=start&amp;topic=quote">Request an itemised quote${goIcon}</a></p>
    </header>
    ${packageCards(["zero-visa", "one-visa", "mainland"])}
    ${priceMeta()}
    <p class="center-actions"><a class="textlink" href="/pricing/">Compare setup and renewal costs for every package ${arrow}</a></p>
  </div>
</section>

<section class="sec sec--white" id="after">
  ${note({ frame: "Home · Life after the licence", source: "Services and steps from live banking, accounting, visa and renewal pages. People and titles from /about/.", canonical: "/services/#run", test: "Each moment links to the matching service. Bank wording states the bank decides independently.", status: "Which named person fronts banking and hiring: to confirm" })}
  <div class="wrap wrap--wide">
    <header class="head head--split">
      <div>
        <p class="chip">${sparkle}After the licence</p>
        <h2 class="display display--lg">The licence is issued. Now a customer wants an invoice.</h2>
      </div>
      <p class="head__lede">Four moments come next in most companies’ first year, and each has someone who handles it.</p>
    </header>
    <div class="acc">
      <div class="acc__list">${moments
        .map(
          (m, i) => `<details class="acc__item" name="moments"${i === 0 ? " open" : ""}>
        <summary><span class="acc__n">0${i + 1}</span><span class="acc__t"><span class="acc__when">${m.when}</span>${m.title}</span><span class="acc__chev" aria-hidden="true"></span></summary>
        <div class="acc__body">
          <p class="acc__lead">${m.lead}</p>
          <dl class="spec">${m.spec.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
          <div class="acc__foot">${m.who}<p class="acc__links">${m.links.map(([t, u]) => `<a class="textlink" href="${u}">${t} ${arrow}</a>`).join("")}</p></div>
        </div>
      </details>`
        )
        .join("")}</div>
      <figure class="acc__media">${img("team-office-tall", { alt: "Helen & Sons consultants at the Al Qasimia office, Sharjah", sizes: "(max-width: 900px) 100vw, 46vw" })}</figure>
    </div>
  </div>
</section>

<section class="sec sec--ink" id="story">
  ${note({ frame: "Home · Client story", source: `<a href="${story.src}">${story.src}</a> (published with the client’s permission)`, canonical: "/case-studies/ertaqy-fz-llc/", test: "Every statement traces to the published case study. Quote is verbatim.", status: "Client logo/photo: placeholder until an authorised file is supplied" })}
  <div class="wrap wrap--wide story">
    <p class="chip chip--light">${sparkle}Client story · ${esc(story.client)}, ${esc(story.where)}</p>
    <blockquote class="bigquote"><p>“${esc(story.quote)}”</p><footer>${esc(story.founder)}, ${esc(story.founderRole)}</footer></blockquote>
    <div class="story__body">
      <h2 class="display display--md">Setting up from abroad, and the identity record that held up the bank account</h2>
      <dl class="story__steps">
        <div><dt>The question</dt><dd>${esc(story.question)}</dd></div>
        <div><dt>The decision</dt><dd>${esc(story.decision)}</dd></div>
        <div><dt>What went wrong</dt><dd>${esc(story.problem)}</dd></div>
        <div><dt>What the team did</dt><dd><ul>${story.did.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></dd></div>
        <div><dt>The outcome</dt><dd>${esc(story.outcome)}</dd></div>
      </dl>
      <aside class="story__aside">
        ${placeholder("Ertaqy FZ-LLC logo or authorised photograph", "Approved logo file or a photograph of the founder, with written consent for web use.")}
        <p><a class="btn btn--pill btn--light" href="/case-studies/ertaqy-fz-llc/">Read the full case study${goIcon}</a></p>
        <p><a class="textlink textlink--light" href="/about/#reviews">More reviews and milestones ${arrow}</a></p>
      </aside>
    </div>
  </div>
</section>

<section class="sec sec--white" id="people">
  ${note({ frame: "Home · People and place", source: "Founding year and founder from /about/; office details from /contact/ and site footer. Headshots and titles from /about/.", canonical: "/contact/", test: "A visitor who wants to meet someone finds the right office, its hours and a map link.", status: "Addresses published; match each to its Google Business Profile before launch" })}
  <div class="wrap wrap--wide">
    <header class="head head--center">
      <p class="chip">${sparkle}People and place</p>
      <h2 class="display display--lg">Since 2007, someone you can sit down with.</h2>
      <p class="head__lede">Anna Magritha Duplessis opened Helen and Sons Consultancy in 2007 to help founders get started in the UAE. Today you can book a meeting at the SAIF Zone head office, bring your passport copy and activity list, and leave knowing which setup fits and what it will cost.</p>
    </header>
    <ul class="facts">${facts.map(([n, t]) => `<li class="fact"><strong>${n}</strong><span>${t}</span></li>`).join("")}</ul>
    <ul class="team">${team
      .map(
        ([p, line, href]) => `<li class="tcard">
        <div class="tcard__img">${img(p.img, { alt: `${p.name}, ${p.role}`, sizes: "(max-width: 760px) 100vw, 33vw" })}<a class="tcard__go" href="${href}" aria-label="More about ${esc(p.name)}">${goSvg}</a></div>
        <p class="tcard__name"><strong>${esc(p.name)}</strong> <span>· ${esc(p.role)}</span></p>
        <p class="tcard__line">${esc(line)}</p>
      </li>`
      )
      .join("")}</ul>
    <ul class="offices">${offices
      .map(
        (o) => `<li class="office">
      <h3>${esc(o.name)}</h3>
      <p class="office__addr">${o.lines.map(esc).join("<br>")}</p>
      <p class="office__hours">${esc(o.hours)}</p>
      <p class="office__links"><a href="${o.map}" rel="noopener">Directions</a><a href="tel:${o.phone.tel}">${o.phone.display}</a></p>
      <a class="textlink" href="/contact/#${o.key}">What this office handles ${arrow}</a>
    </li>`
      )
      .join("")}</ul>
    <p class="center-actions"><a class="textlink" href="/about/">Our story and the whole team ${arrow}</a></p>
  </div>
</section>

${enquiry({ photo: "team-cinema" })}
${note({ frame: "Home · Enquiry", source: "Fields reduced from live /contact/ and homepage forms", canonical: "/contact/", test: "Chosen route and topic travel into the payload, the success state and the WhatsApp text. Dock hides while the form is on screen.", status: "Demo submission · TeleCRM and WhatsApp disabled in preview" })}
`;
  page({
    path: "/",
    title: "UAE Business Setup Consultants | Helen & Sons",
    description: "Start, expand or run a UAE company with Helen & Sons, consultants since 2007. Compare mainland and free zone setup, first-year and renewal costs, and meet us in SAIF Zone, Dubai, Sharjah or Ajman.",
    body,
    bodyClass: "home",
    jsonld: [orgLd()],
  });
}

function orgLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": abs("/#org"),
    name: "Helen & Sons",
    legalName: site.legalHeadOffice,
    alternateName: "Helen and Sons Consultancy",
    url: abs("/"),
    logo: abs("/assets/img/icon-512.png"),
    foundingDate: "2007",
    founder: { "@type": "Person", name: "Anna Magritha Duplessis" },
    email: site.email,
    telephone: site.phone.tel,
    sameAs: Object.values(site.social),
    subOrganization: offices.map((o) => ({ "@id": abs(`/contact/#${o.key}`) })),
  };
}

// ---------- SERVICES (route hub) ----------
function servicesPage() {
  const group = (r, h, intro, cta) => `<section class="route" id="${r}" aria-labelledby="${r}-h">
    <div class="wrap">
      <h2 id="${r}-h" class="display">${h}</h2>
      <p class="lede lede--narrow">${intro}</p>
      <ul class="svc-list">${services
        .filter((s) => s.r === r)
        .map((s) => `<li><a href="${s.u}"><strong>${esc(s.t)}</strong><span>${esc(s.d)}</span></a>${s.built ? '<span class="tag">In preview</span>' : ""}</li>`)
        .join("")}</ul>
      ${cta}
    </div>
  </section>`;
  const body = `
<section class="page-head wrap">
  <h1 class="display display--lg">Every service, grouped by where you are</h1>
  <p class="lede">Choose the line that sounds like you. Each group lists the services people in your position ask about first.</p>
  ${routeLinks("routes--inline")}
</section>
${group("start", "Starting your first company", "You know the work and the customer. Now you need a licence, a first-year budget and a plan for renewal.", `<a class="btn btn--primary" href="/contact/?need=start">Talk to a setup consultant</a>`)}
${group("expand", "Expanding into the UAE", "You already run a business elsewhere. The questions are about market entry, the right legal form, local operations and the people you’ll hire.", `<a class="btn btn--primary" href="/contact/?need=expand&amp;topic=market-entry">Book a market-entry consultation</a>`)}
${group("run", "Running a UAE business", "Your company is open. These are the services that keep it trading: renewals, books, tax, visas and the government errands in between.", `<div class="row"><a class="btn btn--primary" href="/company-formation-in-uae/trade-license-renewal-dubai/">Start my licence renewal</a> <a class="btn btn--ghost" href="/contact/?need=support">Ask about something else</a></div>`)}
${note({ frame: "Services hub", source: "All live service URLs from the 11 sitemaps (see docs/03)", canonical: "/services/", test: "Each homepage route link lands on its group; ‘See all services’ returns here.", status: "Market-entry consultation has no live page yet: routed to /contact/ with intent carried" })}
`;
  page({
    path: "/services/",
    title: "UAE Business Services: Setup, Renewals, Visas, Tax | Helen & Sons",
    description: "Every Helen & Sons service, grouped for founders starting a UAE company, businesses expanding into the UAE, and owners running one: formation, renewals, visas, PRO, banking, accounting and tax.",
    body,
    crumbs: [["Home", "/"], ["Services", "/services/"]],
  });
}

// ---------- shared service-page frame: five questions ----------
function servicePage({ path, title, description, crumbs, h1, kicker, open, who, decision, answer, doList, bring, start, after = "", jsonld = [] }) {
  const body = `
<section class="svc-hero wrap">
  <p class="kicker">${kicker}</p>
  <h1 class="display display--lg">${h1}</h1>
  <p class="lede">${open}</p>
</section>
<div class="wrap svc-grid">
  <nav class="toc" aria-label="On this page"><p>On this page</p><ol>
    <li><a href="#who">Who comes here</a></li><li><a href="#decision">The decision</a></li><li><a href="#do">What we do</a></li><li><a href="#bring">What to bring</a></li><li><a href="#start">How to start</a></li></ol></nav>
  <div class="svc-body">
    ${answer || ""}
    <section id="who" class="q"><h2>Who comes here?</h2>${who}</section>
    <section id="decision" class="q"><h2>What decision are you facing?</h2>${decision}</section>
    <section id="do" class="q"><h2>What will Helen &amp; Sons do?</h2>${doList}</section>
    <section id="bring" class="q"><h2>What information should you bring?</h2>${bring}</section>
    ${after}
  </div>
</div>
${start}`;
  page({ path, title, description, body, crumbs, jsonld });
}

// ---------- FORMATION ----------
function formation() {
  const answer = `<section class="answer" aria-labelledby="ans-h">
    <h2 id="ans-h">Should I set up my UAE company on the mainland or in a free zone?</h2>
    <p class="answer__short">Choose by where your customers are. A mainland licence suits businesses that sell directly to customers and companies inside the UAE. A free zone licence usually costs less to start and suits companies whose customers are abroad or online. Offshore suits holding and international trade, with no UAE visa. Your business activity, the premises the authority requires and the number of visas you need can change the answer, so confirm your activity with a consultant before you pay.</p>
    <p class="answer__meta">Applies to: founders forming a new UAE company. Reviewed by: <span class="flag">named setup consultant, pending</span> · Last reviewed: <span class="flag">pending</span></p>
    ${comparisonTable()}
    <p class="small">General guidance written by Helen &amp; Sons. Licensing rules are set by each emirate’s economic department and each free zone authority; they decide every application.</p>
  </section>
  ${note({ frame: "Formation · Answer block (AEO)", source: "Live /company-formation-in-uae/ and homepage jurisdiction copy, rewritten", canonical: "/company-formation-in-uae/", test: "Paragraph lifted alone still states who it applies to, what changes it and the next step.", status: "Needs named reviewer and review date before launch" })}`;
  servicePage({
    path: "/company-formation-in-uae/",
    title: "Mainland or Free Zone? UAE Company Formation | Helen & Sons",
    description: "Compare mainland, free zone and offshore company formation in the UAE by customers, activity, premises and visas, then see first-year and renewal costs for each Helen & Sons package.",
    crumbs: [["Home", "/"], ["Business Setup", "/company-formation-in-uae/"]],
    kicker: "Business setup · Company formation in the UAE",
    h1: "Mainland, free zone or offshore: which UAE company fits your business?",
    open: "Most founders arrive with one of two questions: where should I register, and what will the first year cost? This page answers the first in full and links straight to the second.",
    answer,
    who: `<p>Founders forming their first UAE company, overseas businesses adding a UAE entity, and freelancers moving from a permit to a licence. If you already hold a licence and need to change it, go to <a href="/company-formation-in-uae/trade-license-renewal-dubai/">renewals and amendments</a>.</p>`,
    decision: `<p>You’re choosing the authority that will issue your licence. That choice fixes where you can trade, the premises you’ll need, how many visas you can sponsor and what you’ll pay every year after. Changing it later usually means a new licence.</p>
      <div class="duo duo--inline">
        <article class="case"><h3>If your customers are abroad</h3><p>A free zone licence with a flexi-desk is often the lowest-cost start. Check the zone lists your exact activity, and whether you’ll sell to UAE mainland customers later.</p><a class="link" href="/company-formation-in-uae/free-zone-company-formation-dubai/">Free zone formation ${arrow}</a></article>
        <article class="case"><h3>If your customers are in the UAE</h3><p>A mainland licence lets you sell to anyone in the country and bid for local contracts. Budget for an Ejari-registered office and any approvals your activity needs.</p><a class="link" href="/company-formation-in-uae/mainland-company-formation-dubai/">Mainland formation ${arrow}</a></article>
      </div>`,
    doList: `<ol class="numbered">
      <li><strong>Confirm your activity.</strong> We match what you’ll actually do to the authority’s activity list, because a mismatch causes problems at the bank and at renewal.</li>
      <li><strong>Compare two or three routes in writing.</strong> First-year cost, renewal cost, premises and visa allocation side by side.</li>
      <li><strong>Reserve your trade name and get initial approval.</strong></li>
      <li><strong>Prepare and file the application</strong>, including the MOA and lease where your package includes them.</li>
      <li><strong>Issue the licence</strong>, then arrange visa, medical and Emirates ID where your package includes a visa.</li>
      <li><strong>Prepare your bank application file.</strong> The bank makes its own decision.</li>
    </ol>
    <p>Most setups take one to three weeks from complete documents to licence. Visas and the bank account follow after that.</p>`,
    bring: `<ul class="checklist">
      <li>Passport copies of every shareholder and the manager</li>
      <li>Your activity list, in your own words is fine</li>
      <li>Where your customers are, and whether you’ll sell to UAE consumers</li>
      <li>The number of visas you expect to need in year one</li>
      <li>UAE visa and Emirates ID copies, if you’re already resident</li>
      <li>For a company shareholder: attested certificate of incorporation, MOA and board resolution</li>
    </ul>`,
    after: `<section class="q" id="cost"><h2>What will it cost in year one, and at renewal?</h2>
      ${packageCards(["zero-visa", "one-visa", "mainland", "offshore"], { compact: true })}
      ${priceMeta()}
      <p><a class="link" href="/pricing/">See what each package covers and what costs extra ${arrow}</a></p></section>
      <section class="q"><h2>Read more before you decide</h2><ul class="link-list">
        <li><a href="/mainland-vs-free-zone-vs-offshore-in-the-uae-which-structure-actually-fits-your-business/">Mainland vs free zone vs offshore: which structure fits your business</a></li>
        <li><a href="/free-zone-vs-mainland-cost-comparison-in-dubai/">Free zone vs mainland cost comparison in Dubai</a></li>
        <li><a href="/what-is-the-difference-between-fze-and-fzco/">What is the difference between an FZE and an FZCO?</a></li>
        <li><a href="/llc-vs-fzco-vs-branch/">LLC vs FZCO vs branch</a></li>
        <li><a href="/area/">Setup by emirate and free zone</a></li></ul></section>
      <section class="q faq"><h2>Questions founders ask next</h2>
        <details><summary>Can I own 100% of a mainland company?</summary><p>For most activities, yes. A small number of activities still need a UAE national partner or have other conditions. We check yours against the current list before you apply.</p></details>
        <details><summary>Can a free zone company sell to customers in Dubai?</summary><p>It depends on the zone and the activity. Many free zone companies serve mainland customers through a distributor or with an additional permit. Ask before you choose, if UAE sales are part of your plan.</p></details>
        <details><summary>Do I need to be in the UAE to set up?</summary><p>Not for the licence itself in most cases. You’ll need to be here for the visa medical and Emirates ID biometrics, and most banks will want to meet you.</p></details>
      </section>`,
    start: enquiry({ heading: "Ready to compare your options?", intro: "Tell us your activity, where your customers are and how many visas you need. We’ll reply with two or three routes and the first-year and renewal cost of each.", preset: { need: "start", topic: "formation" } }),
    jsonld: [],
  });
}

// ---------- RENEWAL (existing-owner service page) ----------
function renewal() {
  const abbas = people.abbas;
  const authorities = [
    ["", "Choose the issuing authority"],
    ["det", "Dubai mainland: Department of Economy and Tourism (DET)"],
    ["sedd", "Sharjah mainland: Sharjah Economic Development Department"],
    ["ajman-ded", "Ajman mainland: Ajman Department of Economic Development"],
    ["saif", "SAIF Zone (Sharjah Airport International Free Zone)"],
    ["rakez", "RAKEZ (Ras Al Khaimah Economic Zone)"],
    ["shams", "Shams (Sharjah Media City)"],
    ["ifza", "IFZA (Dubai)"],
    ["other-fz", "Another free zone"],
    ["unknown", "I’m not sure"],
  ];
  const answer = `<section class="answer" aria-labelledby="ans-h" data-renewal>
    <h2 id="ans-h">When does your trade licence expire?</h2>
    <p class="answer__short">Renew with the authority that issued your licence: the emirate’s economic department for a mainland company, or your free zone authority for a free zone company. Start 30 to 60 days before expiry, because the authority checks your lease or Ejari, any activity approvals and outstanding fines first, and a lapse in any of them stops the renewal until it’s fixed.</p>
    <div class="renew-tool">
      <div class="field"><label for="exp">Expiry date on your licence</label><input type="date" id="exp" data-exp></div>
      <div class="field"><label for="auth">Issuing authority</label><select id="auth" data-auth>${authorities.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join("")}</select></div>
      <div class="renew-out" aria-live="polite" data-renew-out><p>Enter your expiry date and authority to see where you are in the renewal window and the documents to prepare.</p></div>
    </div>
    <p class="answer__meta">Applies to: UAE mainland and free zone licences. Reviewed by: ${esc(abbas.name)}, ${esc(abbas.role)} <span class="flag">review pending</span> · Last reviewed: <span class="flag">pending</span></p>
  </section>
  ${note({ frame: "Renewal · Answer block + expiry check", source: "Live /company-formation-in-uae/trade-license-renewal-dubai/ (renewal window, documents)", canonical: "/company-formation-in-uae/trade-license-renewal-dubai/", test: "Owner enters expiry + authority, sees window status and checklist, starts renewal with authority carried into the enquiry.", status: "Checklists per authority need sign-off by the renewals lead; fines and grace periods are not stated" })}`;
  servicePage({
    path: "/company-formation-in-uae/trade-license-renewal-dubai/",
    title: "Trade Licence Renewal in Dubai & the UAE: Documents and Timing | Helen & Sons",
    description: "Renew your UAE trade licence on time: when to start, the documents each authority asks for, and how Helen & Sons files the renewal and any amendments together.",
    crumbs: [["Home", "/"], ["Corporate Services", "/services/"], ["Licence renewals and amendments", "/company-formation-in-uae/trade-license-renewal-dubai/"]],
    kicker: "Corporate services · Renewals and amendments",
    h1: "Renew your trade licence before it expires, and change what needs changing at the same time.",
    open: "If your licence expires in the next two months, or already has, start here. Tell us the date and the issuing authority, and we’ll tell you what to prepare.",
    answer,
    who: `<p>Owners whose licence expires within about 60 days, owners whose licence has already expired, and owners who want to add an activity, change a partner or manager, or update the trade name at renewal.</p>`,
    decision: `<p>Renew the licence as it is, or make changes in the same application. Changes filed at renewal mean one set of fees and approvals instead of two. If the company has stopped trading, the decision may be <a href="/company-formation-in-uae/company-liquidation-deregistration-uae/">closing it properly</a> instead.</p>`,
    doList: `<ol class="numbered">
      <li><strong>Review your file:</strong> expiry date, open fines, partner, manager and activity details, and your corporate tax registration.</li>
      <li><strong>Renew what has lapsed first:</strong> tenancy and Ejari, a free zone lease or flexi-desk, or an activity approval.</li>
      <li><strong>File the renewal and any amendments together</strong> through the authority’s channel.</li>
      <li><strong>You review and pay the authority’s voucher.</strong> We help you clear any fines at the same time.</li>
      <li><strong>You receive the renewed licence</strong>, and we update the establishment card where needed.</li>
    </ol>
    ${personCard(abbas, "Leads renewals and the follow-up with owners after setup")}`,
    bring: `<div class="duo duo--inline">
      <div><h3>Every renewal</h3><ul class="checklist">
        <li>A copy of your current trade licence</li>
        <li>The issuing authority and licence number</li>
        <li>Valid tenancy contract and Ejari (mainland), or renewed lease or flexi-desk (free zone)</li>
        <li>Proof that outstanding fines are cleared, or a list of them</li>
      </ul></div>
      <div><h3>Only if it applies</h3><ul class="checklist">
        <li>Passport copies of partners, if the authority asks</li>
        <li>Renewed external approvals for regulated activities</li>
        <li>Audited accounts, if your free zone asks for them at renewal</li>
        <li>Details of any change: new activity, partner, manager or trade name</li>
      </ul></div>
    </div>
    <p class="small">Requirements differ by authority. Your consultant confirms the list for your licence before you submit anything.</p>`,
    after: `<section class="q faq"><h2>Questions owners ask at renewal</h2>
      <details><summary>My licence has already expired. What now?</summary><p>Don’t wait. We check your fines, renew the tenancy or approvals that lapsed, and submit the renewal as soon as the file is complete. Expired licences can block visa and labour transactions, and banks may restrict the account until it’s valid again.</p></details>
      <details><summary>Can I renew for more than one year?</summary><p>Some authorities allow multi-year renewal. Ask us whether yours does.</p></details>
      <details><summary>Can I renew online myself?</summary><p>For a Dubai mainland licence with a valid Ejari, no fines and no changes, the online renewal is quick. If any of those is out of date, or you need to change something, it’s usually faster for us to handle it.</p></details>
    </section>
    <section class="q"><h2>Related services</h2><ul class="link-list">
      <li><a href="/corporate-compliance-uae/regulatory-compliance-licence-maintenance/">Licence maintenance between renewals</a></li>
      <li><a href="/uae-residence-visa/">Visa renewals for you, your staff and family</a></li>
      <li><a href="/accounting-tax-services-dubai/corporate-tax-registration-filing-uae/">Corporate tax registration and filing</a></li></ul></section>`,
    start: enquiry({
      heading: "Start your renewal",
      intro: "Send your licence’s issuing authority and expiry date. We’ll check your status and fines and reply with a renewal quote.",
      preset: { need: "support", topic: "renewal" },
    }),
  });
}

// ---------- ACCOUNTING (template example #2) ----------
function bookkeeping() {
  const renju = people.renju;
  const answer = `<section class="answer" aria-labelledby="ans-h">
    <h2 id="ans-h">What records should I keep from my first UAE invoice?</h2>
    <p class="answer__short">From your first sale, keep every invoice you issue, every bill and receipt you pay, your bank statements and the contracts behind them, in one system and in date order. Number invoices in sequence and show your company’s name, address and licence details on each. The Federal Tax Authority sets how long records must be kept and what a tax invoice must show once you’re registered for VAT; check its current guidance or ask us for your case.</p>
    <ul class="checklist">
      <li>Sales invoices, numbered in sequence, with the customer’s details</li>
      <li>Purchase invoices, bills and receipts</li>
      <li>Bank statements for every company account</li>
      <li>Contracts, quotations and purchase orders behind each sale</li>
      <li>Payroll records and WPS files once you hire</li>
      <li>Fixed-asset and inventory records, if you hold stock</li>
    </ul>
    <p class="answer__meta">Applies to: UAE companies from their first transaction. Official guidance: <a href="https://tax.gov.ae/en/" rel="noopener">Federal Tax Authority</a> · Reviewed by: ${esc(renju.name)}, ${esc(renju.role)} <span class="flag">review pending</span></p>
  </section>
  ${note({ frame: "Bookkeeping · Answer block", source: "Live /accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/ and FTA guidance (to link exact pages)", canonical: "/accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/", test: "Checklist renders as HTML on mobile; regulatory claims link to the FTA.", status: "Retention periods and invoice fields deliberately not stated until the reviewer confirms current FTA wording" })}`;
  servicePage({
    path: "/accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/",
    title: "Accounting & Bookkeeping for UAE Companies | Helen & Sons",
    description: "Bookkeeping for UAE companies from the first invoice: the records to keep, Zoho Books setup, monthly reconciliation and VAT and corporate tax readiness, by Helen & Sons.",
    crumbs: [["Home", "/"], ["Corporate Services", "/services/"], ["Accounting and tax", "/accounting-tax-services-dubai/"], ["Accounting and bookkeeping", "/accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/"]],
    kicker: "Corporate services · Accounting and bookkeeping",
    h1: "Who’s keeping track of the invoices you’ve already sent?",
    open: "If the answer is a spreadsheet, a folder of PDFs or nobody yet, this page is for you. Start with the records list, then decide who keeps the books.",
    answer,
    who: `<p>New companies about to issue their first invoice, owners who’ve been keeping records themselves and are falling behind, and companies preparing for VAT registration or their first corporate tax return.</p>`,
    decision: `<p>Keep the books yourself with software, hand them to a bookkeeper, or bring in an accountant who also prepares your VAT and corporate tax filings. The right choice depends on how many transactions you have each month and whether you’re registered for VAT.</p>`,
    doList: `<ol class="numbered">
      <li><strong>Set up Zoho Books</strong> with a chart of accounts that fits your activity.</li>
      <li><strong>Bring in what you have</strong>: invoices, bills and bank statements since the licence was issued.</li>
      <li><strong>Reconcile every month</strong> and send you a short summary of income, costs and what you’re owed.</li>
      <li><strong>Watch the tax dates:</strong> we tell you when VAT registration or a corporate tax filing applies to you.</li>
    </ol>
    ${personCard(renju, "Sets up the books and leads monthly reconciliation")}`,
    bring: `<ul class="checklist"><li>Your trade licence and the date it was issued</li><li>Bank statements since the account opened</li><li>Invoices issued and bills paid so far</li><li>An estimate of monthly transactions</li><li>Your VAT and corporate tax registration numbers, if you have them</li></ul>`,
    after: `<section class="q"><h2>Related services</h2><ul class="link-list">
      <li><a href="/accounting-tax-services-dubai/vat-registration-return-filing-uae/">VAT registration and returns</a></li>
      <li><a href="/accounting-tax-services-dubai/corporate-tax-registration-filing-uae/">Corporate tax registration and filing</a></li>
      <li><a href="/accounting-tax-services-dubai/payroll-audit-support-uae/">Payroll and audit support</a>, once you hire</li></ul></section>`,
    start: enquiry({ heading: "Hand over the books", intro: "Tell us roughly how many invoices and bills you handle each month, and whether you’re registered for VAT.", preset: { need: "support", topic: "accounting" } }),
  });
}

// ---------- PRICING ----------
function pricingPage() {
  const P = pricing.packages;
  const row = (label, fn) => `<tr><th scope="row">${label}</th>${P.map((p) => `<td data-label="${esc(p.name)}">${fn(p)}</td>`).join("")}</tr>`;
  const body = `
<section class="page-head wrap">
  <p class="kicker">Pricing · ${esc(pricing.label)}</p>
  <h1 class="display display--lg">Setup and renewal costs, side by side</h1>
</section>
<div class="wrap">
  <section class="answer" aria-labelledby="ans-h">
    <h2 id="ans-h">How much will I pay to set up and renew a UAE company?</h2>
    <p class="answer__short">The total depends on the licensing authority, business activity and number of visas you need. Compare the first-year setup total with the renewal total for the same package. Check whether the figure covers visa processing, workspace and any activity-specific approvals.</p>
    <p class="answer__meta">Applies to: new companies using a Helen &amp; Sons package. Prices are Helen &amp; Sons pricing, not government fee schedules. Next step: <a href="/contact/?need=start&amp;topic=quote">request an itemised quote</a> for your activity.</p>
  </section>
  ${note({ frame: "Pricing · Answer + comparison", source: `Record ${pricing.id}: every amount below is read from data/content.mjs, captured from helensons.ae/pricing/ on ${dateLong(CAPTURED)}`, canonical: "/pricing/", test: "Founder compares first-year and renewal for the same package and requests a quote without scrolling past the table.", status: "Validity date, approver, mainland visa processing and offshore renewal: confirm" })}
  <div class="pricing-layout">
    <div class="table-wrap" role="region" aria-label="Package comparison" tabindex="0"><table class="compare compare--price">
      <caption>${esc(pricing.label)}, in ${pricing.currency}. Read from the published price list on ${dateLong(pricing.capturedOn)}. <span class="flag">Valid until: pending</span></caption>
      <thead><tr><th scope="col">Package</th>${P.map((p) => `<th scope="col">${esc(p.name)}<span>${esc(p.jurisdiction)}</span></th>`).join("")}</tr></thead>
      <tbody>
        ${row("First-year total", (p) => `<strong class="num">${aed(p.firstYear)}</strong>`)}
        ${row("Renewal", (p) => `<strong class="num">${aed(p.renewal)}</strong><small>${esc(p.renewalNote)}</small>${p.renewalStatus === "confirm" ? '<span class="flag">confirm</span>' : ""}`)}
        ${row("Visas in package", (p) => (p.visas ? `${p.visas} investor visa` : "None"))}
        ${row("Visa processing", (p) => esc(p.visaProcessing) + (p.visaStatus === "confirm" ? ' <span class="flag">confirm</span>' : ""))}
        ${row("Covered", (p) => `<ul class="ticks">${p.covers.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`)}
        ${row("Costs extra", (p) => `<ul class="extras">${p.extra.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`)}
        ${row("Licence usually issued in", (p) => esc(p.issued))}
        ${row("Best for", (p) => esc(p.bestFor))}
        ${row("", (p) => `<a class="btn btn--primary btn--sm" href="/contact/?need=start&amp;topic=quote&amp;package=${p.key}">Request an itemised quote</a>`)}
      </tbody>
    </table></div>
    <aside class="quote-box">
      <h2>Request an itemised quote</h2>
      <p>Your final figure depends on your activity and authority. We send it in writing, with government fees and our fee shown separately, before you pay.</p>
      <a class="btn btn--primary btn--block" href="/contact/?need=start&amp;topic=quote">Request an itemised quote</a>
      ${waLink("Hi Helen & Sons, I'd like an itemised quote. My activity is: ", "Ask on WhatsApp", "btn btn--wa btn--block")}
    </aside>
  </div>
  <section class="q"><h2>Costs that sit outside every package</h2>
    <p>Some costs depend on your activity, premises or team, so we quote them separately and list them in your written quote.</p>
    <ul class="outside">${pricing.outside.map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join("")}</ul>
  </section>
  <section class="q"><h2>What a fee line means <span class="tag">Placeholder for GEO</span></h2>
    ${placeholder("Annotated sample quotation", "A real (anonymised) quotation for one activity in one authority, each line labelled: government fee, free zone fee, Helen & Sons fee, optional. Reviewed and dated by the consultant who prepared it.")}
  </section>
  <section class="q faq"><h2>Pricing questions</h2>
    <details><summary>Is a visa included in the package price?</summary><p>The One Visa package includes one investor visa, with medical and Emirates ID processing. The Zero Visa package has no visa. Extra visas for partners, staff or family are priced separately.</p></details>
    <details><summary>Why is the renewal lower than the first year for some packages?</summary><p>The first year includes one-time items such as initial approvals, the MOA and visa processing. The renewal covers the licence and lease for another year. Visa renewals follow their own cycle.</p></details>
    <details><summary>Can I start with Zero Visa and add a visa later?</summary><p>Yes. The cost of adding a visa depends on your free zone and office type, so ask for a quote when you’re ready.</p></details>
  </section>
  <p><a class="link" href="/company-formation-in-uae/">Not sure which setup fits? Compare mainland, free zone and offshore ${arrow}</a></p>
</div>
${enquiry({ heading: "Get the cost for your activity", intro: "Tell us your activity, the emirate you prefer and how many visas you need. We’ll send an itemised quote with first-year and renewal totals.", preset: { need: "start", topic: "quote" } })}`;
  page({
    path: "/pricing/",
    title: "UAE Business Setup Cost: Year One and Renewal | Helen & Sons",
    description: "Helen & Sons package pricing in AED: first-year and renewal totals side by side, visa allocation, what each package covers and what costs extra. Request an itemised quote for your activity.",
    body,
    crumbs: [["Home", "/"], ["Pricing", "/pricing/"]],
  });
}

// ---------- ABOUT ----------
function about() {
  const body = `
<section class="page-head wrap">
  <p class="kicker">About Helen &amp; Sons</p>
  <h1 class="display display--lg">A consultancy you can visit, since 2007</h1>
  <p class="lede">Helen &amp; Sons helps founders start UAE companies and helps owners keep them running: formation, renewals, visas, PRO work, banking support, accounting and tax.</p>
</section>
<section class="wrap about-origin">
  <figure>${img("founder", { alt: "Anna Magritha Duplessis, founder of Helen & Sons", sizes: "(max-width: 760px) 60vw, 320px" })}<figcaption>Anna Magritha Duplessis, Founder</figcaption></figure>
  <div>
    <h2 class="display">How it began</h2>
    <p>Anna Magritha Duplessis founded Helen and Sons Consultancy in 2007 to guide founders into the UAE. The firm has grown to four offices, with its head office in SAIF Zone, Sharjah, and branches in Business Bay, Al Qasimia and Ajman.</p>
    ${placeholder("Founder’s story, in her words", "Two short paragraphs from an interview with the founder: why 2007, the first clients, what she wants every client to leave with. To be recorded and approved.")}
  </div>
</section>
<section class="wrap" id="timeline">
  <h2 class="display">Milestones</h2>
  <ol class="timeline">${milestones.map(([y, t, s]) => `<li><span class="timeline__y">${y}</span><p>${esc(t)}${s === "confirm" ? ' <span class="flag">confirm</span>' : ""}</p></li>`).join("")}</ol>
  ${note({ frame: "About · Milestones", source: "Live homepage “Our Achievements” flipbook", canonical: "/about/#timeline", test: "Each award names the awarding body; no government endorsement is implied.", status: "Request award certificates; confirm Zoho partner tier" })}
</section>
<section class="place place--about">
  <figure class="place__img">${img("team-office", { alt: "The Helen & Sons team at the Al Qasimia office in Sharjah", sizes: "100vw" })}</figure>
</section>
<section class="wrap" id="team">
  <h2 class="display">Who you’ll work with</h2>
  <p class="lede lede--narrow">You’ll meet a setup consultant first. Accountants, the renewals team and PRO officers join when their part of the work starts.</p>
  <div class="people">${Object.values(people).map((p) => personCard(p)).join("")}</div>
  <p class="small">Names and titles as published on helensons.ae/about. The full team list stays on this page in the live build.</p>
</section>
<section class="wrap" id="reviews">
  <h2 class="display">What clients say</h2>
  <p>Rated <strong>${site.reviews.google.rating}</strong> from <strong>${site.reviews.google.count}</strong> Google reviews of the Al Qasimia office, as shown on the live site on ${dateLong(CAPTURED)}. <a href="${site.reviews.google.url}" rel="noopener">Read them on Google</a>. <span class="flag">Re-check count at launch</span></p>
  <ul class="reviews">${reviews.map((r) => `<li><blockquote class="quote quote--sm"><p>${esc(r.text)}</p><footer>${esc(r.who)} · ${esc(r.src)}</footer></blockquote></li>`).join("")}</ul>
</section>
<section class="wrap" id="authorities">
  <h2 class="display">Authorities we file with</h2>
  <p>We prepare and submit applications to the authorities that decide them, including the UAE Ministry of Human Resources &amp; Emiratisation, the Federal Tax Authority, the Ministry of Interior and Amer centres, Dubai Municipality and the economic departments and free zone authorities of each emirate. Helen &amp; Sons is a private consultancy; it isn’t part of, or endorsed by, any of them.</p>
</section>
${enquiry({ heading: "Meet a consultant", intro: "Tell us what you’re working on and which office suits you.", preset: {} })}`;
  page({
    path: "/about/",
    title: "About Helen & Sons | UAE Business Consultancy Since 2007",
    description: "Helen & Sons has helped founders start and run UAE companies since 2007. Meet the team, see our milestones and client reviews, and visit us in SAIF Zone, Dubai, Sharjah or Ajman.",
    body,
    crumbs: [["Home", "/"], ["About", "/about/"]],
    jsonld: [orgLd()],
  });
}

// ---------- CONTACT ----------
function contact() {
  const officeLd = offices.map((o) => ({
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": abs(`/contact/#${o.key}`),
    name: `Helen & Sons, ${o.name}`,
    legalName: o.entity,
    parentOrganization: { "@id": abs("/#org") },
    url: abs(`/contact/#${o.key}`),
    telephone: o.phone.tel,
    address: { "@type": "PostalAddress", streetAddress: o.lines.slice(0, -1).join(", "), addressLocality: o.city, addressCountry: "AE" },
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "09:00", closes: "18:00" }],
    hasMap: o.map,
  }));
  const body = `
<section class="page-head wrap">
  <p class="kicker">Contact</p>
  <h1 class="display display--lg">Talk to a consultant, or come and see us</h1>
  <p class="lede">Send a note below, call <a href="tel:${site.phone.tel}">${site.phone.display}</a>, or visit one of four offices, Mon–Sat 9:00–18:00.</p>
</section>
${enquiry({ id: "talk", heading: "What are you trying to get done?", preset: {} })}
<section class="wrap" id="offices">
  <h2 class="display">Find the right door</h2>
  <p class="lede lede--narrow">All four offices can start a conversation. Each one also handles some work in person.</p>
  ${note({ frame: "Contact · Offices", source: "Addresses, entities and phones from live /contact/, homepage and footer", canonical: "/contact/ (proposed branch pages: /contact/saif-zone/ etc., see docs/04)", test: "Address, phone, hours and map link match each Google Business Profile exactly.", status: "Phone numbers for Dubai and Ajman conflict between pages; arrival notes and photos pending" })}
  <ul class="offices offices--full">${offices
    .map(
      (o) => `<li class="office" id="${o.key}">
      ${placeholder(o.short + " office photograph", "Entrance and reception, daytime, no client faces or screens.")}
      <h3>${esc(o.name)}</h3>
      <p class="office__entity">${esc(o.entity)}</p>
      <p class="office__addr">${o.lines.map(esc).join("<br>")}</p>
      <p class="office__hours">${esc(o.hours)}</p>
      <p><a href="tel:${o.phone.tel}">${o.phone.display}</a>${o.phoneStatus === "confirm" ? ' <span class="flag">confirm number</span>' : ""}</p>
      <p class="office__h">Handled here</p><ul class="ticks">${o.handles.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
      <p class="office__h">Getting here</p><p class="small">${esc(o.arrival)}</p>
      <p class="office__links"><a class="btn btn--ghost btn--sm" href="${o.map}" rel="noopener">Directions</a>${o.gbp ? ` <a class="link" href="${o.gbp}" rel="noopener">Google profile</a>` : ""}</p>
    </li>`
    )
    .join("")}</ul>
</section>
<section class="wrap contact-ways">
  <div><h2>Email</h2><p><a href="mailto:${site.email}">${site.email}</a><br>For documents and detailed questions.</p></div>
  <div><h2>WhatsApp</h2><p>${site.whatsapp.display}</p>${waLink("Hi Helen & Sons, I have a question about my UAE company.", "Message us on WhatsApp")}</div>
  <div><h2>Phone</h2><p><a href="tel:${site.phone.tel}">${site.phone.display}</a><br>${esc(site.hours)}</p></div>
</section>`;
  page({
    path: "/contact/",
    title: "Contact Helen & Sons | Offices in SAIF Zone, Dubai, Sharjah, Ajman",
    description: "Talk to a Helen & Sons consultant about starting, expanding or running a UAE company. Office addresses, hours and directions for SAIF Zone, Business Bay, Al Qasimia and Ajman.",
    body,
    crumbs: [["Home", "/"], ["Contact", "/contact/"]],
    jsonld: officeLd,
  });

  page({
    path: "/contact/thank-you/",
    title: "Thank you | Helen & Sons",
    description: "Your enquiry has reached Helen & Sons.",
    noindex: true,
    body: `<section class="page-head wrap"><h1 class="display display--lg">Thank you. A consultant will reply during office hours.</h1>
      <p class="lede">This page is the no-JavaScript fallback for the enquiry form, and the destination the live site’s conversion tracking already uses. In the preview, nothing was sent.</p>
      <p><a class="link" href="/">Back to the homepage ${arrow}</a></p></section>`,
  });
}

// ---------- PREVIEW INDEX ----------
function preview() {
  const built = [
    ["/", "Homepage", "Story sequence, 8 sections"],
    ["/services/", "Services hub", "Three visitor routes + every service"],
    ["/company-formation-in-uae/", "Company formation", "Five-question template + answer block + comparison"],
    ["/company-formation-in-uae/trade-license-renewal-dubai/", "Renewals (existing owner)", "Expiry check, authority choice, checklist"],
    ["/accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/", "Bookkeeping", "Second template example"],
    ["/pricing/", "Pricing", "Answer + sourced comparison"],
    ["/about/", "About", "Beginnings, milestones, team, reviews"],
    ["/contact/", "Contact", "Enquiry, offices, LocalBusiness markup"],
  ];
  const tasks = [
    ["First-time founder compares setup and renewal costs", "/ → “What will it cost to open…” → Pricing", "/#cost"],
    ["Overseas operator reaches a market-entry consultation with intent carried", "/ → “I’m expanding into the UAE” → Book a market-entry consultation → form preset", "/services/#expand"],
    ["Existing owner reaches renewal support from the first screen", "/ → “I already have a UAE company” or “I already run a UAE business” → Start my licence renewal", "/services/#run"],
  ];
  const body = `<section class="page-head wrap"><p class="tag tag--stage">Staging</p><h1 class="display display--lg">Concept preview index</h1>
  <p class="lede">Private, responsive concept for helensons.ae. The live site was used read-only. Nothing here is published or indexed; forms, WhatsApp and CRM are demos. Turn on <strong>Show annotations</strong> in the bar above to see each frame’s heading, source, canonical destination and test.</p></section>
  <div class="wrap"><h2>Pages in this preview</h2><ul class="svc-list">${built.map(([u, t, d]) => `<li><a href="${u}"><strong>${t}</strong><span>${d} · <code>${u}</code></span></a></li>`).join("")}</ul>
  <h2>Acceptance tasks</h2><ol class="numbered">${tasks.map(([t, p, u]) => `<li><strong>${t}</strong><br><span class="small">${p}</span> · <a href="${u}">Start</a></li>`).join("")}</ol>
  <h2>Handover documents</h2><p>In the repository under <code>helensons/docs/</code>: sitemap and routes, homepage copy deck, URL inventory and redirects, page-to-query map, answer and GEO sections, structured data, launch QA sheet, materials needed and shot brief, service template and content plan, form and CRM mapping, measurement plan, test results.</p></div>`;
  page({ path: "/preview/", title: "Preview index | Helen & Sons concept", description: "Staging index.", body, noindex: true });
}

function notFound() {
  page({
    path: "/404/",
    title: "Page not found | Helen & Sons",
    description: "This page is not part of the concept preview.",
    noindex: true,
    body: `<section class="page-head wrap"><h1 class="display display--lg">This page isn’t in the concept preview</h1><p class="lede">The live site still has it. In the redesign it keeps its URL and moves into the service template.</p>${routeLinks()}<p><a class="link" href="/preview/">Preview index ${arrow}</a></p></section>`,
  });
}

// ---------- build ----------
mkdirSync(OUT, { recursive: true });
mkdirSync(join(OUT, "assets/css"), { recursive: true });
mkdirSync(join(OUT, "assets/js"), { recursive: true });
copyFileSync(join(ROOT, "src/css/main.css"), join(OUT, "assets/css/main.css"));
copyFileSync(join(ROOT, "src/js/main.js"), join(OUT, "assets/js/main.js"));

home();
servicesPage();
formation();
renewal();
bookkeeping();
pricingPage();
about();
contact();
preview();
notFound();

// Preview: block everything. Launch versions are documented in docs/07-launch-qa.md.
writeFileSync(join(OUT, "robots.txt"), "# PRIVATE PREVIEW — do not index\nUser-agent: *\nDisallow: /\n");
const indexable = pages.filter((p) => !p.noindex && p.path !== "/404/");
writeFileSync(
  join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Launch sitemap for pages in this preview. Not submitted. -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map((p) => `  <url><loc>${abs(p.path)}</loc></url>`).join("\n")}\n</urlset>\n`
);
writeFileSync(join(OUT, "_headers"), "/*\n  X-Robots-Tag: noindex, nofollow\n");
writeFileSync(join(ROOT, "data/pages.json"), JSON.stringify(pages, null, 1));
console.log(`Built ${pages.length} pages → site/`);
