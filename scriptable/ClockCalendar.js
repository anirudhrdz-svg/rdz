// Clock & Calendar widget for Scriptable (iPhone)
// Same design as the WidgetKit version: time, date, month calendar and
// upcoming events over your own background photo.
//
// Setup:
//   1. Install "Scriptable" from the App Store.
//   2. In Scriptable tap +, paste this whole file, name it "Clock & Calendar".
//   3. Tap ▶ and pick "Choose background photo". Allow calendar access
//      when asked (pick "Preview large" once to trigger the prompt).
//   4. Home Screen → hold → Edit → Add Widget → Scriptable → pick a size.
//      Hold the new widget → Edit Widget → Script: "Clock & Calendar".
//
// iOS decides how often Scriptable widgets refresh (usually every few
// minutes), so the clock can lag slightly behind the real time.
//
// Privacy: this script makes no network requests. Your photo is saved only
// in Scriptable's local storage on this iPhone, and calendar events are read
// on the device and never leave it.

const CONFIG = {
  use24Hour: null,           // null = follow the phone, or true / false
  weekStartsOnMonday: false,
  accent: "#ffc252",         // warm amber that matches the backwaters photo
  showEvents: true,
};

// ---------------------------------------------------------------------------

const ACCENT = new Color(CONFIG.accent);
const fm = FileManager.local();
const BG_PATH = fm.joinPath(fm.documentsDirectory(), "clock-calendar-background.jpg");

const white = (a = 1) => new Color("#ffffff", a);
const black = (a = 1) => new Color("#000000", a);

// ---------- Formatting ----------

function uses24Hour() {
  if (CONFIG.use24Hour !== null) return CONFIG.use24Hour;
  try {
    return new Intl.DateTimeFormat(undefined, { hour: "numeric" })
      .format(new Date(2020, 0, 1, 15)).includes("15");
  } catch (e) {
    return false;
  }
}

const loc = (d, opts) => d.toLocaleDateString(undefined, opts);
const sameDay = (a, b) => a.toDateString() === b.toDateString();

function shortTime(d) {
  const df = new DateFormatter();
  df.useNoDateStyle();
  df.useShortTimeStyle();
  return df.string(d);
}

function eventWhen(e, now) {
  const time = e.isAllDay ? "All day" : `${shortTime(e.startDate)} – ${shortTime(e.endDate)}`;
  if (sameDay(e.startDate, now) || (e.startDate < now && e.endDate > now)) return time;
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (sameDay(e.startDate, tomorrow)) return `Tomorrow · ${time}`;
  return `${loc(e.startDate, { weekday: "short" })} · ${time}`;
}

// ---------- Text helpers ----------

function legible(t) {
  t.shadowColor = black(0.45);
  t.shadowRadius = 4;
  t.shadowOffset = new Point(0, 1);
  return t;
}

function addText(parent, str, font, color = white(), shadow = true) {
  const t = parent.addText(str);
  t.font = font;
  t.textColor = color;
  t.lineLimit = 1;
  if (shadow) legible(t);
  return t;
}

function addWeekday(parent, now) {
  addText(parent, loc(now, { weekday: "long" }).toUpperCase(), Font.heavyRoundedSystemFont(11), ACCENT);
}

function addLongDate(parent, now, size) {
  addText(parent, loc(now, { month: "long", day: "numeric" }), Font.boldRoundedSystemFont(size), white(0.9));
}

function addTime(parent, now, size) {
  const row = parent.addStack();
  row.layoutHorizontally();
  row.bottomAlignContent();
  row.spacing = Math.round(size * 0.06);

  let h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, "0");
  let period = "";
  if (uses24Hour()) {
    h = String(h).padStart(2, "0");
  } else {
    period = h < 12 ? "AM" : "PM";
    h = h % 12 || 12;
  }

  const t = addText(row, `${h}:${m}`, Font.lightRoundedSystemFont(size));
  t.minimumScaleFactor = 0.5;

  if (period) {
    const p = row.addStack();
    p.setPadding(0, 0, Math.round(size * 0.12), 0);
    addText(p, period, Font.boldRoundedSystemFont(Math.round(size * 0.3)), white(0.75));
  }
}

// ---------- Calendar ----------

const FIRST_WEEKDAY = CONFIG.weekStartsOnMonday ? 1 : 0;

