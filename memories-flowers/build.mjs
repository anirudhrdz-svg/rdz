// Static site generator for the Memories Flowers redesign.
// Usage: node build.mjs   → writes the complete site into ./site
import { mkdirSync, writeFileSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brand, collections, products, moments, faqs } from './src/data.mjs';
import { plate, palettes } from './src/art.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'site');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'assets/art'), { recursive: true });
cpSync(join(ROOT, 'assets'), join(OUT, 'assets'), { recursive: true });

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => `${brand.currency} ${Number(n).toLocaleString('en-US')}`;
const colBySlug = Object.fromEntries(collections.map((c) => [c.slug, c]));
const tbc = (v, label = 'To be confirmed') => (v ? esc(v) : `<span class="tbc">${label}</span>`);
const wa = (text = '') => `https://wa.me/${brand.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
const ig = () => (brand.instagram ? `https://www.instagram.com/${brand.instagram}/` : null);

// ── Art registry: each plate is written once and referenced by <img> ──────────
const written = new Set();
function art(name, opts) {
  if (!written.has(name)) {
    writeFileSync(join(OUT, 'assets/art', `${name}.svg`), plate({ seed: name, ...opts }));
    written.add(name);
  }
  return `assets/art/${name}.svg`;
}
// Returns an <img> for a plate (or real photo) relative to the current page.
let PRE = '';
function pic(src, alt, w, h, { eager = false, cls = '', brief = '' } = {}) {
  return `<img src="${PRE}${src}" alt="${esc(alt)}" width="${w}" height="${h}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${cls ? ` class="${cls}"` : ''}${brief ? ` data-photo-brief="${esc(brief)}"` : ''}>`;
}
const productArt = (p, view = 0) => {
  if (p.photos[view]) return p.photos[view];
  const kinds = ['still', 'wrap', 'close', 'single'];
  return art(`p-${p.slug}-${view}`, { palette: p.palette, kind: kinds[view], w: 1000, h: 1250 });
};

// ── Layout ───────────────────────────────────────────────────────────────────
const nav = [
  ['Shop', 'shop/'], ['Collections', 'collections/'], ['Our Story', 'our-story/'], ['Delivery', 'delivery-information/'], ['Contact', 'contact-us/'],
];

function header(path) {
  const link = ([t, h]) => `<a href="${PRE}${h}"${path === h ? ' aria-current="page"' : ''}>${t}</a>`;
  return `<a class="skip" href="#main">Skip to content</a>
${brand.previewMode ? `<div class="preview-note" role="note">Design preview · sample catalogue &amp; imagery, pending confirmation</div>` : ''}
<header class="site-head" data-head>
  <nav class="nav-l" aria-label="Primary">${nav.slice(0, 3).map(link).join('')}</nav>
  <button class="menu-btn" aria-expanded="false" aria-controls="drawer" data-menu><span></span><span></span><span class="sr">Menu</span></button>
  <a class="wordmark" href="${PRE || './'}" aria-label="${brand.name}, home"><span>Memories</span><em>Flowers</em></a>
  <div class="nav-r">
    ${nav.slice(3).map(link).join('')}
    <a class="bag" href="${PRE}cart/" aria-label="Your bag">Bag <span class="bag-n" data-bag-count>0</span></a>
  </div>
</header>
<div class="drawer" id="drawer" hidden data-drawer>
  <nav aria-label="Mobile">
    ${[['Home', ''], ...nav, ['Shop all', 'shop/'], ['FAQs', 'faqs/'], ['About', 'about-us/']].filter((v, i, a) => a.findIndex((x) => x[1] === v[1]) === i).map(([t, h], i) => `<a href="${PRE}${h}" style="--i:${i}">${t}</a>`).join('')}
  </nav>
  <div class="drawer-foot"><p class="eyebrow">${brand.line}</p><a href="${wa('Hello Memories Flowers')}" target="_blank" rel="noopener">Order on WhatsApp →</a></div>
</div>`;
}

function footer() {
  const igUrl = ig();
  return `<footer class="site-foot">
  <div class="foot-hero rv">
    <p class="eyebrow">Until the next moment</p>
    <h2 class="display">Make someone’s ordinary day <em>unforgettable.</em></h2>
    <a class="btn btn-light" href="${PRE}shop/">Send flowers</a>
  </div>
  <div class="foot-cols">
    <div><h3>Shop</h3>${collections.slice(0, 7).map((c) => `<a href="${PRE}product-category/${c.slug}/">${c.name}</a>`).join('')}<a href="${PRE}shop/">Shop all</a></div>
    <div><h3>House</h3><a href="${PRE}about-us/">About Memories Flowers</a><a href="${PRE}our-story/">Our story</a><a href="${PRE}delivery-information/">Delivery information</a><a href="${PRE}faqs/">FAQs</a></div>
    <div><h3>Talk to us</h3><a href="${PRE}contact-us/">Contact</a><a href="${wa('Hello Memories Flowers')}" target="_blank" rel="noopener">WhatsApp</a>${igUrl ? `<a href="${igUrl}" target="_blank" rel="noopener">Instagram</a>` : '<a href="#" aria-disabled="true" class="is-off">Instagram</a>'}${brand.email ? `<a href="mailto:${brand.email}">${brand.email}</a>` : ''}</div>
    <div><h3>Small print</h3><a href="${PRE}privacy-policy/">Privacy policy</a><a href="${PRE}terms-and-conditions/">Terms &amp; conditions</a></div>
  </div>
  <div class="foot-end">
    <p class="wordmark wordmark-lg" aria-hidden="true"><span>Memories</span><em>Flowers</em></p>
    <p class="coda">Some things are temporary. The memories are not.</p>
    <p class="fine">© ${new Date().getFullYear()} ${brand.name} · ${brand.city}</p>
  </div>
</footer>
<div class="toast" role="status" aria-live="polite" data-toast></div>`;
}

