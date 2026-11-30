// Builds a shareable *design preview* of ./site into a target folder.
// Every real contact detail is replaced with a placeholder, sending an order
// or a message is switched off, each page is labelled as a design concept
// and marked noindex, and all links become relative so it can be hosted
// anywhere (for example as a claude.ai Artifact).
//
//   node tools/preview.mjs <outDir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "site");
const OUT = path.resolve(process.argv[2] || path.join(ROOT, "preview"));
fs.rmSync(OUT, { recursive: true, force: true });

const BANNER = `<aside class="preview-flag" aria-label="About this page"><i>Design concept</i><span>Not the official LaReen Sweets website</span></aside><div class="preview-toast" role="status" aria-live="polite" hidden><i>Just a preview</i><span>Sending orders and messages is switched off here.</span></div>`;
const PREVIEW_CSS = `
.preview-flag{position:fixed;left:calc(16px + env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:150;display:flex;align-items:center;gap:12px;padding:10px 16px 10px 14px;background:rgba(250,246,246,.92);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#2e1822;border:1px solid rgba(46,24,34,.14);border-radius:999px;box-shadow:0 14px 34px -18px rgba(46,24,34,.55);pointer-events:none;max-width:calc(100vw - 32px)}
.preview-flag::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:#d581ab;box-shadow:0 0 0 4px rgba(213,129,171,.2)}
.preview-flag i{font:italic 400 1.1rem/1 "Cormorant Garamond",Garamond,serif;color:#6f3f52;white-space:nowrap}
.preview-flag span{font:600 .58rem/1.35 Manrope,Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#6d5a62;padding-left:12px;border-left:1px solid rgba(46,24,34,.16)}
.preview-toast{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:160;display:grid;gap:4px;text-align:center;padding:16px 26px;min-width:min(340px,calc(100vw - 32px));background:#2e1822;color:#faf6f6;box-shadow:0 24px 50px -20px rgba(0,0,0,.6)}
.preview-toast i{font:italic 400 1.4rem/1.1 "Cormorant Garamond",Garamond,serif;color:#d8bd94}
.preview-toast span{font:400 .86rem/1.5 Manrope,Arial,sans-serif;color:rgba(250,246,246,.86)}
.preview-toast[hidden]{display:none}
@media (max-width:760px){.preview-flag{bottom:calc(80px + env(safe-area-inset-bottom,0px))}.preview-toast{bottom:calc(140px + env(safe-area-inset-bottom,0px))}}
@media (max-width:520px){.preview-flag{padding:9px 14px 9px 12px}.preview-flag span{display:none}}`;

const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (p.endsWith(".html")) files.push(p); } })(SRC);

