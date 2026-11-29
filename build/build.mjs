// Static site generator for coro.ae. Run: node build/build.mjs
// Writes HTML into ./site. CSS, JS and media in ./site/assets are hand-authored.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, CONFIG, SERVICES, DESTINATIONS, TYPE_LABELS, PET_LABELS, TEAM, TESTIMONIALS, PHOTOS } from './data.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const VERSION = Date.now().toString(36);
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const tel = (p) => 'tel:' + p.replace(/[^\d+]/g, '');
const svc = (slug) => SERVICES.find((s) => s.slug === slug);
const dest = (slug) => DESTINATIONS.find((d) => d.slug === slug);
const pages = [];

function write(path, html) {
  const file = join(ROOT, path, path.endsWith('.html') ? '' : 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  if (!path.endsWith('.html')) pages.push('/' + path.replace(/\/?$/, '/').replace(/^\/+/, ''));
}

/* ---------- components ---------- */

const icon = {
  arrow: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  wa: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Zm0 1.6a7.4 7.4 0 1 1-3.8 13.8l-.3-.2-2.6.7.7-2.5-.2-.3A7.4 7.4 0 0 1 12 4.6Zm-3 3.6c-.2 0-.5 0-.7.3-.3.3-1 1-1 2.3s1 2.7 1.2 2.9c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5 0 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4l-.5-.3-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6 6 0 0 1-3-2.6c-.2-.4.2-.4.6-1.2.1-.1 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4H9Z" fill="currentColor"/></svg>',
  phone: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5 9 3l1.8 4.3-2 1.5a11 11 0 0 0 6.4 6.4l1.5-2 4.3 1.8-.5 2.4A2 2 0 0 1 18.6 19 15.6 15.6 0 0 1 5 5.4a2 2 0 0 1 1.6-1.9Z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
};

// Art-directed photo slot. The <img> loads /assets/photos/<key>.jpg when it
// exists; until then the slot shows a toned field with the brief for the shot.
function photo({ key, tone = 'sand', shot = '', alt = '', cls = '', eager = false, parallax = false }) {
  const real = PHOTOS[key] || (key.startsWith('team-') && TEAM.some((t) => t.photo === key) && { file: key, alt });
  return `<figure class="ph ${cls}${real ? ' has-photo' : ''}" data-tone="${tone}"${parallax ? ' data-parallax' : ''}>
    <img src="/assets/photos/${real ? real.file : key}.jpg"${real && real.pos ? ` style="object-position:${real.pos}"` : ''} alt="${esc(alt || (real && real.alt) || shot)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="this.remove()">
    <figcaption class="ph-brief"><span>Photography</span>${esc(shot)}</figcaption>
  </figure>`;
}

const cta = (href, label, kind = 'primary', ev = '') =>
  `<a class="btn btn-${kind}" href="${href}"${ev ? ` data-ev="${ev}"` : ''}><span>${label}</span>${icon.arrow}</a>`;

const NAV = [
  ['Care & Services', '/services/'],
  ['Destinations', '/destinations/'],
  ['Experiences', '/experiences/'],
  ['Our Story', '/our-story/'],
  ['Contact', '/contact/'],
];

function header(path) {
  const links = NAV.map(([l, h]) => `<li><a href="${h}"${path.startsWith(h) ? ' aria-current="page"' : ''}>${l}</a></li>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header" data-header>
  <div class="wrap header-inner">
    <a class="logo" href="/" aria-label="Coro, home"><span class="logo-word">coro</span></a>
    <nav class="nav" aria-label="Main"><ul>${links}</ul></nav>
    ${cta('/contact/#enquire', 'Find their care', 'primary', 'cta_header')}
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn><span></span><span></span><span class="sr">Menu</span></button>
  </div>
</header>
<div class="menu" id="menu" data-menu hidden>
  <nav aria-label="Mobile"><ol>${NAV.map(([l, h], i) => `<li style="--i:${i}"><a href="${h}"><small>0${i + 1}</small>${l}</a></li>`).join('')}</ol></nav>
  <div class="menu-foot">
    ${cta('/contact/#enquire', 'Find their care', 'primary', 'cta_menu')}
    <a class="menu-vet" href="${tel(SITE.vet24)}" data-ev="phone_click">${icon.phone}24/7 vet line ${SITE.vet24}</a>
  </div>
</div>`;
}

function footer() {
  const svcLinks = SERVICES.map((s) => `<li><a href="/services/${s.slug}/">${s.name}</a></li>`).join('');
  const destLinks = Object.entries(TYPE_LABELS)
    .map(([t, label]) => `<li><a href="/destinations/?type=${t}">${label}</a></li>`)
    .join('');
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="foot-top">
      <p class="foot-line">Good things begin with feeling at home.</p>
      ${cta('/contact/#enquire', 'Plan their first visit', 'light', 'cta_footer')}
    </div>
    <div class="foot-grid">
      <div><h2>Care & Services</h2><ul>${svcLinks}</ul></div>
      <div><h2>Destinations</h2><ul>${destLinks}<li><a href="/destinations/">All destinations</a></li></ul></div>
      <div><h2>Coro</h2><ul><li><a href="/experiences/">A day at Coro</a></li><li><a href="/experiences/#community">Community</a></li><li><a href="/our-story/">Our Story</a></li><li><a href="/contact/">Contact</a></li><li><a href="/privacy/">Privacy</a></li></ul></div>
      <div><h2>Urgent care</h2><p>Canadian Vet Clinic’s 24/7 line covers the whole UAE.</p><p><a class="foot-tel" href="${tel(SITE.vet24)}" data-ev="phone_click">${SITE.vet24}</a></p></div>
    </div>
    <div class="foot-base">
      <p class="foot-formerly">${SITE.formerly.map((f) => esc(f.name)).join(', ').replace(/, ([^,]*)$/, ' and $1')} are now Coro.</p>
      <p>© ${new Date().getFullYear()} Coro. ${esc(SITE.tagline)}</p>
    </div>
  </div>
</footer>
<div class="dock" data-dock>
  ${cta('/contact/#enquire', 'Find their care', 'primary', 'cta_dock')}
  ${CONFIG.whatsapp ? `<a class="dock-wa" href="https://wa.me/${CONFIG.whatsapp}" data-ev="whatsapp_click" aria-label="Chat on WhatsApp">${icon.wa}</a>` : `<a class="dock-wa" href="${tel(SITE.vet24)}" data-ev="phone_click" aria-label="Call the 24/7 vet line">${icon.phone}</a>`}
</div>`;
}

function layout({ path, title, description, body, jsonld = [], bodyClass = '' }) {
  const canonical = SITE.url + path;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE.name,
      url: SITE.url,
      slogan: SITE.tagline,
      alternateName: SITE.formerly.filter((f) => f.name !== 'Canadian Vet Clinic').map((f) => f.name),
    },
    ...jsonld,
  ];
  const gtm = CONFIG.gtmId
    ? `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${CONFIG.gtmId}');</script>`
    : '';
  return `<!doctype html>
<html lang="en-AE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#F3EEE6">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Coro">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE.url}/assets/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..400&family=Instrument+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/assets/css/coro.css?v=${VERSION}">
<script>document.documentElement.classList.add('js');window.CORO=${JSON.stringify({ whatsapp: CONFIG.whatsapp, formEndpoint: CONFIG.formEndpoint, vet24: SITE.vet24 })};window.CORO_WA=${JSON.stringify(Object.fromEntries(DESTINATIONS.filter((d) => d.whatsapp).map((d) => [d.slug, d.whatsapp])))};window.CORO_DEST=${JSON.stringify(Object.fromEntries(DESTINATIONS.map((d) => [d.slug, d.services])))};window.dataLayer=window.dataLayer||[];</script>
${gtm}
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld)}</script>
<script src="/assets/js/coro.js?v=${VERSION}" defer></script>
</head>
<body class="${bodyClass}">
${header(path)}
<main id="main">
${body}
</main>
${footer()}
</body>
</html>`;
}

/* ---------- shared blocks ---------- */

function chapterLabel(n, label) {
  return `<p class="chapter"><span>${String(n).padStart(2, '0')}</span>${label}</p>`;
}

function enquiry({ service = '', destination = '', heading = 'Find their place in Coro.', n = 9 } = {}) {
  const serviceOpts = SERVICES.map((s) => `<option value="${s.slug}"${s.slug === service ? ' selected' : ''}>${s.name}</option>`).join('');
  const destOpts = Object.entries(TYPE_LABELS)
    .map(([t, label]) => {
      const items = DESTINATIONS.filter((d) => d.type === t)
        .map((d) => `<option value="${d.slug}"${d.slug === destination ? ' selected' : ''}>${esc(d.name)}${d.area && d.type !== 'mobile' ? ` · ${esc(d.area)}` : ''}</option>`)
        .join('');
      return `<optgroup label="${label}">${items}</optgroup>`;
    })
    .join('');
  return `<section class="enquire" id="enquire" aria-labelledby="enquire-h">
  <div class="wrap enquire-grid">
    <div class="enquire-intro">
      ${n ? chapterLabel(n, 'Your first visit') : ''}
      <h2 id="enquire-h" class="display reveal">${heading}</h2>
      <ol class="enquire-steps" data-step-list>
        <li class="is-active"><span>01</span>Tell us about your pet.</li>
        <li><span>02</span>Discover the right location and care.</li>
        <li><span>03</span>Arrange a first visit.</li>
      </ol>
      <p class="enquire-note">Grooming, vet visits and Pet Taxi can be booked straight away. Daycare, boarding and training start with an assessment, so the team can get to know your pet first.</p>
    </div>
    <form class="form" data-enquiry novalidate aria-describedby="form-status">
      <fieldset class="step is-active" data-step="1">
        <legend>Tell us about your pet</legend>
        <div class="field"><label for="f-pet">Pet’s name</label><input id="f-pet" name="pet_name" autocomplete="off" required></div>
        <div class="field"><span class="label" id="l-type">They are a</span>
          <div class="chips" role="radiogroup" aria-labelledby="l-type">
            <label><input type="radio" name="pet_type" value="Dog" required checked><span>Dog</span></label>
            <label><input type="radio" name="pet_type" value="Cat"><span>Cat</span></label>
            <label><input type="radio" name="pet_type" value="Other"><span>Other</span></label>
          </div></div>
        <div class="field" data-size><span class="label" id="l-size">Size</span>
          <div class="chips" role="radiogroup" aria-labelledby="l-size">
            <label><input type="radio" name="pet_size" value="Mini"><span>Mini</span></label>
            <label><input type="radio" name="pet_size" value="Small"><span>Small</span></label>
            <label><input type="radio" name="pet_size" value="Medium"><span>Medium</span></label>
            <label><input type="radio" name="pet_size" value="Large"><span>Large</span></label>
          </div></div>
        <div class="form-nav"><button class="btn btn-primary" type="button" data-next><span>Next</span>${icon.arrow}</button></div>
      </fieldset>
      <fieldset class="step" data-step="2">
        <legend>Care and location</legend>
        <div class="field"><label for="f-service">Care they need</label><select id="f-service" name="service" required><option value="">Choose a service</option>${serviceOpts}</select></div>
        <div class="field"><label for="f-dest">Preferred location</label><select id="f-dest" name="destination"><option value="">Help me choose</option>${destOpts}</select><p class="hint" data-dest-hint aria-live="polite"></p></div>
        <div class="form-nav"><button class="btn btn-ghost" type="button" data-back>Back</button><button class="btn btn-primary" type="button" data-next><span>Next</span>${icon.arrow}</button></div>
      </fieldset>
      <fieldset class="step" data-step="3">
        <legend>Arrange a first visit</legend>
        <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" required></div>
        <div class="field"><label for="f-phone">Mobile</label><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+971" required></div>
        <div class="field"><label for="f-email">Email <em>(optional)</em></label><input id="f-email" name="email" type="email" autocomplete="email"></div>
        <div class="field"><label for="f-notes">Anything we should know <em>(optional)</em></label><textarea id="f-notes" name="notes" rows="3"></textarea></div>
        <input class="hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="form-nav"><button class="btn btn-ghost" type="button" data-back>Back</button><button class="btn btn-primary" type="submit"><span>Plan their first visit</span>${icon.arrow}</button></div>
        ${CONFIG.whatsapp ? `<p class="form-alt">Prefer to chat? <a href="https://wa.me/${CONFIG.whatsapp}" data-wa-compose data-ev="whatsapp_click">${icon.wa}Send this on WhatsApp</a></p>` : ''}
      </fieldset>
      <div class="form-done" data-done hidden tabindex="-1">
        <p class="display-s">Thank you. We’ll be in touch about <span data-done-pet>their</span> first visit.</p>
        <p data-done-call>The team will call you to talk through the next step.</p>
        <p data-done-wa hidden>Send the message we’ve written for you, and the team will reply on WhatsApp to arrange a time.</p>
        <p data-done-wa hidden><a class="btn btn-primary" href="#" target="_blank" rel="noopener" data-done-wa-link data-ev="whatsapp_click">${icon.wa}<span>Send on WhatsApp</span></a></p>
      </div>
      <p class="form-status" id="form-status" role="status" aria-live="polite"></p>
      <div class="progress" aria-hidden="true"><span data-progress></span></div>
    </form>
  </div>
</section>`;
}

function serviceIndex({ compact = false } = {}) {
  return `<ol class="svc-index" data-svc-index>
  ${SERVICES.map(
    (s, i) => `<li class="svc-row reveal" style="--d:${i * 40}ms">
    <a href="/services/${s.slug}/" data-ev="service_click">
      <span class="svc-n">${String(i + 1).padStart(2, '0')}</span>
      <span class="svc-name">${s.name}</span>
      <span class="svc-kicker">${s.kicker}</span>
      ${icon.arrow}
      <span class="svc-thumb">${photo({ key: 'service-' + s.slug, tone: s.tone, shot: s.shot })}</span>
    </a>
  </li>`
  ).join('')}
</ol>
${compact ? '' : '<div class="svc-float" aria-hidden="true" data-svc-float></div>'}`;
}

function destCard(d) {
  return `<li class="dest-card" data-type="${d.type}" data-city="${esc(d.city)}" data-services="${d.services.join(' ')}" data-pets="${d.pets.join(' ')}">
  <a href="/destinations/${d.slug}/" data-ev="destination_click">
    ${photo({ key: 'dest-' + d.slug, tone: d.tone, shot: d.shot, cls: 'ph-43' })}
    <span class="dest-meta"><span>${{ campus: 'Campus', studio: 'Studio', clinic: 'Vet clinic', mobile: 'On the road' }[d.type]}</span><span>${esc(d.area)}${d.type === 'mobile' ? '' : ', ' + esc(d.city)}</span></span>
    <span class="dest-name">${esc(d.name)}</span>
    <span class="dest-sum">${esc(d.summary)}</span>
    ${d.formerly ? `<span class="dest-was">Formerly ${esc(d.formerly)}</span>` : ''}
  </a>
</li>`;
}

function destExplorer() {
  const cities = ['Dubai', 'Abu Dhabi', 'On the road'];
  const chip = (group, value, label, checked) =>
    `<label><input type="radio" name="${group}" value="${value}"${checked ? ' checked' : ''}><span>${label}</span></label>`;
  return `<div class="explorer" data-explorer>
  <form class="filters" aria-label="Filter destinations" data-filters>
    <div class="filter"><span class="label" id="fl-city">City</span><div class="chips chips-s" role="radiogroup" aria-labelledby="fl-city">${chip('city', '', 'All', true)}${cities.map((c) => chip('city', c, c)).join('')}</div></div>
    <div class="filter"><span class="label" id="fl-type">Type</span><div class="chips chips-s" role="radiogroup" aria-labelledby="fl-type">${chip('type', '', 'All', true)}${Object.entries(TYPE_LABELS).map(([t, l]) => chip('type', t, l.replace('Coro ', '').replace('Mobile Grooming & Pet Taxi', 'On the road'))).join('')}</div></div>
    <div class="filter filter-select"><label for="fl-svc">Service</label><select id="fl-svc" name="service"><option value="">Any service</option>${SERVICES.map((s) => `<option value="${s.slug}">${s.name}</option>`).join('')}</select></div>
    <div class="filter filter-select"><label for="fl-pet">Your pet</label><select id="fl-pet" name="pet"><option value="">Any pet</option>${Object.entries(PET_LABELS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
  </form>
  <p class="explorer-count" aria-live="polite" data-count></p>
  <ul class="dest-grid">${DESTINATIONS.map(destCard).join('')}</ul>
  <p class="explorer-empty" data-empty hidden>No destination matches all of those. Try removing a filter, or <a href="/contact/#enquire">tell us what you need</a> and we’ll suggest one.</p>
</div>`;
}

/* ---------- home ---------- */

const MOMENTS = [
  ['Morning', 'Arrival and welcome', 'A familiar face at the door, a sniff of the room, and a few minutes to settle before the day begins.', 'sand', 'Morning arrival: caregiver crouching to greet a dog at reception, owner smiling behind'],
  ['Play', 'Exploration and company', 'Time in the park with dogs who enjoy the same kind of play. Caregivers keep an eye on who needs a break.', 'moss', 'Group play in the park, three dogs mid-chase, natural light'],
  ['Discovery', 'Training, scent and enrichment', 'Scent games and short training sessions give their minds as much exercise as their legs.', 'clay', 'Dog nose-down in a scent game, trainer watching from a step away'],
  ['Rest', 'Quiet and recovery', 'Quiet rooms and soft beds for sleeping off the morning’s play.', 'dusk', 'Rest hour: several dogs asleep on beds in a dim, calm room'],
  ['Home', 'Back to their people', 'The best part of the day, for both of you.', 'stone', 'Reunion at pick-up: dog leaping toward their owner, both blurred with motion'],
];

function experienceTrack() {
  return `<div class="day" data-day>
  <div class="day-track" tabindex="0" aria-label="A day at Coro, five moments" data-day-track>
    ${MOMENTS.map(
      ([t, sub, copy, tone, shot], i) => `<article class="moment">
      ${photo({ key: 'day-' + t.toLowerCase(), tone, shot })}
      <div class="moment-copy"><p class="moment-n">${String(i + 1).padStart(2, '0')} / 05</p><h3>${t}</h3><p class="moment-sub">${sub}</p><p>${copy}</p></div>
    </article>`
    ).join('')}
  </div>
  <div class="day-ui"><button type="button" class="round" data-day-prev aria-label="Previous moment">${icon.arrow}</button><div class="day-bar"><span data-day-bar></span></div><button type="button" class="round" data-day-next aria-label="Next moment">${icon.arrow}</button></div>
</div>`;
}

const ROLES = [
  ['Caregivers', 'Read the room all day: who wants to play, who needs a quiet corner, who has had enough sun.', 'sand'],
  ['Groomers', 'Work at the pace of the animal on the table, for dogs and cats alike.', 'clay'],
  ['Trainers', 'Teach puppies and grown dogs the habits that make home life easier, from Puppy School onward.', 'moss'],
  ['Veterinarians', 'The Canadian Vet Clinic team, now part of Coro, in Dubai and Abu Dhabi.', 'stone'],
];

function people() {
  if (TEAM.length) {
    return `<ul class="people">${TEAM.map(
      (p) => `<li class="person reveal">${photo({ key: p.photo, tone: 'sand', shot: 'Portrait of ' + p.name, alt: p.name + ', ' + p.role })}<div class="person-copy"><h3>${esc(p.name)}</h3><p class="person-role">${esc(p.role)}</p><p class="person-focus">${esc(p.focus || '')}</p>${p.approach ? `<blockquote>${esc(p.approach)}</blockquote>` : ''}</div></li>`
    ).join('')}</ul>`;
  }
  return `<ul class="people">${ROLES.map(
    ([r, copy, tone], i) => `<li class="person reveal" style="--d:${i * 60}ms">${photo({ key: 'team-' + r.toLowerCase(), tone, shot: `Editorial portrait of one of our ${r.toLowerCase()} with an animal in their care` })}<div class="person-copy"><h3>${r}</h3><p>${copy}</p></div></li>`
  ).join('')}</ul>`;
}

function testimonials() {
  if (!TESTIMONIALS.length) return '';
  return `<div class="quotes">${TESTIMONIALS.map((t) => `<figure class="quote reveal"><blockquote>“${esc(t.quote)}”</blockquote><figcaption>${esc(t.name)}${t.pet ? `, with ${esc(t.pet)}` : ''}</figcaption></figure>`).join('')}</div>`;
}

function community() {
  return `<div class="mosaic">
    ${photo({ key: 'community-meetup', tone: 'moss', shot: 'Weekend dog meetup on the lawn, owners chatting in small groups', cls: 'm-a reveal' })}
    ${photo({ key: 'community-celebration', tone: 'clay', shot: 'A birthday celebration for a dog, simple cake, friends around', cls: 'm-b reveal' })}
    ${photo({ key: 'community-park', tone: 'sand', shot: 'Owner and dog walking out of the indoor park together', cls: 'm-c reveal' })}
    ${photo({ key: 'community-portrait', tone: 'dusk', shot: 'Pet portrait session, dog looking straight into the lens', cls: 'm-d reveal' })}
  </div>`;
}

function home() {
  const body = `
<section class="hero" aria-labelledby="hero-h">
  <div class="hero-media" data-hero-media>
    <video class="hero-video" data-hero-video muted playsinline loop preload="none" poster="/assets/photos/${PHOTOS['hero-poster'] ? PHOTOS['hero-poster'].file : 'hero-poster'}.jpg" aria-hidden="true">
      <source src="/assets/video/hero.webm" type="video/webm">
      <source src="/assets/video/hero.mp4" type="video/mp4">
    </video>
    ${photo({ key: 'hero-poster', tone: 'hero', shot: 'Hero film: dogs exploring the indoor/outdoor campus with their caregivers, natural light, handheld and intimate', eager: true, cls: 'hero-still' })}
  </div>
  <div class="hero-shade"></div>
  <div class="wrap hero-copy">
    <p class="chapter chapter-light"><span>01</span>Coro, formerly Petzania</p>
    <h1 id="hero-h" class="display-xl hero-h"><span class="line"><span>Where their</span></span> <span class="line"><span>worlds meet.</span></span></h1>
    <p class="hero-lede">A world of care, play and time together. Built around their needs.</p>
    <div class="hero-ctas">${cta('/contact/#enquire', 'Find their care', 'light', 'cta_hero')}<a class="btn btn-link-light" href="#philosophy" data-ev="cta_discover"><span>Discover Coro</span></a></div>
  </div>
  <button class="hero-pause" type="button" data-hero-toggle aria-pressed="false" hidden><span class="sr">Pause background film</span></button>
  <a class="scroll-cue" href="#philosophy" aria-label="Scroll to the next chapter"><span></span></a>
</section>

<section class="philosophy" id="philosophy" aria-labelledby="ph-h">
  <div class="wrap narrow">
    ${chapterLabel(2, 'Our philosophy')}
    <h2 id="ph-h" class="display reveal">Their needs. Our responsibility.</h2>
    <p class="lede reveal">Dogs and cats bring their instincts with them into city flats and busy weeks: the need to move, to sniff, to be with others and to rest somewhere safe. We design our spaces and our days around those needs, and we take caring for them seriously.</p>
  </div>
  <div class="spaces">
    ${[
      ['01', 'Space to explore', 'Room to move, discover and experience the world. Parks, pools and new smells, at a pace that suits each animal.', 'moss', 'Dog trotting through tall grass toward the camera, campus architecture soft behind'],
      ['02', 'Space to connect', 'Company that suits them. Time with other animals goes best when it fits their temperament, which is why daycare, boarding and training all start with an assessment.', 'sand', 'Two dogs greeting nose to nose, a caregiver’s hand resting on one'],
      ['03', 'Space to rest', 'Quiet rooms, comfortable beds and routines they can count on, so they feel safe enough to switch off.', 'dusk', 'A dog curled up asleep in a sunlit corner, linen and wood textures'],
    ]
      .map(
        ([n, h, p, tone, shot], i) => `<article class="space ${i % 2 ? 'space-flip' : ''}">
      ${photo({ key: 'space-' + n, tone, shot, parallax: true, cls: 'space-img' })}
      <div class="space-copy reveal"><p class="space-n">${n}</p><h3 class="display-m">${h}</h3><p>${p}</p></div>
    </article>`
      )
      .join('')}
  </div>
</section>

<section class="services" id="services" aria-labelledby="sv-h">
  <div class="wrap">
    <div class="sec-head">
      ${chapterLabel(3, 'Care & Services')}
      <h2 id="sv-h" class="display reveal">Care, shaped around them.</h2>
      <p class="lede reveal">Eight ways we look after them, from a single groom to a stay while you travel.</p>
    </div>
    ${serviceIndex()}
  </div>
</section>

<section class="destinations" id="destinations" aria-labelledby="ds-h">
  <div class="dest-hero">
    ${photo({ key: 'dest-hero', tone: 'stone', shot: 'Architectural photograph of a Coro campus: natural materials, shade, open sky', parallax: true })}
    <div class="wrap dest-hero-copy">
      ${chapterLabel(4, 'Destinations')}
      <h2 id="ds-h" class="display reveal">Every animal deserves their own space.</h2>
      <p class="lede reveal">Four campuses, three studios, three veterinary clinics, a grooming van and a Pet Taxi, across Dubai and Abu Dhabi.</p>
    </div>
  </div>
  <div class="wrap">${destExplorer()}</div>
</section>

<section class="experience" id="experience" aria-labelledby="ex-h">
  <div class="wrap">
    <div class="sec-head">
      ${chapterLabel(5, 'A day at Coro')}
      <h2 id="ex-h" class="display reveal">More than care. A life well lived.</h2>
      <p class="lede reveal">An ordinary day, in five moments.</p>
    </div>
  </div>
  ${experienceTrack()}
</section>

<section class="team" id="people" aria-labelledby="tm-h">
  <div class="wrap">
    <div class="sec-head sec-head-split">
      <div>${chapterLabel(6, 'The people')}<h2 id="tm-h" class="display reveal">Care begins with understanding.</h2></div>
      <p class="lede reveal">Familiar faces who learn your pet’s habits, their friends and the way they like to be handled. You’ll meet them at the first visit.</p>
    </div>
    ${people()}
  </div>
</section>

<section class="community" id="community" aria-labelledby="cm-h">
  <div class="wrap">
    <div class="sec-head sec-head-split">
      <div>${chapterLabel(7, 'Community')}<h2 id="cm-h" class="display reveal">Their world. Yours to share.</h2></div>
      <p class="lede reveal">Community events are part of life at Coro, and a good way to meet the people your dog already knows.</p>
    </div>
    ${community()}
    ${testimonials()}
    <p class="community-cta reveal">${cta('/experiences/#community', 'See what’s on', 'ghost', 'cta_community')}</p>
  </div>
</section>

<section class="vision" id="vision" aria-labelledby="vs-h">
  ${photo({ key: 'vision', tone: 'vision', shot: 'Dusk view of a city street with trees and a dog walking with its owner, people and animals sharing the space', parallax: true, cls: 'vision-bg' })}
  <div class="wrap narrow vision-copy">
    ${chapterLabel(8, 'The bigger picture')}
    <h2 id="vs-h" class="display reveal">Pet care is where we’re starting.</h2>
    <p class="lede reveal">Few streets, buildings or parks in our cities are planned with animals in mind. We want to help change that, with places where animals, nature and people share space comfortably. Our campuses and studios are where we learn what that takes.</p>
    <p class="reveal">${cta('/our-story/', 'Read our story', 'light', 'cta_vision')}</p>
  </div>
</section>

${enquiry()}

<section class="closer" aria-label="Plan their first visit">
  <div class="wrap narrow">
    <p class="display reveal">Good things begin with feeling at home.</p>
    ${cta('/contact/#enquire', 'Plan their first visit', 'primary', 'cta_closer')}
  </div>
</section>`;
  write('', layout({ path: '/', title: 'Coro · Where their worlds meet', description: SITE.description, body, bodyClass: 'is-home' }));
}

/* ---------- inner pages ---------- */

function pageHero({ n, label, h, lede, key, tone, shot, crumbs = [] }) {
  const crumb = crumbs.length
    ? `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Coro</a></li>${crumbs.map(([l, href]) => (href ? `<li><a href="${href}">${l}</a></li>` : `<li aria-current="page">${l}</li>`)).join('')}</ol></nav>`
    : '';
  return `<section class="page-hero">
  ${photo({ key, tone, shot, eager: true, cls: 'page-hero-img', parallax: true })}
  <div class="page-hero-shade"></div>
  <div class="wrap page-hero-copy">
    ${crumb}
    ${n !== undefined ? `<p class="chapter chapter-light">${label}</p>` : ''}
    <h1 class="display-xl reveal">${h}</h1>
    ${lede ? `<p class="hero-lede reveal">${lede}</p>` : ''}
  </div>
</section>`;
}

function servicesIndexPage() {
  const body = `
${pageHero({ n: 0, label: 'Care & Services', h: 'Care, shaped around them.', lede: 'Daycare, boarding, grooming, training, veterinary care and more, across Dubai and Abu Dhabi.', key: 'services-hero', tone: 'sand', shot: 'Caregiver and dog walking side by side through the campus, seen from behind' })}
<section class="section"><div class="wrap">
  <div class="sec-head sec-head-split"><h2 class="display-m">Choose the care they need.</h2><p class="lede">Grooming, vet visits and Pet Taxi are booked directly. Daycare, boarding and training begin with an assessment. You don’t need a membership for any of them.</p></div>
  ${serviceIndex()}
</div></section>
${enquiry({ n: 0, heading: 'Not sure where to start?' })}`;
  write('services', layout({ path: '/services/', title: 'Care & Services · Coro', description: 'Daycare, boarding, indoor park, grooming, training, veterinary care, mobile grooming and Pet Taxi from Coro in Dubai and Abu Dhabi.', body }));
}

function servicePage(s, i) {
  const where = DESTINATIONS.filter((d) => d.services.includes(s.slug));
  const others = SERVICES.filter((x) => x.slug !== s.slug).slice(0, 3);
  const next = SERVICES[(i + 1) % SERVICES.length];
  const steps =
    s.booking === 'assessment'
      ? [
          ['Tell us about them', 'Share your pet’s details and the care you have in mind.'],
          ['Come in for an assessment', 'The team meets your pet and gets to know their temperament and needs.'],
          ['Their first day', 'Once the assessment is done, you can book their first day or stay.'],
        ]
      : [
          ['Choose a time', 'Book directly with the team or the clinic.'],
          ['Bring them in, or we come to you', 'Visit the studio or clinic, or use Mobile Grooming and Pet Taxi.'],
          ['No membership needed', 'Book as often as you need to.'],
        ];
  const body = `
${pageHero({ n: 0, label: s.kicker, h: s.headline, key: 'service-' + s.slug + '-hero', tone: s.tone, shot: s.shot, crumbs: [['Care & Services', '/services/'], [s.name]] })}
<section class="section svc-intro"><div class="wrap svc-intro-grid">
  <div><p class="chapter"><span>${String(i + 1).padStart(2, '0')}</span>${s.name}</p><p class="lede-l reveal">${s.lede}</p></div>
  <aside class="included reveal" aria-labelledby="inc-h"><h2 id="inc-h">What’s included</h2><ul>${s.included.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
  ${cta(`/contact/?service=${s.slug}#enquire`, s.booking === 'assessment' ? 'Book an assessment' : 'Book ' + s.name.toLowerCase(), 'primary', 'cta_service_' + s.slug)}
  ${s.slug === 'veterinary' ? `<a class="btn btn-ghost" href="${tel(SITE.vet24)}" data-ev="phone_click">${icon.phone}<span>24/7 line ${SITE.vet24}</span></a>` : ''}
  </aside>
</div></section>
<section class="section steps-sec"><div class="wrap">
  <h2 class="display-m reveal">How it begins</h2>
  <ol class="steps">${steps.map(([h, p], n) => `<li class="reveal" style="--d:${n * 80}ms"><span>0${n + 1}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
</div></section>
${
  where.length
    ? `<section class="section"><div class="wrap"><div class="sec-head"><h2 class="display-m reveal">Where to find ${s.name.toLowerCase()}</h2></div><ul class="dest-grid">${where.map(destCard).join('')}</ul></div></section>`
    : ''
}
<section class="section more"><div class="wrap">
  <h2 class="display-m">Other care at Coro</h2>
  <ul class="more-list">${others.map((o) => `<li><a href="/services/${o.slug}/">${photo({ key: 'service-' + o.slug, tone: o.tone, shot: o.shot, cls: 'ph-43' })}<span class="more-k">${o.kicker}</span><span class="more-n">${o.name}</span></a></li>`).join('')}</ul>
  <a class="next-link" href="/services/${next.slug}/"><span>Next</span>${next.name}${icon.arrow}</a>
</div></section>
${enquiry({ service: s.slug, n: 0, heading: `Book ${s.name.toLowerCase()} for them.` })}`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.name,
    serviceType: s.name,
    provider: { '@type': 'Organization', name: 'Coro', url: SITE.url },
    areaServed: ['Dubai', 'Abu Dhabi'],
    description: s.lede,
  };
  write(`services/${s.slug}`, layout({ path: `/services/${s.slug}/`, title: `${s.name} · Coro`, description: s.lede.slice(0, 155), body, jsonld: [ld] }));
}

function destinationsIndexPage() {
  const body = `
${pageHero({ n: 0, label: 'Destinations', h: 'Every animal deserves their own space.', lede: 'Find the campus, studio or clinic that suits your pet, or let us come to you.', key: 'destinations-hero', tone: 'stone', shot: 'Wide architectural view of a Coro campus courtyard with dogs and caregivers' })}
<section class="section"><div class="wrap">${destExplorer()}</div></section>
${enquiry({ n: 0, heading: 'Help me find the right place.' })}`;
  write('destinations', layout({ path: '/destinations/', title: 'Destinations · Coro', description: 'Coro Campuses, Coro Studios, Canadian Vet Clinic, Mobile Grooming and Pet Taxi in Dubai and Abu Dhabi.', body }));
}

function destinationPage(d) {
  const services = d.services.map(svc).filter(Boolean);
  const mapQ = encodeURIComponent(d.address || `${d.name}, ${d.area}, ${d.city}`);
  const facts = [
    d.address && ['Address', esc(d.address)],
    !d.address && d.type !== 'mobile' && ['Area', `${esc(d.area)}, ${esc(d.city)}`],
    d.hours && ['Opening hours', esc(d.hours)],
    d.phone && ['Phone', `<a href="${tel(d.phone)}" data-ev="phone_click">${esc(d.phone)}</a>`],
    d.whatsapp && ['WhatsApp', `<a href="https://wa.me/${d.whatsapp}" data-ev="whatsapp_click">+${d.whatsapp.replace(/^(\d{3})(\d{2})(\d{3})(\d{4})$/, '$1 $2 $3 $4')}</a>`],
    d.type === 'clinic' && ['Urgent care', `24/7 UAE-wide line <a href="${tel(SITE.vet24)}" data-ev="phone_click">${SITE.vet24}</a>`],
    d.formerly && ['Formerly', esc(d.formerly)],
  ].filter(Boolean);
  const nearby = DESTINATIONS.filter((x) => x.slug !== d.slug && (x.city === d.city || x.type === d.type)).slice(0, 3);
  const body = `
${pageHero({ n: 0, label: TYPE_LABELS[d.type], h: esc(d.name), lede: esc(d.summary), key: 'dest-' + d.slug + '-hero', tone: d.tone, shot: d.shot, crumbs: [['Destinations', '/destinations/'], [esc(d.name)]] })}
<section class="section"><div class="wrap dest-detail">
  <dl class="facts reveal">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
  <div class="dest-side reveal">
    ${services.length ? `<h2>Care here</h2><ul class="tag-list">${services.map((s) => `<li><a href="/services/${s.slug}/">${s.name}</a></li>`).join('')}</ul>` : ''}
    ${d.pets.length ? `<h2>Set up for</h2><p>${d.pets.map((p) => PET_LABELS[p]).join(' · ')}</p>` : ''}
    ${cta(`/contact/?destination=${d.slug}${services[0] ? '&service=' + services[0].slug : ''}#enquire`, d.type === 'clinic' ? 'Book a vet visit' : 'Plan a visit here', 'primary', 'cta_destination')}
  </div>
</div></section>
${
  d.type !== 'mobile'
    ? `<section class="section map-sec"><div class="wrap"><div class="map" data-map="https://www.google.com/maps?q=${mapQ}&output=embed">
  <button type="button" class="btn btn-ghost" data-map-load><span>Show on Google Maps</span>${icon.arrow}</button>
  <a class="map-ext" href="https://www.google.com/maps/search/?api=1&query=${mapQ}" target="_blank" rel="noopener" data-ev="map_click">Open in Google Maps</a>
</div></div></section>`
    : ''
}
<section class="section gallery-sec"><div class="wrap"><div class="gallery">
  ${photo({ key: 'dest-' + d.slug + '-1', tone: d.tone, shot: 'Interior detail: materials, light and a resting animal', cls: 'reveal' })}
  ${photo({ key: 'dest-' + d.slug + '-2', tone: 'sand', shot: 'Caregiver at work with an animal in this space', cls: 'reveal' })}
</div></div></section>
${nearby.length ? `<section class="section"><div class="wrap"><h2 class="display-m">Also nearby or similar</h2><ul class="dest-grid">${nearby.map(destCard).join('')}</ul></div></section>` : ''}
${enquiry({ destination: d.slug, service: services[0]?.slug, n: 0, heading: d.type === 'clinic' ? 'Ask the clinic.' : 'Plan a first visit.' })}`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': d.type === 'clinic' ? 'VeterinaryCare' : 'LocalBusiness',
    name: d.name,
    url: `${SITE.url}/destinations/${d.slug}/`,
    parentOrganization: { '@type': 'Organization', name: 'Coro' },
    ...(d.phone && { telephone: d.phone }),
    ...(d.type !== 'mobile' && { address: { '@type': 'PostalAddress', ...(d.address && { streetAddress: d.address.split(',')[0] }), addressLocality: d.area, addressRegion: d.city, addressCountry: 'AE' } }),
  };
  write(`destinations/${d.slug}`, layout({ path: `/destinations/${d.slug}/`, title: `${d.name} · Coro`, description: `${d.summary} ${d.type === 'mobile' ? '' : d.area + ', ' + d.city + '.'}`.trim(), body, jsonld: [ld] }));
}

function experiencesPage() {
  const body = `
${pageHero({ n: 0, label: 'Experiences', h: 'More than care. A life well lived.', lede: 'What a day at Coro looks like, and the community that grows around it.', key: 'experiences-hero', tone: 'moss', shot: 'Dogs and caregivers crossing the campus lawn in late afternoon light' })}
<section class="section experience"><div class="wrap"><div class="sec-head"><h2 class="display-m reveal">An ordinary day, in five moments.</h2></div></div>${experienceTrack()}</section>
<section class="section community" id="community"><div class="wrap">
  <div class="sec-head sec-head-split"><h2 class="display reveal">Their world. Yours to share.</h2><p class="lede reveal">Alongside daycare, boarding and grooming, Coro hosts community events. Ask the team at your destination, or send us a message, to hear about the next one.</p></div>
  ${community()}
  ${testimonials()}
  <p class="community-cta">${cta('/contact/?service=daycare#enquire', 'Join the community', 'primary', 'cta_community')}</p>
</div></section>
${enquiry({ n: 0 })}`;
  write('experiences', layout({ path: '/experiences/', title: 'Experiences · Coro', description: 'A day at Coro in five moments, from morning arrival to going home, plus the community events that bring families together.', body }));
}

function storyPage() {
  const body = `
${pageHero({ n: 0, label: 'Our Story', h: 'Where our worlds meet.', lede: 'Several of the UAE’s pet care names have come together as one: Coro.', key: 'story-hero', tone: 'dusk', shot: 'Close portrait: a hand and a paw resting together, warm evening light' })}
<section class="section"><div class="wrap narrow">
  <p class="lede-l reveal">Petzania, My Second Home, Barkoo & Co., The Groomer and Yalla Grooming are now Coro, and Canadian Vet Clinic is part of the family. The campuses, studios and teams you know are the same; only the name has changed.</p>
</div></section>
<section class="section"><div class="wrap">
  <h2 class="display-m reveal">What each name became</h2>
  <ul class="lineage">${SITE.formerly.map((f) => `<li class="reveal"><span class="was">${esc(f.name)}</span><span class="arrow">${icon.arrow}</span><span class="now">${esc(f.now.replace(/^part of Coro$/, 'Part of Coro'))}</span></li>`).join('')}</ul>
</div></section>
<section class="section"><div class="spaces">
  <article class="space">${photo({ key: 'story-needs', tone: 'moss', shot: 'Caregiver sitting on the floor with a group of dogs, eye level', parallax: true, cls: 'space-img' })}<div class="space-copy reveal"><h2 class="display-m">Their needs. Our responsibility.</h2><p>Animals bring instincts into city life that a flat and a lead can’t always meet. We plan our spaces around exploring, company and rest, and we hold ourselves responsible for how every animal in our care spends their time.</p></div></article>
  <article class="space space-flip">${photo({ key: 'story-vision', tone: 'stone', shot: 'Architectural model or sketch of a shared urban space for people and animals', parallax: true, cls: 'space-img' })}<div class="space-copy reveal"><h2 class="display-m">Pet care is where we’re starting.</h2><p>Few streets, buildings or parks in our cities are planned with animals in mind. Over time we want to help create places where animals, nature and people live comfortably side by side. Running campuses and studios every day teaches us what that requires.</p></div></article>
</div></section>
<section class="section team"><div class="wrap"><div class="sec-head sec-head-split"><h2 class="display-m reveal">Care begins with understanding.</h2><p class="lede reveal">Our caregivers, groomers, trainers and vets.</p></div>${people()}</div></section>
${enquiry({ n: 0 })}`;
  write('our-story', layout({ path: '/our-story/', title: 'Our Story · Coro', description: 'Petzania, My Second Home, Barkoo & Co., The Groomer and Yalla Grooming are now Coro, with Canadian Vet Clinic as part of the family.', body }));
}

function contactPage() {
  const clinics = DESTINATIONS.filter((d) => d.type === 'clinic');
  const body = `
<section class="contact-head"><div class="wrap">
  <nav class="crumbs crumbs-dark" aria-label="Breadcrumb"><ol><li><a href="/">Coro</a></li><li aria-current="page">Contact</li></ol></nav>
  <h1 class="display-xl reveal">Find their place in Coro.</h1>
  <p class="lede reveal">Tell us a little about your pet and we’ll suggest the right care and destination, then arrange a first visit.</p>
</div></section>
${enquiry({ n: 0, heading: 'Three short steps.' })}
<section class="section contacts"><div class="wrap">
  <h2 class="display-m">Speak to a clinic</h2>
  <ul class="contact-list">${clinics
    .map(
      (c) => `<li><h3><a href="/destinations/${c.slug}/">${esc(c.name)}</a></h3><p>${esc(c.address || c.area + ', ' + c.city)}</p>${c.hours ? `<p>${esc(c.hours)}</p>` : ''}${c.phone ? `<p><a href="${tel(c.phone)}" data-ev="phone_click">${esc(c.phone)}</a></p>` : ''}${c.whatsapp ? `<p><a href="https://wa.me/${c.whatsapp}" data-ev="whatsapp_click">${icon.wa}WhatsApp</a></p>` : ''}</li>`
    )
    .join('')}
    <li class="contact-urgent"><h3>Urgent, any time</h3><p>Canadian Vet Clinic’s 24/7 line covers the whole UAE. In an emergency, call or go to your nearest branch straight away.</p><p><a class="btn btn-primary" href="${tel(SITE.vet24)}" data-ev="phone_click">${icon.phone}<span>${SITE.vet24}</span></a></p></li>
  </ul>
</div></section>`;
  write('contact', layout({ path: '/contact/', title: 'Contact & first visit · Coro', description: 'Plan your pet’s first visit to Coro, or contact Canadian Vet Clinic. 24/7 UAE-wide vet line: +971 4 328 3777.', body }));
}

function privacyPage() {
  const body = `<section class="contact-head"><div class="wrap narrow"><h1 class="display">Privacy</h1>
  <div class="prose"><p>When you send an enquiry, we use your name, contact details and your pet’s details only to reply and arrange care. We don’t sell your information.</p>
  <p>This page is a placeholder for Coro’s full privacy policy, which must be supplied by Coro before launch.</p></div></div></section>`;
  write('privacy', layout({ path: '/privacy/', title: 'Privacy · Coro', description: 'How Coro handles the information you share with us.', body }));
}

function notFound() {
  const body = `<section class="contact-head nf"><div class="wrap narrow"><p class="chapter"><span>404</span>Page not found</p><h1 class="display-xl">This path doesn’t lead anywhere.</h1><p class="lede">The page may have moved when Petzania became Coro.</p><p>${cta('/', 'Back to Coro', 'primary')} ${cta('/destinations/', 'Find a destination', 'ghost')}</p></div></section>`;
  write('404.html', layout({ path: '/404.html', title: 'Page not found · Coro', description: 'Page not found.', body }));
}

/* ---------- run ---------- */

home();
servicesIndexPage();
SERVICES.forEach(servicePage);
destinationsIndexPage();
DESTINATIONS.forEach(destinationPage);
experiencesPage();
storyPage();
contactPage();
privacyPage();
notFound();

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(ROOT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .filter((p) => !p.startsWith('/privacy'))
    .map((p) => `  <url><loc>${SITE.url}${p === '//' ? '/' : p}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`
);
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages into site/`);
const missing = Object.entries(CONFIG).filter(([, v]) => !v).map(([k]) => k);
if (missing.length) console.warn(`Launch config still empty in build/data.mjs: ${missing.join(', ')}. The enquiry form cannot send until formEndpoint or whatsapp is set.`);
