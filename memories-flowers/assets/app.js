/* Memories Flowers: interactions. No dependencies. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body;
  const PRE = body.dataset.pre || '';
  const WA = body.dataset.wa || '';
  const CUR = body.dataset.currency || 'AED';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = (n) => `${CUR} ${Number(n).toLocaleString('en-US')}`;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

  /* ── Cart store (localStorage, fails soft) ─────────────────────────────── */
  const KEY = 'mf-bag-v1';
  let memBag = [];
  const bag = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return memBag; } },
    set(items) { memBag = items; try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} updateCount(); },
    add(item) {
      const items = bag.get();
      const same = items.find((i) => i.slug === item.slug && i.size === item.size && i.message === item.message && i.date === item.date);
      if (same) same.qty = Math.min(20, same.qty + item.qty); else items.push({ ...item, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) });
      bag.set(items);
    },
    total() { return bag.get().reduce((s, i) => s + i.price * i.qty, 0); },
  };
  function updateCount(bump) {
    const n = bag.get().reduce((s, i) => s + i.qty, 0);
    $$('[data-bag-count]').forEach((el) => {
      el.textContent = n;
      if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    });
  }
  updateCount();
  addEventListener('storage', (e) => e.key === KEY && updateCount());

  let toastT;
  function toast(html) {
    const t = $('[data-toast]'); if (!t) return;
    t.innerHTML = html; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4200);
  }

  /* ── Header & mobile drawer ────────────────────────────────────────────── */
  const head = $('[data-head]');
  const onScrollHead = () => head && head.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScrollHead, { passive: true }); onScrollHead();

  const menuBtn = $('[data-menu]'), drawer = $('[data-drawer]');
  function setMenu(open) {
    if (!menuBtn || !drawer) return;
    menuBtn.setAttribute('aria-expanded', open);
    if (open) drawer.style.top = `${Math.max(0, head.getBoundingClientRect().bottom)}px`;
    drawer.hidden = !open;
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) $('a', drawer)?.focus(); else menuBtn.focus({ preventScroll: true });
  }
  menuBtn?.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer && !drawer.hidden) setMenu(false); });
  matchMedia('(min-width: 901px)').addEventListener('change', (e) => e.matches && drawer && !drawer.hidden && setMenu(false));

  /* ── Reveal on scroll ──────────────────────────────────────────────────── */
  const rvs = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach((el) => io.observe(el));
  } else rvs.forEach((el) => el.classList.add('in'));

  /* ── Scroll-driven scenes (one rAF loop) ───────────────────────────────── */
  const scenes = [];
  const parallax = $$('[data-parallax]');
  if (!reduce) parallax.forEach((el) => scenes.push(() => {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    el.style.transform = `translate3d(0, ${(-r.top * parseFloat(el.dataset.parallax)).toFixed(1)}px, 0)`;
  }));

  // 03: horizontal craft sequence, pinned on wide screens, native swipe otherwise
  const craft = $('[data-hscroll]');
  if (craft) {
    const track = $('[data-track]', craft);
    const wide = matchMedia('(min-width: 901px)');
    let dist = 0;
    const setup = () => {
      const pin = wide.matches && !reduce;
      craft.classList.toggle('is-pinned', pin);
      track.style.removeProperty('--x');
      if (!pin) return;
      dist = Math.max(0, track.scrollWidth - innerWidth);
      craft.style.setProperty('--h', `${innerHeight + dist}px`);
    };
    setup(); addEventListener('resize', setup); wide.addEventListener('change', setup);
    addEventListener('load', setup);
    scenes.push(() => {
      if (!craft.classList.contains('is-pinned')) return;
      const r = craft.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      track.style.setProperty('--x', `${(-p * dist).toFixed(1)}px`);
    });
  }

  // Signature: "A moment in bloom"
  const bloom = $('[data-bloom]');
  if (bloom && !reduce) {
    const steps = $$('.bloom-steps li', bloom);
    let last = -1;
    scenes.push(() => {
      const r = bloom.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight) * 1.08));
      bloom.style.setProperty('--p', p.toFixed(4));
      const s = p < .3 ? 0 : p < .55 ? 1 : p < .8 ? 2 : 3;
      if (s !== last) { steps.forEach((li, i) => li.classList.toggle('on', i <= s)); last = s; }
    });
  }

  if (scenes.length) {
    let ticking = false;
    const run = () => { scenes.forEach((f) => f()); ticking = false; };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); run();
  }

  /* ── Shop filters & sort ───────────────────────────────────────────────── */
  const atlas = $('[data-atlas]');
  if (atlas) {
    const pieces = $$('.piece', atlas);
    const order = pieces.slice();
    const count = $('[data-result-count]');
    let filter = new URLSearchParams(location.search).get('c') || 'all';
    const apply = () => {
      let shown = 0;
      $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === filter));
      pieces.forEach((p) => { const on = filter === 'all' || p.dataset.cols.split(' ').includes(filter); p.hidden = !on; if (on) { shown++; p.classList.add('in'); } });
      if (count) count.textContent = `${shown} arrangement${shown === 1 ? '' : 's'} shown`;
    };
    $$('[data-filter]').forEach((b) => b.addEventListener('click', () => {
      filter = b.dataset.filter; apply();
      const u = new URL(location.href); filter === 'all' ? u.searchParams.delete('c') : u.searchParams.set('c', filter); history.replaceState(null, '', u);
    }));
    $('[data-sort]')?.addEventListener('change', (e) => {
      const v = e.target.value;
      const list = v === 'featured' ? order : order.slice().sort((a, b) => (v === 'low' ? 1 : -1) * (a.dataset.price - b.dataset.price));
      list.forEach((p) => atlas.appendChild(p));
    });
    apply();
  }

  /* ── Product page ──────────────────────────────────────────────────────── */
  const product = $('[data-product]');
  if (product) {
    const data = JSON.parse(product.dataset.product);
    // Gallery
    const slides = $$('[data-slide]', product), thumbs = $$('[data-thumb]', product);
    let cur = 0;
    const show = (i) => {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle('is-on', k === cur); s.setAttribute('aria-hidden', k !== cur); });
      thumbs.forEach((t, k) => { t.setAttribute('aria-selected', k === cur); t.tabIndex = k === cur ? 0 : -1; });
    };
    thumbs.forEach((t, k) => {
      t.addEventListener('click', () => show(k));
      t.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); show(cur + d); thumbs[cur].focus(); }
      });
    });
    show(0);
    const main = $('.g-main', product);
    let sx = null;
    main.addEventListener('pointerdown', (e) => { sx = e.clientX; });
    main.addEventListener('pointerup', (e) => { if (sx != null && Math.abs(e.clientX - sx) > 40) show(cur + (e.clientX < sx ? 1 : -1)); sx = null; });

    // Form
    const form = $('[data-buy]', product);
    const priceEls = $$('[data-price]');
    const date = $('[data-min-today]', form);
    const t = new Date(); t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
    date.min = t.toISOString().slice(0, 10);
    const msg = form.elements.message, cnt = $('[data-count]', form);
    const qty = form.elements.qty, err = $('[data-err]', form);
    const state = () => {
      const s = form.querySelector('input[name=size]:checked');
      return { size: s.value, price: +s.dataset.price, date: date.value, message: msg.value.trim(), qty: Math.max(1, Math.min(20, parseInt(qty.value, 10) || 1)) };
    };
    const waBtn = $('[data-wa-order]', form);
    const sync = () => {
      const s = state();
      priceEls.forEach((el) => { el.textContent = money(s.price); });
      cnt.textContent = `${msg.value.length} / 200`;
      waBtn.href = waLink(`Hello Memories Flowers, I'd like to order:\n\n${data.name} (${s.size}) × ${s.qty}, ${money(s.price * s.qty)}` + (s.date ? `\nDelivery date: ${s.date}` : '') + (s.message ? `\nCard message: "${s.message}"` : ''));
    };
    form.addEventListener('input', sync); form.addEventListener('change', sync);
    $$('[data-qty]', form).forEach((b) => b.addEventListener('click', () => { qty.value = Math.max(1, Math.min(20, (parseInt(qty.value, 10) || 1) + +b.dataset.qty)); sync(); }));
    sync();
    const add = () => {
      const s = state();
      if (!s.date || s.date < date.min) {
        date.setAttribute('aria-invalid', 'true'); err.textContent = 'Please choose a delivery date.';
        date.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); date.focus({ preventScroll: true });
        return;
      }
      date.removeAttribute('aria-invalid'); err.textContent = '';
      bag.add({ slug: data.slug, name: data.name, img: data.img, ...s });
      updateCount(true);
      toast(`<span>${esc(data.name)} is in your bag.</span><a href="${PRE}cart/">View bag →</a>`);
    };
    form.addEventListener('submit', (e) => { e.preventDefault(); add(); });
    $('[data-sticky-add]')?.addEventListener('click', add);
    const sticky = $('[data-sticky-buy]');
    if (sticky && 'IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => sticky.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 }).observe(form);
    }
  }

  /* ── Cart page ─────────────────────────────────────────────────────────── */
  const cartEl = $('[data-cart]');
  function renderCart() {
    const items = bag.get();
    if (!items.length) {
      cartEl.innerHTML = `<div class="empty"><p class="lede" style="margin:0 auto 1.5rem">Your bag is waiting for its first bloom.</p><a class="btn" href="${PRE}shop/">Explore the collection</a></div>`;
      return;
    }
    cartEl.innerHTML = `<div class="cart-grid"><div>${items.map((i) => `
      <article class="line" data-id="${esc(i.id)}">
        <a href="${PRE}product/${esc(i.slug)}/"><img src="${PRE}${esc(i.img)}" alt="" width="1000" height="1250" loading="lazy"></a>
        <div><h3><a href="${PRE}product/${esc(i.slug)}/">${esc(i.name)}</a></h3><p>${esc(i.size)} · ${money(i.price)}</p><p>Delivery: ${esc(i.date || 'date to choose')}</p>${i.message ? `<p class="msg">“${esc(i.message)}”</p>` : ''}</div>
        <div class="line-side"><div class="qty" role="group" aria-label="Quantity for ${esc(i.name)}"><button type="button" data-d="-1" aria-label="Decrease">−</button><input type="number" min="1" max="20" value="${i.qty}" aria-label="Quantity" data-q><button type="button" data-d="1" aria-label="Increase">+</button></div><strong>${money(i.price * i.qty)}</strong><button class="linkish" type="button" data-rm>Remove</button></div>
      </article>`).join('')}</div>
      <aside class="summary" aria-label="Order summary"><h2>Summary</h2>
        <div class="sum-row"><span>Subtotal</span><span>${money(bag.total())}</span></div>
        <div class="sum-row"><span>Delivery</span><span class="tbc">Confirmed with your order</span></div>
        <div class="sum-row total"><span>Total</span><span>${money(bag.total())}</span></div>
        <a class="btn btn-full" href="${PRE}checkout/">Checkout</a>
        <a class="btn btn-ghost btn-full" target="_blank" rel="noopener" href="${waLink(orderText(items))}">Order on WhatsApp</a>
      </aside></div>`;
  }
  if (cartEl) {
    cartEl.addEventListener('click', (e) => {
      const line = e.target.closest('[data-id]'); if (!line) return;
      const items = bag.get(); const it = items.find((i) => i.id === line.dataset.id); if (!it) return;
      if (e.target.closest('[data-rm]')) { bag.set(items.filter((i) => i !== it)); renderCart(); toast(`<span>${esc(it.name)} removed.</span>`); return; }
      const d = e.target.closest('[data-d]'); if (d) { it.qty = Math.max(1, Math.min(20, it.qty + +d.dataset.d)); bag.set(items); renderCart(); $(`[data-id="${it.id}"] [data-d="${d.dataset.d}"]`, cartEl)?.focus(); }
    });
    cartEl.addEventListener('change', (e) => {
      if (!e.target.matches('[data-q]')) return;
      const items = bag.get(); const it = items.find((i) => i.id === e.target.closest('[data-id]').dataset.id);
      it.qty = Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1)); bag.set(items); renderCart();
    });
    renderCart();
  }

  function orderText(items, f) {
    let s = 'Hello Memories Flowers, I would like to place this order:\n\n';
    items.forEach((i) => { s += `• ${i.name} (${i.size}) × ${i.qty}, ${money(i.price * i.qty)}\n  Delivery: ${i.date || 'TBC'}${i.message ? `\n  Card: "${i.message}"` : ''}\n`; });
    s += `\nSubtotal: ${money(items.reduce((a, i) => a + i.price * i.qty, 0))} (delivery to be confirmed)`;
    if (f) {
      s += `\n\nFrom: ${f.senderName}, ${f.senderPhone}, ${f.senderEmail}\nTo: ${f.recipientName}, ${f.recipientPhone}\nAddress: ${f.address}, ${f.area}\nPreferred time: ${f.slot}${f.surprise ? '\nPlease keep it a surprise.' : ''}`;
    }
    return s;
  }

  /* ── Checkout ──────────────────────────────────────────────────────────── */
  const co = $('[data-checkout]');
  if (co) {
    const sum = $('[data-summary]');
    const items = bag.get();
    if (!items.length) {
      $('.checkout').innerHTML = `<div class="empty" style="grid-column:1/-1"><p class="lede" style="margin:0 auto 1.5rem">Your bag is empty.</p><a class="btn" href="${PRE}shop/">Explore the collection</a></div>`;
    } else {
      sum.innerHTML = `<h2>Your order</h2>${items.map((i) => `<div class="co-mini"><img src="${PRE}${esc(i.img)}" alt="" width="1000" height="1250"><span>${esc(i.name)} · ${esc(i.size)} × ${i.qty}<br><small>${esc(i.date)}</small></span><span>${money(i.price * i.qty)}</span></div>`).join('')}
        <div class="sum-row"><span>Subtotal</span><span>${money(bag.total())}</span></div><div class="sum-row"><span>Delivery</span><span class="tbc">To be confirmed</span></div><div class="sum-row total"><span>Total</span><span>${money(bag.total())}</span></div>
        <p class="small"><a href="${PRE}cart/">Edit bag</a></p>`;
      const err = $('[data-err]', co);
      co.addEventListener('submit', (e) => {
        e.preventDefault();
        let bad = null;
        $$('[required]', co).forEach((el) => {
          const ok = el.value.trim() && el.checkValidity();
          el.toggleAttribute('aria-invalid', !ok); if (!ok) el.setAttribute('aria-invalid', 'true');
          if (!ok && !bad) bad = el;
        });
        if (bad) { err.textContent = 'Please complete the highlighted fields.'; bad.focus(); return; }
        err.textContent = '';
        const f = Object.fromEntries(new FormData(co)); f.surprise = !!f.surprise;
        const link = waLink(orderText(items, f));
        window.open(link, '_blank', 'noopener');
        $('[data-done-wa]').href = link;
        $('.checkout').hidden = true; $('.page-head').hidden = true;
        const done = $('[data-done]'); done.hidden = false; done.focus();
        bag.set([]);
      });
    }
  }

  /* ── Contact form → WhatsApp ───────────────────────────────────────────── */
  const cf = $('[data-contact]');
  cf?.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(cf));
    if (!f.name.trim() || !f.reach.trim() || !f.msg.trim()) { $('[data-err]', cf).textContent = 'Please fill in every field.'; return; }
    window.open(waLink(`Hello Memories Flowers, this is ${f.name} (${f.reach}).\n\n${f.msg}`), '_blank', 'noopener');
  });
})();