function monthCells(d) {
  const first = new Date(d.getFullYear(), d.getMonth(), 1);
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() - FIRST_WEEKDAY + 7) % 7;
  const cells = Array(lead).fill(null);
  for (let i = 1; i <= days; i++) cells.push(i);
  while (cells.length % 7) cells.push(null);
  return cells;
}

function weekdaySymbols() {
  // 7 Jan 2024 was a Sunday.
  return Array.from({ length: 7 }, (_, i) =>
    loc(new Date(2024, 0, 7 + ((i + FIRST_WEEKDAY) % 7)), { weekday: "narrow" }));
}

/** One day cell; state is "today", "past" or "". */
function addDay(row, label, o, state) {
  const cell = row.addStack();
  cell.size = new Size(o.cellW, o.cellH);
  cell.centerAlignContent();
  if (label === null) return;

  const badge = cell.addStack();
  badge.size = new Size(o.badge, o.badge);
  badge.cornerRadius = o.badge / 2;
  badge.centerAlignContent();

  const isToday = state === "today";
  if (isToday) badge.backgroundColor = ACCENT;
  const t = addText(
    badge,
    String(label),
    isToday ? Font.heavyRoundedSystemFont(o.font) : Font.semiboldRoundedSystemFont(o.font),
    isToday ? black(0.85) : white(state === "past" ? 0.5 : 0.95),
    o.shadow && !isToday,
  );
  t.minimumScaleFactor = 0.6;
}

/** A row of 7 cells. With o.flex, flexible spacers spread the cells across the full width. */
function addRow(parent, o) {
  const row = parent.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  if (o.flex) row.addSpacer();
  return row;
}

function endCell(row, o) {
  if (o.flex) row.addSpacer();
}

function addMonthGrid(parent, now, o) {
  const grid = parent.addStack();
  grid.layoutVertically();
  grid.spacing = o.rowSpacing || 0;

  const head = addRow(grid, o);
  for (const s of weekdaySymbols()) {
    const c = head.addStack();
    c.size = new Size(o.cellW, 0);
    c.centerAlignContent();
    addText(c, s, Font.boldRoundedSystemFont(o.font * 0.85), white(0.6), false);
    endCell(head, o);
  }

  const cells = monthCells(now);
  const today = now.getDate();
  for (let r = 0; r < cells.length / 7; r++) {
    const row = addRow(grid, o);
    for (let c = 0; c < 7; c++) {
      const v = cells[r * 7 + c];
      addDay(row, v, o, v === today ? "today" : v !== null && v < today ? "past" : "");
      endCell(row, o);
    }
  }
}

function addWeekStrip(parent, now) {
  const o = { cellW: 18, cellH: 19, badge: 19, font: 11, shadow: true, flex: true };
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() - FIRST_WEEKDAY + 7) % 7));
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const row = addRow(parent, o);
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    addDay(row, d.getDate(), o, sameDay(d, now) ? "today" : d < todayStart ? "past" : "");
    endCell(row, o);
  }
}

// ---------- Panels & events ----------

function addGlass(parent, pad) {
  const p = parent.addStack();
  p.layoutVertically();
  p.backgroundColor = black(0.38);
  p.cornerRadius = 16;
  p.borderColor = white(0.18);
  p.borderWidth = 1;
  p.setPadding(pad, pad, pad, pad);
  return p;
}

function addDivider(parent) {
  const d = parent.addStack();
  d.size = new Size(0, 1);
  d.backgroundColor = white(0.18);
  d.addSpacer();
}

function addEvent(parent, e, now) {
  const row = parent.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  row.spacing = 10;

  const bar = row.addStack();
  bar.size = new Size(4, 28);
  bar.cornerRadius = 2;
  bar.backgroundColor = (e.calendar && e.calendar.color) || ACCENT;

  const col = row.addStack();
  col.layoutVertically();
  col.spacing = 1;
  addText(col, e.title || "Untitled", Font.boldRoundedSystemFont(13), white(), false);
  addText(col, eventWhen(e, now), Font.semiboldRoundedSystemFont(11), white(0.6), false);
  row.addSpacer();
}

async function loadEvents(now) {
  if (!CONFIG.showEvents) return null;
  try {
    const end = new Date(now.getTime() + 7 * 864e5);
    const events = await CalendarEvent.between(now, end, []);
    return events
      .filter((e) => e.endDate > now)
      .sort((a, b) => a.startDate - b.startDate)
      .slice(0, 4);
  } catch (err) {
    return null; // no calendar access
  }
}

