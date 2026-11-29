/* Granny's Waffles: interactions & motion.
   Everything on the page is readable without this file; it only adds motion and conveniences. */
(function () {
  "use strict";

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- year ---------------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------------- open now (Dubai time) ----------------
     Sun–Wed 9 am–12 am, Thu–Sat 9 am–1 am (as published by Granny's). */
  function dubaiNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Dubai", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23"
      }).formatToParts(new Date());
      var get = function (t) { var p = parts.find(function (x) { return x.type === t; }); return p ? p.value : ""; };
      var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      return { day: days.indexOf(get("weekday")), mins: (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10) };
    } catch (e) { return null; }
  }
  function lateNight(day) { return day >= 4; } // Thu, Fri, Sat close at 1 am
  function openState() {
    var n = dubaiNow();
    if (!n || n.day < 0) return null;
    var prev = (n.day + 6) % 7;
    if (n.mins >= 9 * 60) return { open: true, closes: lateNight(n.day) ? "1 am" : "12 am", day: n.day };
    if (n.mins < 60 && lateNight(prev)) return { open: true, closes: "1 am", day: prev };
    return { open: false, day: n.mins < 60 ? prev : n.day };
  }
  function paintStatus() {
    var s = openState();
    if (!s) return;
    $$("[data-open-status]").forEach(function (el) {
      el.textContent = s.open ? "Open now" : "Opens 9 am";
      el.classList.toggle("is-open", s.open);
    });
    $$("[data-open-status-long]").forEach(function (el) {
      el.textContent = s.open ? "Open now, until " + s.closes + " Dubai time" : "Closed right now. We open at 9 am Dubai time.";
      el.classList.toggle("is-open", s.open);
    });
    $$(".hours tr").forEach(function (tr) {
      var days = (tr.getAttribute("data-days") || "").split(",").map(Number);
      tr.classList.toggle("is-today", days.indexOf(s.day) !== -1);
    });
  }
  paintStatus();
  setInterval(paintStatus, 60 * 1000);

  /* ---------------- nav ---------------- */
  var nav = $("#nav");
  var lastY = 0;
  function onScrollNav() {
    var y = window.scrollY || window.pageYOffset;
    nav.classList.toggle("is-scrolled", y > 40);
    var drawerOpen = !$("#drawer").hidden;
    nav.classList.toggle("is-hidden", !drawerOpen && y > window.innerHeight * 0.9 && y > lastY + 4);
    if (y < lastY - 4) nav.classList.remove("is-hidden");
    lastY = y;
  }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* ---------------- drawer ---------------- */
  var burger = $(".nav__burger");
  var drawer = $("#drawer");
  function setDrawer(open) {
    drawer.hidden = !open;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
    if (lenis) { open ? lenis.stop() : lenis.start(); }
    nav.classList.toggle("is-scrolled", open || window.scrollY > 40);
  }
  burger.addEventListener("click", function () { setDrawer(drawer.hidden); });
  $$("a", drawer).forEach(function (a) { a.addEventListener("click", function () { setDrawer(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !drawer.hidden) { setDrawer(false); burger.focus(); } });

  /* ---------------- menu tabs ---------------- */
  var tabs = $$("[data-tab]");
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
  function selectTab(name, focus) {
    tabs.forEach(function (t, i) {
      var on = t.getAttribute("data-tab") === name;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
      if (on && focus) t.focus();
      if (on) {
        var bar = t.parentElement, l = t.offsetLeft - bar.offsetLeft;
        if (l < bar.scrollLeft || l + t.offsetWidth > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = l - 16;
      }
    });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  if (tabs.length) {
    selectTab("waffles");
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { selectTab(t.getAttribute("data-tab")); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, j = null;
        if (k === "ArrowRight") j = (i + 1) % tabs.length;
        if (k === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
        if (k === "Home") j = 0;
        if (k === "End") j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); selectTab(tabs[j].getAttribute("data-tab"), true); }
      });
    });
    $$("[data-tab-link]").forEach(function (a) {
      a.addEventListener("click", function () { selectTab(a.getAttribute("data-tab-link")); });
    });
  }

  /* ---------------- copy phone ---------------- */
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var done = function () { var o = btn.textContent; btn.textContent = "Copied"; setTimeout(function () { btn.textContent = o; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { selectPhone(); });
      } else { selectPhone(); }
    });
  });
  function selectPhone() {
    var el = $(".fact__phone"); if (!el) return;
    var r = document.createRange(); r.selectNodeContents(el);
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  }

  /* ---------------- story steps (works with or without GSAP) ---------------- */
  var figs = $$("[data-step-fig]");
  var counter = $("[data-step-num]");
  if (figs.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var idx = en.target.getAttribute("data-step");
        figs.forEach(function (f) { f.classList.toggle("is-active", f.getAttribute("data-step-fig") === idx); });
        if (counter) counter.textContent = "0" + (Number(idx) + 1);
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    $$("[data-step]").forEach(function (s) { io.observe(s); });
  }

  /* ---------------- custom cursor (desktop only) ---------------- */
  if (finePointer && !reduceMotion) {
    var cur = $(".cursor");
    var label = $(".cursor__label");
    doc.classList.add("has-cursor");
    var cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener("mousemove", function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    document.addEventListener("mouseleave", function () { cur.classList.add("is-hidden"); });
    document.addEventListener("mouseenter", function () { cur.classList.remove("is-hidden"); });
    (function loop() {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      cur.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseover", function (e) {
      var view = e.target.closest(".tile, .detail, .sig-split__img");
      var link = e.target.closest("a, button");
      cur.classList.toggle("is-view", !!view);
      cur.classList.toggle("is-link", !view && !!link);
      label.textContent = view ? (view.classList.contains("detail") ? "Look" : "View") : "";
    });
  }

  /* ---------------- motion (GSAP + Lenis) ---------------- */
  var lenis = null;

  function initMotion() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST || reduceMotion) return;
    gsap.registerPlugin(ST);
    doc.classList.add("motion");

    // smooth scroll
    if (window.Lenis) {
      lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
      lenis.on("scroll", ST.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    // in-page anchors through Lenis
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { offset: id === "#top" ? 0 : -70, duration: 1.4 });
        else target.scrollIntoView({ behavior: "smooth" });
        if (history.replaceState) history.replaceState(null, "", id);
      });
    });

    // ---- hero entrance
    var heroTl = gsap.timeline({ defaults: { ease: "expo.out" } });
    heroTl
      .fromTo("[data-hero-media]", { scale: 1.14 }, { scale: 1, duration: 2.6, ease: "power3.out" }, 0)
      .from("[data-hero-line]", { yPercent: 110, duration: 1.4, stagger: 0.09 }, 0.15)
      .from("[data-hero-item]", { y: 24, opacity: 0, duration: 1.2, stagger: 0.08 }, 0.55)
      .from(".lens", { scale: 0.6, opacity: 0, duration: 1.4, stagger: 0.15 }, 0.9)
      .from(".badge, .scroll-cue", { opacity: 0, duration: 1 }, 1.1);

    // gentle floating ingredients
    $$("[data-float]").forEach(function (el, i) {
      gsap.to(el, { y: i ? 14 : -16, rotation: i ? -3 : 3, duration: 3.4 + i, ease: "sine.inOut", yoyo: true, repeat: -1 });
    });
    // hero drifts as you leave
    gsap.to(".hero__content", { yPercent: -18, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to("[data-hero-media]", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    // ---- split headings into words that rise from a mask
    $$("[data-split]").forEach(function (h) {
      splitWords(h);
      gsap.from($$(".w > span", h), {
        yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.045,
        scrollTrigger: { trigger: h, start: "top 86%", once: true }
      });
    });

    // ---- simple reveals
    $$("[data-reveal]").forEach(function (el) {
      gsap.from(el, { y: 28, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
    });

    // ---- image clip reveals
    $$("[data-clip]").forEach(function (fig) {
      var img = $("img", fig);
      var endScale = img && img.hasAttribute("data-parallax") ? 1.1 : 1;
      var tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: "top 88%", once: true } });
      tl.fromTo(fig, { clipPath: "inset(14% 0% 14% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.out" }, 0);
      if (img) tl.fromTo(img, { scale: endScale + 0.18 }, { scale: endScale, duration: 1.8, ease: "expo.out" }, 0);
    });

    // ---- parallax
    $$("[data-parallax]").forEach(function (img) {
      var amt = parseFloat(img.getAttribute("data-parallax")) || 6;
      gsap.fromTo(img, { yPercent: -amt }, { yPercent: amt, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // ---- chocolate moment: the frame opens to full bleed as the pour arrives
    gsap.timeline({ scrollTrigger: { trigger: "[data-choc-stage]", start: "top 95%", end: "top 5%", scrub: 0.6 } })
      .fromTo("[data-choc-frame]", { clipPath: "inset(10% 14% 18% 14% round 6px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none" }, 0)
      .fromTo("[data-choc-img]", { scale: 1.35 }, { scale: 1.04, ease: "none" }, 0);
    gsap.to("[data-choc-img]", { yPercent: 6, ease: "none", scrollTrigger: { trigger: "[data-choc-stage]", start: "top top", end: "bottom top", scrub: true } });
    gsap.from("[data-choc-text]", { y: 40, opacity: 0, duration: 1.3, ease: "expo.out", stagger: 0.12, scrollTrigger: { trigger: "[data-choc-stage]", start: "top 25%", once: true } });

    // ---- horizontal details on wide screens; native swipe on small ones
    var mm = gsap.matchMedia();
    mm.add("(min-width: 960px)", function () {
      var pin = $("[data-hscroll]");
      var track = $("[data-hscroll-track]");
      var vp = $(".details__viewport");
      vp.style.overflow = "visible";
      var dist = function () { return Math.max(0, track.scrollWidth - vp.clientWidth + 40); };
      var tw = gsap.to(track, {
        x: function () { return -dist(); }, ease: "none",
        scrollTrigger: { trigger: pin, start: "top top", end: function () { return "+=" + dist(); }, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 }
      });
      return function () { vp.style.overflow = ""; tw.kill(); gsap.set(track, { x: 0 }); };
    });

    // ---- finale
    gsap.fromTo("[data-finale-img]", { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".finale", start: "top bottom", end: "bottom bottom", scrub: true } });
    gsap.from(".footer__word", { yPercent: 40, opacity: 0, ease: "none", scrollTrigger: { trigger: ".footer", start: "top 90%", end: "bottom bottom", scrub: true } });

    window.addEventListener("load", function () { ST.refresh(); });
  }

  function splitWords(el) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "w";
            var inner = document.createElement("span"); inner.textContent = part;
            w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && !child.classList.contains("w")) {
          walk(child);
        }
      });
    };
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    walk(el);
    $$(".w", el).forEach(function (w) { w.setAttribute("aria-hidden", "true"); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initMotion);
  else initMotion();
})();