function page({ path, title, description, body, schema = [], bodyClass = '' }) {
  const depth = path ? path.split('/').filter(Boolean).length : 0;
  PRE = '../'.repeat(depth);
  const html = typeof body === 'function' ? body() : body;
  const url = `${brand.siteUrl}/${path}`;
  const org = { '@context': 'https://schema.org', '@type': 'Florist', name: brand.name, url: brand.siteUrl, areaServed: brand.city,
    ...(brand.phone && { telephone: brand.phone }), ...(brand.address && { address: brand.address }), ...(ig() && { sameAs: [ig()] }) };
  const doc = `<!doctype html>
<html lang="en-AE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${brand.name}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}">
<meta name="theme-color" content="#F8F5EF">
<link rel="icon" href="${PRE}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=DM+Sans:opsz,wght@9..40,400;9..40,500&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${PRE}assets/styles.css">
${[org, ...schema].map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="${bodyClass}" data-pre="${PRE}" data-wa="${brand.whatsapp}" data-currency="${brand.currency}">
${header(path)}
<main id="main">
${html}
</main>
${footer()}
<script src="${PRE}assets/app.js" defer></script>
</body>
</html>`;
  const file = join(OUT, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, doc);
  pages.push(path);
}
const pages = [];
const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${brand.siteUrl}/${p}` })) });

// ── Reusable pieces ──────────────────────────────────────────────────────────
function card(p, { size = '', i = 0 } = {}) {
  const c = colBySlug[p.collections[0]];
  return `<article class="piece ${size} rv" style="--d:${(i % 3) * 80}ms" data-cols="${p.collections.join(' ')}" data-price="${p.price}">
  <a href="${PRE}product/${p.slug}/" class="piece-link">
    <div class="piece-img">${pic(productArt(p, 0), `${p.name}, ${p.short}`, 1000, 1250)}<span class="piece-alt" aria-hidden="true">${pic(productArt(p, 1), '', 1000, 1250)}</span></div>
    <div class="piece-cap"><p class="eyebrow">${esc(c.name)}</p><h3>${esc(p.name)}</h3><p class="piece-line">${esc(p.short)}</p><p class="price">From ${money(p.price)}</p></div>
  </a>
</article>`;
}

// ── HOME ─────────────────────────────────────────────────────────────────────
function bloomSVG() {
  // The signature sequence: stems → arrangement → bouquet → handwritten note.
  const p = palettes.burgundy;
  const stems = [], leaves = [], heads = [];
  const base = [300, 640];
  const tips = [[150, 230], [210, 160], [270, 120], [330, 110], [395, 140], [450, 200], [180, 300], [420, 290], [300, 200], [245, 250], [360, 245]];
  tips.forEach(([x, y], i) => {
    const cx = (x + base[0]) / 2 + (i % 2 ? 22 : -22);
    stems.push(`<path class="stem" pathLength="1" style="--o:${(i / tips.length) * 0.32}" d="M${base[0] + (i - 5) * 3} ${base[1]} Q${cx} ${(y + base[1]) / 2} ${x} ${y}"/>`);
  });
  const leafAt = [[200, 360, -60], [400, 360, 60], [235, 430, -35], [370, 430, 40], [175, 270, -70], [430, 260, 70], [300, 300, 0], [260, 470, -20], [340, 470, 20]];
  leafAt.forEach(([x, y, a], i) => leaves.push(`<g transform="translate(${x} ${y}) rotate(${a})"><path class="lf" style="--o:${0.3 + i * 0.025}" d="M0 0 Q22 -38 0 -78 Q-22 -38 0 0Z"/></g>`));
  const cols = [p.blooms[0], p.blooms[1], p.blooms[2], p.blooms[3], '#E2BDB8', p.blooms[1], '#F1EAE0', p.blooms[0], p.blooms[3], p.blooms[2], '#C99A98'];
  tips.forEach(([x, y], i) => {
    const R = 30 + ((i * 7) % 14);
    let petals = '';
    for (let k = 0; k < 3; k++) for (let j = 0; j < 7 - k; j++) {
      const a = (j / (7 - k)) * 360 + k * 20;
      petals += `<ellipse cx="0" cy="${-R * 0.42 * (1 - k * .25)}" rx="${R * 0.42 * (1 - k * .2)}" ry="${R * 0.6 * (1 - k * .2)}" transform="rotate(${a})" fill="${k === 2 ? '#3e1f28' : cols[i]}" opacity="${k === 2 ? .35 : .9 - k * .1}"/>`;
    }
    heads.push(`<g class="hd" style="--o:${0.48 + i * 0.022}" transform="translate(${x} ${y})"><g>${petals}</g></g>`);
  });
  return `<svg class="bloom-svg" viewBox="0 0 600 720" role="img" aria-label="A bouquet being composed, stem by stem, with a handwritten note beside it">
  <g fill="none" stroke="${p.leaf}" stroke-width="3" stroke-linecap="round">${stems.join('')}</g>
  <g fill="${p.leaf}">${leaves.join('')}</g>
  ${heads.join('')}
  <g class="wrap-paper"><path d="M190 520 L290 700 L310 700 L410 520 Q300 585 190 520Z" fill="#F1EAE0"/><path d="M262 598 h76 v12 h-76z" fill="#552C37"/></g>
