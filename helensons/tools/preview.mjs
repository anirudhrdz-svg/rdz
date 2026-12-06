// Screenshot pages of the local preview for review.
// node tools/preview.mjs <outdir> [base=http://127.0.0.1:8790] [paths...]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const [out = "./shots", base = "http://127.0.0.1:8790", ...rest] = process.argv.slice(2);
const paths = rest.length ? rest : ["/", "/pricing/", "/company-formation-in-uae/", "/company-formation-in-uae/trade-license-renewal-dubai/", "/about/", "/contact/", "/services/"];
const browser = await chromium.launch();
for (const [name, vp] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  for (const p of paths) {
    await page.goto(base + p, { waitUntil: "networkidle" });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
    await page.waitForLoadState("networkidle");
    const file = `${out}/${name}${p.replace(/\//g, "_") || "_"}.png`;
    await page.screenshot({ path: file, fullPage: true });
    console.log(file);
  }
  if (errs.length) console.log("ERRORS", name, errs);
  await ctx.close();
}
await browser.close();
