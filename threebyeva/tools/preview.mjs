// Builds a shareable *design preview* of the site from ./site into a target folder.
// Every real contact and transaction endpoint is replaced with a placeholder,
// purchase/booking/enquiry actions are disabled, and each page is labelled as a
// design concept and marked noindex.
//
// node tools/preview.mjs <outDir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "site");
const OUT = path.resolve(process.argv[2] || path.join(ROOT, "preview"));
fs.rmSync(OUT, { recursive: true, force: true });

const DUMMY_PHONE = "+971 00 000 0000";
const DUMMY_EMAIL = "hello@example.com";
const BANNER = `<aside class="preview-flag" aria-label="About this page"><i>Design concept</i><span>Not the official Three by Eva website</span></aside><div class="preview-toast" role="status" aria-live="polite" hidden><i>Just a preview</i><span>Ordering, booking and contact are switched off here.</span></div>`;
const PREVIEW_CSS = `
.preview-flag{position:fixed;left:calc(16px + env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:150;display:flex;align-items:center;gap:12px;padding:10px 16px 10px 14px;
  background:rgba(245,240,231,.9);-webkit-backdrop-filter:blur(10px) saturate(1.2);backdrop-filter:blur(10px) saturate(1.2);color:#302F2A;border:1px solid rgba(48,47,42,.14);border-radius:999px;box-shadow:0 14px 34px -18px rgba(30,33,24,.55);pointer-events:none;max-width:calc(100vw - 32px)}
.preview-flag::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:#AD7055;box-shadow:0 0 0 4px rgba(173,112,85,.18)}
.preview-flag i{font:italic 400 1.05rem/1 "Bodoni Moda",Didot,serif;color:#8E5A42;white-space:nowrap}
.preview-flag span{font:500 .6rem/1.35 "Instrument Sans",Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#5E5B52;padding-left:12px;border-left:1px solid rgba(48,47,42,.16)}
.preview-toast{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:160;display:grid;gap:4px;text-align:center;padding:16px 26px;min-width:min(340px,calc(100vw - 32px));
  background:#343C2B;color:#F5F0E7;border-radius:2px;box-shadow:0 24px 50px -20px rgba(30,33,24,.7);animation:pv-in .5s cubic-bezier(.2,.7,.1,1)}
.preview-toast i{font:italic 400 1.35rem/1.1 "Bodoni Moda",Didot,serif;color:#E5B89F}
.preview-toast span{font:400 .84rem/1.5 "Instrument Sans",Arial,sans-serif;color:rgba(245,240,231,.86)}
.preview-toast[hidden]{display:none}
@keyframes pv-in{from{opacity:0;transform:translate(-50%,10px)}}
@media (prefers-reduced-motion:reduce){.preview-toast{animation:none}}
@media (max-width:900px){.preview-flag{bottom:calc(80px + env(safe-area-inset-bottom,0px))}.preview-toast{bottom:calc(140px + env(safe-area-inset-bottom,0px))}}
@media (max-width:520px){.preview-flag{gap:10px;padding:9px 14px 9px 12px}.preview-flag span{display:none}}`;

const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (p.endsWith(".html")) files.push(p); } })(SRC);

const used = new Set(["assets/css/main.css", "assets/js/main.js"]);
const pickUrl = (srcset, wide) => {
  const parts = srcset.split(",").map((s) => s.trim().split(/\s+/)).map(([u, w]) => [u, parseInt(w) || 0]).sort((a, b) => a[1] - b[1]);
  const cap = wide ? 1920 : 1280;
  const ok = parts.filter(([, w]) => w <= cap);
  return (ok.length ? ok[ok.length - 1] : parts[0])[0];
};

