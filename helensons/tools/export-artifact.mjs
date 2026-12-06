// Package the built preview as ONE page for a private claude.ai artifact.
// The artifact viewer serves a single document, so every built page becomes a <section data-page>
// shown by hash routing (#pricing, #contact …). CSS and JS are inlined; images and fonts stay as files.
// Links to pages outside the concept open the live site (labelled), never a copy of it.
// node tools/export-artifact.mjs  →  artifact/
import { readFileSync, writeFileSync, mkdirSync, cpSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "site"), OUT = join(ROOT, "artifact");
const pages = JSON.parse(readFileSync(join(ROOT, "data/pages.json"), "utf8"));
const ROUTES = {
  "/": "home",
  "/services/": "services",
  "/company-formation-in-uae/": "formation",
  "/company-formation-in-uae/trade-license-renewal-dubai/": "renewals",
  "/accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/": "bookkeeping",
  "/pricing/": "pricing",
  "/about/": "about",
  "/contact/": "contact",
  "/contact/thank-you/": "thank-you",
  "/preview/": "preview",
};
const fileOf = (p) => join(SITE, p === "/" ? "index.html" : p.slice(1) + "index.html");
const home = readFileSync(fileOf("/"), "utf8");
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); return s.slice(i, j + b.length); };

let header = cut(home, '<div class="stagebar"', "</header>");
let footer = cut(home, '<footer class="footer">', "</dialog>");
header = header.replace(
  /<p><strong>Private concept preview\.<\/strong>.*?<\/p>/,
  '<p><strong>Design concept for Helen &amp; Sons. Not the live website.</strong> <span class="stagebar__long">Forms are demos, WhatsApp and CRM are disabled. Links marked ↗ open the current live site.</span></p>'
);

// Rewrite one href/action value
function rewrite(attr, val) {
  if (!val.startsWith("/") || val.startsWith("//")) return `${attr}="${val}"`;
  if (val.startsWith("/assets/")) return `${attr}="${val.slice(1)}"`;
  const [pathq, frag = ""] = val.split("#");
  const [path, q = ""] = pathq.split("?");
  const route = ROUTES[path];
  if (route) return `${attr}="#${route}"` + (attr === "href" ? ` data-go="${route}"${q ? ` data-q="${q}"` : ""}${frag ? ` data-frag="${frag}"` : ""}` : "");
  return `${attr}="https://helensons.ae${val}" target="_blank" rel="noopener" data-live`;
}
const fixLinks = (html) =>
  html
    .replace(/\b(href|action)="([^"]*)"/g, (_, a, v) => rewrite(a, v.replace(/&amp;/g, "&")).replace(/&(?!amp;)/g, "&amp;"))
    .replace(/(src|srcset)="([^"]*)"/g, (_, a, v) => `${a}="${v.replace(/(^|, )\/assets\//g, "$1assets/")}"`);
const prefixIds = (html, r) =>
  html
    .replace(/\bid="([^"]+)"/g, `id="${r}-$1"`)
    .replace(/\bfor="([^"]+)"/g, `for="${r}-$1"`)
    .replace(/aria-labelledby="([^"]+)"/g, `aria-labelledby="${r}-$1"`)
    .replace(/data-wa-from="#([^"]+)"/g, `data-wa-from="#${r}-$1"`);

const sections = [];
const titles = {};
for (const [path, r] of Object.entries(ROUTES)) {
  const html = readFileSync(fileOf(path), "utf8");
  const crumbs = html.includes('<nav class="crumbs') ? cut(html, '<nav class="crumbs', "</nav>") : "";
  const main = html.slice(html.indexOf('<main id="main">') + 16, html.lastIndexOf("</main>"));
  titles[r] = (pages.find((p) => p.path === path) || {}).title || "Helen & Sons";
  sections.push(`<section data-page="${r}"${r === "home" ? "" : " hidden"}>${prefixIds(crumbs + main, r)}</section>`);
}

const css = readFileSync(join(SITE, "assets/css/main.css"), "utf8").replace(/url\(\/assets\//g, "url(assets/") +
  `
:root { color-scheme: light; }
a[data-live]::after { content: " ↗"; font-size: .85em; }
.concept-mark { position: fixed; right: 10px; top: 10px; z-index: 60; font: 600 11px/1 var(--sans); letter-spacing: .06em; text-transform: uppercase; background: #fde68a; color: #713f12; padding: 6px 8px; border-radius: 4px; pointer-events: none; }
@media (max-width: 760px) { .concept-mark { top: auto; bottom: 78px; } }
`;
const js = readFileSync(join(SITE, "assets/js/main.js"), "utf8");
const router = `
{
  const titles = ${JSON.stringify(titles)};
  const routes = new Set(Object.keys(titles));
  let cur = null, pending = null;
  const show = (r, frag) => {
    if (!routes.has(r)) r = "home";
    if (r !== cur) {
      document.querySelectorAll("[data-page]").forEach((s) => (s.hidden = s.dataset.page !== r));
      cur = r;
      document.title = titles[r];
    }
    document.querySelectorAll("details.nav-group[open]").forEach((d) => (d.open = false));
    const el = frag && document.getElementById(r + "-" + frag);
    if (el) el.scrollIntoView(); else scrollTo(0, 0);
  };
  const onHash = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h) return show("home");
    if (routes.has(h)) {
      const p = pending; pending = null;
      show(h, p && p.frag);
      if (p && p.q && window.hsPreset) window.hsPreset(new URLSearchParams(p.q), document.querySelector('[data-page="' + h + '"]'));
      return;
    }
    if (!cur) show("home");
    const el = document.getElementById(cur + "-" + h);
    if (el) el.scrollIntoView();
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-go]");
    if (!a) return;
    e.preventDefault();
    pending = { q: a.dataset.q, frag: a.dataset.frag };
    if (location.hash.slice(1) === a.dataset.go) onHash(); else location.hash = a.dataset.go;
  });
  addEventListener("hashchange", onHash);
  onHash();
}`;

const doc = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Helen &amp; Sons website concept</title>
<meta name="robots" content="noindex, nofollow">
<style>${css}</style>
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<p class="concept-mark" aria-hidden="true">Concept</p>
${fixLinks(header)}
<main id="main">
${fixLinks(sections.join("\n"))}
</main>
${fixLinks(footer)}
<script>${js}</script>
<script>${router}</script>
</body>
</html>`;

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "index.html"), doc);
cpSync(join(SITE, "assets/img"), join(OUT, "assets/img"), { recursive: true });
cpSync(join(SITE, "assets/fonts"), join(OUT, "assets/fonts"), { recursive: true });
console.log(`artifact/index.html ${(doc.length / 1024).toFixed(0)} KB, ${Object.keys(ROUTES).length} views`);
