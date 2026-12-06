// Acceptance tests for the concept: three visitor tasks + mobile checks.
// NODE_PATH=$(npm root -g) node tools/acceptance.mjs [base=http://127.0.0.1:8790]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8790";
const results = [];
const check = (task, name, ok, detail = "") => { results.push({ task, name, ok: !!ok, detail }); console.log(`${ok ? "PASS" : "FAIL"}  [${task}] ${name}${detail ? " — " + detail : ""}`); };
const browser = await chromium.launch();

async function fillAndSubmit(page, { name = "Test Founder", contact = "+971501234567", message } = {}) {
  const form = page.locator("[data-form]").first();
  await form.locator("input[name=name]").fill(name);
  await form.locator("input[name=contact]").fill(contact);
  const ta = form.locator("textarea[name=message]");
  if (message || !(await ta.inputValue())) await ta.fill(message || "Testing the enquiry flow.");
  await form.locator("button[type=submit]").click();
  await page.locator("[data-success]").first().waitFor({ state: "visible" });
  return {
    payload: JSON.parse((await page.locator("[data-s-payload]").first().textContent()).split("\n").slice(1).join("\n")),
    wa: await page.locator("[data-s-wa]").first().inputValue(),
  };
}

// ---- Task 1: first-time founder compares setup and renewal costs (desktop)
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(base + "/");
  await page.getByRole("link", { name: "I’m starting my first company" }).first().isVisible();
  const card = page.locator("#pkg-one-visa");
  const txt = await card.textContent();
  check("T1 founder costs", "Home shows first-year and renewal side by side for the same package", /First year\s*AED\s*11,999/.test(txt) && /Renewal\s*AED\s*9,500/.test(txt));
  check("T1 founder costs", "Card states visa allocation and processing", /1 investor visa/.test(txt) && /processing included/.test(txt));
  await page.getByRole("link", { name: /Compare setup and renewal costs for every package/ }).click();
  await page.waitForURL("**/pricing/");
  const rows = await page.locator("table.compare--price tbody th").allTextContents();
  check("T1 founder costs", "Pricing table has First-year total and Renewal rows", rows.includes("First-year total") && rows.includes("Renewal"));
  check("T1 founder costs", "Itemised quote action sits beside the comparison", await page.locator(".quote-box >> text=Request an itemised quote").first().isVisible());
  check("T1 founder costs", "Answer to the priority question is visible HTML", await page.locator("#ans-h").isVisible());
  await ctx.close();
}

// ---- Task 2: overseas operator reaches market-entry consultation with intent carried (mobile)
{
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  const page = await ctx.newPage();
  await page.goto(base + "/");
  await page.getByRole("link", { name: /I’m expanding into the UAE/ }).first().click();
  await page.waitForURL("**/services/#expand");
  await page.getByRole("link", { name: "Book a market-entry consultation" }).click();
  await page.waitForURL("**/contact/?need=expand&topic=market-entry");
  check("T2 market entry", "Form arrives with ‘Expand into the UAE’ selected", await page.locator('input[name=need][value=expand]').first().isChecked());
  const { payload, wa } = await fillAndSubmit(page, { message: "We run a logistics firm in Mumbai and want a UAE entity." });
  check("T2 market entry", "Payload carries need=expand and topic=market-entry", payload.need === "expand" && payload.topic === "market-entry", JSON.stringify({ need: payload.need, topic: payload.topic }));
  check("T2 market entry", "WhatsApp text reflects market entry and is editable", /market entry/.test(wa) && (await page.locator("[data-s-wa]").first().isEditable()));
  check("T2 market entry", "Success state explains the next step", /market-entry consultation/.test(await page.locator("[data-s-next]").first().textContent()));
  await ctx.close();
}

// ---- Task 3: existing owner reaches renewal support from the first screen (mobile)
{
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  const page = await ctx.newPage();
  await page.goto(base + "/");
  const owner = page.getByRole("link", { name: /I already have a UAE company/ }).first();
  const box = await owner.boundingBox();
  const vh = page.viewportSize().height;
  check("T3 renewal", "Owner shortcut is in the first screen on mobile", box && box.y + box.height <= vh, `bottom at ${Math.round(box.y + box.height)}px of ${vh}px`);
  await page.getByRole("button", { name: "Menu" }).click();
  check("T3 renewal", "Owner shortcut is first item in the mobile menu", await page.locator(".mobile-menu__owner").isVisible());
  await page.getByRole("button", { name: "Menu" }).click();
  await owner.click();
  await page.waitForURL("**/services/#run");
  await page.getByRole("link", { name: "Start my licence renewal" }).click();
  await page.waitForURL("**/trade-license-renewal-dubai/");
  check("T3 renewal", "Renewal page opens on ‘When does your trade licence expire?’", await page.getByRole("heading", { name: "When does your trade licence expire?" }).isVisible());
  const d = new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10);
  await page.locator("[data-exp]").fill(d);
  await page.locator("[data-auth]").selectOption("saif");
  const out = await page.locator("[data-renew-out]").textContent();
  check("T3 renewal", "Expiry check shows the renewal window and a checklist", /days left/.test(out) && /flexi-desk/.test(out));
  const { payload, wa } = await fillAndSubmit(page);
  check("T3 renewal", "Payload carries need=support, topic=renewal and the authority", payload.need === "support" && payload.topic === "renewal" && /SAIF/.test(payload.authority || ""));
  check("T3 renewal", "WhatsApp opens with the renewal message", wa.startsWith("Hi Helen & Sons, my trade licence is coming up for renewal. What details do you need from me?"));
  await ctx.close();
}

