// Content source for the build.
//
// With WP_URL set, content comes from the WordPress dashboard (Three Headless
// plugin feed) and products from the WooCommerce Store API. Anything the
// dashboard leaves empty, or any request that fails, falls back to the bundled
// content in data/content.mjs and data/catalog.json, so a build never breaks
// because WordPress is unreachable.
import fs from "node:fs";
import path from "node:path";
import * as LOCAL from "../data/content.mjs";

const strip = (u) => (u || "").replace(/\/+$/, "");

async function getJson(url, { timeout = 20000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "three-by-eva-build" }, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

const has = (v) => (Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && v !== "");
const pick = (wp, local) => (has(wp) ? wp : local);

/** Image from the feed -> the shape build.mjs renders ({ remote, src, srcset, width, height, alt }). */
const im = (x) => (x && x.src ? { remote: true, src: x.src, srcset: x.srcset || "", width: x.width || 0, height: x.height || 0, alt: x.alt || "" } : null);

export async function loadContent(wpUrl = process.env.WP_URL) {
  const local = { ...LOCAL };
  if (!wpUrl) return { ...local, source: "bundled content" };

  let feed;
  try {
    feed = await getJson(`${strip(wpUrl)}/wp-json/three/v1/site`);
  } catch (err) {
    console.warn(`! WordPress feed unavailable (${err.message}); using bundled content.`);
    return { ...local, source: "bundled content (WordPress unreachable)" };
  }

  const site = {
    ...local.site,
    storeStatus: pick(feed.site?.storeStatus, local.site.storeStatus),
    storeNotice: pick(feed.site?.storeNotice, local.site.storeNotice),
    commerceOrigin: strip(pick(feed.site?.commerceOrigin, local.site.commerceOrigin)),
    instagram: pick(feed.site?.instagram, local.site.instagram),
    ga4: pick(feed.site?.ga4, local.site.ga4),
    metaPixel: pick(feed.site?.metaPixel, local.site.metaPixel),
    origin: strip(pick(feed.site?.frontendUrl, local.site.origin)),
    wpUrl: strip(wpUrl),
  };

  const contact = {};
  for (const team of ["general", "catering", "press"]) {
    const w = feed.contact?.[team] || {};
    const l = local.contact[team];
    contact[team] = { email: pick(w.email, l.email), phones: pick(w.phones, l.phones), whatsapp: pick(w.whatsapp, l.whatsapp) };
  }

  const story = { ...local.story };
  for (const k of Object.keys(local.story)) story[k] = pick(feed.story?.[k], local.story[k]);

  const hero = has(feed.hero)
    ? feed.hero.map((h) => ({ image: im(h.image), mobile: im(h.mobile_image) || im(h.image), focus: h.focus, focusM: h.mobile_focus, alt: h.alt, caption: h.caption, detail: h.detail }))
    : local.hero;

  const signatures = has(feed.signatures)
    ? feed.signatures.map((d) => ({ id: d.id, name: d.name, subtitle: d.subtitle, text: d.description, image: im(d.image) || "dish-feta-brulee" }))
    : local.signatures;

  const marketMenu = has(feed.marketMenu)
    ? feed.marketMenu.map((s) => ({ id: s.id, title: s.title, lede: s.lede, image: im(s.image) || undefined, items: s.items }))
    : local.marketMenu;

  const mc = feed.masterclass || {};
  const masterclass = {
    intro: pick(mc.intro, local.masterclass.intro),
    classes: has(mc.classes)
      ? mc.classes.map((c, i) => ({
          id: c.id, title: c.title, subtitle: c.subtitle, host: c.host, book: c.book, lede: c.lede, learn: c.learn, expect: c.expect,
          image: im(c.image) || local.masterclass.classes[i]?.image || "maqloubeh-hands",
          gallery: has(c.gallery) ? c.gallery.map(im) : local.masterclass.classes[i]?.gallery || [],
        }))
      : local.masterclass.classes,
    past: has(mc.past) ? mc.past.map((c) => ({ title: c.title, image: im(c.image), alt: c.image?.alt || c.title })) : local.masterclass.past,
    kids: {
      intro: pick(mc.kids?.intro, local.masterclass.kids.intro),
      book: pick(mc.kids?.book, local.masterclass.kids.book),
      classes: has(mc.kids?.classes) ? mc.kids.classes.map((k) => ({ title: k.title, ages: k.ages, text: k.text })) : local.masterclass.kids.classes,
    },
  };

  const locations = has(feed.locations)
    ? feed.locations.map((l, i) => ({ ...l, image: im(l.image) || local.locations[i]?.image || "villa-dining" }))
    : local.locations;

  const founders = has(feed.founders)
    ? feed.founders.map((f, i) => ({ ...f, image: im(f.image) || local.founders[i]?.image, candid: im(f.candid) || local.founders[i]?.candid }))
    : local.founders;

  const journal = has(feed.journal) ? feed.journal.map((j) => ({ ...j, image: im(j.image) || "family-studio" })) : local.journal;

  const keanus = { text: pick(feed.keanus?.text, local.keanus.text), book: pick(feed.keanus?.book, local.keanus.book) };

  return { ...local, site, contact, story, hero, signatures, marketMenu, masterclass, locations, founders, journal, keanus, source: `WordPress (${strip(wpUrl)}, feed ${feed.generated})` };
}

/** WooCommerce Store API -> the catalogue shape used by the build. Falls back to data/catalog.json. */
export async function loadCatalog(root, storeUrl = process.env.STORE_URL || process.env.WP_URL) {
  const bundled = () => JSON.parse(fs.readFileSync(path.join(root, "data/catalog.json"), "utf8"));
  if (!storeUrl) return { catalog: bundled(), source: "bundled catalogue" };
  const base = `${strip(storeUrl)}/wp-json/wc/store/v1`;
  try {
    const list = [];
    for (let page = 1; page < 20; page++) {
      const batch = await getJson(`${base}/products?per_page=100&page=${page}`);
      list.push(...batch);
      if (batch.length < 100) break;
    }
    const plain = (s) => (s || "").replace(/<[^>]+>/g, " ").replace(/&#8217;/g, "’").replace(/&amp;/g, "&").replace(/&#8211;/g, "–").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
    const catalog = [];
    for (const x of list) {
      const unit = 10 ** (x.prices?.currency_minor_unit ?? 0);
      const variations = [];
      if (x.type === "variable") {
        for (const v of x.variations || []) {
          const vd = await getJson(`${base}/products/${v.id}`);
          variations.push({ id: v.id, label: (v.attributes?.[0]?.value || "").replace(/[⁠ ]/g, "").trim(), value: v.attributes?.[0]?.value || "", price: Number(vd.prices.price) / 10 ** (vd.prices.currency_minor_unit ?? 0), in_stock: vd.is_in_stock });
        }
      }
      const attr = x.attributes?.[0];
      catalog.push({
        id: x.id, name: plain(x.name), slug: x.slug, permalink: x.permalink, type: x.type,
        price: x.prices?.price ? Number(x.prices.price) / unit : null, regular: x.prices?.regular_price ? Number(x.prices.regular_price) / unit : null,
        on_sale: x.on_sale, in_stock: x.is_in_stock, purchasable: x.is_purchasable,
        category: plain(x.categories?.[0]?.name), category_slug: x.categories?.[0]?.slug || "",
        short: plain(x.short_description), description: plain(x.description),
        images: (x.images || []).map((i) => i.src),
        imageMeta: Object.fromEntries((x.images || []).map((i) => [i.src, { srcset: i.srcset || "", alt: i.alt || "" }])),
        variations, attribute: attr ? { name: attr.name, key: "attribute_" + attr.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") } : null,
      });
    }
    if (!catalog.length) throw new Error("no products returned");
    return { catalog, source: `WooCommerce (${strip(storeUrl)}, ${catalog.length} products)` };
  } catch (err) {
    console.warn(`! Store API unavailable (${err.message}); using bundled catalogue.`);
    return { catalog: bundled(), source: "bundled catalogue (Store API unreachable)" };
  }
}
