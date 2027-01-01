// Renders story.html frame by frame with Playwright straight into ffmpeg,
// then muxes the voice-over mix and the music-only mix.
//
//   node render.js [--frames 0-1559] [--still 12.5,30]   (stills -> build/stills/)
//
// Output: build/story-video.mp4 (silent), three-by-eva-story.mp4,
// three-by-eva-story-music-only.mp4
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const HERE = __dirname, BUILD = path.join(HERE, 'build');
const T = JSON.parse(fs.readFileSync(path.join(HERE, 'timeline.js'), 'utf8').replace(/^[\s\S]*?window\.TIMELINE\s*=\s*/, '').trim().replace(/;$/, ''));
const FPS = T.fps, TOTAL = Math.round(T.duration * FPS);
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
fs.mkdirSync(BUILD, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const page = await (await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('file://' + path.join(HERE, 'story.html') + '?render', { waitUntil: 'load' });
  await page.evaluate(() => window.ready);

  const stills = arg('--still');
  if (stills) {
    const dir = path.join(BUILD, 'stills'); fs.mkdirSync(dir, { recursive: true });
    for (const s of stills.split(',').map(Number)) {
      await page.evaluate((t) => window.render(t), s);
      await page.screenshot({ path: path.join(dir, `t${s.toFixed(2)}.png`) });
    }
    console.log('stills ->', dir, errors.length ? errors : ''); await b.close(); return;
  }

  const video = path.join(BUILD, 'story-video.mp4');
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', video], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((r) => ff.on('close', r));
  for (let f = 0; f < TOTAL; f++) {
    await page.evaluate((t) => window.render(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 96 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`frame ${f}/${TOTAL}`);
  }
  ff.stdin.end(); await done; await b.close();
  if (errors.length) console.log('page errors:', errors);

  const mux = (audio, out) => {
    if (!fs.existsSync(audio)) return console.log('skip (no audio yet):', audio);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', video, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
      '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', path.join(HERE, out)]);
    console.log('->', out);
  };
  mux(path.join(BUILD, 'story-mix.wav'), 'three-by-eva-story.mp4');
  mux(path.join(BUILD, 'story-music-only.wav'), 'three-by-eva-story-music-only.mp4');
})();
