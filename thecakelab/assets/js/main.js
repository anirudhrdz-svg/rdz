/* ==========================================================================
   The Cake Lab — interactions
   No dependencies. Every interaction here is real: the bag persists, the
   order and the enquiry are handed to the business (WhatsApp / email / an
   optional form endpoint), nothing is a dead button.
   ========================================================================== */
(() => {
  "use strict";

  const D = window.CAKELAB;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktop = matchMedia("(min-width: 900px)");
  const aed = (n) => (n == null ? "Price on order" : `AED ${n.toFixed(0)}`);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const productById = (id) => D.products.find((p) => p.id === id);

  document.documentElement.classList.add("js");
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- storage (wrapped: private mode can throw) ---------- */
  const store = {
    get(k, fallback) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } }
  };

  /* ---------- toast ---------- */
  const toastEl = $("[data-toast]");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
  }

  /* ==========================================================================
     Images: every [data-img] slot is filled from the manifest.
     ========================================================================== */
  function hydrateImages(root = document) {
    $$("[data-img]", root).forEach((fig) => {
      if (fig.dataset.hydrated) return;
      const key = fig.dataset.img;
      const meta = D.images[key];
      fig.dataset.hydrated = "1";
      if (!meta) { fig.classList.add("is-missing"); return; }
      fig.dataset.brief = meta.brief;
      const img = new Image();
      img.alt = fig.closest("[aria-hidden='true']") ? "" : meta.brief.replace(/\s*\(.*?\)\s*/g, " ").trim();
      img.decoding = "async";
      if (fig.hasAttribute("data-eager")) img.fetchPriority = "high";
      else img.loading = "lazy";
      img.sizes = fig.dataset.sizes || "(min-width: 900px) 50vw, 100vw";
      img.onload = () => fig.classList.add("is-loaded");
      img.onerror = () => { fig.classList.add("is-missing"); img.remove(); };
      img.src = meta.src;
      fig.prepend(img);
    });
  }

  /* ==========================================================================
     Reveal on scroll
     ========================================================================== */
  const revealIO = "IntersectionObserver" in window && !reduceMotion
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-in");
          revealIO.unobserve(e.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 })
    : null;

  function observeReveals(root = document) {
    // stagger siblings that enter together
    const groups = new Map();
    $$("[data-reveal]", root).forEach((el) => {
      const parent = el.parentElement;
      const i = groups.get(parent) || 0;
      groups.set(parent, i + 1);
      el.style.setProperty("--d", `${Math.min(i, 5) * 0.08}s`);
      if (revealIO) revealIO.observe(el); else el.classList.add("is-in");
    });
  }

  /* ==========================================================================
     Header, menu, order bar, current-section nav
     ========================================================================== */
  const header = $("[data-header]");
  const hero = $(".hero");
  const footer = $(".footer");
  const orderBar = $("[data-order-bar]");
  let lastY = scrollY;
  let pinHeaderUntil = 0;
  function pinHeader(ms = 3000) { pinHeaderUntil = Date.now() + ms; header.classList.remove("is-hidden"); }

  function onScroll() {
    const y = scrollY;
    const heroBottom = hero.offsetHeight - 80;
    header.classList.toggle("is-solid", y > 40);
    if (!document.body.classList.contains("menu-open") && Date.now() > pinHeaderUntil) {
      header.classList.toggle("is-hidden", y > heroBottom && y > lastY + 4);
      if (y < lastY - 4 || y < heroBottom) header.classList.remove("is-hidden");
    }
    const nearFooter = footer.getBoundingClientRect().top < innerHeight - 40;
    orderBar.classList.toggle("is-visible", y > heroBottom * 0.8 && !nearFooter);
    lastY = y;
  }

  const menuBtn = $("[data-menu-toggle]");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
    document.body.classList.toggle("is-locked", open);
  }
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  $$("[data-menu] a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("menu-open")) setMenu(false); });
  desktop.addEventListener("change", () => setMenu(false));

  // highlight current section in nav
  const navLinks = $$(".site-nav li a");
  if ("IntersectionObserver" in window) {
    const secIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === `#${e.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["top", "cakes", "occasions", "custom", "story", "contact"].forEach((id) => { const s = document.getElementById(id); if (s) secIO.observe(s); });
  }

  /* ==========================================================================
     Parallax (subtle; transforms only)
     ========================================================================== */
  const parallaxEls = reduceMotion ? [] : $$("[data-parallax]");
  function parallax() {
    const vh = innerHeight;
    parallaxEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const speed = parseFloat(el.dataset.parallax) * (desktop.matches ? 1 : 0.5);
      const offset = (r.top + r.height / 2 - vh / 2) * speed;
      const img = el.querySelector("img");
      if (img) img.style.transform = `translate3d(0, ${(-offset).toFixed(1)}px, 0) scale(1.12)`;
    });
  }

  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); parallax(); ticking = false; });
  }, { passive: true });

  /* ==========================================================================
     Occasions
     ========================================================================== */
  const occList = $("[data-occasion-list]");
  const occViewer = $("[data-occasion-viewer]");
  occList.innerHTML = D.occasions.map((o) => `
    <li class="occ" data-occ="${o.id}">
      <button class="occ__btn" type="button" aria-label="${esc(o.name)}: see cakes for this occasion">
        <figure data-img="${o.image}" data-sizes="80vw"></figure>
        <span class="occ__text">
          <span class="occ__num" aria-hidden="true"></span>
          <span class="occ__name">${esc(o.name)}</span>
          <span class="occ__line">${esc(o.line)}</span>
        </span>
      </button>
    </li>`).join("");
  occViewer.innerHTML = D.occasions.map((o, i) => `<figure data-img="${o.image}" data-occ-frame="${o.id}" data-sizes="40vw" class="${i === 0 ? "is-active" : ""}"></figure>`).join("");
  $(".occ", occList).classList.add("is-active");

  let activeOcc = D.occasions[0].id;
  function showOccasion(id) {
    if (id === activeOcc) return;
    $$(".occ", occList).forEach((li) => li.classList.toggle("is-active", li.dataset.occ === id));
    $$("[data-occ-frame]", occViewer).forEach((f) => {
      f.classList.remove("is-leaving");
      if (f.dataset.occFrame === activeOcc) f.classList.add("is-leaving");
      f.classList.toggle("is-active", f.dataset.occFrame === id);
    });
    activeOcc = id;
  }
  $$(".occ", occList).forEach((li) => {
    li.addEventListener("mouseenter", () => desktop.matches && showOccasion(li.dataset.occ));
    li.addEventListener("focusin", () => showOccasion(li.dataset.occ));
    $("button", li).addEventListener("click", () => openOccasion(li.dataset.occ));
  });

  /* ==========================================================================
     Products
     ========================================================================== */
  const grid = $("[data-products]");
  grid.innerHTML = D.products.map((p, i) => {
    const from = p.sizes.find((s) => s.price != null);
    return `
    <article class="cake" data-product="${p.id}" data-reveal itemscope itemtype="https://schema.org/Product">
      <button class="cake__media" type="button" data-view="${p.id}" aria-label="View ${esc(p.name)}">
        <span class="cake__note">${esc(p.note)}</span>
        <figure data-img="${p.image}" data-sizes="(min-width: 1000px) 55vw, (min-width: 640px) 50vw, 100vw"></figure>
      </button>
      <div class="cake__body" style="display:grid;gap:16px">
        <div>
          <span class="cake__index">No. ${String(i + 1).padStart(2, "0")}</span>
          <h3 class="cake__name" itemprop="name"><button type="button" data-view="${p.id}">${esc(p.name)}</button></h3>
        </div>
        <p class="cake__desc" itemprop="description">${esc(p.description)}</p>
        <fieldset class="sizes">
          <legend>Size for ${esc(p.name)}</legend>
          ${p.sizes.map((s, si) => `
            <label class="size">
              <input type="radio" name="size-${p.id}" value="${si}" ${si === 0 ? "checked" : ""}>
              <span>${esc(s.label)} <small>${esc(s.serves)}</small></span>
            </label>`).join("")}
        </fieldset>
        <div class="cake__actions">
          <p class="cake__price" data-price aria-live="polite">${from ? `<small>From</small> ${aed(from.price)}` : aed(null)}</p>
          <button class="btn btn--dark" type="button" data-add="${p.id}">Add to bag</button>
        </div>
      </div>
      ${from ? `<span itemprop="offers" itemscope itemtype="https://schema.org/AggregateOffer" hidden>
        <meta itemprop="priceCurrency" content="AED">
        <meta itemprop="lowPrice" content="${Math.min(...p.sizes.filter((s) => s.price != null).map((s) => s.price))}">
        <meta itemprop="highPrice" content="${Math.max(...p.sizes.filter((s) => s.price != null).map((s) => s.price))}">
        <link itemprop="url" href="${esc(p.url)}">
      </span>` : ""}
    </article>`;
  }).join("");

  function selectedSize(scope, p) {
    const r = $(`input[name="size-${p.id}"]:checked`, scope) || $(`input[name^="size-"]:checked`, scope);
    return r ? Number(r.value) : 0;
  }
  function wireSizes(scope) {
    $$(".sizes input", scope).forEach((input) => input.addEventListener("change", () => {
      const art = input.closest("[data-product]");
      const p = productById(art.dataset.product);
      const s = p.sizes[Number(input.value)];
      $("[data-price]", art).textContent = aed(s.price);
    }));
    $$("[data-add]", scope).forEach((b) => b.addEventListener("click", () => {
      const art = b.closest("[data-product]");
      const p = productById(b.dataset.add);
      addToCart(p.id, selectedSize(art, p));
    }));
    $$("[data-view]", scope).forEach((b) => b.addEventListener("click", () => openProduct(b.dataset.view)));
  }
  wireSizes(grid);

  /* ==========================================================================
     Cart
     ========================================================================== */
  const cartEl = $("[data-cart]");
  const cartPanel = $(".drawer__panel", cartEl);
  const cartItems = $("[data-cart-items]");
  const cartFoot = $("[data-cart-foot]");
  const cartCount = $("[data-cart-count]");
  const bagBtn = $("[data-cart-open]");
  let cart = store.get("cakelab-cart", []).filter((l) => productById(l.id));
  let lastFocus = null;

  function saveCart() { store.set("cakelab-cart", cart); renderCart(); }
  function addToCart(id, sizeIdx) {
    const line = cart.find((l) => l.id === id && l.size === sizeIdx);
    if (line) line.qty += 1; else cart.push({ id, size: sizeIdx, qty: 1 });
    saveCart();
    pinHeader();
    cartCount.classList.remove("bump"); void cartCount.offsetWidth; cartCount.classList.add("bump");
    const p = productById(id);
    toast(`${p.name} (${p.sizes[sizeIdx].label}) added to your bag`);
  }
  function cartTotal() {
    let total = 0, unpriced = false;
    cart.forEach((l) => { const pr = productById(l.id).sizes[l.size].price; if (pr == null) unpriced = true; else total += pr * l.qty; });
    return { total, unpriced };
  }

  function orderMessage() {
    const lines = cart.map((l) => {
      const p = productById(l.id), s = p.sizes[l.size];
      return `• ${l.qty} × ${p.name}, ${s.label}${s.price != null ? ` (${aed(s.price * l.qty)})` : ""}`;
    });
    const { total, unpriced } = cartTotal();
    return [
      "Hello The Cake Lab, I'd like to order:",
      ...lines,
      `Subtotal: ${aed(total)}${unpriced ? " + items priced on order" : ""}`,
      "",
      "Delivery or collection:",
      "Date & time:",
      "Message on cake (if any):"
    ].join("\n");
  }

  function renderCart() {
    const n = cart.reduce((a, l) => a + l.qty, 0);
    cartCount.textContent = n;
    cartCount.hidden = n === 0;
    bagBtn.setAttribute("aria-label", `Shopping bag, ${n} item${n === 1 ? "" : "s"}`);

    if (!cart.length) {
      cartItems.innerHTML = `<div class="empty"><p>Your bag is empty, for now.</p><a class="btn btn--dark" href="#cakes" data-cart-close>Browse cakes</a></div>`;
      cartFoot.hidden = true;
      $$("[data-cart-close]", cartItems).forEach((b) => b.addEventListener("click", closeCart));
      return;
    }
    cartFoot.hidden = false;
    cartItems.innerHTML = cart.map((l, i) => {
      const p = productById(l.id), s = p.sizes[l.size];
      return `
      <div class="line-item">
        <figure data-img="${p.image}" data-sizes="76px"></figure>
        <div>
          <h3>${esc(p.name)}</h3>
          <p>${esc(s.label)} · ${esc(s.serves)}</p>
          <div class="qty" role="group" aria-label="Quantity">
            <button type="button" data-qty="${i}" data-delta="-1" aria-label="Decrease quantity">−</button>
            <span>${l.qty}</span>
            <button type="button" data-qty="${i}" data-delta="1" aria-label="Increase quantity">+</button>
          </div><br>
          <button class="line-item__remove" type="button" data-remove="${i}">Remove</button>
        </div>
        <p class="line-item__price">${s.price != null ? aed(s.price * l.qty) : "To confirm"}</p>
      </div>`;
    }).join("");
    hydrateImages(cartItems);

    const { total, unpriced } = cartTotal();
    const wa = `https://wa.me/${D.business.whatsappNumber}?text=${encodeURIComponent(orderMessage())}`;
    const mail = `mailto:${D.business.email}?subject=${encodeURIComponent("Cake order")}&body=${encodeURIComponent(orderMessage())}`;
    cartFoot.innerHTML = `
      <div class="drawer__total"><span>Subtotal</span><span>${aed(total)}${unpriced ? "*" : ""}</span></div>
      <p class="drawer__fine">${unpriced ? "*Some items are priced when we confirm your order. " : ""}Delivery is arranged when we confirm your order.</p>
      <a class="btn btn--dark" href="${wa}" target="_blank" rel="noopener">Send order on WhatsApp</a>
      <a class="btn-link" href="${mail}" style="justify-self:center">Or send by email</a>`;

    $$("[data-qty]", cartItems).forEach((b) => b.addEventListener("click", () => {
      const l = cart[Number(b.dataset.qty)];
      l.qty += Number(b.dataset.delta);
      if (l.qty < 1) cart.splice(Number(b.dataset.qty), 1);
      saveCart();
    }));
    $$("[data-remove]", cartItems).forEach((b) => b.addEventListener("click", () => { cart.splice(Number(b.dataset.remove), 1); saveCart(); }));
  }

  function openCart() {
    lastFocus = document.activeElement;
    cartEl.hidden = false;
    document.body.classList.add("is-locked");
    requestAnimationFrame(() => { cartEl.classList.add("is-open"); cartPanel.focus(); });
  }
  function closeCart() {
    cartEl.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    setTimeout(() => { cartEl.hidden = true; }, 500);
    if (lastFocus) lastFocus.focus();
  }
  bagBtn.addEventListener("click", openCart);
  $$("[data-cart-close]", cartEl).forEach((b) => b.addEventListener("click", closeCart));
  cartEl.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCart();
    if (e.key === "Tab") trapFocus(e, cartPanel);
  });
  function trapFocus(e, container) {
    const f = $$("a[href], button:not([disabled]), input, select, textarea", container).filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  renderCart();

  /* ==========================================================================
     Sheet dialog: product detail, occasion collection, search
     ========================================================================== */
  const sheet = $("[data-sheet]");
  const sheetContent = $("[data-sheet-content]");
  function openSheet(html) {
    sheetContent.innerHTML = html;
    hydrateImages(sheetContent);
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
    document.body.classList.add("is-locked");
  }
  $("[data-sheet-close]").addEventListener("click", () => sheet.close());
  sheet.addEventListener("close", () => document.body.classList.remove("is-locked"));
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });

  function openProduct(id) {
    const p = productById(id);
    const from = p.sizes.find((s) => s.price != null);
    openSheet(`
      <article class="pdp" data-product="${p.id}">
        <figure class="pdp__media" data-img="${p.image}" data-sizes="(min-width: 900px) 520px, 100vw"></figure>
        <div class="pdp__info">
          <p class="eyebrow" style="margin:0">${esc(p.note)}</p>
          <h2 id="sheet-title">${esc(p.name)}</h2>
          <p class="body-lg">${esc(p.description)}</p>
          <fieldset class="sizes">
            <legend>Size</legend>
            ${p.sizes.map((s, si) => `<label class="size"><input type="radio" name="size-sheet-${p.id}" value="${si}" ${si === 0 ? "checked" : ""}><span>${esc(s.label)} <small>${esc(s.serves)}</small></span></label>`).join("")}
          </fieldset>
          <div class="cake__actions">
            <p class="cake__price" data-price aria-live="polite">${aed(p.sizes[0].price)}</p>
            <button class="btn btn--dark" type="button" data-add="${p.id}">Add to bag</button>
          </div>
          <p class="pdp__meta">Want it personalised, a different size or a message on top? <a href="#custom" data-to-enquiry>Ask for a custom version</a>. Full details on <a href="${esc(p.url)}">thecakelab.ae</a>.</p>
        </div>
      </article>`);
    wireSizes(sheetContent);
    $$("[data-view]", sheetContent).forEach(() => {});
    $("[data-to-enquiry]", sheetContent).addEventListener("click", (e) => { e.preventDefault(); sheet.close(); openEnquiry({ flavour: p.name.replace(" Cake", "") }); });
    if (!from) $("[data-price]", sheetContent).textContent = aed(null);
  }

  function openOccasion(id) {
    const o = D.occasions.find((x) => x.id === id);
    openSheet(`
      <figure class="occ-sheet__hero" data-img="${o.image}" data-sizes="(min-width: 900px) 1040px, 100vw"></figure>
      <div class="occ-sheet__body">
        <p class="eyebrow" style="margin:0 0 10px">Occasion</p>
        <h2 id="sheet-title">${esc(o.name)}</h2>
        <p>${esc(o.line)} Here’s where we’d start, or we can design something just for it.</p>
        <div class="mini-list">
          ${o.picks.map((pid) => { const p = productById(pid); const f = p.sizes.find((s) => s.price != null);
            return `<button class="mini" type="button" data-view-mini="${p.id}">
              <figure data-img="${p.image}" data-sizes="72px"></figure>
              <span><strong>${esc(p.name)}</strong><span>${f ? `From ${aed(f.price)}` : aed(null)}</span></span>
              <em>View</em>
            </button>`; }).join("")}
        </div>
        <div class="occ-sheet__actions">
          <button class="btn btn--dark" type="button" data-occ-enquire>Design a ${esc(o.name.toLowerCase().replace(/s$/, ""))} cake</button>
          <a class="btn-link" href="${D.business.shopUrl}">See the full shop</a>
        </div>
      </div>`);
    $$("[data-view-mini]", sheetContent).forEach((b) => b.addEventListener("click", () => openProduct(b.dataset.viewMini)));
    $("[data-occ-enquire]", sheetContent).addEventListener("click", () => { sheet.close(); openEnquiry({ occasion: o.name }); });
  }

  function openSearch() {
    openSheet(`
      <div class="search" role="search">
        <label class="eyebrow" for="q" id="sheet-title">Search cakes</label>
        <input id="q" type="search" placeholder="Chocolate, mocha, birthday…" autocomplete="off">
        <p class="search__hint">Try a flavour or an occasion.</p>
        <div class="search__results mini-list" data-results></div>
      </div>`);
    const q = $("#q", sheetContent), out = $("[data-results]", sheetContent);
    const run = () => {
      const term = q.value.trim().toLowerCase();
      if (!term) { out.innerHTML = ""; return; }
      const occHits = D.occasions.filter((o) => (o.name + " " + o.line).toLowerCase().includes(term));
      const prodHits = D.products.filter((p) => (p.name + " " + p.description + " " + p.note).toLowerCase().includes(term));
      occHits.forEach((o) => o.picks.forEach((pid) => { const p = productById(pid); if (!prodHits.includes(p)) prodHits.push(p); }));
      out.innerHTML = [
        ...occHits.map((o) => `<button class="mini" type="button" data-hit-occ="${o.id}"><figure data-img="${o.image}" data-sizes="72px"></figure><span><strong>${esc(o.name)}</strong><span>Occasion</span></span><em>Open</em></button>`),
        ...prodHits.map((p) => { const f = p.sizes.find((s) => s.price != null); return `<button class="mini" type="button" data-hit="${p.id}"><figure data-img="${p.image}" data-sizes="72px"></figure><span><strong>${esc(p.name)}</strong><span>${f ? `From ${aed(f.price)}` : aed(null)}</span></span><em>View</em></button>`; })
      ].join("") || `<p class="search__hint">Nothing matched “${esc(q.value)}”. We can probably still make it: <a href="#custom" data-search-custom>start a custom enquiry</a>.</p>`;
      hydrateImages(out);
      $$("[data-hit]", out).forEach((b) => b.addEventListener("click", () => openProduct(b.dataset.hit)));
      $$("[data-hit-occ]", out).forEach((b) => b.addEventListener("click", () => openOccasion(b.dataset.hitOcc)));
      const c = $("[data-search-custom]", out); if (c) c.addEventListener("click", (e) => { e.preventDefault(); sheet.close(); openEnquiry({ idea: q.value }); });
    };
    q.addEventListener("input", run);
    setTimeout(() => q.focus(), 50);
  }
  $("[data-search-open]").addEventListener("click", openSearch);

  /* ==========================================================================
     Custom-cake sequence (desktop sticky frames)
     ========================================================================== */
  const steps = $$("[data-steps] .step");
  const frames = $$("[data-steps-frames] .frame");
  const counter = $("[data-steps-counter]");
  if ("IntersectionObserver" in window) {
    const stepIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const i = steps.indexOf(e.target);
        steps.forEach((s, j) => s.classList.toggle("is-active", j === i));
        frames.forEach((f, j) => f.classList.toggle("is-active", j === i));
        counter.textContent = `${String(i + 1).padStart(2, "0")} / ${String(steps.length).padStart(2, "0")}`;
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach((s) => stepIO.observe(s));
  }

  /* ==========================================================================
     Reviews (only genuine ones from data.js)
     ========================================================================== */
  const reviewsEl = $("[data-reviews]");
  if (D.reviews.length) {
    reviewsEl.innerHTML = `<div class="reviews">${D.reviews.map((r) => `
      <figure class="review" data-reveal>
        ${r.rating ? `<p class="review__stars" aria-label="${r.rating} out of 5 stars">${"★".repeat(r.rating)}</p>` : ""}
        <blockquote class="review__quote">“${esc(r.quote)}”</blockquote>
        <figcaption class="review__by">${esc(r.author)}${r.date ? ` · ${esc(r.date)}` : ""} · Google review</figcaption>
      </figure>`).join("")}</div>
      <p style="margin-top:32px"><a class="btn-link" href="${D.business.reviewsUrl}" target="_blank" rel="noopener">Read all reviews on Google</a></p>`;
  } else {
    reviewsEl.innerHTML = `
      <div class="reviews-cta" data-reveal>
        <p>Celebrated with one of our cakes? We’d love to see it. Tag us on Instagram or tell others how it went on Google.</p>
        <div style="display:flex;flex-wrap:wrap;gap:16px 28px">
          <a class="btn-link" href="${D.business.reviewsUrl}" target="_blank" rel="noopener">Our Google reviews</a>
          <a class="btn-link" href="${D.business.instagram}" target="_blank" rel="noopener">Instagram</a>
        </div>
      </div>`;
  }

  /* ==========================================================================
     Enquiry flow
     ========================================================================== */
  const enquiry = $("[data-enquiry]");
  const form = $("[data-enquiry-form]");
  const stepEls = $$(".enquiry__step", form);
  const btnNext = $("[data-enquiry-next]", form);
  const btnBack = $("[data-enquiry-back]", form);
  const countEl = $("[data-enquiry-count]", form);
  const bar = $("[data-enquiry-bar]", form);
  const errEl = $("[data-enquiry-error]", form);
  const doneEl = $("[data-step='done']", form);
  let step = 0;

  $("[data-occasion-chips]", form).innerHTML = [...D.occasions.map((o) => o.name), "Just because"].map((n, i) =>
    `<label class="chip"><input type="radio" name="occasion" value="${esc(n)}" ${i === 0 ? "checked" : ""}><span>${esc(n)}</span></label>`).join("");

  const dateInput = $("#f-date", form);
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  dateInput.min = today.toISOString().slice(0, 10);

  const fileInput = $("#f-ref", form);
  const preview = $("[data-upload-preview]", form);
  const uploadLabel = $("[data-upload-label]", form);
  fileInput.addEventListener("change", () => {
    const f = fileInput.files[0];
    if (!f) { preview.hidden = true; return; }
    if (f.size > 10 * 1024 * 1024) { errEl.textContent = "That image is over 10 MB. Please choose a smaller one."; fileInput.value = ""; return; }
    preview.src = URL.createObjectURL(f);
    preview.hidden = false;
    uploadLabel.innerHTML = `${esc(f.name)} <small>(tap to change)</small>`;
  });

  function showStep(i) {
    step = i;
    stepEls.forEach((s, j) => s.classList.toggle("is-active", j === i));
    btnBack.hidden = i === 0;
    countEl.textContent = `Step ${i + 1} of ${stepEls.length}`;
    btnNext.textContent = i === stepEls.length - 1 ? "Send enquiry" : "Continue";
    bar.style.width = `${((i + 1) / stepEls.length) * 100}%`;
    errEl.textContent = "";
    enquiry.scrollTop = 0;
  }

  function validateStep(i) {
    const fields = $$("input[required], select[required], textarea[required]", stepEls[i]);
    let firstBad = null;
    fields.forEach((f) => {
      let ok = f.checkValidity() && String(f.value).trim() !== "";
      if (f.type === "date" && f.value && f.value < dateInput.min) ok = false;
      f.setAttribute("aria-invalid", String(!ok));
      if (!ok && !firstBad) firstBad = f;
    });
    if (firstBad) {
      const label = $(`label[for="${firstBad.id}"]`, form);
      errEl.textContent = `Please check: ${label ? label.textContent.trim() : "this field"}.`;
      firstBad.focus();
      return false;
    }
    return true;
  }
  $$("input, select, textarea", form).forEach((f) => f.addEventListener("input", () => f.removeAttribute("aria-invalid")));

  function summary(data) {
    const d = data.get("date") ? new Date(data.get("date") + "T00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" }) : "";
    return [
      "Hello The Cake Lab, I'd like a custom cake.",
      `Occasion: ${data.get("occasion")}`,
      `Date: ${d}`,
      `Size: ${data.get("size")}`,
      `Flavour: ${data.get("flavour")}`,
      `Design: ${data.get("idea")}`,
      fileInput.files[0] ? `Reference image: ${fileInput.files[0].name} (I'll attach it in this chat)` : "",
      "",
      `Name: ${data.get("name")}`,
      `Phone: ${data.get("phone")}`,
      `Email: ${data.get("email")}`,
      `Please reply by: ${data.get("via")}`
    ].filter((l) => l !== "").join("\n");
  }

  async function submitEnquiry() {
    const data = new FormData(form);
    const text = summary(data);
    let sentToServer = false;

    if (D.business.enquiryEndpoint) {
      btnNext.disabled = true; btnNext.textContent = "Sending…";
      try {
        const res = await fetch(D.business.enquiryEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
        sentToServer = res.ok;
      } catch { sentToServer = false; }
      btnNext.disabled = false;
    }

    const wa = `https://wa.me/${D.business.whatsappNumber}?text=${encodeURIComponent(text)}`;
    const mail = `mailto:${D.business.email}?subject=${encodeURIComponent(`Custom cake enquiry: ${data.get("occasion")}`)}&body=${encodeURIComponent(text)}`;
    const hasImage = !!fileInput.files[0];

    stepEls.forEach((s) => s.classList.remove("is-active"));
    doneEl.hidden = false;
    $(".enquiry__nav", form).hidden = true;
    bar.style.width = "100%";

    if (sentToServer) {
      $("[data-done-msg]", form).innerHTML = `Your enquiry is with our team. We’ll reply by ${esc(data.get("via").toLowerCase())} to talk through the design and confirm a price.`;
    } else {
      $("[data-done-msg]", form).innerHTML = `
        One last tap sends it to our team with everything filled in.${hasImage ? " Remember to attach your reference image in the chat." : ""}<br><br>
        <a class="btn btn--dark" href="${wa}" target="_blank" rel="noopener">Send on WhatsApp</a>
        <a class="btn-link" href="${mail}" style="margin-left:18px">Send by email</a>`;
      if (data.get("via") === "WhatsApp") window.open(wa, "_blank", "noopener");
    }
  }

  btnNext.addEventListener("click", () => {
    if (!validateStep(step)) return;
    if (step < stepEls.length - 1) showStep(step + 1); else submitEnquiry();
  });
  btnBack.addEventListener("click", () => showStep(Math.max(0, step - 1)));
  form.addEventListener("submit", (e) => { e.preventDefault(); btnNext.click(); });

  function openEnquiry(prefill = {}) {
    if (doneEl.hidden === false) { form.reset(); doneEl.hidden = true; $(".enquiry__nav", form).hidden = false; preview.hidden = true; uploadLabel.innerHTML = `Add a reference image <small>(optional, JPG or PNG)</small>`; }
    if (prefill.occasion) { const r = $(`input[name="occasion"][value="${CSS.escape(prefill.occasion)}"]`, form); if (r) r.checked = true; }
    if (prefill.flavour) { const sel = $("#f-flavour", form); const opt = [...sel.options].find((o) => o.text === prefill.flavour); if (opt) sel.value = opt.value || opt.text; }
    if (prefill.idea) $("#f-idea", form).value = prefill.idea;
    showStep(0);
    enquiry.showModal();
    document.body.classList.add("is-locked");
  }
  $$("[data-enquiry-open]").forEach((b) => b.addEventListener("click", () => openEnquiry()));
  $("[data-enquiry-close]").addEventListener("click", () => enquiry.close());
  enquiry.addEventListener("close", () => document.body.classList.remove("is-locked"));
  enquiry.addEventListener("click", (e) => { if (e.target === enquiry) enquiry.close(); });

  /* ---------- go ---------- */
  hydrateImages();
  observeReveals();
  onScroll();
  parallax();
  // Hero entrance: reveal immediately rather than waiting for the observer
  requestAnimationFrame(() => $$(".hero [data-reveal]").forEach((el) => el.classList.add("is-in")));
})();
