// Fill the WordPress dashboard (Three Headless plugin) with the site's current
// content and photographs, so editing starts from what is live today.
//
//   WP_URL=https://threebyeva.com WP_USER=admin WP_APP_PASSWORD="xxxx xxxx ..." node tools/seed-wp.mjs
//
// Uses an application password (Users → Profile → Application passwords).
// Safe to run more than once: entries are matched by slug and updated.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "../data/content.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const IMG = JSON.parse(fs.readFileSync(path.join(ROOT, "data/images.json"), "utf8"));
const { WP_URL, WP_USER, WP_APP_PASSWORD } = process.env;
if (!WP_URL || !WP_USER || !WP_APP_PASSWORD) {
  console.error("Set WP_URL, WP_USER and WP_APP_PASSWORD.");
  process.exit(1);
}
const API = WP_URL.replace(/\/+$/, "") + "/wp-json";
const AUTH = "Basic " + Buffer.from(`${WP_USER}:${WP_APP_PASSWORD.replace(/\s+/g, "")}`).toString("base64");

async function wp(method, route, body, headers = {}) {
  const res = await fetch(API + route, {
    method,
    headers: { Authorization: AUTH, Accept: "application/json", ...(body && !(body instanceof Buffer) ? { "Content-Type": "application/json" } : {}), ...headers },
    body: body instanceof Buffer ? body : body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) throw new Error(`${method} ${route} → ${res.status}: ${typeof data === "object" ? data.message : String(data).slice(0, 200)}`);
  return data;
}

const paras = (arr) => (Array.isArray(arr) ? arr.join("\n\n") : arr || "");
const slug = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[’'&]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ---------- Media ---------- */
const mediaCache = new Map();
async function media(key, alt = "") {
  if (!key || typeof key !== "string") return 0;
  if (mediaCache.has(key)) return mediaCache.get(key);
  const m = IMG.editorial[key];
  if (!m) { console.warn(`  ! no local image "${key}"`); return 0; }
  const s = `tbe-${key}`;
  const found = await wp("GET", `/wp/v2/media?slug=${s}&per_page=1`);
  let id = found[0]?.id;
  if (!id) {
    const file = path.join(ROOT, "site/assets/img", `${key}-${m.sizes[m.sizes.length - 1]}.webp`);
    const up = await wp("POST", "/wp/v2/media", fs.readFileSync(file), { "Content-Type": "image/webp", "Content-Disposition": `attachment; filename="${s}.webp"` });
    id = up.id;
    await wp("POST", `/wp/v2/media/${id}`, { slug: s, alt_text: alt, title: alt || key });
    console.log(`  ↑ ${key}`);
  }
  mediaCache.set(key, id);
  return id;
}

/* ---------- Posts & terms ---------- */
async function upsert(base, data) {
  const found = await wp("GET", `/wp/v2/${base}?slug=${encodeURIComponent(data.slug)}&status=any&context=edit&per_page=1`);
  const res = found[0] ? await wp("POST", `/wp/v2/${base}/${found[0].id}`, data) : await wp("POST", `/wp/v2/${base}`, { status: "publish", ...data });
  return res.id;
}
async function term(data) {
  const found = await wp("GET", `/wp/v2/menu-sections?slug=${data.slug}&context=edit`);
  return found[0] ? (await wp("POST", `/wp/v2/menu-sections/${found[0].id}`, data)).id : (await wp("POST", "/wp/v2/menu-sections", data)).id;
}

console.log(`Seeding ${WP_URL}`);

console.log("Settings");
const heroSlides = [];
for (const h of C.hero) {
  heroSlides.push({ image: await media(h.image, h.alt), mobile_image: await media(h.mobile, h.alt), focus: h.focus, mobile_focus: h.focusM, caption: h.caption, detail: h.detail, alt: h.alt });
}
await wp("POST", "/three/v1/settings", {
  store_status: C.site.storeStatus, store_notice: C.site.storeNotice, commerce_origin: C.site.commerceOrigin,
  general_email: C.contact.general.email, general_phones: C.contact.general.phones.join("\n"), general_whatsapp: C.contact.general.whatsapp,
  catering_email: C.contact.catering.email, catering_phones: C.contact.catering.phones.join("\n"), catering_whatsapp: C.contact.catering.whatsapp,
  press_email: C.contact.press.email, press_phones: C.contact.press.phones.join("\n"), press_whatsapp: C.contact.press.whatsapp,
  instagram: C.site.instagram, ga4: C.site.ga4, meta_pixel: C.site.metaPixel,
  hero: heroSlides,
  story_about: paras(C.story.about), story_long: paras(C.story.long), story_closing: C.story.closing, story_philosophy: C.story.philosophy,
  story_setting: paras(C.story.setting), menu_intro: paras(C.story.menuIntro), catering: paras(C.story.catering), time_out_market: paras(C.story.timeOutMarket),
  masterclass_intro: paras(C.masterclass.intro), kids_intro: C.masterclass.kids.intro, kids_booking_url: C.site.commerceOrigin + C.masterclass.kids.book,
  keanus_text: paras(C.keanus.text), keanus_book: C.keanus.book,
});

console.log("Menu");
const sectionIds = {};
for (const [i, s] of C.marketMenu.entries()) {
  sectionIds[s.id] = await term({ name: s.title, slug: s.id, meta: { lede: s.lede, order: i + 1, image: await media(s.image, s.title) } });
  for (const [j, [name, price, description]] of s.items.entries()) {
    await upsert("dishes", { title: name, slug: `${s.id}-${slug(name)}`, menu_order: j, "menu-sections": [sectionIds[s.id]], meta: { venue: "market", price, description, subtitle: "" } });
  }
}
for (const [i, d] of C.signatures.entries()) {
  await upsert("dishes", { title: d.name, slug: d.id, menu_order: i, featured_media: await media(d.image, d.name), meta: { venue: "villa", subtitle: d.subtitle, description: d.text } });
}

console.log("Classes");
for (const [i, c] of C.masterclass.classes.entries()) {
  const gallery = [];
  for (const g of c.gallery) gallery.push(await media(g, `${c.subtitle} masterclass`));
  await upsert("classes", {
    title: c.title, slug: c.id, menu_order: i, featured_media: await media(c.image, `${c.title}: ${c.subtitle}`),
    meta: { kind: "masterclass", subtitle: c.subtitle, host: c.host, ages: "", booking_url: C.site.commerceOrigin + c.book, lede: c.lede, learn: c.learn.map(([h, t]) => `${h} | ${t}`).join("\n"), expect: c.expect.join("\n"), gallery: gallery.join(",") },
  });
}
for (const [i, k] of C.masterclass.kids.classes.entries()) {
  await upsert("classes", { title: k.title, slug: `kids-${slug(k.title)}`, menu_order: 10 + i, meta: { kind: "kids", ages: k.ages, lede: k.text, booking_url: C.site.commerceOrigin + C.masterclass.kids.book } });
}
for (const [i, e] of C.masterclass.past.entries()) {
  await upsert("classes", { title: e.title, slug: `past-${slug(e.title)}`, menu_order: 20 + i, featured_media: await media(e.image, e.alt), meta: { kind: "past" } });
}

console.log("Locations");
for (const [i, l] of C.locations.entries()) {
  await upsert("locations", {
    title: l.name, slug: l.id, menu_order: i, featured_media: await media(l.image, l.name),
    meta: { kind_label: l.kind, address: l.address, street: l.street, locality: l.locality, map_url: l.map, phone: l.phone || "", hours: l.hours.map(([d, h]) => `${d} | ${h}`).join("\n"), hours_note: l.hoursNote || "", reserve_url: l.reserve || "" },
  });
}

console.log("Founders");
for (const [i, f] of C.founders.entries()) {
  await upsert("founders", { title: f.name, slug: f.id, menu_order: i, content: paras(f.paragraphs), featured_media: await media(f.image, `Portrait of ${f.name}`), meta: { role: f.role, candid: String(await media(f.candid, `${f.name}, candid`)) } });
}

console.log("Journal");
for (const [i, j] of C.journal.entries()) {
  await upsert("journal", { title: j.title, slug: slug(j.title), menu_order: i, featured_media: await media(j.image, j.title), meta: { kind: j.kind, outlet: j.outlet, url: j.url, alt_url: j.alt || "", summary: j.text } });
}

console.log("Done. Open Three by Eva in the WordPress dashboard to edit.");