for (const file of files) {
  const rel = path.relative(SRC, file).split(path.sep).join("/");
  if (rel === "404.html") continue;
  const depth = rel.split("/").length - 1;
  const up = "../".repeat(depth);
  let h = fs.readFileSync(file, "utf8");

  // 1. Remove what claims to be the real business or points at it.
  h = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")
    .replace(/<link rel="(canonical|manifest|icon|apple-touch-icon|preload)"[^>]*>/g, "")
    .replace(/<meta property="og:[^>]*>|<meta name="twitter:[^>]*>/g, "")
    .replace(/<meta name="description"/, '<meta name="robots" content="noindex, nofollow"><meta name="description"');
  h = h.replace(/href="(https:\/\/wa\.me\/[^"]*|tel:[^"]*|mailto:[^"]*|https:\/\/www\.opentable\.com[^"]*|https:\/\/buy\.stripe\.com[^"]*|https:\/\/(?:[a-z]+\.)?threebyeva\.com[^"]*)"/g, 'href="#preview-only"');
  h = h.replace(/\+971 \d{1,2} \d{3} \d{4}/g, DUMMY_PHONE).replace(/[a-z]+@threebyeva\.com/g, DUMMY_EMAIL);
  h = h.replace(/data-(email|whatsapp)="[^"]*"/g, 'data-$1=""');
  h = h.replace(/window\.TBE=\{[^}]*\}/, 'window.TBE={"storeStatus":"preview","commerceOrigin":"","whatsapp":""}');
  h = h.replace(/"url":"https:\/\/(?:[a-z]+\.)?threebyeva\.com[^"]*"/g, '"url":"#preview-only"');

  // 2. One image file per picture (largest ≤1280px, ≤1920px for full-bleed).
  h = h.replace(/<(img|source)\b[^>]*>/g, (tag, name) => {
    const m = tag.match(/srcset="([^"]+)"/);
    if (!m) return tag;
    const url = pickUrl(m[1], /sizes="100vw"/.test(tag));
    let t = tag.replace(/\s(srcset|sizes)="[^"]*"/g, "");
    t = name === "img" ? t.replace(/src="[^"]*"/, `src="${url}"`) : t.replace(/<source/, `<source srcset="${url}"`);
    return t;
  });
  h = h.replace(/"srcset":"[^"]*"/g, '"srcset":""');

  // 3. Root-absolute -> relative paths (pages resolve to explicit index.html files).
  const toRel = (u) => {
    if (u.startsWith("/assets/")) { used.add(u.slice(1).split("?")[0]); return up + u.slice(1); }
    const [p, hash = ""] = u.split("#");
    const target = p === "/" ? "index.html" : p.replace(/^\//, "") + (p.endsWith("/") ? "index.html" : "");
    return up + target + (hash ? "#" + hash : "");
  };
  h = h.replace(/(href|src|srcset)="(\/[^"/][^"]*|\/)"/g, (m, a, u) => `${a}="${toRel(u)}"`);
  h = h.replace(/"(img)":"(\/assets\/[^"]+)"/g, (m, k, u) => `"${k}":"${toRel(u)}"`);

  // 4. Label it.
  h = h.replace("</head>", `<style>${PREVIEW_CSS}</style>\n</head>`).replace("</body>", `${BANNER}\n</body>`);

  // 5. The root page is published as an Artifact fragment: no document wrapper of its own.
  if (rel === "index.html") {
    // Gallery and link-preview thumbnail (thumb.jpg sits beside the page).
    h = h.replace(/<title>[^<]*<\/title>/, "<title>Three by Eva Redesign</title>\n<link rel=\"artifact-thumbnail\" href=\"thumb.jpg\">");
    h = h.replace(/<!doctype html>\s*<html[^>]*>\s*<head>/i, "").replace(/<meta charset="utf-8">\s*/, "").replace(/<meta name="viewport"[^>]*>\s*/, "")
      .replace(/<\/head>\s*<body class="([^"]*)">/, (m, c) => `<script>document.body.className=${JSON.stringify(c)};</script>`)
      .replace(/<\/body>\s*<\/html>\s*$/, "");
  }
  const out = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, h);
}

// CSS references (logo masks) and the JS preview guard.
const css = fs.readFileSync(path.join(SRC, "assets/css/main.css"), "utf8");
for (const m of css.matchAll(/url\("\.\.\/img\/([^"]+)"\)/g)) used.add("assets/img/" + m[1]);
const guard = `
/* Design preview: actions that would reach the real business are disabled. */
(() => {
  const toast = () => { const t = document.querySelector(".preview-toast"); if (!t) return; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => (t.hidden = true), 2600); };
  document.addEventListener("click", (e) => { const a = e.target.closest('a[href="#preview-only"]'); if (a) { e.preventDefault(); toast(); } }, true);
  document.addEventListener("submit", (e) => { if (e.target.matches("form[data-buy], form[data-enquiry]")) { e.preventDefault(); e.stopImmediatePropagation(); toast(); } }, true);
})();
`;
for (const f of used) {
  const s = path.join(SRC, f), d = path.join(OUT, f);
  fs.mkdirSync(path.dirname(d), { recursive: true });
  fs.copyFileSync(s, d);
}
fs.appendFileSync(path.join(OUT, "assets/js/main.js"), guard);

const all = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : all.push(path.relative(OUT, p).split(path.sep).join("/")); } })(OUT);
const bytes = all.reduce((n, f) => n + fs.statSync(path.join(OUT, f)).size, 0);
fs.writeFileSync(path.join(OUT, "..", "preview-files.json"), JSON.stringify(all.filter((f) => f !== "index.html")));
console.log(`${all.length} files, ${(bytes / 1048576).toFixed(1)} MB -> ${OUT}`);