// ---------- Background: photo + dark scrims for legibility ----------

function drawScrim(ctx, W, H, stops, vertical) {
  const N = 64;
  const alphaAt = (t) => {
    const seg = t * (stops.length - 1);
    const i = Math.min(Math.floor(seg), stops.length - 2);
    const f = seg - i;
    return stops[i] + (stops[i + 1] - stops[i]) * f;
  };
  for (let i = 0; i < N; i++) {
    ctx.setFillColor(black(alphaAt((i + 0.5) / N)));
    if (vertical) {
      const y0 = Math.round((i * H) / N), y1 = Math.round(((i + 1) * H) / N);
      ctx.fillRect(new Rect(0, y0, W, y1 - y0));
    } else {
      const x0 = Math.round((i * W) / N), x1 = Math.round(((i + 1) * W) / N);
      ctx.fillRect(new Rect(x0, 0, x1 - x0, H));
    }
  }
}

function makeBackground(family) {
  const sizes = { small: [600, 600], medium: [1284, 600], large: [1284, 1344] };
  const [W, H] = sizes[family] || sizes.small;
  const ctx = new DrawContext();
  ctx.size = new Size(W, H);
  ctx.opaque = true;
  ctx.respectScreenScale = false;

  const img = fm.fileExists(BG_PATH) ? fm.readImage(BG_PATH) : null;
  if (img) {
    const s = Math.max(W / img.size.width, H / img.size.height);
    const w = img.size.width * s, h = img.size.height * s;
    ctx.drawImageInRect(img, new Rect((W - w) / 2, (H - h) / 2, w, h));
  } else {
    ctx.setFillColor(new Color("#2f5d49"));
    ctx.fillRect(new Rect(0, 0, W, H));
  }

  ctx.setFillColor(black(0.18));
  ctx.fillRect(new Rect(0, 0, W, H));
  if (family === "medium") drawScrim(ctx, W, H, [0.6, 0.05], false);
  else if (family === "large") drawScrim(ctx, W, H, [0.55, 0, 0.35], true);
  else drawScrim(ctx, W, H, [0.35, 0.1, 0.6], true);
  return ctx.getImage();
}

function downscale(img, max = 1200) {
  const s = Math.min(1, max / Math.max(img.size.width, img.size.height));
  if (s === 1) return img;
  const ctx = new DrawContext();
  ctx.size = new Size(Math.round(img.size.width * s), Math.round(img.size.height * s));
  ctx.respectScreenScale = false;
  ctx.drawImageInRect(img, new Rect(0, 0, ctx.size.width, ctx.size.height));
  return ctx.getImage();
}

// ---------- Layouts ----------

function buildSmall(w, now) {
  addWeekday(w, now);
  w.addSpacer();
  addTime(w, now, 44);
  addLongDate(w, now, 14);
  w.addSpacer();
  addWeekStrip(w, now);
}

function buildMedium(w, now, events) {
  const row = w.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();

  const left = row.addStack();
  left.layoutVertically();
  addWeekday(left, now);
  left.addSpacer();
  addTime(left, now, 46);
  addLongDate(left, now, 15);
  left.addSpacer();
  if (events && events.length) {
    const next = left.addStack();
    next.layoutHorizontally();
    next.centerAlignContent();
    next.spacing = 6;
    const dot = next.addStack();
    dot.size = new Size(6, 6);
    dot.cornerRadius = 3;
    dot.backgroundColor = (events[0].calendar && events[0].calendar.color) || ACCENT;
    addText(next, events[0].title || "Untitled", Font.boldRoundedSystemFont(11));
  }

  row.addSpacer(12);
  row.addSpacer();

  const rows = monthCells(now).length / 7;
  const panel = addGlass(row, 8);
  panel.spacing = 4;
  addText(panel, loc(now, { month: "long" }).toUpperCase(), Font.heavyRoundedSystemFont(10), ACCENT, false);
  addMonthGrid(panel, now, { cellW: 18, cellH: rows > 5 ? 13 : 15, badge: 14, font: 9.5, flex: false });
}

