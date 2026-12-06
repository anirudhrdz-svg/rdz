// QA: run after build. Checks every built page for SEO/accessibility basics and broken internal links.
//   node tools/qa.mjs
import fs from "node:fs";
import path from "node:path";
const OUT = new URL("../site/", import.meta.url).pathname;
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") && files.push(p); } })(OUT);
const titles = new Map(), descs = new Map();
let problems = 0;
const bad = (f, m) => { problems++; console.log("✗", f.replace(OUT, "/"), "—", m); };
for (const f of files) {
  const h = fs.readFileSync(f, "utf8");
  const rel = f.replace(OUT, "/");
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) bad(f, `${h1} <h1> elements`);
  const t = (h.match(/<title>([^<]*)<\/title>/) || [])[1];
  const d = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!t) bad(f, "no title"); else { if (titles.has(t)) bad(f, "duplicate title with " + titles.get(t)); titles.set(t, rel); if (t.length > 75) bad(f, `title ${t.length} chars`); }
  if (!d) bad(f, "no description"); else { if (descs.has(d)) bad(f, "duplicate description"); descs.set(d, rel); if (d.length > 170 || d.length < 70) bad(f, `description ${d.length} chars`); }
  if (!/<link rel="canonical" href="https:\/\/nestforlives\.com\//.test(h)) bad(f, "canonical missing");
  if (!/<html lang="/.test(h)) bad(f, "lang missing");
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { bad(f, "invalid JSON-LD: " + e.message); } }
  if (/FAQPage|aggregateRating|"Review"/.test(h.replace(/<script(?! type="application\/ld)[\s\S]*?<\/script>/g, ""))) bad(f, "FAQPage/review markup present");
  for (const m of h.matchAll(/<img\b[^>]*>/g)) { if (!/\salt="/.test(m[0])) bad(f, "img without alt: " + m[0].slice(0, 80)); if (!/\swidth="/.test(m[0]) && !/wp-content/.test(m[0])) bad(f, "img without width/height"); }
  for (const m of h.matchAll(/\shref="(\/[^"#?]*)[^"]*"/g)) {
    const p = m[1]; if (p.startsWith("/cms/")) continue;
    const target = path.join(OUT, p, p.endsWith("/") || !path.extname(p) ? "index.html" : "");
    if (!fs.existsSync(target) && !fs.existsSync(path.join(OUT, p))) bad(f, "broken link " + p);
  }
  for (const m of h.matchAll(/\s(?:src|srcset)="([^"]+)"/g)) for (const u of m[1].split(",").map((s) => s.trim().split(" ")[0])) {
    if (u.startsWith("/") && !u.startsWith("/cms/") && !fs.existsSync(path.join(OUT, u.split("?")[0]))) bad(f, "missing asset " + u);
  }
  const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]); const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) bad(f, "duplicate ids: " + [...new Set(dup)].join(", "));
  for (const m of h.matchAll(/href="#([\w-]+)"/g)) if (!ids.includes(m[1])) bad(f, "anchor without target #" + m[1]);
}
console.log(`${files.length} pages checked, ${problems} problem(s).`);
process.exit(problems ? 1 : 0);
