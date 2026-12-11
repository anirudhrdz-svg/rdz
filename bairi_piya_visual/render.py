"""Render a new visual for the 'Bairi Piya' reel, synced to the original audio.

Verse 1 (0-14s):   moonlit lake, floating diyas, fireflies, twinkling stars.
Verse 2 (14-27s):  crimson/gold dusk, rising sky lanterns, falling marigold petals.
Outro (27-30s):    title card.

Usage: python3 render.py <audio.m4a> <out.mp4>
"""
import math
import subprocess
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 24
DUR = 30.0
NF = int(DUR * FPS)
HORIZON = 1180
FONT = "/usr/share/fonts/truetype/freefont/FreeSerifBoldItalic.ttf"
FONT_LIGHT = "/usr/share/fonts/truetype/freefont/FreeSerifItalic.ttf"

LYRICS = [
    (0.0, "Akhiyaan"), (1.0, "akhiyon"), (2.0, "mein kyun"), (2.5, "daare na"),
    (3.5, "Bol na"), (4.5, "bole bin"), (5.5, "kaahe jaane na"),
    (7.0, "Haule se"), (8.0, "mora haath"), (9.5, "kyun thaame na"),
    (10.5, "Bairi Piya"), (13.5, ""),
    (14.0, "Kaliyan"), (15.0, "nadiyan"), (16.0, "sab sunlengi"),
    (17.5, "Sakhiyan"), (18.5, "saari"), (19.5, "mohe"), (20.0, "chhedengi"),
    (21.0, "Haule se"), (22.0, "mora haath kyu"), (23.5, "thaame na"),
    (24.0, "Bairi Piya"), (27.0, ""),
]
T_SWITCH = 14.0
T_OUTRO = 27.0

rng = np.random.default_rng(7)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