const used = new Set(["assets/css/main.css", "assets/js/main.js", "search-index.json", "assets/img/favicon.svg", "assets/img/logo-lareen.png"]);
const pickUrl = (srcset, wide) => {
  const parts = srcset.split(",").map((s) => s.trim().split(/\s+/)).map(([u, w]) => [u, parseInt(w) || 0]).sort((a, b) => a[1] - b[1]);
  const cap = wide ? 1920 : 1080;
  const ok = parts.filter(([, w]) => w <= cap);
  return (ok.length ? ok[ok.length - 1] : parts[0])[0];
};
const scrub = (h) => h
  .replace(/\+971 6 559 4812|\+97165594812|06 559 4812/g, "06 000 0000")
  .replace(/\+971 6 555 4257|06 555 4257/g, "06 000 0001")
  .replace(/info@lareensweets\.com/g, "hello@example.com")
  .replace(/https:\/\/lareensweets\.com[^"']*/g, "#preview-only");

for (const file of files) {
  const rel = path.relative(SRC, file).split(path.sep).join("/");
  if (rel === "404.html") continue;
  const depth = rel.split("/").length - 1;
  const up = "../".repeat(depth);
  let h = fs.readFileSync(file, "utf8");

  // 1. Nothing that claims to be, or reaches, the real business.
  h = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")
    .replace(/<link rel="(canonical|manifest|preload)"[^>]*>/g, "")
    .replace(/<meta property="og:[^>]*>|<meta name="twitter:[^>]*>|<meta name="robots"[^>]*>/g, "")
    .replace(/<meta name="description"/, '<meta name="robots" content="noindex, nofollow"><meta name="description"');
  h = h.replace(/href="(https:\/\/wa\.me\/[^"]*|tel:[^"]*|mailto:[^"]*|https:\/\/www\.google\.com\/maps[^"]*)"/g, 'href="#preview-only"');
  h = h.replace(/action="[^"]*"/g, 'action="#preview-only"');
  h = scrub(h);
  h = h.replace(/window\.LAREEN=\{[^}]*\}/, `window.LAREEN=${JSON.stringify({ whatsapp: "", email: "", phone: "", phoneDisplay: "06 000 0000", base: up || "./", idx: "index.html", preview: true })}`);

  // 2. One image file per picture.
  h = h.replace(/<(img|source)\b[^>]*>/g, (tag, name) => {
    const m = tag.match(/srcset="([^"]+)"/);
    if (!m) return tag;
    const url = pickUrl(m[1], /sizes="100vw"/.test(tag));
    let t = tag.replace(/\s(srcset|sizes)="[^"]*"/g, "");
    t = name === "img" ? t.replace(/src="[^"]*"/, `src="${url}"`) : t.replace(/<source/, `<source srcset="${url}"`);
    return t;
  });

  // 3. Root-absolute -> relative paths (pages resolve to explicit index.html files).
  const toRel = (u) => {
    if (u.startsWith("/assets/") || u === "/search-index.json") { used.add(u.slice(1).split("?")[0]); return up + u.slice(1); }
    const [p0, hash = ""] = u.split("#");
    const p = p0.split("?")[0];
    const target = p === "/" ? "index.html" : p.replace(/^\//, "") + (p.endsWith("/") ? "index.html" : "");
    return (up || "") + target + (hash ? "#" + hash : "");
  };
  h = h.replace(/(href|src|srcset)="(\/[^"/][^"]*|\/)"/g, (m, a, u) => `${a}="${toRel(u)}"`);
  // catalogue JSON (images for the order bag)
  h = h.replace(/"img":"(\/assets\/[^"]+)"/g, (m, u) => `"img":"${toRel(u)}"`);
  h = h.replace(/"url":"(\/[^"]*)"/g, (m, u) => `"url":"${toRel(u)}"`);
  for (const m of h.matchAll(/(\/assets\/img\/[^"' )]+\.webp)/g)) used.add(m[1].slice(1));

  // 4. Label it.
  h = h.replace("</head>", `<style>${PREVIEW_CSS}</style>\n</head>`).replace("</body>", `${BANNER}\n</body>`);

  // 5. The root page is published as an Artifact fragment: no document wrapper of its own.
  if (rel === "index.html") {
    h = h.replace(/<title>[^<]*<\/title>/, '<title>LaReen Sweets Redesign</title>\n<link rel="artifact-thumbnail" href="thumb.jpg">');
    h = h.replace(/<!doctype html>\s*<html[^>]*>\s*<head>/i, "").replace(/<meta charset="utf-8">\s*/, "").replace(/<meta name="viewport"[^>]*>\s*/, "")
      .replace(/<\/head>\s*<body class="([^"]*)">/, (m, c) => `<script>document.body.className=${JSON.stringify(c)};</script>`)
      .replace(/<\/body>\s*<\/html>\s*$/, "");
  }
  const out = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, h);
}

// Search index: relative image paths are resolved by the script against the page.
const idx = JSON.parse(fs.readFileSync(path.join(SRC, "search-index.json"), "utf8"));
for (const it of idx) if (it.i) used.add(it.i.slice(1));

const guard = `
/* Design preview: actions that would reach the real business are disabled. */
(() => {
  const toast = () => { const t = document.querySelector(".preview-toast"); if (!t) return; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => (t.hidden = true), 2800); };
  document.addEventListener("click", (e) => { const a = e.target.closest('a[href="#preview-only"]'); if (a) { e.preventDefault(); toast(); } }, true);
  document.addEventListener("submit", (e) => { if (e.target.matches("form[data-order], form[data-contact]")) { e.preventDefault(); e.stopImmediatePropagation(); toast(); } }, true);
})();
`;
for (const f of used) {
  const s = path.join(SRC, f), d = path.join(OUT, f);
  if (!fs.existsSync(s)) { console.warn("missing", f); continue; }
  fs.mkdirSync(path.dirname(d), { recursive: true });
  fs.copyFileSync(s, d);
}
fs.writeFileSync(path.join(OUT, "assets/js/main.js"), scrub(fs.readFileSync(path.join(OUT, "assets/js/main.js"), "utf8")) + guard);

const all = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : all.push(path.relative(OUT, p).split(path.sep).join("/")); } })(OUT);
const bytes = all.reduce((n, f) => n + fs.statSync(path.join(OUT, f)).size, 0);
fs.writeFileSync(path.join(OUT, "..", "preview-files.json"), JSON.stringify(all.filter((f) => f !== "index.html")));
console.log(`${all.length} files, ${(bytes / 1048576).toFixed(1)} MB -> ${OUT}`);