</svg>`;
}

page({
  path: '', title: `${brand.name} · A floral house in Dubai`,
  description: 'Thoughtfully arranged flowers for the moments, people and feelings that stay with us. Hand-composed bouquets with personal messages, delivered in Dubai.',
  bodyClass: 'home',
  body: () => `
<section class="hero" aria-labelledby="hero-h">
  <div class="hero-media" data-parallax=".08">${pic(art('hero', { palette: 'burgundy', kind: 'hero', w: 2000, h: 1300 }), 'A sculptural bouquet of garden roses in an ivory vase on a wooden table, morning light falling through a window, a handwritten note beside it', 2000, 1300, { eager: true, brief: 'Hero: sculptural bouquet on antique wooden table, soft morning window light, delicate shadows, handwritten note beside it.' })}</div>
  <div class="hero-copy">
    <p class="eyebrow h-in" style="--d:200ms">A floral house in ${brand.city}</p>
    <h1 id="hero-h" class="display h-in" style="--d:350ms">Some moments deserve to <em>bloom</em> forever.</h1>
    <p class="lede h-in" style="--d:550ms">Thoughtfully arranged flowers for the moments, people and feelings that stay with us.</p>
    <div class="cta-row h-in" style="--d:700ms"><a class="btn" href="${PRE}shop/">Explore the collection</a><a class="link-arrow" href="#story">Discover our world</a></div>
  </div>
  <p class="hero-foot h-in" style="--d:900ms" aria-hidden="true"><span>${brand.line}</span><span>Scroll</span></p>
</section>

<section class="split" id="story" aria-labelledby="s1-h">
  <figure class="split-img mask rv">${pic(art('giving', { palette: 'rose', kind: 'wrap', w: 1100, h: 1400 }), 'A wrapped bouquet of muted rose blooms tied with a ribbon, held out as a gift', 1100, 1400, { brief: 'One person handing a wrapped bouquet to another; hands and flowers in frame, faces soft or cropped, natural light.' })}</figure>
  <div class="split-copy">
    <p class="num rv">01</p>
    <p class="eyebrow rv">The language of flowers</p>
    <h2 class="display rv" id="s1-h">Some feelings are easier to say <em>with flowers.</em></h2>
    <p class="rv">An apology you couldn’t quite word. A thank-you that felt too small. A love that doesn’t fit in a text message. Flowers carry what we struggle to say, and they arrive at the door saying it beautifully.</p>
    <a class="link-arrow rv" href="${PRE}our-story/">Read our story</a>
  </div>
</section>

<section class="moments" aria-labelledby="s2-h">
  <header class="sec-head"><p class="num rv">02</p><p class="eyebrow rv">Moments worth remembering</p><h2 class="display rv" id="s2-h">Every flower has <em>a reason</em> to arrive.</h2></header>
  <div class="moment-grid">
    ${moments.map((m, i) => `<a class="moment m${i} rv" href="${PRE}product-category/${m.href}/" style="--d:${(i % 2) * 120}ms">
      <figure>${pic(art(`moment-${i}`, { palette: m.palette, kind: ['still', 'single', 'close', 'wrap', 'still', 'single'][i], w: 900, h: i % 3 === 0 ? 1200 : 900 }), `${m.title}: ${m.line}`, 900, i % 3 === 0 ? 1200 : 900)}</figure>
      <div><h3>${m.title}</h3><p>${m.line}</p></div></a>`).join('')}
  </div>
</section>

<section class="craft" aria-labelledby="s3-h" data-hscroll>
  <div class="craft-sticky">
    <header class="craft-head"><p class="num">03</p><p class="eyebrow">The art of arranging</p><h2 class="display" id="s3-h">Not just arranged. <em>Thoughtfully composed.</em></h2></header>
    <div class="craft-track" data-track tabindex="0" aria-label="The arranging process, scrollable">
      ${[['stems', 'sunlit', 'Choosing the stems', 'Every arrangement begins at the bench, choosing stem by stem.'],
         ['close', 'blush', 'Reading the bloom', 'We look for open faces, soft edges and colours that belong together.'],
         ['single', 'garden', 'Giving it room', 'Space matters. A good bouquet breathes.'],
         ['wrap', 'burgundy', 'Wrapping & ribbon', 'Paper, silk and a knot tied by hand.'],
         ['still', 'ivory', 'A note, written by hand', 'Your words, on a card that travels with the flowers.']]
        .map(([k, pl, t, l], i) => `<figure class="frame f${i}">${pic(art(`craft-${i}`, { palette: pl, kind: k, w: 900, h: i % 2 ? 1150 : 1000 }), t, 900, i % 2 ? 1150 : 1000, { brief: `Craft sequence ${i + 1}: ${t}, close, natural light, florist’s hands.` })}<figcaption><span>0${i + 1}</span> ${t}<small>${l}</small></figcaption></figure>`).join('')}
    </div>
  </div>
</section>