# ---------------------------------------------------------------- helpers
def smooth(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def glow_sprite(r, sharp=2.0):
    y, x = np.mgrid[-r:r + 1, -r:r + 1].astype(np.float32)
    d = np.sqrt(x * x + y * y) / r
    return np.clip(1 - d, 0, 1) ** sharp


def add(frame, spr, cx, cy, color, k=1.0):
    """Additively blend a (h,w) sprite tinted with color at center cx,cy."""
    h, w = spr.shape
    x0, y0 = int(cx) - w // 2, int(cy) - h // 2
    xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
    if xa >= xb or ya >= yb:
        return
    s = spr[ya - y0:yb - y0, xa - x0:xb - x0, None] * k
    frame[ya:yb, xa:xb] += s * np.asarray(color, np.float32)


def over(frame, mask, cx, cy, color, k=1.0):
    """Alpha-blend a (h,w) mask with solid color."""
    h, w = mask.shape
    x0, y0 = int(cx) - w // 2, int(cy) - h // 2
    xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
    if xa >= xb or ya >= yb:
        return
    a = mask[ya - y0:yb - y0, xa - x0:xb - x0, None] * k
    reg = frame[ya:yb, xa:xb]
    reg *= (1 - a)
    reg += a * np.asarray(color, np.float32)


def gradient(top, mid, bot, mid_at):
    t = np.linspace(0, 1, HORIZON, dtype=np.float32)[:, None]
    top, mid, bot = (np.asarray(c, np.float32) for c in (top, mid, bot))
    a = np.clip(t / mid_at, 0, 1)
    b = np.clip((t - mid_at) / (1 - mid_at), 0, 1)
    col = np.where(t < mid_at, top + (mid - top) * a, mid + (bot - mid) * b)
    return np.repeat(col[:, None, :], W, axis=1)


# ---------------------------------------------------------------- static layers
G_SMALL = glow_sprite(18, 2.2)
G_MED = glow_sprite(60, 2.0)
G_BIG = glow_sprite(140, 2.4)
G_HALO = glow_sprite(560, 2.6)
G_SUN = glow_sprite(700, 2.2)

# Night sky with stars
SKY1 = gradient((4, 6, 22), (22, 18, 62), (70, 44, 110), 0.72)
n_st = 420
st_x = rng.uniform(0, W, n_st)
st_y = rng.uniform(0, HORIZON - 60, n_st) ** 1.0
st_b = rng.uniform(0.15, 1.0, n_st) ** 2
st_ph = rng.uniform(0, 2 * math.pi, n_st)
st_sp = rng.uniform(1.0, 4.0, n_st)
STAR_SPR = glow_sprite(4, 1.5)

# Moon disc (with soft craters)
MOON_R = 165
MOON_C = (540, 760)
my, mx = np.mgrid[-MOON_R - 2:MOON_R + 3, -MOON_R - 2:MOON_R + 3].astype(np.float32)
md = np.sqrt(mx * mx + my * my)
MOON_MASK = np.clip(MOON_R + 1 - md, 0, 1)
tex = np.ones_like(md)
for _ in range(14):
    cx, cy, cr = rng.uniform(-110, 110), rng.uniform(-110, 110), rng.uniform(12, 45)
    tex -= 0.07 * np.clip(1 - np.sqrt((mx - cx) ** 2 + (my - cy) ** 2) / cr, 0, 1) ** 0.6
MOON_TEX = np.clip(tex - 0.12 * (md / MOON_R) ** 3, 0, 1)

# Dusk sky
SKY2 = gradient((40, 4, 30), (150, 22, 52), (250, 140, 60), 0.62)
SUN_C = (540, HORIZON - 40)

# Diyas floating on the lake (verse 1)
n_dy = 9
dy_depth = np.sort(rng.uniform(0.08, 1.0, n_dy))
dy_x0 = rng.uniform(80, W - 80, n_dy)
dy_sp = rng.uniform(-14, 14, n_dy)
dy_ph = rng.uniform(0, 6.28, n_dy)

# Fireflies (verse 1)
n_ff = 46
ff_x = rng.uniform(0, W, n_ff)
ff_y = rng.uniform(450, HORIZON + 250, n_ff)
ff_a = rng.uniform(20, 70, (n_ff, 2))
ff_f = rng.uniform(0.15, 0.5, (n_ff, 2))
ff_ph = rng.uniform(0, 6.28, (n_ff, 3))

# Sky lanterns (verse 2)
n_ln = 26
ln_x = rng.uniform(60, W - 60, n_ln)
ln_t0 = rng.uniform(T_SWITCH - 6, T_OUTRO + 1, n_ln)
ln_sp = rng.uniform(70, 160, n_ln)
ln_sc = rng.uniform(0.45, 1.25, n_ln)
ln_ph = rng.uniform(0, 6.28, n_ln)


def lantern_mask(s):
    w, h = int(46 * s) | 1, int(64 * s) | 1
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    v = y / (h - 1)
    half = (0.36 + 0.14 * v) * w        # wider at the bottom
    m = np.clip(half - np.abs(x - w / 2), 0, 1) * np.clip(1.5 - np.abs(v - 0.5) * 2.4, 0, 1)
    return np.clip(m, 0, 1)


LN_MASKS = {round(s, 2): lantern_mask(s) for s in np.arange(0.4, 1.31, 0.05)}

# Marigold petals (verse 2)
n_pt = 80
pt_x = rng.uniform(-50, W + 50, n_pt)
pt_t0 = rng.uniform(T_SWITCH - 8, T_OUTRO, n_pt)
pt_sp = rng.uniform(160, 330, n_pt)
pt_rot = rng.uniform(0, 6.28, n_pt)
pt_rs = rng.uniform(-3, 3, n_pt)
pt_sz = rng.uniform(9, 20, n_pt)
pt_col = np.array([(255, 160, 20), (255, 196, 40), (235, 90, 20), (250, 120, 150)], np.float32)
pt_c = rng.integers(0, 4, n_pt)


def petal_mask(size, ang):
    r = int(size * 1.2) + 2
    y, x = np.mgrid[-r:r + 1, -r:r + 1].astype(np.float32)
    c, s = math.cos(ang), math.sin(ang)
    u, v = x * c + y * s, -x * s + y * c
    d = (u / size) ** 2 + (v / (size * 0.45)) ** 2
    return np.clip((1 - d) * 3, 0, 1)


# ---------------------------------------------------------------- text
def lyric_at(t):
    cur, start, nxt = "", 0.0, DUR
    for i, (ts, txt) in enumerate(LYRICS):
        if ts <= t:
            cur, start = txt, ts
            nxt = LYRICS[i + 1][0] if i + 1 < len(LYRICS) else DUR
    return cur, start, nxt


_text_cache = {}


def text_layers(txt, size, font=FONT, tracking=4):
    key = (txt, size, font)
    if key in _text_cache:
        return _text_cache[key]
    f = ImageFont.truetype(font, size)
    widths = [f.getlength(ch) for ch in txt]
    tw = int(sum(widths) + tracking * max(len(txt) - 1, 0))
    pad = 80
    img = Image.new("L", (tw + pad * 2, size * 2 + pad), 0)
    d = ImageDraw.Draw(img)
    x = pad
    for ch, cw in zip(txt, widths):
        d.text((x, pad // 2), ch, font=f, fill=255)
        x += cw + tracking
    sharp = np.asarray(img, np.float32) / 255
    glow = np.asarray(img.filter(ImageFilter.GaussianBlur(22)), np.float32) / 255
    _text_cache[key] = (sharp, glow)
    return sharp, glow


def draw_text(frame, txt, cy, alpha, size, col, glow_col, rise=0.0, font=FONT):
    if not txt or alpha <= 0:
        return
    sharp, glow = text_layers(txt, size, font)
    cx = W // 2
    cyy = cy + rise
    add(frame, glow, cx, cyy, glow_col, 1.6 * alpha)
    over(frame, sharp, cx, cyy, col, alpha)


# ---------------------------------------------------------------- audio
def load_env(audio):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", audio, "-ac", "1", "-ar", "24000", "-f", "f32le", "-"],
        capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32)
    hop = 24000 // FPS
    n = len(a) // hop
    rms = np.sqrt((a[:n * hop].reshape(n, hop) ** 2).mean(1))
    rms = rms / (np.percentile(rms, 97) + 1e-6)
    env = np.zeros(NF, np.float32)
    env[:min(n, NF)] = rms[:NF]
    # fast attack, slow release
    out, v = np.zeros_like(env), 0.0
    for i, x in enumerate(env):
        v = x if x > v else v * 0.88 + x * 0.12
        out[i] = v
    return np.clip(out, 0, 1.4)


ENV = None


def init(env):
    global ENV
    ENV = env


# ---------------------------------------------------------------- scenes
def water(frame, t, warmth):
    """Reflect the sky into the lake with horizontal ripples."""
    lake_h = H - HORIZON
    rows = np.arange(lake_h, dtype=np.float32)
    depth = rows / lake_h                      # 0 at horizon, 1 at bottom
    src_rows = np.clip(HORIZON - 1 - (rows * 1.5).astype(int), 0, HORIZON - 1)
    shift = (np.sin(rows * 0.09 + t * 2.2) * (4 + 26 * depth)
             + np.sin(rows * 0.031 - t * 1.3) * (3 + 14 * depth)).astype(int)
    refl = frame[src_rows]
    idx = (np.arange(W)[None, :] + shift[:, None]) % W
    refl = np.take_along_axis(refl, idx[:, :, None].repeat(3, 2), axis=1)
    dark = (0.55 - 0.3 * depth)[:, None, None]
    tint = np.array([8, 10, 30], np.float32) * (1 - warmth) + np.array([40, 6, 20], np.float32) * warmth
    frame[HORIZON:] = refl * dark + tint * (1 - dark)
    # thin horizon haze
    hz = np.exp(-((np.arange(H) - HORIZON) / 18.0) ** 2)[:, None, None].astype(np.float32)
    frame += hz * (np.array([90, 70, 140], np.float32) * (1 - warmth)
                   + np.array([255, 150, 80], np.float32) * warmth) * 0.35


def moon_streaks(frame, t, cx, color, k):
    for i in range(46):
        y = HORIZON + 8 + i ** 1.55 * 2.3
        if y >= H:
            break
        depth = (y - HORIZON) / (H - HORIZON)
        w = 40 + 200 * depth * (0.6 + 0.4 * math.sin(i * 1.7 + t * 3.1))
        x = cx + 30 * depth * math.sin(i * 0.8 + t * 1.9)
        flick = 0.55 + 0.45 * math.sin(i * 2.3 + t * 5.0)
        h0, w0 = 3 + int(5 * depth), int(w)
        streak = np.clip(1 - np.abs(np.linspace(-1, 1, w0)), 0, 1)[None, :] ** 0.7
        streak = np.repeat(streak, h0, 0)
        add(frame, streak, x, y, color, k * flick * (1 - 0.55 * depth))


def scene_night(t, e, fade):
    f = SKY1.copy()
    f = np.concatenate([f, np.zeros((H - HORIZON, W, 3), np.float32)], 0)
    # stars
    for i in range(n_st):
        b = st_b[i] * (0.55 + 0.45 * math.sin(t * st_sp[i] + st_ph[i]))
        add(f, STAR_SPR, st_x[i], st_y[i], (255, 245, 230), b * 1.3)
    # moon: slowly rising, halo breathing with the music
    my_ = MOON_C[1] - 40 * smooth(t / 14)
    add(f, G_HALO, MOON_C[0], my_, (90, 80, 170), 0.55 + 0.35 * e)
    add(f, G_BIG, MOON_C[0], my_, (255, 230, 200), 0.6 + 0.25 * e)
    over(f, MOON_MASK * MOON_TEX, MOON_C[0], my_, (255, 247, 228), 1.0)
    water(f, t, 0.0)
    moon_streaks(f, t, MOON_C[0], (255, 235, 200), 0.9 + 0.4 * e)
    # diyas on the water
    for i in range(n_dy):
        d = dy_depth[i]
        y = HORIZON + 30 + d * (H - HORIZON - 160) + 6 * math.sin(t * 1.6 + dy_ph[i])
        x = (dy_x0[i] + dy_sp[i] * t) % (W + 160) - 80
        s = 0.6 + 1.3 * d
        flick = 0.85 + 0.15 * math.sin(t * 13 + dy_ph[i] * 5)
        add(f, G_MED, x, y + 40 * s, (255, 120, 30), 0.35 * s * flick)          # reflection
        bowl = np.clip(1 - ((np.mgrid[-12:13, -30:31][1] / 30.0) ** 2
                            + (np.mgrid[-12:13, -30:31][0] / 12.0) ** 2), 0, 1)
        bowl = np.asarray(Image.fromarray((bowl * 255).astype(np.uint8)).resize(
            (max(int(61 * s), 3), max(int(25 * s), 3))), np.float32) / 255
        over(f, bowl, x, y + 8 * s, (120, 50, 20), 0.95)
        add(f, G_MED, x, y - 10 * s, (255, 150, 50), (0.9 + 0.5 * e) * s * flick)
        add(f, G_SMALL, x, y - 12 * s, (255, 240, 180), 1.4 * flick)
    # fireflies
    for i in range(n_ff):
        x = ff_x[i] + ff_a[i, 0] * math.sin(t * ff_f[i, 0] * 6.28 + ff_ph[i, 0])
        y = ff_y[i] + ff_a[i, 1] * math.sin(t * ff_f[i, 1] * 6.28 + ff_ph[i, 1]) - t * 6
        blink = max(0.0, math.sin(t * 2.1 + ff_ph[i, 2])) ** 3
        add(f, G_SMALL, x, y, (190, 255, 140), (0.25 + 0.75 * blink) * (0.7 + 0.5 * e))
    return f * fade


def scene_dusk(t, e, fade):
    lt = t - T_SWITCH
    f = SKY2.copy()
    f = np.concatenate([f, np.zeros((H - HORIZON, W, 3), np.float32)], 0)
    sun_y = SUN_C[1] + 60 - 50 * smooth(lt / 13)
    add(f, G_SUN, SUN_C[0], sun_y, (255, 110, 50), 0.55 + 0.35 * e)
    add(f, G_BIG, SUN_C[0], sun_y, (255, 220, 140), 0.9 + 0.3 * e)
    water(f, t, 1.0)
    moon_streaks(f, t, SUN_C[0], (255, 170, 90), 0.8 + 0.4 * e)
    # sky lanterns rising from the water
    for i in range(n_ln):
        age = t - ln_t0[i]
        if age < 0:
            continue
        s = ln_sc[i]
        y = HORIZON + 120 * s - age * ln_sp[i] * s
        if y < -100:
            continue
        x = ln_x[i] + 25 * math.sin(age * 0.9 + ln_ph[i])
        flick = 0.85 + 0.15 * math.sin(t * 11 + ln_ph[i] * 3)
        add(f, G_BIG if s > 1.0 else G_MED, x, y, (255, 120, 40), (0.35 + 0.35 * e) * s * flick)
        m = LN_MASKS[round(min(max(round(s / 0.05) * 0.05, 0.4), 1.3), 2)]
        over(f, m, x, y, (255, 170, 80), 0.95)
        add(f, m, x, y + 8 * s, (255, 200, 110), 0.7 * flick)
        add(f, G_SMALL, x, y + 22 * s, (255, 245, 200), 0.9 * flick * s)
    # falling marigold petals
    for i in range(n_pt):
        age = t - pt_t0[i]
        y = -40 + age * pt_sp[i]
        if age < 0 or y > H + 40:
            continue
        x = pt_x[i] + 50 * math.sin(age * 1.4 + pt_rot[i])
        m = petal_mask(pt_sz[i], pt_rot[i] + age * pt_rs[i])
        over(f, m, x, y, pt_col[pt_c[i]], 0.92)
    return f * fade


# ---------------------------------------------------------------- frame
def render(fi):
    t = fi / FPS
    e = float(ENV[fi])
    if t < T_SWITCH:
        fade = smooth(t / 0.6)
        f = scene_night(t, e, fade)
    else:
        f = scene_dusk(t, e, 1.0)
        if t >= T_OUTRO:                           # darken for outro card
            f *= 1 - 0.7 * smooth((t - T_OUTRO) / 0.8)
    # flash bridging the two scenes (original has a cut at 13.5-14s)
    flash = math.exp(-((t - 13.95) / 0.22) ** 2)
    f += flash * np.array([255, 210, 170], np.float32)

    # lyrics
    txt, st, nx = lyric_at(t)
    if txt and t < T_OUTRO:
        a_in = smooth((t - st) / 0.25)
        a_out = 1 - smooth((t - (nx - 0.12)) / 0.12)
        a = a_in * a_out
        rise = 22 * (1 - a_in)
        big = txt == "Bairi Piya"
        size = 150 if big else 112
        if t < T_SWITCH:
            draw_text(f, txt, 360, a, size, (255, 246, 232), (150, 130, 255), rise)
        else:
            draw_text(f, txt, 360, a, size, (255, 248, 230), (255, 150, 60), rise)
    if t >= T_OUTRO:
        a = smooth((t - T_OUTRO - 0.3) / 0.7)
        draw_text(f, "Bairi Piya", 860, a, 190, (255, 240, 220), (255, 120, 70), 30 * (1 - a))
        a2 = smooth((t - T_OUTRO - 0.9) / 0.6)
        draw_text(f, "where every glance speaks", 1010, a2, 58, (240, 200, 180), (200, 80, 60),
                  0, FONT_LIGHT)
    # vignette + film grain
    f *= VIGNETTE
    f += np.random.default_rng(fi).normal(0, 3.0, (H, W, 1)).astype(np.float32)
    return np.clip(f, 0, 255).astype(np.uint8).tobytes()


VIGNETTE = (1 - 0.45 * np.clip(((XX - W / 2) / (W * 0.75)) ** 2 + ((YY - H / 2) / (H * 0.7)) ** 2, 0, 1)
            )[:, :, None].astype(np.float32)


def main():
    audio, out = sys.argv[1], sys.argv[2]
    env = load_env(audio)
    ff = subprocess.Popen([
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-i", audio, "-map", "0:v", "-map", "1:a",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out,
    ], stdin=subprocess.PIPE)
    frames = range(NF) if len(sys.argv) < 4 else [int(x) for x in sys.argv[3].split(",")]
    with Pool(4, initializer=init, initargs=(env,)) as pool:
        for k, buf in enumerate(pool.imap(render, frames, chunksize=4)):
            ff.stdin.write(buf)
            if k % 48 == 0:
                print(f"frame {k}/{len(frames)}", flush=True)
    ff.stdin.close()
    ff.wait()


if __name__ == "__main__":
    main()
