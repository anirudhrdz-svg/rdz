/* Helen & Sons concept — progressive enhancement. Every page works without this file. */
(() => {
  const STAGING = true; // preview: no network submissions, WhatsApp opens a dialog
  const WA_NUMBER = "971506335059";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const params = new URLSearchParams(location.search);

  /* ---- navigation ---- */
  const groups = $$(".nav-group");
  groups.forEach((g) => g.addEventListener("toggle", () => { if (g.open) groups.forEach((o) => o !== g && (o.open = false)); }));
  document.addEventListener("click", (e) => { if (!e.target.closest(".nav-group")) groups.forEach((g) => (g.open = false)); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = groups.find((g) => g.open);
    if (open) { open.open = false; $("summary", open).focus(); }
    if (menuBtn && menuBtn.getAttribute("aria-expanded") === "true") toggleMenu(false);
  });
  const menuBtn = $(".menu-btn"), menu = $("#mobile-menu");
  const toggleMenu = (force) => {
    const open = force ?? menuBtn.getAttribute("aria-expanded") !== "true";
    menuBtn.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
    if (!open) menuBtn.focus();
  };
  menuBtn && menuBtn.addEventListener("click", () => toggleMenu());
  menu && menu.addEventListener("click", (e) => { if (e.target.closest("a")) toggleMenu(false); });

  /* ---- staging annotations ---- */
  const noteBtn = $("[data-toggle-notes]");
  const setNotes = (on) => {
    document.body.classList.toggle("show-notes", on);
    noteBtn && (noteBtn.setAttribute("aria-pressed", String(on)), (noteBtn.textContent = on ? "Hide annotations" : "Show annotations"));
    try { localStorage.setItem("hs-notes", on ? "1" : ""); } catch (_) {}
  };
  try { if (localStorage.getItem("hs-notes") || params.has("notes")) setNotes(true); } catch (_) {}
  noteBtn && noteBtn.addEventListener("click", () => setNotes(!document.body.classList.contains("show-notes")));

  /* ---- short reveal on scroll (skipped for reduced motion) ---- */
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const els = $$(".chapter h2, .pkg, .moment, .case, .office, .story__steps > div");
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -5% 0px" });
    els.forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("reveal"); io.observe(el); } });
  }

  /* ---- WhatsApp: staging dialog instead of leaving the preview ---- */
  const dlg = $("[data-wa-dialog]");
  const waUrl = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
  function openWhatsApp(text) {
    if (!STAGING) { window.open(waUrl(text), "_blank", "noopener"); return; }
    if (!dlg || !dlg.showModal) { alert("Staging: WhatsApp disabled.\n\n" + text); return; }
    $("[data-wa-msg]", dlg).value = text;
    $("[data-wa-href]", dlg).textContent = "Live link: wa.me/" + WA_NUMBER + " (disabled in preview)";
    dlg.showModal();
  }
  dlg && $("[data-wa-copy]", dlg).addEventListener("click", (e) => {
    e.preventDefault();
    const t = $("[data-wa-msg]", dlg).value;
    try { navigator.clipboard && navigator.clipboard.writeText(t).catch(() => {}); } catch (_) {}
    e.target.textContent = "Copied";
    setTimeout(() => (e.target.textContent = "Copy message"), 1500);
  });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-wa]");
    if (!a) return;
    e.preventDefault();
    const from = a.dataset.waFrom ? $(a.dataset.waFrom) : null;
    openWhatsApp(from ? from.value : a.dataset.waText || "");
  });

  /* ---- enquiry form ---- */
  const LABELS = { start: "Start a company", expand: "Expand into the UAE", support: "Get support for my company" };
  const TOPIC_TEXT = {
    renewal: "my trade licence is coming up for renewal",
    accounting: "I need help keeping the books for my UAE company",
    formation: "I'm comparing mainland and free zone setup",
    quote: "I'd like an itemised quote for a new company",
    "market-entry": "I run a business outside the UAE and I'm looking at market entry",
  };
  const NEXT = {
    start: "We’ll suggest two or three setup routes for your activity, with first-year and renewal costs for each.",
    expand: "We’ll arrange a market-entry consultation and tell you which documents from your current company to bring.",
    support: "We’ll confirm what we need from you, such as your licence copy and issuing authority, and how long it will take.",
  };
  function waMessage(d) {
    const t = d.topic && TOPIC_TEXT[d.topic];
    let m;
    if (d.topic === "renewal") m = "Hi Helen & Sons, my trade licence is coming up for renewal. What details do you need from me?";
    else if (d.need === "expand") m = `Hi Helen & Sons, ${t || "I run a business outside the UAE and I'm looking at expanding into the UAE"}. Can we arrange a consultation?`;
    else if (d.need === "support") m = `Hi Helen & Sons, ${t || "I need support with my UAE company"}. What do you need from me?`;
    else m = `Hi Helen & Sons, ${t || "I'm planning to set up my first UAE company"}. What do you need from me to suggest a setup and first-year cost?`;
    const extra = [];
    if (d.authority) extra.push("Issuing authority: " + d.authority);
    if (d.expiry) extra.push("Expiry: " + d.expiry);
    if (d.package) extra.push("Package: " + d.package);
    if (d.message) extra.push("About me: " + d.message.slice(0, 280));
    if (d.ref) extra.push("Ref: " + d.ref);
    return [m, ...extra].join("\n");
  }

  // Preset forms from URL parameters (carried from service pages, routes and packages)
  function preset(p, scope = document) {
    $$("[data-enquiry]", scope).forEach((sec) => {
      const form = $("[data-form]", sec), f = form.elements;
      const n = p.get("need");
      if (n && LABELS[n]) { const r = $(`input[name=need][value="${n}"]`, form); if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); } }
      if (p.get("topic")) f.topic.value = p.get("topic");
      if (p.get("package")) f.package.value = p.get("package");
      const utm = [...p].filter(([k]) => /^(utm_|gclid|fbclid|ref)/.test(k)).map(([k, v]) => `${k}=${v}`).join("&");
      if (utm) f.utm.value = utm;
    });
  }
  window.hsPreset = preset;
  $$("[data-enquiry]").forEach((sec) => {
    const form = $("[data-form]", sec), success = $("[data-success]", sec);
    const f = form.elements;
    const pg = sec.closest("[data-page]");
    f.source_page.value = pg ? "/" + pg.dataset.page + "/" : location.pathname;

    const hint = () => {
      const r = $("input[name=need]:checked", form);
      if (r) $("[data-msg]", form).placeholder = r.dataset.hint;
    };
    form.addEventListener("change", (e) => {
      if (e.target.name === "need") hint();
      if (e.target.name === "method") {
        const m = e.target.value, inp = f.contact, lab = $("[data-contact-label]", form);
        lab.textContent = m === "email" ? "Email address" : m === "phone" ? "Phone number" : "WhatsApp number";
        inp.type = m === "email" ? "email" : "tel";
        inp.autocomplete = m === "email" ? "email" : "tel";
        inp.inputMode = m === "email" ? "email" : "tel";
        inp.placeholder = m === "email" ? "you@company.com" : "+971 5x xxx xxxx";
      }
    });
    hint();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const err = $("[data-error]", form);
      const problems = [];
      $$("[aria-invalid]", form).forEach((x) => x.removeAttribute("aria-invalid"));
      if (!$("input[name=need]:checked", form)) problems.push([form.querySelector("input[name=need]"), "Choose what you want to get done."]);
      if (!f.name.value.trim()) problems.push([f.name, "Add your name."]);
      const method = $("input[name=method]:checked", form).value;
      const c = f.contact.value.trim();
      if (method === "email" ? !/^\S+@\S+\.\S+$/.test(c) : c.replace(/\D/g, "").length < 7) problems.push([f.contact, method === "email" ? "Add an email address we can reply to." : "Add a phone number with country code."]);
      if (!f.message.value.trim()) problems.push([f.message, "Tell us in a line or two what you need."]);
      if (problems.length) {
        problems.forEach(([el]) => el.setAttribute("aria-invalid", "true"));
        err.hidden = false;
        err.textContent = problems.map((p) => p[1]).join(" ");
        problems[0][0].focus();
        return;
      }
      err.hidden = true;
      const need = $("input[name=need]:checked", form).value;
      const ref = "HS-WEB-" + Date.now().toString(36).toUpperCase().slice(-6);
      const d = {
        ref, need, need_label: LABELS[need], topic: f.topic.value || null, package: f.package.value || null,
        authority: sec.dataset.authority || null, expiry: sec.dataset.expiry || null,
        name: f.name.value.trim(), method, contact: c, message: f.message.value.trim(),
        source_page: f.source_page.value, utm: f.utm.value || null,
        referrer: document.referrer ? new URL(document.referrer).hostname : null,
        submitted_at: new Date().toISOString(),
      };
      $("[data-s-name]", success).textContent = d.name.split(" ")[0];
      $("[data-s-method]", success).textContent = method === "phone" ? "phone" : method === "email" ? "email" : "WhatsApp";
      $("[data-s-next]", success).textContent = NEXT[need];
      $("[data-s-ref]", success).textContent = ref;
      $("[data-s-wa]", success).value = waMessage(d);
      $("[data-s-payload]", success).textContent = "POST (disabled) → TeleCRM lead endpoint\n" + JSON.stringify(d, null, 2);
      try { const log = JSON.parse(localStorage.getItem("hs-demo-leads") || "[]"); log.push(d); localStorage.setItem("hs-demo-leads", JSON.stringify(log.slice(-20))); } catch (_) {}
      // Analytics hook (no-op in preview)
      (window.dataLayer = window.dataLayer || []).push({ event: "generate_lead_preview", lead_need: need, lead_topic: d.topic, lead_ref: ref });
      form.hidden = true;
      success.hidden = false;
      success.focus();
    });
  });

  preset(params);

  // Buttons that jump to the form with a route preselected
  $$("[data-preset-need]").forEach((b) => b.addEventListener("click", () => {
    const r = $(`input[name=need][value="${b.dataset.presetNeed}"]`);
    if (r && !$("input[name=need]:checked")) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
  }));

  /* ---- mobile dock: hide while a form or the footer is on screen ---- */
  const dock = $("[data-dock]");
  if (dock && "IntersectionObserver" in window) {
    const seen = new Set();
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => (en.isIntersecting ? seen.add(en.target) : seen.delete(en.target)));
      dock.classList.toggle("is-hidden", seen.size > 0);
    });
    $$("[data-enquiry], .footer, .hero__actions, .quote-box").forEach((el) => io.observe(el));
    // hide while typing anywhere (on-screen keyboard)
    document.addEventListener("focusin", (e) => { if (e.target.matches("input, textarea, select")) dock.classList.add("is-hidden"); });
    document.addEventListener("focusout", () => dock.classList.toggle("is-hidden", seen.size > 0));
  }

  /* ---- renewal window checker ---- */
  const rt = $("[data-renewal]");
  if (rt) {
    const exp = $("[data-exp]", rt), auth = $("[data-auth]", rt), out = $("[data-renew-out]", rt);
    const MAINLAND = ["det", "sedd", "ajman-ded"];
    const enq = (rt.closest("[data-page]") || document).querySelector("[data-enquiry]");
    const render = () => {
      if (!exp.value) return;
      const days = Math.round((new Date(exp.value + "T00:00:00") - new Date(new Date().toDateString())) / 864e5);
      const a = auth.value, aText = auth.options[auth.selectedIndex].text;
      let status, cls = "status";
      if (days < 0) { status = `Expired ${-days} day${days === -1 ? "" : "s"} ago. Start now: fines can build up and visa transactions may be blocked.`; cls += " status--late"; }
      else if (days <= 30) status = `${days} days left. File the renewal now, together with any changes.`;
      else if (days <= 60) status = `${days} days left. This is the best time to start: renew the lease and approvals first.`;
      else status = `${days} days left. Put a reminder in your calendar for ${new Date(new Date(exp.value).getTime() - 60 * 864e5).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`;
      const fz = a && !MAINLAND.includes(a) && a !== "unknown";
      const list = !a ? "" : a === "unknown"
        ? "<p>Not sure who issued it? Look at the logo and the header of your licence, or send us a photo of it and we’ll tell you.</p>"
        : `<p><strong>Prepare for ${aText.split(":")[0]}:</strong></p><ul class="checklist"><li>Current trade licence copy</li><li>${fz ? "Renewed lease or flexi-desk agreement with the free zone" : "Valid tenancy contract registered with Ejari"}</li><li>${fz ? "Establishment card details (renewed with the licence)" : "Renewed external approvals, if your activity needs them"}</li><li>${fz ? "Audited accounts, if your free zone asks for them at renewal" : "Passport copies of partners, if requested"}</li><li>A list of any changes: activity, partner, manager or trade name</li></ul><p class="small">An adviser confirms this list for your licence before you submit. <span class="flag">Per-authority checklist pending sign-off</span></p>`;
      out.innerHTML = `<p class="${cls}">${status}</p>${list}<a class="btn btn--primary" href="#talk">Start my renewal</a>`;
      if (enq) {
        enq.dataset.authority = a ? aText : "";
        enq.dataset.expiry = exp.value;
        const r = $('input[name=need][value="support"]', enq); r && (r.checked = true);
        const ta = $("[data-msg]", enq);
        if (ta && (!ta.value || ta.dataset.auto)) { ta.value = `Licence renewal. Issuing authority: ${a ? aText : "not sure"}. Expiry: ${exp.value}.`; ta.dataset.auto = "1"; ta.addEventListener("input", () => delete ta.dataset.auto, { once: true }); }
      }
    };
    exp.addEventListener("change", render);
    auth.addEventListener("change", render);
  }
})();

// Home: header floats over the photograph, then turns solid once the page scrolls.
(() => {
  const mh = document.querySelector(".masthead");
  if (!mh || !document.body.classList.contains("home")) return;
  const set = () => mh.classList.toggle("is-solid", window.scrollY > 24);
  set();
  window.addEventListener("scroll", set, { passive: true });
})();
