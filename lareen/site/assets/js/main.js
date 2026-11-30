/* LaReen Sweets — interactions. Progressive enhancement, no libraries. */
(() => {
  const d = document, root = d.documentElement, body = d.body;
  const CFG = window.LAREEN || {};
  // Site-root links work both on the live domain ("/") and in a relative preview copy.
  const BASE = CFG.base || "/", IDX = CFG.idx || "";
  const link = (u) => { const [p, h] = String(u).split("#"); const q = p.replace(/^\//, ""); return BASE + q + (IDX && (q === "" || q.endsWith("/")) ? IDX : "") + (h ? "#" + h : ""); };
  const asset = (u) => (u && u.startsWith("/") ? new URL(BASE + u.slice(1), location.href).href : u);
  const onPage = (name) => location.pathname.includes(`/${name}/`) || location.pathname.endsWith(`/${name}`);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get(k, f) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  const track = (event, params = {}) => { try { window.gtag && gtag("event", event, params); } catch {} };

  /* ---------- header: solid on scroll, hide on scroll down ----------------- */
  const header = $(".site-header");
  const dock = $(".dock");
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY;
    const solidAt = body.classList.contains("has-hero") ? innerHeight * 0.75 : 10;
    header.classList.toggle("is-solid", y > solidAt);
    if (!root.classList.contains("menu-open")) header.classList.toggle("is-hidden", y > 400 && y > lastY + 4);
    if (y < lastY - 4) header.classList.remove("is-hidden");
    dock && dock.classList.toggle("is-on", y > innerHeight * 0.6);
    lastY = y; ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- mobile menu --------------------------------------------------- */
  const toggle = $(".menu-toggle"), drawer = $("#drawer");
  const setMenu = (open) => {
    root.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.toggleAttribute("inert", !open);
    body.style.overflow = open ? "hidden" : "";
    if (open) header.classList.remove("is-hidden");
  };
  if (toggle && drawer) {
    drawer.setAttribute("inert", "");
    toggle.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));
    drawer.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
  }

  /* ---------- reveal on scroll --------------------------------------------- */
  // Clipped media are invisible to IntersectionObserver, so we watch their
  // parent box and reveal the clipped element through this map.
  const proxy = new Map();
  const io = "IntersectionObserver" in window && !reduce
    ? new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      (proxy.get(e.target) || [e.target]).forEach((el) => el.classList.add("is-in"));
      io.unobserve(e.target);
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 })
    : null;
  $$("[data-reveal]").forEach((el) => {
    if (!io) return el.classList.add("is-in");
    if (el.dataset.reveal === "media") {
      const host = el.parentElement;
      proxy.set(host, [...(proxy.get(host) || []), el]);
      io.observe(host);
    } else io.observe(el);
  });

  /* ---------- hero intro ----------------------------------------------------- */
  const hero = $(".hero");
  if (hero) {
    const img = $(".hero__media img", hero);
    const go = () => requestAnimationFrame(() => hero.classList.add("is-ready"));
    if (!img || img.complete) go(); else { img.addEventListener("load", go, { once: true }); img.addEventListener("error", go, { once: true }); setTimeout(go, 1800); }
    $$("[data-reveal]", hero).forEach((el) => setTimeout(() => el.classList.add("is-in"), 350));
  }

  /* ---------- parallax ------------------------------------------------------ */
  const par = reduce ? [] : $$("[data-parallax]");
  if (par.length) {
    let raf = 0;
    const run = () => {
      raf = 0;
      for (const el of par) {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) continue;
        const k = parseFloat(el.dataset.parallax) || 0.1;
        el.style.transform = `translate3d(0, ${((r.top + r.height / 2 - innerHeight / 2) * -k).toFixed(1)}px, 0)`;
      }
    };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
    addEventListener("resize", run); run();
  }

  /* ---------- 03: index list floating image -------------------------------- */
  const artList = $(".art__list"), float = $(".art__float");
  if (artList && float && matchMedia("(hover: hover) and (min-width: 761px)").matches) {
    const imgs = $$("img", float);
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, last = 0;
    const loop = () => {
      x += (tx - x) * 0.16; y += (ty - y) * 0.16;
      const r = Math.max(-6, Math.min(6, (tx - x) * 0.05));
      float.style.setProperty("--x", `${x}px`); float.style.setProperty("--y", `${y}px`); float.style.setProperty("--r", `${r}deg`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    artList.addEventListener("pointermove", (e) => {
      tx = e.clientX - float.offsetWidth / 2 + 80; ty = e.clientY - float.offsetHeight / 2;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    $$(".art__item", artList).forEach((li, i) => {
      li.addEventListener("pointerenter", (e) => {
        if (!float.classList.contains("is-on")) { x = tx = e.clientX - float.offsetWidth / 2 + 80; y = ty = e.clientY - float.offsetHeight / 2; loop(); }
        imgs.forEach((im, j) => im.classList.toggle("on", j === i));
        float.classList.add("is-on"); last = i;
      });
    });
    artList.addEventListener("pointerleave", () => float.classList.remove("is-on"));
  }

  /* ---------- 04: rail controls -------------------------------------------- */
  $$("[data-rail]").forEach((wrap) => {
    const rail = $(".rail", wrap), prev = $("[data-prev]", wrap), next = $("[data-next]", wrap), bar = $(".rail-progress i", wrap);
    if (!rail) return;
    const step = () => (rail.firstElementChild?.getBoundingClientRect().width || 300) + 30;
    const upd = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      if (prev) prev.disabled = rail.scrollLeft < 8;
      if (next) next.disabled = rail.scrollLeft > max - 8;
      if (bar) {
        const w = Math.max(0.12, rail.clientWidth / rail.scrollWidth);
        bar.style.setProperty("--w", `${w * 100}%`);
        bar.style.setProperty("--p", `${(max ? rail.scrollLeft / max : 0) * (1 / w - 1) * 100}%`);
      }
    };
    prev && prev.addEventListener("click", () => rail.scrollBy({ left: -step(), behavior: reduce ? "auto" : "smooth" }));
    next && next.addEventListener("click", () => rail.scrollBy({ left: step(), behavior: reduce ? "auto" : "smooth" }));
    rail.addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true });
    addEventListener("resize", upd); upd();
  });

  /* ---------- 05: pinned horizontal textures ------------------------------- */
  const tex = $(".textures");
  if (tex) {
    const pin = $(".textures__pin", tex), track = $(".textures__track", tex), bar = $(".textures__bar i", tex);
    const desktop = matchMedia("(min-width: 761px)");
    let dist = 0;
    const setup = () => {
      const pinned = desktop.matches && !reduce;
      tex.classList.toggle("textures--static", !pinned);
      if (!pinned) { pin.style.height = ""; track.style.transform = ""; return; }
      dist = Math.max(0, track.scrollWidth - innerWidth);
      pin.style.height = `${innerHeight + dist}px`;
      run();
    };
    const run = () => {
      if (tex.classList.contains("textures--static")) return;
      const r = pin.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
      bar && bar.style.setProperty("--p", p.toFixed(4));
    };
    let raf = 0;
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; run(); }); }, { passive: true });
    addEventListener("resize", setup);
    addEventListener("load", setup);
    setup();
    if (!desktop.matches || reduce) {
      const t = track;
      t.addEventListener("scroll", () => { const m = t.scrollWidth - t.clientWidth; bar && bar.style.setProperty("--p", m ? (t.scrollLeft / m).toFixed(4) : 0); }, { passive: true });
    }
  }

  /* ---------- 06: occasions tabs -------------------------------------------- */
  $$("[data-tabs]").forEach((wrap) => {
    const tabs = $$('[role="tab"]', wrap), panels = $$('[role="tabpanel"]', wrap);
    const select = (i, focus) => {
      tabs.forEach((t, j) => { t.setAttribute("aria-selected", j === i); t.tabIndex = j === i ? 0 : -1; });
      panels.forEach((p, j) => { p.classList.toggle("is-active", j === i); p.setAttribute("aria-hidden", j !== i); });
      if (focus) tabs[i].focus();
      const sel = $("[data-occasion-field]", wrap); if (sel) sel.value = tabs[i].dataset.label;
      $$("[data-occasion-link]", wrap).forEach((a) => { const u = new URL(a.href, location.href); u.searchParams.set("occasion", tabs[i].dataset.label); a.href = u.pathname + u.search + u.hash; });
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(i));
      if (matchMedia("(hover: hover)").matches) t.addEventListener("pointerenter", () => select(i));
      t.addEventListener("keydown", (e) => {
        const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); select((i + k + tabs.length) % tabs.length, true); }
        if (e.key === "Home") { e.preventDefault(); select(0, true); }
        if (e.key === "End") { e.preventDefault(); select(tabs.length - 1, true); }
      });
    });
    select(0);
  });

  /* ======================================================================== */
  /* ORDER BAG                                                                */
  /* ======================================================================== */
  const CATALOG = (() => { try { return JSON.parse($("#catalog")?.textContent || "{}"); } catch { return {}; } })();
  const KEY = "lareen-bag-v1";
  let bag = store.get(KEY, []).filter((l) => l && l.id && l.qty > 0);
  const save = () => { store.set(KEY, bag); render(); };
  const count = () => bag.reduce((n, l) => n + l.qty, 0);
  const fmtAED = (n) => `${new Intl.NumberFormat("en-AE", { maximumFractionDigits: 2 }).format(n)} AED`;
  const linePrice = (l) => (typeof l.price === "number" ? l.price * l.qty : null);

  function add(item) {
    const key = `${item.id}|${item.option || ""}`;
    const found = bag.find((l) => l.key === key);
    if (found) found.qty = Math.min(99, found.qty + (item.qty || 1));
    else bag.push({ key, qty: 1, ...item, qty: item.qty || 1 });
    save();
    const c = $(".bag-count"); if (c) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
    toast(`${item.name}${item.option ? ` · ${item.option}` : ""} added to your order`);
    track("add_to_order", { item_id: item.id, item_name: item.name, variant: item.option });
  }

  const lineHTML = (l, i, editable = true) => `
    <div class="line-item">
      <div class="line-item__img${l.cutout ? " is-cutout" : ""}">${l.img ? `<img src="${esc(l.img)}" alt="" loading="lazy">` : ""}</div>
      <div>
        <h3>${esc(l.name)}</h3>
        <p>${[l.option, l.note].filter(Boolean).map(esc).join(" · ")}</p>
        <p>${linePrice(l) != null ? fmtAED(linePrice(l)) : "Price confirmed with your order"}</p>
        ${editable ? `<div class="qty"><button type="button" data-q="-1" data-i="${i}" aria-label="One fewer">−</button><input type="number" min="1" max="99" value="${l.qty}" data-i="${i}" aria-label="Quantity of ${esc(l.name)}"><button type="button" data-q="1" data-i="${i}" aria-label="One more">+</button></div>` : `<p>× ${l.qty}</p>`}
      </div>
      ${editable ? `<button class="line-item__rm" type="button" data-rm="${i}">Remove</button>` : ""}
    </div>`;

  function render() {
    const n = count();
    $$(".bag-count").forEach((c) => { c.textContent = n; c.classList.toggle("has-items", n > 0); });
    $$("[data-bag-items]").forEach((box) => {
      box.innerHTML = bag.length
        ? bag.map((l, i) => lineHTML(l, i, box.dataset.bagItems !== "readonly")).join("")
        : `<div class="bag__empty"><p>Your order is waiting for its first sweet.</p><a class="link" href="${link("/collections/")}">Explore the collection</a></div>`;
    });
    $$("[data-bag-has]").forEach((el) => (el.hidden = !bag.length));
    $$("[data-bag-none]").forEach((el) => (el.hidden = !!bag.length));
    const total = bag.every((l) => typeof l.price === "number") && bag.length ? bag.reduce((s, l) => s + linePrice(l), 0) : null;
    $$("[data-bag-total]").forEach((el) => (el.textContent = total != null ? fmtAED(total) : "Confirmed by our team"));
  }
  d.addEventListener("click", (e) => {
    const q = e.target.closest("[data-q]");
    if (q) { const l = bag[+q.dataset.i]; if (l) { l.qty = Math.max(0, Math.min(99, l.qty + +q.dataset.q)); if (!l.qty) bag.splice(+q.dataset.i, 1); save(); } return; }
    const rm = e.target.closest("[data-rm]");
    if (rm) { bag.splice(+rm.dataset.rm, 1); save(); }
  });
  d.addEventListener("change", (e) => {
    const inp = e.target.closest("[data-bag-items] input[data-i]");
    if (inp) { const l = bag[+inp.dataset.i]; if (l) { l.qty = Math.max(1, Math.min(99, parseInt(inp.value, 10) || 1)); save(); } }
  });

  // bag drawer
  const bagEl = $("#bag"), scrim = $(".scrim");
  let lastFocus = null;
  const openBag = (open) => {
    if (!bagEl) return;
    if (open) lastFocus = d.activeElement;
    bagEl.classList.toggle("is-open", open); scrim.classList.toggle("is-on", open);
    bagEl.toggleAttribute("inert", !open); bagEl.setAttribute("aria-hidden", !open);
    body.style.overflow = open ? "hidden" : "";
    if (open) setTimeout(() => $(".bag__head button", bagEl)?.focus(), 50); else lastFocus && lastFocus.focus && lastFocus.focus();
  };
  if (bagEl) bagEl.setAttribute("inert", "");
  $$("[data-open-bag]").forEach((b) => b.addEventListener("click", (e) => { if (onPage("order")) return; e.preventDefault(); openBag(true); }));
  $$("[data-close-bag]").forEach((b) => b.addEventListener("click", () => openBag(false)));
  scrim && scrim.addEventListener("click", () => { openBag(false); });
  d.addEventListener("keydown", (e) => { if (e.key === "Escape") { openBag(false); closeSearch(); if (root.classList.contains("menu-open")) setMenu(false); } });

  // add-to-order forms & buttons
  d.addEventListener("submit", (e) => {
    const f = e.target.closest("form[data-add]");
    if (!f) return;
    e.preventDefault();
    const p = CATALOG[f.dataset.add];
    if (!p) return;
    const opt = f.querySelector('[name="option"]:checked')?.value || p.options?.[0]?.label || "";
    const qty = Math.max(1, Math.min(99, parseInt(f.querySelector('[name="quantity"]')?.value, 10) || 1));
    const o = (p.options || []).find((x) => x.label === opt);
    add({ id: p.id, name: p.name, option: opt, qty, price: o && typeof o.price === "number" ? o.price : null, img: asset(p.img), url: p.url, cutout: p.cutout });
  });
  d.addEventListener("click", (e) => {
    const b = e.target.closest("[data-quick-add]");
    if (!b) return;
    const p = CATALOG[b.dataset.quickAdd];
    if (!p) return;
    const o = p.options?.[0];
    add({ id: p.id, name: p.name, option: b.dataset.option || o?.label || "", price: o && typeof o.price === "number" ? o.price : null, img: asset(p.img), url: p.url, cutout: p.cutout, note: b.dataset.note || "" });
  });
  // quantity steppers in product forms
  d.addEventListener("click", (e) => {
    const s = e.target.closest("[data-step]");
    if (!s) return;
    const inp = s.parentElement.querySelector("input");
    inp.value = Math.max(1, Math.min(99, (parseInt(inp.value, 10) || 1) + (s.dataset.step === "up" ? 1 : -1)));
  });

  /* ---------- toast --------------------------------------------------------- */
  const toastEl = $(".toast");
  let tT;
  function toast(msg) {
    if (!toastEl) return;
    $("span", toastEl).textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(tT); tT = setTimeout(() => toastEl.classList.remove("is-on"), 4200);
  }
  toastEl && $("button", toastEl).addEventListener("click", () => { toastEl.classList.remove("is-on"); if (onPage("order")) return; openBag(true); });

  /* ---------- order page: send via WhatsApp / email / phone ---------------- */
  const orderForm = $("form[data-order]");
  if (orderForm) {
    const params = new URLSearchParams(location.search);
    const occ = params.get("occasion");
    if (occ && orderForm.occasion) orderForm.occasion.value = occ;
    const mode = () => orderForm.querySelector('[name="fulfilment"]:checked')?.value;
    const syncMode = () => $$("[data-when]", orderForm).forEach((el) => (el.hidden = el.dataset.when !== mode()));
    orderForm.addEventListener("change", syncMode); syncMode();
    const min = new Date(); min.setDate(min.getDate()); const iso = min.toISOString().slice(0, 10);
    if (orderForm.date) orderForm.date.min = iso;

    orderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const via = e.submitter?.value || "whatsapp";
      const status = $("[data-order-status]");
      if (orderForm.website?.value) return; // honeypot
      if (!bag.length && !orderForm.details?.value.trim()) { status.hidden = false; status.textContent = "Add something to your order, or describe what you would like in the notes."; status.focus(); return; }
      if (!orderForm.reportValidity()) return;
      const f = Object.fromEntries(new FormData(orderForm));
      const lines = bag.map((l) => `• ${l.qty} × ${l.name}${l.option ? ` (${l.option})` : ""}${l.note ? ` — ${l.note}` : ""}`);
      const msg = [
        "Hello LaReen Sweets, I would like to place an order:",
        "",
        ...(lines.length ? lines : ["(see notes)"]),
        "",
        `Name: ${f.name}`,
        `Phone: ${f.phone}`,
        f.occasion ? `Occasion: ${f.occasion}` : "",
        f.fulfilment === "delivery" ? `Delivery to: ${f.address || "—"}, Sharjah` : "Pickup from the shop on Jamal Abdul Nasser Street",
        f.date ? `Date: ${f.date}${f.time ? `, ${f.time}` : ""}` : "",
        f.details ? `Notes: ${f.details}` : "",
        "",
        "Please confirm the price and timing. Thank you!",
      ].filter((x, i, a) => x !== "" || (a[i - 1] !== "" && i)).join("\n");
      track("order_request", { via, items: bag.length });
      if (via === "email") {
        location.href = `mailto:${CFG.email}?subject=${encodeURIComponent(`Order request — ${f.name}`)}&body=${encodeURIComponent(msg)}`;
      } else if (via === "whatsapp" && CFG.whatsapp) {
        window.open(`https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
      } else {
        try { navigator.clipboard && navigator.clipboard.writeText(msg); } catch {}
        location.href = `tel:${CFG.phone}`;
      }
      status.hidden = false;
      status.innerHTML = via === "email"
        ? "Your email app has opened with the order filled in — press send, and we will reply to confirm the price and timing."
        : via === "whatsapp" && CFG.whatsapp
          ? "WhatsApp has opened with your order — press send, and we will confirm the price and timing."
          : `Calling the shop on ${esc(CFG.phoneDisplay)}. We copied your order so you can read it out or paste it.`;
      status.focus();
    });
  }

  /* ---------- contact form: posts to the existing handler ----------------- */
  const cf = $("form[data-contact]");
  if (cf) {
    cf.addEventListener("submit", (e) => {
      if (cf.website?.value) { e.preventDefault(); return; }
      if (!cf.reportValidity()) { e.preventDefault(); return; }
      track("contact_submit");
    });
  }

  /* ---------- cake gallery filters ----------------------------------------- */
  $$("[data-filter-group]").forEach((g) => {
    const btns = $$("button[data-filter]", g), items = $$(g.dataset.filterGroup);
    const apply = (v) => {
      btns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.filter === v));
      items.forEach((it) => (it.hidden = v !== "all" && it.dataset.cat !== v));
      const c = $("[data-filter-count]"); if (c) c.textContent = items.filter((i) => !i.hidden).length;
    };
    btns.forEach((b) => b.addEventListener("click", () => { apply(b.dataset.filter); history.replaceState(null, "", b.dataset.filter === "all" ? location.pathname : `#${b.dataset.filter}`); }));
    const h = location.hash.slice(1); apply(btns.some((b) => b.dataset.filter === h) ? h : "all");
  });

  /* ---------- search -------------------------------------------------------- */
  const search = $("#search"), sInput = search && $("input", search), sOut = search && $(".search__results", search);
  let INDEX = null;
  const loadIndex = async () => { if (INDEX) return INDEX; try { INDEX = await (await fetch(asset("/search-index.json"))).json(); } catch { INDEX = []; } return INDEX; };
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ’'`]/g, "").replace(/[^a-z0-9؀-ۿ ]+/g, " ");
  function openSearch() {
    if (!search) return;
    search.classList.add("is-open"); search.removeAttribute("inert"); body.style.overflow = "hidden";
    loadIndex(); setTimeout(() => sInput.focus(), 60);
  }
  function closeSearch() {
    if (!search || !search.classList.contains("is-open")) return;
    search.classList.remove("is-open"); search.setAttribute("inert", ""); body.style.overflow = "";
  }
  async function runSearch(q) {
    const idx = await loadIndex();
    const terms = norm(q).split(/\s+/).filter(Boolean);
    if (!terms.length) { sOut.innerHTML = ""; return; }
    const hits = idx.map((it) => {
      const hay = norm(`${it.t} ${it.k || ""} ${it.ar || ""}`);
      const s = terms.reduce((a, t) => a + (hay.includes(t) ? (norm(it.t).includes(t) ? 3 : 1) : -99), 0);
      return [s, it];
    }).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).slice(0, 12);
    sOut.innerHTML = hits.length
      ? hits.map(([, it]) => `<a href="${link(it.u)}">${it.i ? `<img src="${asset(it.i)}" alt="" loading="lazy"${it.c ? ' style="object-fit:contain"' : ""}>` : "<span></span>"}<span><b>${esc(it.t)}</b><small>${esc(it.s || "")}</small></span>${it.ar ? `<span class="ar">${esc(it.ar)}</span>` : "<span></span>"}</a>`).join("")
      : `<p class="muted">Nothing found for “${esc(q)}”. Try “baklava”, “wedding” or a cake number like “LS 600” — or <a class="link" href="/contact/">ask us</a>.</p>`;
    track("search", { search_term: q });
  }
  if (search) {
    search.setAttribute("inert", "");
    $$("[data-open-search]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); openSearch(); }));
    $(".search__close", search).addEventListener("click", closeSearch);
    let t; sInput.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => runSearch(sInput.value), 120); });
    $$("[data-suggest]", search).forEach((b) => b.addEventListener("click", () => { sInput.value = b.textContent; runSearch(b.textContent); sInput.focus(); }));
    d.addEventListener("keydown", (e) => { if ((e.key === "/" && !/input|textarea|select/i.test(d.activeElement.tagName)) || ((e.metaKey || e.ctrlKey) && e.key === "k")) { e.preventDefault(); openSearch(); } });
    const q = new URLSearchParams(location.search).get("q");
    if (onPage("search") && q) { openSearch(); sInput.value = q; runSearch(q); }
  }

  /* ---------- CTA tracking --------------------------------------------------- */
  d.addEventListener("click", (e) => { const a = e.target.closest("[data-track]"); if (a) track(a.dataset.track, { label: a.dataset.label || a.textContent.trim().slice(0, 60) }); });

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  render();
})();
