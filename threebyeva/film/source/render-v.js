const { chromium } = require('playwright');
(async () => { const [,, out, fps = '30', secs = '60'] = process.argv; const total = Number(fps) * Number(secs);
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })).newPage();
  await p.goto('http://localhost:8777/film-vertical.html', { waitUntil: 'networkidle' }); await p.evaluate(() => window.ready);
  for (let f = 0; f < total; f++) {
    await p.evaluate((t) => window.render(t), f / Number(fps));
    await p.screenshot({ path: `${out}/f${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 });
    if (f % 150 === 0) console.log(`frame ${f}/${total}`);
  }
  console.log('done'); await b.close(); })();
