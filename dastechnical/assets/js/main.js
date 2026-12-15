(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---- Fit the giant wordmarks to their container ---- */
  const fitAll = () => {
    $$('[data-fit]').forEach(el => {
      const box = el.parentElement.getBoundingClientRect().width;
      el.style.fontSize = '100px';
      const w = el.getBoundingClientRect().width;
      if (w) el.style.fontSize = (98.5 * box / w) + 'px';
    });
    // Hero: tuck the photo card under the wordmark and let it reach the fold.
    const word = $('.hero__word .fit'), stage = $('#heroStage');
    if (word && stage) {
      stage.style.setProperty('--wf', word.style.fontSize);
      const top = stage.getBoundingClientRect().top + scrollY;
      stage.style.setProperty('--card-h', Math.max(520, innerHeight - top - 16) + 'px');
    }
  };
  fitAll();
  document.fonts && document.fonts.ready.then(fitAll);
  addEventListener('resize', fitAll);

  /* ---- Header, progress, hero card, walkthrough: one scroll loop ---- */
  const hdr = $('#hdr'), bar = $('#progress');
  const stage = $('#heroStage');
  const walk = $('#walk');
  const scenes = $$('.walk__scene'), rail = $$('.rail li');
  let cur = 0, ticking = false;

  const onScroll = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    hdr.classList.toggle('is-solid', y > 40);

    if (stage && !reduce) {
      const p = Math.min(1, Math.max(0, y / (vh * .6)));
      stage.style.setProperty('--inset', (1 - p).toFixed(3));
    }

    if (walk) {
      const r = walk.getBoundingClientRect();
      const p = Math.min(.999, Math.max(0, -r.top / (r.height - vh)));
      const i = Math.floor(p * scenes.length);
      if (i !== cur) {
        scenes[cur].classList.remove('is-on'); rail[cur] && rail[cur].classList.remove('is-on');
        scenes[i].classList.add('is-on'); rail[i] && rail[i].classList.add('is-on');
        cur = i;
      }
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---- Mobile menu ---- */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    hdr.classList.toggle('is-solid', open || scrollY > 40);
  };
  burger.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });

  /* ---- Active nav link ---- */
  const links = $$('.nav a');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); s && io.observe(s); });

  /* ---- Reveal on scroll ---- */
  const rv = $$('.h2, .lede, .about__big, .stats > div, .svc__card, .why__card, .pcard, .proc__list li, .panel, .quote blockquote, .acc, .cta__in > *, .ba');
  rv.forEach(el => el.classList.add('rv'));
  const rio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  rv.forEach(el => rio.observe(el));

  /* ---- Count-up stats ---- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const end = +e.target.dataset.count; if (reduce) return;
    const t0 = performance.now(), d = 1400;
    const step = t => { const k = Math.min(1, (t - t0) / d); e.target.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---- Why slider ---- */
  const track = $('#whyTrack'), now = $('#whyNow');
  if (track) {
    const cards = $$('.why__card', track);
    const idx = () => { const l = track.scrollLeft; let b = 0, d = 1e9; cards.forEach((c, i) => { const x = Math.abs(c.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft) - l); if (x < d) { d = x; b = i; } }); return b; };
    track.addEventListener('scroll', () => { now.textContent = String(idx() + 1).padStart(2, '0'); }, { passive: true });
    $$('.why__ctrl .circ').forEach(b => b.addEventListener('click', () => {
      const i = Math.min(cards.length - 1, Math.max(0, idx() + +b.dataset.dir));
      track.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    }));
  }

  /* ---- Before / after ---- */
  const ba = $('#ba'), range = $('#baRange');
  if (ba) range.addEventListener('input', () => ba.style.setProperty('--pos', range.value + '%'));

  /* ---- Sector tabs ---- */
  const tabs = $$('[role="tab"]');
  const select = t => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); e.preventDefault(); }
    });
  });

  /* ---- Pins: tap to jump to services ---- */
  $$('.pin').forEach(p => p.addEventListener('click', () => $('#services').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })));

  /* ---- Multi-step enquiry ---- */
  const form = $('#form');
  if (form) {
    const steps = $$('.form__step', form), tabsF = $$('.form__tabs li', form);
    const back = $('#back'), next = $('#next'), err = $('#formErr'), done = $('.form__done', form);
    let s = 0;
    const val = n => $$(`[name="${n}"]:checked`, form).map(i => i.value);
    const show = i => {
      s = i;
      steps.forEach((x, k) => x.classList.toggle('is-on', k === i));
      tabsF.forEach((x, k) => { x.classList.toggle('is-on', k === i); x.classList.toggle('is-done', k < i); });
      back.hidden = i === 0;
      next.innerHTML = i === steps.length - 1 ? 'Review and send <i class="arw" aria-hidden="true"></i>' : 'Continue <i class="arw" aria-hidden="true"></i>';
      err.textContent = '';
      if (i === 2) {
        const rows = [['Services', val('service').join(', ')], ['Space', val('space')[0]], ['Emirate', val('emirate')[0]], ['Timing', val('timing')[0]]].filter(r => r[1]);
        $('#summary').innerHTML = rows.map(r => `<dt>${r[0]}</dt><dd>${r[1].replace(/</g, '&lt;')}</dd>`).join('');
      }
    };
    const message = () => {
      const f = new FormData(form);
      const opt = (k, v) => v ? [k + ': ' + v] : [];
      const lines = [
        'New site visit request (website)',
        '',
        'Services: ' + (val('service').join(', ') || 'Not specified'),
        'Space: ' + (val('space')[0] || 'Not specified'),
        'Emirate: ' + (val('emirate')[0] || 'Not specified'),
        'Start: ' + (val('timing')[0] || 'Not specified'),
        ...opt('Details', f.get('details').trim()),
        '',
        'Name: ' + f.get('name').trim(),
        ...opt('Company', f.get('company').trim()),
        'Phone: ' + f.get('phone').trim(),
        ...opt('Email', f.get('email').trim())
      ];
      return lines.join('\n');
    };
    back.addEventListener('click', () => show(Math.max(0, s - 1)));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (s === 0 && !val('service').length) { err.textContent = 'Pick at least one service.'; return; }
      if (s < steps.length - 1) { show(s + 1); return; }
      const name = form.elements.name, phone = form.elements.phone;
      name.classList.toggle('is-bad', !name.value.trim());
      phone.classList.toggle('is-bad', phone.value.replace(/\D/g, '').length < 7);
      if (!name.value.trim()) { err.textContent = 'Please add your name.'; name.focus(); return; }
      if (phone.value.replace(/\D/g, '').length < 7) { err.textContent = 'Please add a phone number we can call.'; phone.focus(); return; }
      const msg = message();
      $('#sendWa').href = 'https://wa.me/971585822986?text=' + encodeURIComponent(msg);
      $('#sendMail').href = 'mailto:info@dastechnicalservices.com?subject=' + encodeURIComponent('Site visit request: ' + name.value.trim()) + '&body=' + encodeURIComponent(msg);
      steps.forEach(x => x.classList.remove('is-on'));
      form.classList.add('is-done'); done.hidden = false;
      $('#sendWa').focus();
    });
    $('#restart').addEventListener('click', () => { form.reset(); form.classList.remove('is-done'); done.hidden = true; show(0); });
  }
})();
