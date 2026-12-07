// Renders film.html frame by frame with Playwright into ffmpeg (H.264, CRF 16, yuv420p, faststart, 30 fps).
//   node render.js                 -> build/video.mp4 (picture only; mix.py adds the sound)
//   node render.js --sheet         -> build/sheet/*.png keyframes for a contact sheet
//   node render.js --workers=4     -> parallel chunks, joined without re-encoding
const { chromium } = require("playwright");
const { spawn, execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const FPS = 30, DUR = 52.5, FRAMES = Math.round(DUR * FPS);
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || "").split("=")[1] || d;
const URL = "file://" + path.join(__dirname, "film.html") + "?render";
const BUILD = path.join(__dirname, "build");

async function open() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(URL); await page.evaluate(() => document.fonts.ready);
  return { browser, page, errors };
}
async function frameAt(page, t) {
  await page.evaluate((t) => window.render(t), t);
  return page.screenshot({ type: "png", clip: { x: 0, y: 0, width: 1920, height: 1080 } });
}

async function sheet() {
  const times = (arg("times", "") || "1.5,3.6,5.6,7.5,11.5,14.8,16.2,18.5,22.8,24.8,26.8,30.4,33.0,34.5,37.4,39.5,42.0,44.5,47.4,48.3,49.0,50.5").split(",").map(Number);
  const dir = path.join(BUILD, "sheet"); fs.mkdirSync(dir, { recursive: true });
  const { browser, page, errors } = await open();
  for (const t of times) fs.writeFileSync(path.join(dir, `t${t.toFixed(2).padStart(6, "0")}.png`), await frameAt(page, t));
  await browser.close(); if (errors.length) console.log("page errors:", errors); console.log("sheet frames:", times.length);
}

async function chunk(i, a, b) {
  const out = path.join(BUILD, `part${i}.mp4`);
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-tune", "film", out], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((r) => ff.on("close", r));
  const { browser, page, errors } = await open();
  for (let f = a; f < b; f++) {
    const png = await frameAt(page, f / FPS);
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
    if ((f - a) % 150 === 0) console.log(`worker ${i}: frame ${f}/${b}`);
  }
  ff.stdin.end(); await done; await browser.close();
  if (errors.length) throw new Error("page errors: " + errors.join("; "));
  return out;
}

async function video() {
  const W = +arg("workers", 4), per = Math.ceil(FRAMES / W);
  const parts = await Promise.all([...Array(W).keys()].map((i) => chunk(i, i * per, Math.min(FRAMES, (i + 1) * per))));
  const list = path.join(BUILD, "parts.txt"); fs.writeFileSync(list, parts.map((p) => `file '${p}'`).join("\n"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", path.join(BUILD, "video.mp4")]);
  parts.forEach((p) => fs.unlinkSync(p)); fs.unlinkSync(list); console.log("build/video.mp4:", FRAMES, "frames");
}

(process.argv.includes("--sheet") ? sheet() : video()).catch((e) => { console.error(e); process.exit(1); });