function buildLarge(w, now, events) {
  const header = w.addStack();
  header.layoutHorizontally();
  header.bottomAlignContent();

  const left = header.addStack();
  left.layoutVertically();
  left.spacing = 2;
  addWeekday(left, now);
  addTime(left, now, 48);

  header.addSpacer();

  const right = header.addStack();
  right.layoutVertically();
  right.setPadding(0, 0, 6, 0);
  addText(right, loc(now, { month: "long", day: "numeric" }), Font.boldRoundedSystemFont(17)).rightAlignText();
  addText(right, String(now.getFullYear()), Font.semiboldRoundedSystemFont(13), white(0.8)).rightAlignText();

  w.addSpacer();

  const rows = monthCells(now).length / 7;
  const panel = addGlass(w, 10);
  panel.spacing = 10;
  addMonthGrid(panel, now, { cellW: 30, cellH: rows > 5 ? 22 : 25, badge: 22, font: 12.5, flex: true });
  addDivider(panel);

  if (events === null) {
    addText(panel, "Run the script in Scriptable to allow calendar access", Font.semiboldRoundedSystemFont(12), white(0.6), false);
  } else if (!events.length) {
    addText(panel, "Nothing coming up", Font.semiboldRoundedSystemFont(12), white(0.6), false);
  } else {
    const list = panel.addStack();
    list.layoutVertically();
    list.spacing = 8;
    events.slice(0, 2).forEach((e) => addEvent(list, e, now));
  }
}

function buildCircular(w, now) {
  w.addAccessoryWidgetBackground = true;
  const s = w.addStack();
  s.layoutVertically();
  s.centerAlignContent();
  const a = s.addText(loc(now, { weekday: "short" }).toUpperCase());
  a.font = Font.heavyRoundedSystemFont(10);
  a.centerAlignText();
  const b = s.addText(String(now.getDate()));
  b.font = Font.semiboldRoundedSystemFont(24);
  b.centerAlignText();
}

function buildRectangular(w, now, events) {
  const h = w.addText(loc(now, { weekday: "long", month: "short", day: "numeric" }));
  h.font = Font.boldRoundedSystemFont(13);
  if (events && events.length) {
    const t = w.addText(events[0].title || "Untitled");
    t.font = Font.mediumRoundedSystemFont(13);
    t.lineLimit = 1;
    const s = w.addText(eventWhen(events[0], now));
    s.font = Font.regularRoundedSystemFont(12);
    s.textOpacity = 0.7;
    s.lineLimit = 1;
  } else {
    const t = w.addText("No upcoming events");
    t.font = Font.regularRoundedSystemFont(13);
    t.textOpacity = 0.7;
  }
}

async function buildWidget(family) {
  const now = new Date();
  const w = new ListWidget();
  w.refreshAfterDate = new Date(now.getTime() + 60 * 1000);

  if (family === "accessoryCircular") { buildCircular(w, now); return w; }
  if (family === "accessoryInline") {
    w.addText(loc(now, { weekday: "short", month: "short", day: "numeric" }));
    return w;
  }

  const events = await loadEvents(now);
  if (family === "accessoryRectangular") { buildRectangular(w, now, events); return w; }

  w.setPadding(16, 16, 16, 16);
  w.backgroundImage = makeBackground(family);
  if (family === "medium") buildMedium(w, now, events);
  else if (family === "large" || family === "extraLarge") buildLarge(w, now, events);
  else buildSmall(w, now);
  return w;
}

// ---------- Entry point ----------

if (config.runsInWidget || config.runsInAccessoryWidget) {
  Script.setWidget(await buildWidget(config.widgetFamily));
} else {
  const menu = new Alert();
  menu.title = "Clock & Calendar";
  menu.message = fm.fileExists(BG_PATH)
    ? "Your background photo is set."
    : "No background photo yet. Choose one to get started.";
  menu.addAction("Choose background photo");
  menu.addAction("Preview small");
  menu.addAction("Preview medium");
  menu.addAction("Preview large");
  menu.addCancelAction("Done");
  const choice = await menu.presentSheet();

  if (choice === 0) {
    try {
      const img = await Photos.fromLibrary();
      fm.writeImage(BG_PATH, downscale(img));
      await (await buildWidget("medium")).presentMedium();
    } catch (e) {
      // Picker was cancelled.
    }
  } else if (choice === 1) {
    await (await buildWidget("small")).presentSmall();
  } else if (choice === 2) {
    await (await buildWidget("medium")).presentMedium();
  } else if (choice === 3) {
    await (await buildWidget("large")).presentLarge();
  }
}

Script.complete();