<section class="bloom" aria-labelledby="bloom-h" data-bloom>
  <div class="bloom-sticky">
    <div class="bloom-copy">
      <p class="eyebrow">A moment in bloom</p>
      <h2 class="display" id="bloom-h">Watch a feeling <em>take shape.</em></h2>
      <ol class="bloom-steps" aria-hidden="true"><li>Individual stems</li><li>The arrangement takes shape</li><li>The complete bouquet</li><li>A message, by hand</li></ol>
    </div>
    <div class="bloom-stage">${bloomSVG()}
      <p class="bloom-note"><span>For you,</span> because some moments deserve to stay. <span class="sig">— always</span></p>
    </div>
  </div>
</section>

<section class="cols" aria-labelledby="cols-h">
  <header class="sec-head sec-head-row"><div><p class="eyebrow rv">The collections</p><h2 class="display rv" id="cols-h">Find the flowers <em>for the feeling.</em></h2></div><a class="link-arrow rv" href="${PRE}collections/">All collections</a></header>
  <div class="col-edit">
    ${collections.slice(0, 5).map((c, i) => `<a class="col c${i} rv" href="${PRE}product-category/${c.slug}/">
      <figure>${pic(art(`col-${c.slug}`, { palette: c.palette, kind: ['wrap', 'still', 'close', 'single', 'still'][i], w: 1000, h: i === 0 ? 1300 : 1000 }), c.name, 1000, i === 0 ? 1300 : 1000)}</figure>
      <div><p class="eyebrow">${c.name}</p><h3>${c.title}</h3><p>${c.line}</p><span class="link-arrow">Explore collection</span></div></a>`).join('')}
  </div>
</section>

<section class="featured" aria-labelledby="feat-h">
  <header class="sec-head"><p class="eyebrow rv">From the studio</p><h2 class="display rv" id="feat-h">Composed <em>this week.</em></h2></header>
  <div class="atlas atlas-home">${products.slice(0, 5).map((p, i) => card(p, { i })).join('')}</div>
  <p class="center rv"><a class="btn btn-ghost" href="${PRE}shop/">Shop all flowers</a></p>
</section>

<section class="memory" aria-labelledby="s4-h">
  <div class="memory-frames">
    ${[['still', 'blush', 'A bouquet arrives at the door'], ['close', 'rose', 'A close moment with the blooms'], ['single', 'ivory', 'A single stem placed in a home']].map(([k, pl, a], i) => `<figure class="mf mf${i} rv" style="--d:${i * 160}ms">${pic(art(`memory-${i}`, { palette: pl, kind: k, w: 900, h: 1200 }), a, 900, 1200, { brief: ['Someone opening the door to receive a bouquet, smiling.', 'Close crop: hands, petals, the card being read.', 'The bouquet placed in a vase at home, afternoon light.'][i] })}</figure>`).join('')}
  </div>
  <div class="memory-copy">
    <p class="num rv">04</p><p class="eyebrow rv">A gift that becomes a memory</p>
    <h2 class="display rv" id="s4-h">Long after the moment passes, <em>the feeling remains.</em></h2>
    <p class="rv">The flowers will soften, as flowers do. But the knock at the door, the card read twice, the vase placed where they’ll see it every morning: that stays.</p>
  </div>
</section>

<section class="promise" aria-labelledby="pr-h">
  <h2 class="eyebrow rv" id="pr-h">The Memories Flowers way</h2>
  <ul>
    <li class="rv"><h3>Composed by hand</h3><p>Every bouquet is arranged individually, never pre-made.</p></li>
    <li class="rv" style="--d:100ms"><h3>Your words, handwritten</h3><p>Add a personal message to any order and we’ll write it on a card.</p></li>
    <li class="rv" style="--d:200ms"><h3>Wrapped with care</h3><p>Paper, ribbon and presentation chosen to match each arrangement.</p></li>
    <li class="rv" style="--d:300ms"><h3>Order your way</h3><p>Check out online, or send your order straight to us on WhatsApp.</p></li>
  </ul>
  <p class="promise-more rv"><a class="link-arrow" href="${PRE}delivery-information/">Delivery information</a></p>
</section>

<section class="social" aria-labelledby="so-h">
  <header class="sec-head center"><p class="eyebrow rv">Real people, real memories</p><h2 class="display rv" id="so-h">A little happiness, <em>delivered.</em></h2></header>
  <div class="social-strip">${['burgundy', 'blush', 'garden', 'sunlit', 'rose', 'ivory'].map((pl, i) => `<a class="sq rv" style="--d:${i * 60}ms" href="${ig() || '#'}"${ig() ? ' target="_blank" rel="noopener"' : ' aria-disabled="true"'}>${pic(art(`social-${i}`, { palette: pl, kind: ['still', 'close', 'single', 'stems', 'wrap', 'close'][i], w: 700, h: 700 }), 'Memories Flowers on Instagram', 700, 700, { brief: 'Replace with real posts from the brand’s Instagram (with permission).' })}</a>`).join('')}</div>
  <p class="center rv"><a class="btn btn-ghost" href="${ig() || PRE + 'contact-us/'}"${ig() ? ' target="_blank" rel="noopener"' : ''}>Follow our journey</a></p>
</section>`,
});

// ── SHOP ALL ─────────────────────────────────────────────────────────────────
page({
  path: 'shop/', title: `Shop all flowers · ${brand.name}`,
  description: 'Every bouquet in the Memories Flowers studio: signature arrangements, birthday, anniversary and romantic flowers, hand-composed in Dubai.',
  schema: [crumbs([['Home', ''], ['Shop', 'shop/']])],
  body: () => `
