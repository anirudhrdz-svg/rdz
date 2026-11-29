/* Coro — interactions. No dependencies. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cfg = window.CORO || {};
  const track = (event, data = {}) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...data });
  };

  /* page load */
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('loaded')));

  /* analytics: any element with data-ev */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-ev]');
    if (el) track(el.dataset.ev, { label: el.textContent.trim().slice(0, 80), href: el.getAttribute('href') || '', page: location.pathname });
  });

  /* header: transparent over dark heroes, solid after scroll, hides on scroll down */
  const header = $('[data-header]');
  const firstSection = $('main > section');
  const overDark = firstSection && (firstSection.classList.contains('hero') || firstSection.classList.contains('page-hero'));
  if (overDark) header.classList.add('is-over');
  else header.classList.add('is-solid');
  let lastY = scrollY;
  const dock = $('[data-dock]');
  const onScroll = () => {
    const y = scrollY;
    if (overDark) header.classList.toggle('is-solid', y > 40);
    const menuOpen = document.body.classList.contains('menu-open');
    header.classList.toggle('is-hidden', !menuOpen && y > 400 && y > lastY + 4);
    if (y < lastY - 4) header.classList.remove('is-hidden');
    lastY = y;
    if (dock) {
      const enq = $('#enquire');
      const r = enq && enq.getBoundingClientRect();
      const inForm = r && r.top < innerHeight && r.bottom > 0;
      dock.classList.toggle('is-on', y > innerHeight * 0.6 && !inForm);
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  const btn = $('[data-menu-btn]');
  const menu = $('[data-menu]');
  const setMenu = (open) => {
    btn.setAttribute('aria-expanded', open);
    document.body.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add('is-open'));
      header.classList.remove('is-hidden');
      $('a', menu).focus({ preventScroll: true });
    } else {
      menu.classList.remove('is-open');
      setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, reduce ? 0 : 600);
    }
  };
  btn?.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  menu?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); btn.focus(); } });

  /* scroll reveals */
  const io = 'IntersectionObserver' in window && !reduce
    ? new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    : null;
  $$('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('is-in')));

  /* gentle parallax on images marked data-parallax */
  const para = $$('[data-parallax]');
  if (para.length && !reduce) {
    const visible = new Set();
    const pio = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target))));
    para.forEach((el) => pio.observe(el));
    let ticking = false;
    const run = () => {
      visible.forEach((el) => {
        const r = el.getBoundingClientRect();
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1..1
        const shift = Math.max(-1, Math.min(1, p)) * -28;
        const target = el.querySelector('img') || el;
        target.style.transform = `translate3d(0, ${shift}px, 0) scale(1.08)`;
      });
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* hero film: plays only when allowed and on capable connections */
  const video = $('[data-hero-video]');
  const toggle = $('[data-hero-toggle]');
  if (video) {
    const saveData = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
    if (!reduce && !saveData) {
      video.preload = 'auto';
      video.addEventListener('playing', () => { video.classList.add('is-playing'); toggle.hidden = false; }, { once: true });
      video.play().catch(() => {});
      toggle?.addEventListener('click', () => {
        const paused = toggle.getAttribute('aria-pressed') === 'true';
        paused ? video.play() : video.pause();
        toggle.setAttribute('aria-pressed', String(!paused));
        $('.sr', toggle).textContent = paused ? 'Pause background film' : 'Play background film';
      });
      new IntersectionObserver(([e]) => { if (toggle.getAttribute('aria-pressed') !== 'true') e.isIntersecting ? video.play().catch(() => {}) : video.pause(); }).observe(video);
    }
  }

  /* services index: floating preview follows the cursor on desktop */
  const float = $('[data-svc-float]');
  const index = $('[data-svc-index]');
  if (float && index && matchMedia('(hover: hover) and (min-width: 821px)').matches) {
    let x = 0, y = 0, cx = 0, cy = 0, raf;
    const loop = () => {
      cx += (x - cx) * (reduce ? 1 : 0.14);
      cy += (y - cy) * (reduce ? 1 : 0.14);
      float.style.left = cx + 'px';
      float.style.top = cy + 'px';
      raf = requestAnimationFrame(loop);
    };
    index.addEventListener('mousemove', (e) => { x = e.clientX + 120; y = e.clientY; });
    $$('.svc-row', index).forEach((row) => {
      row.addEventListener('mouseenter', (e) => {
        float.innerHTML = $('.svc-thumb', row).innerHTML;
        if (!raf) { cx = x = e.clientX + 120; cy = y = e.clientY; loop(); }
        float.classList.add('is-on');
      });
    });
    index.addEventListener('mouseleave', () => { float.classList.remove('is-on'); cancelAnimationFrame(raf); raf = null; });
  }

  /* destination explorer */
  $$('[data-explorer]').forEach((ex) => {
    const form = $('[data-filters]', ex);
    const cards = $$('.dest-card', ex);
    const count = $('[data-count]', ex);
    const empty = $('[data-empty]', ex);
    const params = new URLSearchParams(location.search);
    ['city', 'type', 'service', 'pet'].forEach((k) => {
      const v = params.get(k);
      if (!v) return;
      const el = form.elements[k];
      if (el instanceof RadioNodeList) [...el].forEach((r) => (r.checked = r.value === v));
      else if (el) el.value = v;
    });
    const apply = (push) => {
      const f = Object.fromEntries(new FormData(form));
      let n = 0;
      cards.forEach((c) => {
        const ok = (!f.city || c.dataset.city === f.city) && (!f.type || c.dataset.type === f.type) &&
          (!f.service || c.dataset.services.split(' ').includes(f.service)) && (!f.pet || c.dataset.pets.split(' ').includes(f.pet));
        c.hidden = !ok;
        if (ok) n++;
      });
      count.textContent = `${n} ${n === 1 ? 'destination' : 'destinations'}`;
      empty.hidden = n > 0;
      if (push) {
        const q = new URLSearchParams(Object.entries(f).filter(([, v]) => v));
        history.replaceState(null, '', (q.toString() ? '?' + q : location.pathname) + location.hash);
        track('destination_filter', f);
      }
    };
    form.addEventListener('change', () => apply(true));
    form.addEventListener('submit', (e) => e.preventDefault());
    apply(false);
  });

  /* a day at Coro: horizontal track */
  $$('[data-day]').forEach((day) => {
    const t = $('[data-day-track]', day);
    const bar = $('[data-day-bar]', day);
    const step = () => (t.firstElementChild?.getBoundingClientRect().width || 300) + 24;
    const update = () => {
      const max = t.scrollWidth - t.clientWidth;
      bar.style.width = (max > 0 ? 20 + (t.scrollLeft / max) * 80 : 100) + '%';
    };
    t.addEventListener('scroll', update, { passive: true });
    $('[data-day-prev]', day).addEventListener('click', () => t.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
    $('[data-day-next]', day).addEventListener('click', () => t.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); t.scrollBy({ left: step() }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); t.scrollBy({ left: -step() }); }
    });
    update();
  });

  /* maps load on request (no third-party requests until asked) */
  $$('[data-map]').forEach((m) => {
    $('[data-map-load]', m)?.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = m.dataset.map;
      f.title = 'Map';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      m.appendChild(f);
      track('map_open', { page: location.pathname });
    });
  });

  /* enquiry form */
  $$('[data-enquiry]').forEach((form) => {
    const steps = $$('.step', form);
    const section = form.closest('.enquire');
    const stepList = section ? $$('[data-step-list] li', section) : [];
    const progress = $('[data-progress]', form);
    const status = $('#form-status', form) || $('.form-status', form);
    const params = new URLSearchParams(location.search);
    let cur = 0;

    if (params.get('service') && form.elements.service) form.elements.service.value = params.get('service');
    if (params.get('destination') && form.elements.destination) form.elements.destination.value = params.get('destination');

    const sizeField = $('[data-size]', form);
    const syncType = () => { if (sizeField) sizeField.hidden = form.elements.pet_type.value !== 'Dog'; };
    form.addEventListener('change', (e) => { if (e.target.name === 'pet_type') syncType(); });
    syncType();

    /* suggest destinations offering the chosen service */
    const hint = $('[data-dest-hint]', form);
    const destSel = form.elements.destination;
    const svcSel = form.elements.service;
    const allOpts = destSel ? [...destSel.querySelectorAll('option[value]:not([value=""])')] : [];
    const destServices = window.CORO_DEST || {};
    const suggest = () => {
      if (!hint || !svcSel.value) { if (hint) hint.textContent = ''; return; }
      const matches = allOpts.filter((o) => (destServices[o.value] || []).includes(svcSel.value));
      hint.textContent = matches.length ? `Offered at: ${matches.map((o) => o.textContent.split(' · ')[0]).join(', ')}.` : '';
    };
    svcSel?.addEventListener('change', suggest);

    const show = (i, quiet) => {
      steps.forEach((s, n) => s.classList.toggle('is-active', n === i));
      stepList.forEach((li, n) => { li.classList.toggle('is-active', n === i); li.classList.toggle('is-done', n < i); });
      if (progress) progress.style.width = ((i + 1) / steps.length) * 100 + '%';
      cur = i;
      if (!quiet) track('enquiry_step', { step: i + 1 });
      if (i === 1) suggest();
    };

    const validate = (step) => {
      let ok = true;
      $$('.field', step).forEach((f) => { f.classList.remove('is-invalid'); $('.err', f)?.remove(); });
      $$('input[required], select[required], textarea[required]', step).forEach((el) => {
        if (el.type === 'radio') return;
        let msg = '';
        if (!el.value.trim()) msg = 'Please fill this in.';
        else if (el.type === 'tel' && el.value.replace(/\D/g, '').length < 8) msg = 'Please enter a mobile number we can call.';
        else if (el.type === 'email' && el.value && !el.checkValidity()) msg = 'Please check the email address.';
        if (msg) {
          ok = false;
          const field = el.closest('.field');
          field.classList.add('is-invalid');
          el.setAttribute('aria-invalid', 'true');
          const p = document.createElement('p');
          p.className = 'err';
          p.id = el.id + '-err';
          p.textContent = msg;
          el.setAttribute('aria-describedby', p.id);
          field.appendChild(p);
        } else el.removeAttribute('aria-invalid');
      });
      const email = $('input[type=email]', step);
      if (email && email.value && !email.checkValidity()) ok = false;
      if (!ok) $('[aria-invalid=true]', step)?.focus();
      return ok;
    };

    $$('[data-next]', form).forEach((b) => b.addEventListener('click', () => { if (validate(steps[cur])) { show(cur + 1); steps[cur].querySelector('input, select')?.focus({ preventScroll: true }); } }));
    $$('[data-back]', form).forEach((b) => b.addEventListener('click', () => show(cur - 1)));

    const data = () => {
      const d = Object.fromEntries(new FormData(form));
      const svcName = svcSel?.selectedOptions[0]?.textContent || '';
      const destName = destSel?.value ? destSel.selectedOptions[0].textContent : 'Not sure yet';
      return { ...d, service_name: svcName, destination_name: destName };
    };
    const message = (d) =>
      `Hello Coro, I'd like to plan a first visit.\n\nPet: ${d.pet_name} (${d.pet_type}${d.pet_size ? ', ' + d.pet_size : ''})\nCare: ${d.service_name}\nLocation: ${d.destination_name}\nName: ${d.name}\nMobile: ${d.phone}${d.email ? '\nEmail: ' + d.email : ''}${d.notes ? '\nNotes: ' + d.notes : ''}`;

    $('[data-wa-compose]', form)?.addEventListener('click', (e) => {
      if (!validate(steps[cur])) { e.preventDefault(); return; }
      e.currentTarget.href = `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(message(data()))}`;
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate(steps[cur])) return;
      const d = data();
      if (d.company) return; // honeypot
      const submit = $('button[type=submit]', form);
      submit.disabled = true;
      status.textContent = 'Sending…';
      const done = () => {
        steps.forEach((s) => s.classList.remove('is-active'));
        const box = $('[data-done]', form);
        $('[data-done-pet]', box).textContent = d.pet_name || 'their';
        box.hidden = false;
        box.focus();
        status.textContent = '';
        if (progress) progress.style.width = '100%';
        stepList.forEach((li) => { li.classList.remove('is-active'); li.classList.add('is-done'); });
        track('enquiry_submit', { service: d.service, destination: d.destination || 'unsure', pet_type: d.pet_type });
      };
      try {
        if (cfg.formEndpoint) {
          const res = await fetch(cfg.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...d, page: location.pathname, submitted_at: new Date().toISOString() }) });
          if (!res.ok) throw new Error(res.status);
          done();
        } else {
          const wa = (window.CORO_WA || {})[d.destination] || cfg.whatsapp;
          if (!wa) throw new Error(d.destination ? 'No form endpoint configured' : 'choose-location');
          const box = $('[data-done]', form);
          $('[data-done-wa-link]', box).href = `https://wa.me/${wa}?text=${encodeURIComponent(message(d))}`;
          $$('[data-done-wa]', box).forEach((el) => (el.hidden = false));
          $('[data-done-call]', box).hidden = true;
          done();
        }
      } catch (err) {
        if (err.message === 'choose-location') {
          status.textContent = 'Please go back and choose a preferred location, so we can send this to the right team.';
          return;
        }
        status.innerHTML = `We couldn’t send this just now. Please try again, or call <a href="tel:${(cfg.vet24 || '').replace(/[^\d+]/g, '')}">${cfg.vet24}</a>.`;
        track('enquiry_error', { reason: String(err.message || err) });
      } finally {
        submit.disabled = false;
      }
    });

    show(0, true);
  });
})();
