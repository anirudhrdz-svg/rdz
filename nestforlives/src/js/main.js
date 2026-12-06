/* Nest for Lives — progressive enhancement. No libraries. Everything works without this file
   except form submission (WordPress needs a fresh security token, fetched here). */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const N = window.NEST || {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- analytics: one small event layer, no duplicate tags ---------- */
  window.dataLayer = window.dataLayer || [];
  const track = (event, params = {}) => {
    const data = { event, page_path: location.pathname, ...params };
    window.dataLayer.push(data);
    if (typeof window.gtag === "function" && !N.gtm) window.gtag("event", event, params);
  };
  if (N.gtm) {
    const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtm.js?id=" + N.gtm;
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" }); document.head.appendChild(s);
  } else if (N.ga4) {
    const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + N.ga4; document.head.appendChild(s);
    window.gtag = function () { window.dataLayer.push(arguments); }; window.gtag("js", new Date()); window.gtag("config", N.ga4);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-track]");
    if (a) track(a.dataset.track, { cta: a.dataset.label || a.textContent.trim().slice(0, 60), link_url: a.getAttribute("href") || "" });
    const j = e.target.closest(".jcard a");
    if (j) track("journal_click", { link_url: j.getAttribute("href") });
  });
  if (document.body.classList.contains("is-pdp")) track("view_item", { item_id: "hipseat", item_name: "The Nest Hip Seat", item_status: "prelaunch" });

  /* ---------- header: solid after scroll, hides on scroll down ---------- */
  const header = $("[data-header]");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle("is-solid", y > 40);
    header.classList.toggle("is-hidden", y > 400 && y > lastY + 4 && !header.contains(document.activeElement));
    if (y < lastY - 4 || y < 400) header.classList.remove("is-hidden");
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* desktop dropdown: hover works in CSS; the toggle button serves keyboard + touch */
  $$(".has-menu").forEach((li) => {
    const b = $(".sub-toggle", li);
    b.addEventListener("click", () => { const o = !li.classList.contains("open"); li.classList.toggle("open", o); b.setAttribute("aria-expanded", o); });
    li.addEventListener("keydown", (e) => { if (e.key === "Escape") { li.classList.remove("open"); b.setAttribute("aria-expanded", false); b.focus(); } });
    document.addEventListener("click", (e) => { if (!li.contains(e.target)) { li.classList.remove("open"); b.setAttribute("aria-expanded", false); } });
  });

  /* mobile menu (native <dialog>: focus trap + Esc for free) */
  const menu = $("#menu"), openBtn = $("[data-menu-open]");
  if (menu && openBtn) {
    openBtn.addEventListener("click", () => { menu.showModal(); openBtn.setAttribute("aria-expanded", "true"); document.documentElement.style.overflow = "hidden"; });
    menu.addEventListener("close", () => { openBtn.setAttribute("aria-expanded", "false"); document.documentElement.style.overflow = ""; });
    $("[data-menu-close]", menu).addEventListener("click", () => menu.close());
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.close(); });
  }

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  $$("[data-reveal]").forEach((el) => io.observe(el));

  /* ---------- scroll-linked: golden thread, parallax, horizontal chapters ---------- */
  const threads = $$(".thread path");
  const parallax = $$("[data-parallax]");
  const ways = $("[data-ways]"), wtrack = $("[data-ways-track]");
  let horizontal = false;
  const setupWays = () => {
    if (!ways || !wtrack) return;
    horizontal = !reduce.matches && innerWidth > 960;
    ways.classList.toggle("is-horizontal", horizontal);
    wtrack.style.transform = "";
    if (horizontal) {
      const dist = wtrack.scrollWidth - innerWidth;
      ways.style.setProperty("--ways-h", `${innerHeight + dist}px`);
      ways.dataset.dist = dist;
    }
  };
  const progress = (el, start = 1, end = 0) => {
    const r = el.getBoundingClientRect(), vh = innerHeight;
    return Math.min(1, Math.max(0, (vh * start - r.top) / (r.height + vh * (start - end))));
  };
  let ticking = false;
  const frame = () => {
    ticking = false;
    if (reduce.matches) return;
    threads.forEach((p) => {
      const host = p.closest("section, .finale-in") || p.parentNode;
      const t = Math.min(1, progress(host, 0.95, 0.3) * 1.35);
      p.style.setProperty("--draw", (1 - t).toFixed(4));
    });
    parallax.forEach((el) => {
      const r = el.getBoundingClientRect();
      const off = (r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.parallax);
      el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
    });
    if (horizontal) {
      const r = ways.getBoundingClientRect();
      const dist = +ways.dataset.dist || 0;
      const t = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      wtrack.style.transform = `translate3d(${(-dist * t).toFixed(1)}px, 0, 0)`;
    }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  setupWays(); frame();
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { setupWays(); req(); });
  reduce.addEventListener?.("change", () => { setupWays(); threads.forEach((p) => p.style.removeProperty("--draw")); });
  /* keyboard users tabbing into a chapter: bring it into view */
  wtrack?.addEventListener("focusin", (e) => {
    if (!horizontal) return;
    const ch = e.target.closest(".chapter"); if (!ch) return;
    const idx = [...wtrack.children].filter((c) => c.classList.contains("chapter")).indexOf(ch);
    const n = wtrack.querySelectorAll(".chapter").length;
    const top = ways.offsetTop + (ways.offsetHeight - innerHeight) * (idx / Math.max(1, n - 1));
    scrollTo({ top, behavior: "instant" });
  });

  /* ---------- hero film: only on capable connections, pausable (WCAG 2.2.2) ---------- */
  const video = $("[data-hero-video]"), toggle = $("[data-video-toggle]");
  if (video) {
    const conn = navigator.connection || {};
    const ok = !reduce.matches && !conn.saveData && !/(^|-)2g$/.test(conn.effectiveType || "");
    const pausedByUser = () => sessionStorage.getItem("nest-film") === "off";
    const play = () => { video.play().then(() => video.classList.add("is-playing")).catch(() => {}); };
    if (ok) {
      const start = () => { if (pausedByUser()) { toggle?.setAttribute("aria-pressed", "true"); return; } video.preload = "auto"; video.load(); video.addEventListener("canplay", play, { once: true }); };
      "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 1200);
      new IntersectionObserver(([en]) => { if (!video.classList.contains("is-playing") && !en.isIntersecting) return; en.isIntersecting && !pausedByUser() ? video.play().catch(() => {}) : video.pause(); }).observe(video);
    } else if (toggle) toggle.hidden = true;
    toggle?.addEventListener("click", () => {
      const off = toggle.getAttribute("aria-pressed") !== "true";
      toggle.setAttribute("aria-pressed", off);
      $(".sr", toggle).textContent = off ? "Play the background film" : "Pause the background film";
      sessionStorage.setItem("nest-film", off ? "off" : "on");
      if (off) video.pause(); else { if (!video.currentSrc) { video.preload = "auto"; video.load(); } play(); }
    });
  }

  /* ---------- accordions: one open at a time per group ---------- */
  $$(".acc").forEach((acc) => acc.addEventListener("toggle", (e) => {
    if (e.target.open) { $$("details[open]", acc).forEach((d) => d !== e.target && (d.open = false)); track("faq_open", { question: $("summary", e.target).textContent.trim().slice(0, 80) }); }
  }, true));

  /* ---------- journal filter ---------- */
  const chips = $$("[data-filter]");
  chips.forEach((c) => c.addEventListener("click", () => {
    chips.forEach((x) => x.setAttribute("aria-pressed", x === c));
    $$("[data-jlist] .jcard").forEach((card) => { card.hidden = !!c.dataset.filter && card.dataset.cat !== c.dataset.filter; });
  }));

  /* ---------- reading depth (journal + guide) ---------- */
  const article = $("[data-read-depth]") || $(".guide-body");
  if (article) {
    const marks = [25, 50, 75, 100], sent = new Set();
    addEventListener("scroll", () => {
      const r = article.getBoundingClientRect();
      const pct = Math.round(Math.min(1, Math.max(0, (innerHeight - r.top) / r.height)) * 100);
      marks.forEach((m) => { if (pct >= m && !sent.has(m)) { sent.add(m); track("read_depth", { percent: m }); } });
    }, { passive: true });
  }

  /* ---------- product gallery + hotspots + sticky CTA ---------- */
  const stage = $("[data-gallery-stage]");
  if (stage) {
    const thumbs = $$("[data-goto]");
    const go = (i) => { stage.scrollTo({ left: stage.clientWidth * i, behavior: reduce.matches ? "instant" : "smooth" }); };
    thumbs.forEach((t) => t.addEventListener("click", () => { go(+t.dataset.goto); track("gallery_select", { index: +t.dataset.goto }); }));
    stage.addEventListener("scroll", () => {
      const i = Math.round(stage.scrollLeft / stage.clientWidth);
      thumbs.forEach((t, j) => t.setAttribute("aria-current", j === i));
    }, { passive: true });
    stage.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const i = Math.round(stage.scrollLeft / stage.clientWidth) + (e.key === "ArrowRight" ? 1 : -1);
      go(Math.max(0, Math.min(thumbs.length - 1, i)));
    });
  }
  $$("[data-spot]").forEach((b) => b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") !== "true";
    $$("[data-spot]").forEach((x) => { x.setAttribute("aria-expanded", "false"); $("#" + x.getAttribute("aria-controls")).hidden = true; });
    b.setAttribute("aria-expanded", open); $("#" + b.getAttribute("aria-controls")).hidden = !open;
    if (open) track("hotspot_open", { feature: $(".sr", b).textContent });
  }));
  const sticky = $("[data-sticky-cta]"), buy = $("#buy"), wl = $("#hip-waitlist");
  if (sticky && buy) {
    sticky.hidden = false;
    let buyOut = false, wlIn = false;
    const upd = () => sticky.classList.toggle("is-on", buyOut && !wlIn && innerWidth < 961);
    new IntersectionObserver(([en]) => { buyOut = !en.isIntersecting && en.boundingClientRect.top < 0; upd(); }).observe(buy);
    if (wl) new IntersectionObserver(([en]) => { wlIn = en.isIntersecting; upd(); }).observe(wl);
    addEventListener("resize", upd);
  }

  /* ---------- carrier finder (same logic as the live site's) ---------- */
  const finder = $("[data-finder]");
  finder?.addEventListener("submit", (e) => {
    e.preventDefault();
    const age = finder.age.value, m = finder.moment.value;
    const pick = m === "shelter" ? ["The Nest Cover", "cover", "#cover"] : age === "toddler" || m === "updown" ? ["The Nest Hip Seat", "hipseat", N.base + "collection/hip-seat/"] : ["The Nest Sling", "sling", "#sling"];
    $(".finder-out", finder).innerHTML = `A design to explore: <a href="${pick[2]}">${pick[0]}</a>. It’s still in development, so join the waitlist for updates.`;
    track("finder_result", { result: pick[1] });
  });

  /* ---------- interest buttons pre-select the waitlist ---------- */
  $$("[data-interest]").forEach((b) => b.addEventListener("click", () => { const s = $("#wl-interest"); if (s) s.value = b.dataset.interest; }));
  const topic = new URLSearchParams(location.search).get("topic");
  const msg = $("#ct-message");
  if (msg && topic && !msg.value) msg.value = { story: "My family’s carrying story: ", hipseat: "A question about the Nest Hip Seat: " }[topic] || "";

  /* ---------- WordPress forms: fetch a fresh nonce, validate, submit ---------- */
  const messages = { saved: "Thank you. You’re on the list, and we’ll be in touch.", invalid: "Please check your details and consent, then try again.", slow: "Please wait a few minutes before trying again.", error: "We couldn’t save that. Please try again.", removed: "Your waitlist entry has been removed." };
  const status = new URLSearchParams(location.search).get("nh_status");
  $$("form[data-form]").forEach(async (form) => {
    const kind = form.dataset.form, btn = $("button[type=submit]", form), out = $(".form-status", form);
    $("[name=_wp_http_referer]", form).value = location.pathname;
    if (status && messages[status] && form.closest("#waitlist, .contact-form")) {
      out.textContent = messages[status]; out.classList.toggle("is-error", status !== "saved" && status !== "removed");
      if (status === "saved") track(kind === "waitlist" ? "sign_up" : "generate_lead", { method: kind });
    }
    try {
      const url = new URL(N.token, location.origin);
      url.searchParams.set("kind", kind); url.searchParams.set("_", Date.now());
      const r = await fetch(url, { cache: "no-store", credentials: "same-origin" });
      const data = r.ok ? await r.json() : {};
      if (!data.nonce) throw 0;
      $("[name=_wpnonce]", form).value = data.nonce; btn.disabled = false;
    } catch {
      out.textContent = "The form can’t connect right now. Please refresh, or message us on Instagram."; out.classList.add("is-error");
    }
    form.addEventListener("submit", (e) => {
      let first = null;
      $$("input[required], textarea[required]", form).forEach((f) => {
        const field = f.closest(".field, .check"); let err = $(".err", field);
        const bad = f.type === "checkbox" ? !f.checked : !f.value.trim() || (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
        f.setAttribute("aria-invalid", bad);
        if (bad) {
          if (!err) { err = document.createElement("p"); err.className = "err"; err.id = f.id + "-err"; field.appendChild(err); f.setAttribute("aria-describedby", err.id); }
          err.textContent = f.type === "checkbox" ? "Please tick to confirm you’d like updates." : f.type === "email" ? "Please enter a valid email address." : "This field is required.";
          first = first || f;
        } else if (err) err.remove();
      });
      if (first) { e.preventDefault(); first.focus(); return; }
      btn.disabled = true;
      track(kind === "waitlist" ? "waitlist_submit" : "contact_submit", { interest: form.interest ? form.interest.value : "" });
    });
  });
})();
