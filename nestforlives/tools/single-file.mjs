// Bundle a built page into one self-contained HTML file (CSS, JS, fonts, images, film inlined)
// for previewing without a server. Usage: node tools/single-file.mjs / preview/home.html
import fs from "node:fs";
import path from "node:path";
const SITE = new URL("../site/", import.meta.url).pathname;
const [route = "/", outFile = "preview/home.html"] = process.argv.slice(2);
const mime = { ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".webm": "video/webm", ".mp4": "video/mp4" };
const data = (p) => { const f = path.join(SITE, p.split("?")[0]); return `data:${mime[path.extname(f)]};base64,${fs.readFileSync(f).toString("base64")}`; };
let html = fs.readFileSync(path.join(SITE, route, "index.html"), "utf8");
let css = fs.readFileSync(path.join(SITE, "assets/css/main.css"), "utf8").replace(/url\("(\/assets\/[^"]+)"\)/g, (m, p) => `url("${data(p)}")`);
const js = fs.readFileSync(path.join(SITE, "assets/js/main.js"), "utf8");
html = html
  .replace(/<link rel="(preload|manifest|icon|apple-touch-icon)"[^>]*>\n?/g, "")
  .replace(/<link rel="stylesheet"[^>]*>/, `<style>${css}</style>`)
  .replace(/<script defer src="[^"]*main\.js[^"]*"><\/script>/, () => `<script>document.addEventListener("DOMContentLoaded",()=>{${js}})</script>`)
  // one mid-size WebP per image keeps the file small; drop AVIF sources and srcsets
  .replace(/<source type="image\/avif"[^>]*>/g, "")
  .replace(/\ssrcset="([^"]+)"/g, (m, set) => {
    const c = set.split(",").map((s) => s.trim().split(" ")); const pick = c.find(([, w]) => parseInt(w) >= 800) || c[c.length - 1];
    return ` data-pick="${pick[0]}"`;
  })
  .replace(/<img ([^>]*?)src="[^"]+"([^>]*?) data-pick="([^"]+)"/g, (m, a, b, p) => `<img ${a}src="${p}"${b}`)
  .replace(/\sdata-pick="[^"]+"/g, "")
  .replace(/\ssizes="[^"]+"/g, "")
  .replace(/<source src="[^"]*film-720\.mp4"[^>]*>/, "")
  .replace(/(src|poster)="(\/assets\/[^"]+)"/g, (m, a, p) => `${a}="${data(p)}"`)
  // in-page anchors keep working; links to other pages are inert in a single-file preview
  .replace(/<a ([^>]*)href="\/(?!\/)([^"]*)"/g, (m, a, p) => { const h = p.split("#")[1]; return h && (p.startsWith("#") || p.startsWith(route.slice(1) + "#")) ? `<a ${a}href="#${h}"` : `<a ${a}href="#" title="Separate page on the full site"`; })
  .replace("<body", `<body data-preview`);
html = html.replace("</body>", `<div style="position:fixed;left:12px;bottom:12px;z-index:99;background:#2c2c2c;color:#f9f6f0;font:500 11px/1.4 Inter,Arial;padding:8px 12px;letter-spacing:.06em">PREVIEW · forms connect only when deployed beside /cms</div></body>`);
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, html);
console.log(outFile, (fs.statSync(outFile).size / 1048576).toFixed(1) + " MB");