<header class="page-head"><p class="eyebrow">The studio</p><h1 class="display">All <em>flowers</em></h1><p class="lede">Every arrangement is composed by hand on the day it leaves us. Choose by feeling, by occasion, or simply by what catches your eye.</p></header>
<div class="shop-bar" role="region" aria-label="Filter and sort">
  <div class="chips" role="group" aria-label="Filter by collection">
    <button class="chip" aria-pressed="true" data-filter="all">Everything</button>
    ${collections.filter((c) => products.some((p) => p.collections.includes(c.slug))).map((c) => `<button class="chip" aria-pressed="false" data-filter="${c.slug}">${c.name.replace(' Flowers', '').replace('The ', '')}</button>`).join('')}
  </div>
  <label class="sort">Sort <select data-sort><option value="featured">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select></label>
</div>
<p class="sr" aria-live="polite" data-result-count></p>
<div class="atlas" data-atlas>${products.map((p, i) => card(p, { i })).join('')}</div>`,
});

// ── COLLECTIONS INDEX ────────────────────────────────────────────────────────
page({
  path: 'collections/', title: `Collections · ${brand.name}`,
  description: 'Browse Memories Flowers by occasion and feeling: birthdays, anniversaries, romantic gestures, congratulations and just because.',
  schema: [crumbs([['Home', ''], ['Collections', 'collections/']])],
  body: () => `
<header class="page-head"><p class="eyebrow">Collections</p><h1 class="display">Flowers, <em>by feeling.</em></h1></header>
<div class="col-list">${collections.map((c, i) => `<a class="col-row rv" href="${PRE}product-category/${c.slug}/">
  <span class="col-n">${String(i + 1).padStart(2, '0')}</span>
  <span class="col-t"><span class="eyebrow">${c.kicker}</span><strong>${c.name}</strong><em>${c.line}</em></span>
  <span class="col-thumb">${pic(art(`colthumb-${c.slug}`, { palette: c.palette, kind: 'close', w: 600, h: 750 }), '', 600, 750)}</span>
</a>`).join('')}</div>`,
});

// ── COLLECTION PAGES ─────────────────────────────────────────────────────────
for (const c of collections) {
  const items = products.filter((p) => p.collections.includes(c.slug));
  page({
    path: `product-category/${c.slug}/`, title: `${c.name} · ${brand.name}`,
    description: `${c.line} ${c.name} by Memories Flowers, hand-composed in ${brand.city}.`,
    schema: [crumbs([['Home', ''], ['Collections', 'collections/'], [c.name, `product-category/${c.slug}/`]])],
    body: () => `
<section class="col-hero">
  <div class="col-hero-copy"><nav class="crumbs" aria-label="Breadcrumb"><a href="${PRE}">Home</a> / <a href="${PRE}collections/">Collections</a></nav>
    <p class="eyebrow">${c.name}</p><h1 class="display">${c.title.replace(/(\w+)$/, '<em>$1</em>')}</h1><p class="lede">“${c.line}”</p>
    <p class="meta">${items.length} arrangement${items.length === 1 ? '' : 's'}</p></div>
  <figure class="col-hero-img mask">${pic(art(`colhero-${c.slug}`, { palette: c.palette, kind: 'still', w: 1200, h: 1400 }), c.name, 1200, 1400, { eager: true })}</figure>
</section>
${items.length ? `<div class="atlas">${items.map((p, i) => card(p, { i })).join('')}</div>` : `<p class="empty">This collection is being composed. <a href="${PRE}shop/">See all flowers</a>.</p>`}
<nav class="col-more" aria-label="Other collections"><p class="eyebrow">Keep exploring</p>${collections.filter((x) => x.slug !== c.slug).map((x) => `<a href="${PRE}product-category/${x.slug}/">${x.name}</a>`).join('')}</nav>`,
  });
}

// ── PRODUCT PAGES ────────────────────────────────────────────────────────────
for (const p of products) {
  const c = colBySlug[p.collections[0]];
  const related = products.filter((x) => x.slug !== p.slug && x.collections.some((s) => p.collections.includes(s))).slice(0, 3);
  const views = ['The arrangement', 'Wrapped to travel', 'Close to the blooms', 'A single stem'];
  page({
    path: `product/${p.slug}/`, title: `${p.name} · ${brand.name}`,
    description: `${p.short} From ${money(p.price)}. Hand-composed in ${brand.city} with a handwritten message card.`,
    schema: [crumbs([['Home', ''], [c.name, `product-category/${c.slug}/`], [p.name, `product/${p.slug}/`]]),
      { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.short, image: `${brand.siteUrl}/${productArt(p, 0)}`, brand: { '@type': 'Brand', name: brand.name },
        offers: { '@type': 'AggregateOffer', priceCurrency: brand.currency, lowPrice: Math.min(...p.sizes.map((s) => s[1])), highPrice: Math.max(...p.sizes.map((s) => s[1])), offerCount: p.sizes.length, availability: 'https://schema.org/InStock' } }],
    bodyClass: 'pdp',
    body: () => `
