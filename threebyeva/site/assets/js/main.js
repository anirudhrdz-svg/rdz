/* Three by Eva — interactions. No dependencies; progressive enhancement only. */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const config = window.TBE || {};
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const fmt = (n) => new Intl.NumberFormat("en-AE", { maximumFractionDigits: 2 }).format(n);

  /* ---------- Analytics -------------------------------------------------- */
  window.dataLayer = window.dataLayer || [];
  const track = (event, params = {}) => {
    window.dataLayer.push({ event, ...params });
    if (typeof window.gtag === "function") window.gtag("event", event, params);
    if (typeof window.fbq === "function" && params.fb) window.fbq("track", params.fb, params);
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-track]");
    if (el) track(el.dataset.track, { label: el.dataset.label || el.textContent.trim().slice(0, 60), href: el.getAttribute("href") || "" });
  });

  /* ---------- Header ----------------------------------------------------- */
  const header = $(".site-header");
  const hero = $(".hero, .page-hero--image");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    const threshold = hero ? hero.offsetHeight - 120 : 10;
    header.classList.toggle("is-solid", y > Math.min(threshold, 80) || !hero);
    const hide = y > lastY && y > 400 && !document.body.classList.contains("menu-locked") && !$(".mega.is-open");
    header.classList.toggle("is-hidden", hide);
    lastY = y;
    const dock = $(".dock");
    if (dock) dock.classList.toggle("is-visible", y > (hero ? hero.offsetHeight * 0.7 : 300));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mega menu -------------------------------------------------- */
  const triggers = $$(".nav__trigger");
  const closeMegas = (except) => triggers.forEach((t) => {
    if (t === except) return;
    t.setAttribute("aria-expanded", "false");
    $("#" + t.getAttribute("aria-controls"))?.classList.remove("is-open");
  });
  triggers.forEach((t) => {
    const panel = $("#" + t.getAttribute("aria-controls"));
    let timer;
    const open = () => { clearTimeout(timer); closeMegas(t); t.setAttribute("aria-expanded", "true"); panel.classList.add("is-open"); header.classList.add("is-solid"); };
    const close = () => { timer = setTimeout(() => { t.setAttribute("aria-expanded", "false"); panel.classList.remove("is-open"); onScroll(); }, 180); };
    t.addEventListener("click", () => (t.getAttribute("aria-expanded") === "true" ? close() : open()));
    if (matchMedia("(hover: hover)").matches) {
      [t, panel].forEach((el) => { el.addEventListener("mouseenter", open); el.addEventListener("mouseleave", close); });
    }
    panel.addEventListener("focusout", (e) => { if (!panel.contains(e.relatedTarget) && e.relatedTarget !== t) close(); });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const openT = triggers.find((t) => t.getAttribute("aria-expanded") === "true");
    if (openT) { closeMegas(); onScroll(); openT.focus(); }
    if (document.body.classList.contains("menu-locked")) toggleDrawer(false);
  });

  /* ---------- Mobile drawer --------------------------------------------- */
  const toggle = $(".menu-toggle");
  const drawer = $(".drawer");
  const toggleDrawer = (force) => {
    const open = force ?? !drawer.classList.contains("is-open");
    drawer.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
    document.body.classList.toggle("menu-locked", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.inert = !open;
    if (open) $("a, summary", drawer)?.focus({ preventScroll: true });
    else toggle.focus({ preventScroll: true });
  };
  if (toggle && drawer) {
    drawer.inert = true;
    toggle.addEventListener("click", () => toggleDrawer());
    drawer.addEventListener("click", (e) => { if (e.target.closest("a")) toggleDrawer(false); });
  }

  /* ---------- Reveal on scroll ------------------------------------------ */
  const reveals = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Subtle parallax ------------------------------------------- */
  const plx = $$("[data-parallax]");
  if (plx.length && !reduceMotion.matches) {
    let ticking = false;
    const visible = new Set();
    const pio = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target))));
    plx.forEach((el) => pio.observe(el));
    const update = () => {
      const vh = innerHeight;
      visible.forEach((el) => {
        const r = el.getBoundingClientRect();
        const speed = parseFloat(el.dataset.parallax) || 0.08;
        const offset = ((r.top + r.height / 2) - vh / 2) * -speed;
        const img = el.querySelector("img") || el;
        img.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(${1 + speed * 1.6})`;
      });
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Hero: load reveal, slideshow, scroll depth ---------------- */
  const markLoaded = () => document.body.classList.add("is-loaded");
  const slidesWrap = $(".hero__slides");
  if (!slidesWrap) markLoaded();
  else {
    const first = $(".hero__slide img", slidesWrap);
    const ready = first && first.decode ? first.decode().catch(() => {}) : Promise.resolve();
    Promise.race([ready, new Promise((r) => setTimeout(r, 1400))]).then(() => requestAnimationFrame(markLoaded));

    const slides = $$(".hero__slide", slidesWrap);
    const dots = $$(".hero__progress button");
    const caption = $(".hero__caption");
    let i = 0, timer;
    const go = (n) => {
      slides[i].classList.remove("is-active"); dots[i]?.setAttribute("aria-current", "false");
      i = (n + slides.length) % slides.length;
      $$("img", slides[i]).forEach((im) => { if (im.loading === "lazy") im.loading = "eager"; });
      slides[i].classList.add("is-active"); dots[i]?.setAttribute("aria-current", "true");
      if (caption) caption.innerHTML = slides[i].dataset.caption || "";
    };
    const play = () => { if (!reduceMotion.matches && slides.length > 1) { clearInterval(timer); timer = setInterval(() => go(i + 1), 7000); } };
    dots.forEach((d, n) => d.addEventListener("click", () => { go(n); play(); }));
    document.addEventListener("visibilitychange", () => (document.hidden ? clearInterval(timer) : play()));
    setTimeout(play, 1200);

    // Gentle depth on scroll: the photograph sinks, the type lifts and fades.
    const content = $(".hero__content");
    if (!reduceMotion.matches) {
      let raf = 0;
      addEventListener("scroll", () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const y = Math.min(scrollY, innerHeight);
          slidesWrap.style.transform = `translate3d(0, ${(y * 0.28).toFixed(1)}px, 0)`;
          if (content) {
            content.style.transform = `translate3d(0, ${(y * -0.08).toFixed(1)}px, 0)`;
            content.style.opacity = String(Math.max(0, 1 - y / (innerHeight * 0.75)));
          }
        });
      }, { passive: true });
    }
  }

  /* ---------- Horizontal gallery controls ------------------------------- */
  $$("[data-hscroll]").forEach((ctrl) => {
    const track = $("#" + ctrl.dataset.hscroll);
    const step = () => (track.firstElementChild?.getBoundingClientRect().width || 300) + 24;
    $("[data-dir='prev']", ctrl).addEventListener("click", () => track.scrollBy({ left: -step(), behavior: reduceMotion.matches ? "auto" : "smooth" }));
    $("[data-dir='next']", ctrl).addEventListener("click", () => track.scrollBy({ left: step(), behavior: reduceMotion.matches ? "auto" : "smooth" }));
  });

  /* ---------- Menu scroll-spy ------------------------------------------- */
  const tabs = $$(".menu-tabs a[href^='#']");
  if (tabs.length) {
    const map = new Map(tabs.map((a) => [a.getAttribute("href").slice(1), a]));
    const spy = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        tabs.forEach((t) => t.setAttribute("aria-current", "false"));
        const a = map.get(e.target.id);
        if (a) { a.setAttribute("aria-current", "true"); a.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Store: sort ----------------------------------------------- */
  const sort = $("#sort");
  if (sort) {
    sort.addEventListener("change", () => {
      $$("[data-sortable]").forEach((grid) => {
        const cards = $$(".product-card", grid);
        const key = sort.value;
        cards.sort((a, b) => {
          if (key === "price-asc") return a.dataset.price - b.dataset.price;
          if (key === "price-desc") return b.dataset.price - a.dataset.price;
          if (key === "name") return a.dataset.name.localeCompare(b.dataset.name);
          return a.dataset.order - b.dataset.order;
        }).forEach((c) => grid.appendChild(c));
      });
      track("sort_products", { label: sort.value });
    });
  }

  /* ---------- Purchase forms (product page + quick view) ---------------- */
  const catalog = (() => { try { return JSON.parse($("#catalog-data")?.textContent || "{}"); } catch { return {}; } })();

  const buyUrl = (p, variation, qty) => {
    const base = (config.commerceOrigin || "") + "/cart/";
    const q = new URLSearchParams({ "add-to-cart": p.id, quantity: qty });
    if (variation) { q.set("variation_id", variation.id); q.set(p.attrKey, variation.value); }
    return base + "?" + q.toString();
  };
  const waUrl = (p, variation, qty) => {
    const line = `${p.name}${variation ? " – " + variation.label : ""} × ${qty}`;
    const msg = `Hello Three by Eva, I would like to order:\n${line}\n\n${p.url}`;
    return `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(msg)}`;
  };

  const wireBuy = (form) => {
    const p = catalog[form.dataset.product];
    if (!p) return;
    const priceEl = $("[data-price]", form.closest("[data-buy-scope]") || form);
    const qtyInput = $("input[name='quantity']", form);
    const selected = () => {
      const r = $("input[name='variation']:checked", form);
      return r ? p.variations.find((v) => String(v.id) === r.value) : null;
    };
    const refresh = () => {
      const v = selected();
      if (priceEl) priceEl.innerHTML = v ? `${fmt(v.price)}<small>AED</small>` : p.priceHtml;
      const btn = $("button[type='submit']", form);
      if (btn) btn.disabled = !!(p.variations.length && !v) || p.inStock === false;
    };
    form.addEventListener("change", refresh);
    $$(".qty button", form).forEach((b) => b.addEventListener("click", () => {
      const n = Math.max(1, Math.min(99, (parseInt(qtyInput.value, 10) || 1) + (b.dataset.step === "up" ? 1 : -1)));
      qtyInput.value = n;
    }));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = selected();
      if (p.variations.length && !v) return;
      const qty = Math.max(1, Math.min(99, parseInt(qtyInput.value, 10) || 1));
      const value = (v ? v.price : p.price) * qty;
      if (config.storeStatus === "live" && p.purchasable) {
        track("add_to_cart", { currency: "AED", value, items: [{ item_id: p.id, item_name: p.name, item_variant: v?.label, quantity: qty }], fb: "AddToCart" });
        location.href = buyUrl(p, v, qty);
      } else {
        track("order_whatsapp", { currency: "AED", value, label: p.name });
        window.open(waUrl(p, v, qty), "_blank", "noopener");
      }
    });
    refresh();
  };
  $$("form[data-buy]").forEach(wireBuy);

  /* ---------- Live prices & stock from WooCommerce ----------------------- */
  // Pages are built from WordPress; prices and stock are refreshed from the
  // Store API as the page loads, so dashboard changes show without a rebuild.
  const ids = Object.keys(catalog);
  if (config.liveStore && ids.length && "fetch" in window) {
    const unitPrice = (pr) => (pr && pr.price ? Number(pr.price) / 10 ** (pr.currency_minor_unit || 0) : null);
    fetch(`${config.liveStore}/wp-json/wc/store/v1/products?include=${ids.join(",")}&per_page=100`, { credentials: "omit" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((list) => {
        list.forEach((x) => {
          const p = catalog[x.id];
          if (!p) return;
          const range = x.prices && x.prices.price_range;
          const min = range ? Number(range.min_amount) / 10 ** (x.prices.currency_minor_unit || 0) : unitPrice(x.prices);
          if (min != null && !Number.isNaN(min)) {
            p.price = min;
            p.priceHtml = (p.variesInPrice ? '<span class="muted small">From </span>' : "") + `${fmt(min)}<small>AED</small>`;
          }
          p.inStock = !!x.is_in_stock;
          $$(`.product-card [data-product="${x.id}"]`).forEach((b) => {
            const card = b.closest(".product-card");
            const price = $(".price", card);
            if (price) price.innerHTML = p.priceHtml;
            card.dataset.price = p.price;
            card.classList.toggle("is-sold-out", !p.inStock);
            if (!p.inStock && !$(".badge", card)) $(".product-card__media", card)?.insertAdjacentHTML("beforeend", '<span class="badge">Sold out</span>');
          });
          $$(`form[data-buy][data-product="${x.id}"]`).forEach((form) => {
            if (!$("input[name='variation']:checked", form)) {
              const priceEl = $("[data-price]", form.closest("[data-buy-scope]") || form);
              if (priceEl) priceEl.innerHTML = p.priceHtml;
            }
            if (!p.inStock) {
              const btn = $("button[type='submit']", form);
              if (btn) { btn.disabled = true; btn.textContent = "Sold out"; }
            }
          });
        });
      })
      .catch(() => { /* Keep the built prices if the store can't be reached. */ });
  }

  /* ---------- Quick view ------------------------------------------------- */
  const qv = $("#quick-view");
  if (qv) {
    const tpl = $("#qv-template");
    $$(".product-card__quick").forEach((b) => b.addEventListener("click", () => {
      const p = catalog[b.dataset.product];
      if (!p) return;
      const node = tpl.content.cloneNode(true);
      $("[data-qv-img]", node).innerHTML = `<img src="${p.img}" srcset="${p.srcset}" sizes="(max-width: 900px) 100vw, 520px" alt="${p.alt}">`;
      $("[data-qv-cat]", node).textContent = p.category;
      $("[data-qv-title]", node).textContent = p.name;
      $("[data-qv-desc]", node).textContent = p.short;
      $("[data-qv-link]", node).href = p.url;
      const form = $("form", node);
      form.dataset.product = p.id;
      const opts = $("[data-qv-opts]", node);
      if (p.variations.length) {
        opts.innerHTML = `<fieldset class="field"><legend>${p.attrLabel}</legend><div class="swatches">${p.variations.map((v) =>
          `<label><input type="radio" name="variation" value="${v.id}" ${v.inStock ? "" : "disabled"}><span>${v.label}${p.variesInPrice ? `<em>${fmt(v.price)}</em>` : ""}</span></label>`).join("")}</div></fieldset>`;
      } else opts.remove();
      $("[data-qv-cta]", node).textContent = p.cta;
      qv.querySelector(".qv-slot").replaceChildren(node);
      wireBuy($("form", qv));
      qv.showModal();
      track("view_item", { currency: "AED", value: p.price, items: [{ item_id: p.id, item_name: p.name }], fb: "ViewContent" });
    }));
    qv.addEventListener("click", (e) => { if (e.target === qv || e.target.closest(".dialog-close")) qv.close(); });
  }

  /* ---------- Lightbox --------------------------------------------------- */
  const lb = $("#lightbox");
  if (lb) {
    $$("[data-lightbox]").forEach((m) => {
      m.tabIndex = 0; m.setAttribute("role", "button"); m.setAttribute("aria-label", "Enlarge image");
      const openLb = () => { const img = $("img", m); lb.querySelector("img").src = img.currentSrc || img.src; lb.querySelector("img").alt = img.alt; lb.showModal(); };
      m.addEventListener("click", openLb);
      m.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(); } });
    });
    lb.addEventListener("click", () => lb.close());
  }

  /* ---------- Enquiry forms --------------------------------------------- */
  $$("form[data-enquiry]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      if (data.get("website")) return; // honeypot
      const how = e.submitter?.value || "whatsapp";
      const lines = [`${form.dataset.enquiry} enquiry — Three by Eva`, ""];
      $$("[name]", form).forEach((el) => {
        if (el.name === "website" || el.tagName === "BUTTON" || !el.value) return;
        const label = (el.closest("label")?.querySelector("span")?.textContent || el.name).replace(/\s*\*$/, "");
        lines.push(`${label}: ${el.value}`);
      });
      const body = lines.join("\n");
      track("generate_lead", { label: form.dataset.enquiry, method: how, fb: "Lead" });
      if (how === "email") location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(form.dataset.enquiry + " enquiry")}&body=${encodeURIComponent(body)}`;
      else window.open(`https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(body)}`, "_blank", "noopener");
      const done = $(".form-done", form.parentElement);
      if (done) { done.hidden = false; done.focus(); }
    });
  });

  /* ---------- Current year ---------------------------------------------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