// ---- Mobile checks
for (const path of ["/", "/pricing/", "/company-formation-in-uae/", "/company-formation-in-uae/trade-license-renewal-dubai/", "/contact/", "/about/"]) {
  const ctx = await browser.newContext({ ...devices["iPhone SE"], reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(base + path);
  const m = await page.evaluate(() => {
    const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && !el.closest("[hidden],.note,.stagebar,dialog"); };
    const small = [...document.querySelectorAll("main a, main button, main input, main select, main summary, header a, header button")]
      .filter(vis)
      .filter((el) => { const r = el.getBoundingClientRect(); const inline = el.tagName === "A" && getComputedStyle(el).display === "inline" && el.closest("p,li,dd,td,caption"); return !inline && (r.height < 44 && !(el.type === "radio" || el.type === "checkbox")); })
      .map((el) => (el.textContent || el.name || el.tagName).trim().slice(0, 40));
    const tiny = [...document.querySelectorAll("main p, main li, main td, main dd, main label")].filter(vis).filter((el) => parseFloat(getComputedStyle(el).fontSize) < 13).length;
    const reveal = document.querySelectorAll(".reveal").length;
    return { overflow: document.documentElement.scrollWidth - innerWidth, small, tiny, reveal };
  });
  check("Mobile " + path, "No horizontal overflow", m.overflow <= 0, `${m.overflow}px`);
  check("Mobile " + path, "Tap targets ≥ 44px (block-level controls)", m.small.length === 0, m.small.slice(0, 6).join(" | "));
  check("Mobile " + path, "No body text under 13px", m.tiny === 0, `${m.tiny} elements`);
  check("Mobile " + path, "Reduced motion: no reveal animation applied", m.reveal === 0);
  // dock must not cover the form
  if (await page.locator("[data-enquiry]").count()) {
    await page.locator("[data-enquiry] input[name=name]").first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const hidden = await page.evaluate(() => { const d = document.querySelector("[data-dock]"); return d.classList.contains("is-hidden"); });
    check("Mobile " + path, "WhatsApp dock is hidden while the form is on screen", hidden);
  }
  // keyboard focus visible
  await page.goto(base + path);
  let focusOk = true, steps = [];
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    const f = await page.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a); return { tag: a.tagName, txt: (a.textContent || "").trim().slice(0, 24), outline: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 }; });
    steps.push(f.txt || f.tag);
    if (!f.outline) focusOk = false;
  }
  check("Mobile " + path, "Keyboard focus visible on first 8 tab stops", focusOk, steps.join(" › "));
  await ctx.close();
}

// ---- Markup checks
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  for (const path of ["/", "/contact/", "/pricing/", "/company-formation-in-uae/trade-license-renewal-dubai/"]) {
    await page.goto(base + path);
    const r = await page.evaluate(() => ({
      h1: document.querySelectorAll("h1").length,
      robots: document.querySelector('meta[name=robots]').content,
      canonical: document.querySelector("link[rel=canonical]").href,
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { return JSON.parse(s.textContent)["@type"]; } catch { return "INVALID"; } }),
      imgsNoDims: [...document.images].filter((i) => !i.getAttribute("width") || !i.getAttribute("height")).length,
    }));
    check("Markup " + path, "One h1, noindex in preview, production canonical", r.h1 === 1 && /noindex/.test(r.robots) && r.canonical.startsWith("https://helensons.ae/"), r.canonical);
    check("Markup " + path, "JSON-LD parses", !r.ld.includes("INVALID"), r.ld.join(", "));
    check("Markup " + path, "Every image has reserved dimensions", r.imgsNoDims === 0);
  }
  await ctx.close();
}

await browser.close();
const fails = results.filter((r) => !r.ok);
console.log(`\n${results.length - fails.length}/${results.length} passed`);
import("node:fs").then((fs) => fs.writeFileSync(new URL("../data/acceptance-results.json", import.meta.url), JSON.stringify({ ranAt: new Date().toISOString(), results }, null, 1)));