<div class="product" data-product='${esc(JSON.stringify({ slug: p.slug, name: p.name, img: productArt(p, 0) }))}'>
  <section class="gallery" aria-label="${esc(p.name)} photographs" data-gallery>
    <div class="g-main">${[0, 1, 2, 3].map((v) => `<figure class="g-slide${v === 0 ? ' is-on' : ''}" data-slide="${v}"${v ? ' aria-hidden="true"' : ''}>${pic(productArt(p, v), `${p.name}: ${views[v].toLowerCase()}`, 1000, 1250, { eager: v === 0 })}</figure>`).join('')}</div>
    <div class="g-thumbs" role="tablist" aria-label="Choose a view">${[0, 1, 2, 3].map((v) => `<button role="tab" aria-selected="${v === 0}" data-thumb="${v}" aria-label="${views[v]}">${pic(productArt(p, v), '', 1000, 1250)}</button>`).join('')}</div>
  </section>
  <section class="buy">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${PRE}">Home</a> / <a href="${PRE}product-category/${c.slug}/">${c.name}</a></nav>
    <h1 class="display">${esc(p.name)}</h1>
    <p class="buy-price" data-price>${money(p.sizes[0][1])}</p>
    <p class="buy-lede">${esc(p.short)}</p>
    <form class="buy-form" data-buy novalidate>
      <fieldset><legend>Size</legend><div class="sizes">${p.sizes.map(([l, pr], i) => `<label class="size"><input type="radio" name="size" value="${esc(l)}" data-price="${pr}"${i === 0 ? ' checked' : ''}><span>${esc(l)}<small>${money(pr)}</small></span></label>`).join('')}</div></fieldset>
      <label class="field"><span>Delivery date</span><input type="date" name="date" required data-min-today></label>
      <p class="hint">${tbc('', 'Delivery coverage and timings: to be confirmed')} · <a href="${PRE}delivery-information/">Delivery information</a></p>
      <label class="field"><span>Your message <small data-count>0 / 200</small></span><textarea name="message" maxlength="200" rows="3" placeholder="We’ll write it by hand on a card"></textarea></label>
      <div class="buy-row">
        <div class="qty" role="group" aria-label="Quantity"><button type="button" data-qty="-1" aria-label="Decrease quantity">−</button><input name="qty" type="number" value="1" min="1" max="20" inputmode="numeric" aria-label="Quantity"><button type="button" data-qty="1" aria-label="Increase quantity">+</button></div>
        <button class="btn btn-full" type="submit">Add to bag</button>
      </div>
      <a class="btn btn-ghost btn-full" data-wa-order target="_blank" rel="noopener" href="${wa(`Hello, I'd like to order ${p.name}.`)}">Order on WhatsApp</a>
      <p class="form-err" role="alert" data-err></p>
    </form>
    <div class="acc">
      <details open><summary>What’s inside</summary><ul>${p.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul><p class="small">Composed from the freshest stems available, so shades and forms may vary slightly from the photograph.</p></details>
      <details><summary>Caring for your flowers</summary><p>Trim stems at an angle, refresh the water every two days, and keep away from direct sun and air-conditioning vents.</p></details>
      <details><summary>Delivery</summary><p>${tbc('', 'Delivery areas, timings and fees: to be confirmed')}</p><p><a href="${PRE}delivery-information/">Read delivery information</a></p></details>
    </div>
  </section>
</div>
${related.length ? `<section class="related" aria-labelledby="rel-h"><header class="sec-head"><p class="eyebrow">You may also love</p><h2 class="display" id="rel-h">Related <em>arrangements</em></h2></header><div class="atlas atlas-3">${related.map((r, i) => card(r, { i })).join('')}</div></section>` : ''}
<div class="sticky-buy" data-sticky-buy><span>${esc(p.name)} · <b data-price>${money(p.sizes[0][1])}</b></span><button class="btn" type="button" data-sticky-add>Add to bag</button></div>`,
  });
}

// ── CART & CHECKOUT ──────────────────────────────────────────────────────────
page({
  path: 'cart/', title: `Your bag · ${brand.name}`, description: 'Review your Memories Flowers order.', bodyClass: 'cart-page',
  body: () => `<header class="page-head page-head-sm"><p class="eyebrow">Your bag</p><h1 class="display">Almost <em>on its way.</em></h1></header>
<div class="cart" data-cart><noscript><p class="empty">Your bag needs JavaScript. You can also <a href="${wa('Hello Memories Flowers')}">order on WhatsApp</a>.</p></noscript></div>`,
});

page({
  path: 'checkout/', title: `Checkout · ${brand.name}`, description: 'Complete your Memories Flowers order.', bodyClass: 'checkout-page',
  body: () => `<header class="page-head page-head-sm"><p class="eyebrow">Checkout</p><h1 class="display">Where should <em>the moment</em> arrive?</h1></header>
<div class="checkout">
  <form class="co-form" data-checkout novalidate>
    <fieldset><legend><span>1</span> From you</legend>
      <label class="field"><span>Your name</span><input name="senderName" autocomplete="name" required></label>
      <div class="two"><label class="field"><span>Mobile</span><input name="senderPhone" type="tel" autocomplete="tel" required placeholder="+971"></label>
      <label class="field"><span>Email</span><input name="senderEmail" type="email" autocomplete="email" required></label></div>
    </fieldset>
    <fieldset><legend><span>2</span> To them</legend>
      <label class="field"><span>Recipient’s name</span><input name="recipientName" required></label>
      <label class="field"><span>Recipient’s mobile</span><input name="recipientPhone" type="tel" required placeholder="+971"></label>
      <label class="field"><span>Delivery address</span><textarea name="address" rows="3" required placeholder="Building, street, area"></textarea></label>
      <div class="two"><label class="field"><span>Emirate / area</span><input name="area" required></label>
      <label class="field"><span>Preferred time</span><select name="slot"><option>Any time</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label></div>
      <label class="check"><input type="checkbox" name="surprise"> Keep it a surprise: don’t call the recipient in advance</label>
    </fieldset>
    <fieldset><legend><span>3</span> Payment</legend>
      <p class="co-note">Integration point: connect the existing Memories Flowers payment gateway here. In this preview, placing the order prepares your order summary to send on WhatsApp, where our team confirms availability and payment.</p>
    </fieldset>
    <p class="form-err" role="alert" data-err></p>
    <button class="btn btn-full" type="submit">Place order</button>
  </form>
  <aside class="co-summary" aria-label="Order summary" data-summary></aside>
</div>
<div class="co-done" hidden data-done tabindex="-1"><p class="eyebrow">Thank you</p><h2 class="display">Your moment is <em>in our hands.</em></h2><p>We’ve opened WhatsApp with your order summary. Send it and we’ll confirm the details with you.</p><p><a class="btn" data-done-wa target="_blank" rel="noopener" href="#">Open WhatsApp again</a> <a class="link-arrow" href="${PRE}">Back to the house</a></p></div>`,
});

// ── EDITORIAL & INFO PAGES ───────────────────────────────────────────────────
const prose = (path, eyebrow, h1, html, desc, artName) => page({
  path, title: `${h1.replace(/<[^>]+>/g, '')} · ${brand.name}`, description: desc,
  schema: [crumbs([['Home', ''], [h1.replace(/<[^>]+>/g, ''), path]])],
  body: () => `<header class="page-head"><p class="eyebrow">${eyebrow}</p><h1 class="display">${h1}</h1></header>
${artName ? `<figure class="wide-img mask rv">${pic(art(artName[0], { palette: artName[1], kind: artName[2], w: 2000, h: 1000 }), artName[3], 2000, 1000)}</figure>` : ''}
<div class="prose">${html}</div>`,
});

prose('about-us/', 'About', 'About <em>Memories Flowers</em>', `
<p class="lede">${brand.name} is a floral house in ${brand.city}, built on a simple belief: flowers are not just gifts. They are memories, emotions and moments that deserve to last.</p>
<h2>What we make</h2><p>Hand-composed bouquets and arrangements for birthdays, anniversaries, apologies, celebrations and the ordinary days that deserve something more. Each one is put together individually, and every order can carry a message written by hand.</p>
<h2>How we work</h2><p>We compose around the freshest stems available, choosing colour, texture and form so each arrangement feels considered rather than assembled. Presentation matters to us: the paper, the ribbon and the card are part of the gift.</p>
<p class="pull">Flowers fade. <em>Feelings stay.</em></p>
<aside class="tbc-block"><p><strong>To complete before launch:</strong> founding story, team, studio location and any verified facts about sourcing, to be supplied by Memories Flowers.</p></aside>
<p><a class="btn" href="${PRE}shop/">Explore the collection</a></p>`, `About ${brand.name}, a floral house in ${brand.city}.`, ['about-wide', 'ivory', 'still', 'A bright studio table with an ivory floral arrangement']);

prose('our-story/', 'Our story', 'Flowers fade. <em>Feelings stay.</em>', `
<p class="lede">We started with a question every florist eventually asks: what are people really sending when they send flowers?</p>
<p>Not stems. Not wrapping. They are sending the thing they couldn’t quite say: <em>I’m proud of you. I’m sorry. I remembered. I’m still here.</em> The bouquet is just how the feeling travels.</p>
<h2>Why “Memories”</h2><p>Because the flowers are only the beginning. Long after the petals soften, people remember the knock at the door, the card they read twice, the vase they placed where they would see it every morning. We design for that moment, and for the memory it leaves behind.</p>
<p class="pull">Some moments deserve to <em>bloom forever.</em></p>
<h2>What that means for every order</h2><p>It means arranging each bouquet as if it were the only one we’ll make today. It means a handwritten card instead of a printed slip. It means wrapping that feels like a gift before it’s even opened.</p>
<aside class="tbc-block"><p><strong>To complete before launch:</strong> the real founding story (who, when, why) in Memories Flowers’ own words.</p></aside>`,
`The story behind ${brand.name}: why we believe flowers are memories that deserve to last.`, ['story-wide', 'burgundy', 'close', 'Deep burgundy blooms in close detail']);

prose('contact-us/', 'Contact', 'We’d love to <em>hear from you.</em>', `
<div class="contact-grid">
  <div><h2>Talk to us</h2>
    <dl class="dl">
      <dt>WhatsApp</dt><dd><a href="${wa('Hello Memories Flowers')}" target="_blank" rel="noopener">${brand.whatsapp ? '+' + brand.whatsapp : 'Message us on WhatsApp'}</a></dd>
      <dt>Phone</dt><dd>${brand.phone ? `<a href="tel:${brand.phone.replace(/\s/g, '')}">${brand.phone}</a>` : tbc('')}</dd>
      <dt>Email</dt><dd>${brand.email ? `<a href="mailto:${brand.email}">${brand.email}</a>` : tbc('')}</dd>
      <dt>Studio</dt><dd>${tbc(brand.address)}</dd>
      <dt>Hours</dt><dd>${tbc(brand.hours)}</dd>
      <dt>Instagram</dt><dd>${ig() ? `<a href="${ig()}" target="_blank" rel="noopener">@${brand.instagram}</a>` : tbc('')}</dd>
    </dl></div>
  <form class="contact-form" data-contact novalidate><h2>Send a note</h2>
    <label class="field"><span>Name</span><input name="name" autocomplete="name" required></label>
    <label class="field"><span>Email or mobile</span><input name="reach" required></label>
    <label class="field"><span>How can we help?</span><textarea name="msg" rows="5" required></textarea></label>
    <p class="form-err" role="alert" data-err></p>
    <button class="btn" type="submit">Send via WhatsApp</button>
    <p class="small">Integration point: connect the site’s existing contact-form handler if one is in use.</p>
  </form>
</div>`, `Contact ${brand.name} in ${brand.city} by WhatsApp, phone or email.`);

prose('delivery-information/', 'Delivery', 'Delivery <em>information</em>', `
<p class="lede">Every arrangement is composed by hand and delivered with care. Here is what to know before you order.</p>
<aside class="tbc-block"><p><strong>Verified details required.</strong> The original site could not be reviewed while this redesign was built, so none of the specifics below have been filled in. They must come from Memories Flowers, not from assumptions.</p></aside>
<table class="info-table"><tbody>
<tr><th scope="row">Areas we deliver to</th><td>${tbc('')}</td></tr>
<tr><th scope="row">Same-day delivery &amp; cut-off</th><td>${tbc('')}</td></tr>
<tr><th scope="row">Delivery fees</th><td>${tbc('')}</td></tr>
<tr><th scope="row">Delivery windows</th><td>${tbc('')}</td></tr>
<tr><th scope="row">If the recipient isn’t home</th><td>${tbc('')}</td></tr>
</tbody></table>
<h2>Personal messages</h2><p>Add a message on any product page. We write it by hand on a card that travels with your flowers.</p>
<h2>Questions?</h2><p><a href="${wa('Hello, I have a question about delivery')}" target="_blank" rel="noopener">Message us on WhatsApp</a> or visit our <a href="${PRE}faqs/">FAQs</a>.</p>`,
`Delivery information for ${brand.name}: areas, timings, fees and personal messages.`);

page({
  path: 'faqs/', title: `FAQs · ${brand.name}`, description: `Answers to common questions about ordering, messages, delivery and flower care at ${brand.name}.`,
  schema: [crumbs([['Home', ''], ['FAQs', 'faqs/']]), { '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faqs.filter(([, a]) => !a.startsWith('TODO')).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
  body: () => `<header class="page-head"><p class="eyebrow">FAQs</p><h1 class="display">Good <em>questions.</em></h1></header>
<div class="prose faq">${faqs.map(([q, a]) => `<details class="rv"><summary>${esc(q)}</summary><p>${a.startsWith('TODO') ? tbc('', 'Answer to be confirmed') : esc(a)}</p></details>`).join('')}
<p>Still wondering? <a href="${PRE}contact-us/">Get in touch</a>.</p></div>`,
});

const legal = (path, h1, sections, desc) => prose(path, 'Small print', h1, `
<aside class="tbc-block"><p><strong>Template for legal review.</strong> Replace with Memories Flowers’ existing policy text; do not publish this structure as final legal wording.</p></aside>
${sections.map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join('')}`, desc);

legal('privacy-policy/', 'Privacy <em>policy</em>', [
  ['What we collect', 'The details needed to fulfil your order: your name and contact details, the recipient’s name, phone and address, and your card message.'],
  ['How we use it', 'Only to prepare, deliver and support your order, and to contact you about it.'],
  ['Your bag', 'Your bag is stored in your own browser on this device until you check out or clear it.'],
  ['Contact', 'Questions about your data can be sent through our contact page.'],
], `How ${brand.name} handles your personal information.`);

legal('terms-and-conditions/', 'Terms &amp; <em>conditions</em>', [
  ['Orders', 'Orders are confirmed once availability and payment are confirmed by our team.'],
  ['Substitutions', 'Flowers are natural and seasonal. Where a stem is unavailable, we substitute one of equal or greater value in keeping with the style and palette.'],
  ['Delivery', 'Delivery terms are set out on our Delivery information page.'],
  ['Changes & cancellations', 'To be confirmed by Memories Flowers.'],
], `Terms and conditions for ordering from ${brand.name}.`);

page({ path: '404/', title: `Not found · ${brand.name}`, description: 'This page could not be found.',
  body: () => `<header class="page-head"><p class="eyebrow">404</p><h1 class="display">This page has <em>wilted.</em></h1><p class="lede">But the flowers haven’t. <a href="${PRE}shop/">Explore the collection</a>.</p></header>` });

// ── SEO files ────────────────────────────────────────────────────────────────
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => !['cart/', 'checkout/', '404/'].includes(p)).map((p) => `  <url><loc>${brand.siteUrl}/${p}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nDisallow: /cart/\nDisallow: /checkout/\nSitemap: ${brand.siteUrl}/sitemap.xml\n`);
writeFileSync(join(OUT, '404.html'), (await import('node:fs')).readFileSync(join(OUT, '404/index.html'), 'utf8').replaceAll('href="../', 'href="/').replaceAll('src="../', 'src="/'));

console.log(`Built ${pages.length} pages, ${written.size} art plates → ${OUT}`);
