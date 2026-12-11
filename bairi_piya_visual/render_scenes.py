"""Multi-scene version of the Bairi Piya visual: the picture changes with the lyrics.

Scenes (start time -> picture):
  0.0  Akhiyaan akhiyon mein kyun   kohl-lined eye that glances and blinks
  2.5  daare na / Bol na / bole bin rain and ripples under a lamp glow
  5.5  kaahe jaane na / Haule se    swaying peacock feather
  8.0  mora haath kyun thaame na    mehndi mandala drawing itself
 10.5  Bairi Piya                   moonlit lake with diyas
 14.0  Kaliyan nadiyan sab sunlengi lotus opening on a flowing river
 17.5  Sakhiyan saari mohe chhedengi tumbling bangles and gulal bursts
 21.0  Haule se mora haath kyu ...  red thread between two lights
 24.0  Bairi Piya                   dusk with sky lanterns and marigolds
 27.0  title card

Usage: python3 render_scenes.py <audio.m4a> <out.mp4>
"""
import math
import subprocess
import sys
from multiprocessing import Pool

import numpy as np

import render as R
from render import W, H, FPS, NF, add, over, smooth, glow_sprite, draw_text, lyric_at

rng = np.random.default_rng(11)
YY, XX = R.YY, R.XX


def vgrad(top, bot, h=H):
    t = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    top, bot = np.asarray(top, np.float32), np.asarray(bot, np.float32)
    return np.repeat(top + (bot - top) * t, W, axis=1)


def box(cx, cy, hw, hh):
    """Coordinate grids for a box around (cx, cy), clipped to frame."""
    x0, x1 = max(int(cx - hw), 0), min(int(cx + hw), W)
    y0, y1 = max(int(cy - hh), 0), min(int(cy + hh), H)
    return (slice(y0, y1), slice(x0, x1)), XX[y0:y1, x0:x1] - cx, YY[y0:y1, x0:x1] - cy


def paint(frame, sl, mask, color):
    reg = frame[sl]
    m = mask[..., None]
    reg *= 1 - m
    reg += m * np.asarray(color, np.float32)


G_DUST = glow_sprite(10, 2.0)
G_MED = R.G_MED
G_BIG = R.G_BIG
G_SMALL = R.G_SMALL

dust = rng.uniform(0, 1, (120, 4))


def gold_dust(f, t, color=(255, 210, 140), k=0.7, n=60):
    for i in range(n):
        x = (dust[i, 0] * W + 30 * math.sin(t * 0.7 + i)) % W
        y = (dust[i, 1] * H - t * (20 + 40 * dust[i, 2])) % H
        tw = 0.4 + 0.6 * max(0.0, math.sin(t * 3 + dust[i, 3] * 6.28))
        add(f, G_DUST, x, y, color, k * tw)


# ---------------------------------------------------------------- A: the eye
def scene_eye(t, lt, e):
    f = vgrad((20, 4, 14), (60, 8, 24))
    add(f, R.G_HALO, 540, 960, (120, 20, 40), 0.6 + 0.3 * e)
    sl, x, y = box(540, 960, 500, 300)
    a, h = 400.0, 175.0
    # blinks at ~1.15s and ~2.2s
    bl = min(abs(lt - 1.15), abs(lt - 2.25))
    o = 0.06 + 0.94 * smooth(bl / 0.12)
    xn = np.clip(x / a, -1, 1)
    curve = np.clip(1 - xn ** 2, 0, 1) ** 0.85
    up, lo = -h * curve * o, h * 0.82 * curve * o
    inside = (np.abs(x) < a) & (y > up) & (y < lo)
    soft_in = np.clip(np.minimum(y - up, lo - y) / 3.0, 0, 1) * inside
    # iris looks left then right
    ix = 120 * math.sin(lt * 1.6 - 0.6)
    r = np.sqrt((x - ix) ** 2 + (y - 8) ** 2)
    sclera = np.stack([250 - 0.05 * np.abs(x), 238 - 0.06 * np.abs(x), 225 - 0.08 * np.abs(x)], -1)
    ang = np.arctan2(y - 8, x - ix)
    fib = 0.85 + 0.15 * np.sin(ang * 40 + r * 0.05)
    iris_col = np.stack([150 * fib + 60 * (1 - r / 120), 80 * fib + 30 * (1 - r / 120), 25 * fib + 10 * 0], -1)
    iris = np.clip(118 - r, 0, 1)
    pupil = np.clip(48 + 6 * e - r, 0, 1)
    col = sclera * (1 - iris[..., None]) + iris_col * iris[..., None]
    col = col * (1 - pupil[..., None]) + np.array([8, 3, 4], np.float32) * pupil[..., None]
    hl = np.exp(-(((x - ix + 38) ** 2 + (y + 30) ** 2) / 260.0))
    col += hl[..., None] * 230
    # lid shadow
    col *= (0.55 + 0.45 * np.clip((y - up) / 60, 0, 1))[..., None]
    paint(f, sl, soft_in, 0)
    f[sl] += col * soft_in[..., None]
    # kohl liner + wing
    d_up = np.where(np.abs(x) < a * 1.02, np.abs(y - up), 1e3)
    d_lo = np.where(np.abs(x) < a * 0.95, np.abs(y - lo), 1e3)
    liner = np.clip(1 - d_up / (10 + 8 * curve), 0, 1) + np.clip(1 - d_lo / 5, 0, 1) * 0.8
    wx = x - a
    wing = (wx > -30) & (wx < 120) & (np.abs(y - (-wx * 0.55 - 6 * o)) < 9 * (1 - np.clip(wx / 120, 0, 1)) + 1)
    liner = np.clip(liner + wing, 0, 1)
    paint(f, sl, liner, (10, 4, 6))
    # brow arc
    bsl, bx, by = box(540, 700, 460, 80)
    bc = -55 * np.clip(1 - (bx / 430) ** 2, 0, 1)
    brow = np.clip(1 - np.abs(by - bc) / (9 * np.clip(1 - (bx / 430) ** 2, 0, 1) + 0.5), 0, 1)
    paint(f, bsl, brow * 0.9, (25, 10, 12))
    # bindi + sparkles
    add(f, glow_sprite(26, 0.5), 540, 620, (150, 0, 10), 1.6)
    add(f, G_MED, 540, 620, (255, 40, 60), 0.6 + 0.4 * e)
    gold_dust(f, t, (255, 180, 150), 0.6)
    return f


# ---------------------------------------------------------------- B: rain
n_rain = 260
rn = rng.uniform(0, 1, (n_rain, 4))
RAIN_SPR = (np.linspace(0, 1, 70, dtype=np.float32)[:, None] ** 2) * np.array([[0.4, 1.0, 0.4]], np.float32)
n_rip = 26
rp = rng.uniform(0, 1, (n_rip, 3))
FLOOR = 1350


def scene_rain(t, lt, e):
    f = vgrad((6, 14, 26), (18, 36, 56))
    f[FLOOR:] = vgrad((10, 22, 36), (4, 8, 14), H - FLOOR)
    add(f, R.G_HALO, 820, 420, (255, 170, 90), 0.55 + 0.3 * e)    # lamp glow
    add(f, G_BIG, 820, 420, (255, 210, 150), 1.0)
    add(f, G_SMALL, 820, 420, (255, 250, 230), 2.5)
    # lamp post
    f[440:FLOOR, 812:828] = f[440:FLOOR, 812:828] * 0.2 + np.array([10, 12, 16], np.float32) * 0.8
    # reflection of the lamp on wet ground
    for i in range(20):
        yy = FLOOR + 12 + i * 26
        add(f, np.ones((4, int(120 + 10 * math.sin(lt * 4 + i))), np.float32), 820 + 8 * math.sin(i + lt * 3),
            yy, (255, 190, 120), 0.5 * (1 - i / 20))
    # rain streaks
    for i in range(n_rain):
        sp = 1400 + 900 * rn[i, 2]
        x = (rn[i, 0] * (W + 200) - 100 + lt * 120) % W
        y = (rn[i, 1] * (FLOOR + 200) + lt * sp) % (FLOOR + 200) - 100
        near = math.hypot(x - 820, y - 420)
        k = 0.35 + 1.4 * math.exp(-near / 350)
        add(f, RAIN_SPR, x, y, (200, 220, 255), k * (0.6 + 0.4 * rn[i, 3]))
    # ripples on the ground
    for i in range(n_rip):
        per = 0.9 + rp[i, 2]
        age = (lt + rp[i, 1] * per) % per
        rr = 10 + age * 90
        cx, cy = rp[i, 0] * W, FLOOR + 40 + rp[i, 1] * (H - FLOOR - 120)
        sl, x, y = box(cx, cy, rr + 4, rr * 0.3 + 4)
        d = np.sqrt(x ** 2 + (y / 0.3) ** 2)
        ring = np.clip(1 - np.abs(d - rr) / 2.5, 0, 1) * (1 - age / per)
        f[sl] += ring[..., None] * np.array([170, 200, 240], np.float32) * 0.6
    return f


# ---------------------------------------------------------------- C: peacock feather
def scene_feather(t, lt, e):
    f = vgrad((2, 20, 30), (4, 40, 36))
    add(f, R.G_HALO, 540, 900, (20, 120, 110), 0.5 + 0.3 * e)
    sway = 0.12 * math.sin(lt * 1.3)
    c, s = math.cos(sway), math.sin(sway)
    px, py = 540, 1700                      # pivot at the quill
    sl, x, y = box(540, 1000, 540, 960)
    u = (x + 540 - px) * c + (y + 1000 - py) * s
    v = -(x + 540 - px) * s + (y + 1000 - py) * c        # v negative = up the feather
    ex, ey = u, v + 900                                   # eye centre 900px up
    # barbs: fan of fine fibres from the shaft
    shaft_d = np.abs(u)
    vn = np.clip(-v / 1250, 0, 1)
    width = 330 * np.sin(np.pi * np.clip(vn * 0.92 + 0.05, 0, 1)) ** 0.7
    barb_ang = np.arctan2(np.abs(u), -v - (-v) * 0.0 + 1) * 1.0
    fibre = 0.5 + 0.5 * np.sin((-v * 0.9 + np.abs(u) * 0.75) * 0.25 + lt * 0.6)
    feather = np.clip((width - shaft_d) / 40, 0, 1) * (v < 0) * (v > -1250)
    bc = np.stack([40 + 60 * fibre, 120 + 80 * fibre, 70 + 40 * fibre], -1)
    bc = bc * (0.55 + 0.45 * fibre[..., None])
    paint(f, sl, feather * 0.85, 0)
    f[sl] += bc * (feather * 0.85)[..., None]
    # eye of the feather: concentric shapes
    def ell(sx, sy, oy=0.0):
        return np.sqrt((ex / sx) ** 2 + ((ey - oy) / sy) ** 2)
    shimmer = 0.85 + 0.15 * np.sin(np.arctan2(ey, ex) * 30 + lt * 2)
    layers = [
        (ell(250, 310, 20), (170, 140, 40)),      # bronze outer
        (ell(200, 250, 25), (40, 150, 90)),       # green
        (ell(150, 190, 30), (210, 170, 70)),      # gold
        (ell(115, 150, 30), (20, 150, 170)),      # turquoise
        (ell(70, 95, 45), (10, 20, 90)),          # navy heart
    ]
    for d, colr in layers:
        m = np.clip((1 - d) * 18, 0, 1) * feather.clip(0.0, 1) ** 0
        m = m * (v < 0)
        paint(f, sl, m, np.asarray(colr, np.float32))
        f[sl] *= np.where(m[..., None] > 0, shimmer[..., None] ** 0.5, 1)
    # shaft
    shaft = np.clip(1 - shaft_d / (3 + 5 * (1 - vn)), 0, 1) * (v < 0) * (v > -1150)
    paint(f, sl, shaft, (235, 225, 190))
    add(f, G_BIG, 540 + 900 * math.sin(sway), 1700 - 900 * math.cos(sway), (60, 200, 220), 0.4 + 0.4 * e)
    gold_dust(f, t, (190, 255, 220), 0.6)
    return f


# ---------------------------------------------------------------- D: mehndi mandala
MR = np.sqrt((XX - 540) ** 2 + (YY - 1000) ** 2)
MT = np.arctan2(YY - 1000, XX - 540)


def scene_mandala(t, lt, e):
    f = vgrad((30, 6, 24), (60, 14, 30))
    reveal = 80 + 520 * smooth(lt / 2.0)
    acc = np.zeros((H, W), np.float32)
    rot = lt * 0.25
    layers = [  # (radius, amplitude, petals, width, rotation dir)
        (70, 18, 8, 3.0, 1), (130, 30, 12, 3.0, -1), (200, 38, 16, 3.5, 1),
        (290, 45, 20, 3.5, -1), (380, 40, 24, 3.0, 1), (460, 25, 36, 2.5, -1),
    ]
    for r0, amp, n, w, dirn in layers:
        th = MT + dirn * rot
        rr = r0 + amp * np.abs(np.cos(n * th / 2))
        acc += np.exp(-((MR - rr) / w) ** 2)
        acc += 0.6 * np.exp(-((MR - r0 + 6) / (w * 0.8)) ** 2)
        # dot ring
        dots = np.cos(n * th) > 0.985
        acc += 0.9 * dots * np.exp(-((MR - (r0 + amp + 14)) / 4) ** 2)
    # radial petal veins
    acc += 0.5 * np.exp(-((np.cos(24 * (MT + rot)) - 1) * 60) ** 2) * (MR > 470) * (MR < 560)
    acc *= np.clip((reveal - MR) / 30, 0, 1)
    col = np.array([230, 140, 90], np.float32)       # henna / rose-gold
    f += np.clip(acc, 0, 1.2)[..., None] * col * (0.85 + 0.3 * e)
    add(f, G_BIG, 540, 1000, (255, 120, 80), 0.5 + 0.4 * e)
    gold_dust(f, t, (255, 190, 140), 0.5)
    return f


# ---------------------------------------------------------------- F: lotus on a river
def petal(length, width, ang, base_x, base_y):
    r = int(length) + 4
    sl, x, y = box(base_x, base_y, r, r)
    c, s = math.cos(ang), math.sin(ang)
    u = x * s - y * c            # along petal (ang=0 means straight up)
    v = x * c + y * s
    un = u / length
    half = width * np.clip(np.sin(np.pi * np.clip(un, 0, 1)), 0, 1) ** 0.8
    m = np.clip((half - np.abs(v)) / 2.5, 0, 1) * (un > 0) * (un < 1)
    shade = np.clip(un, 0, 1)
    return sl, m, shade


def scene_lotus(t, lt, e):
    f = vgrad((250, 170, 150), (120, 60, 110))
    river_top = 1150
    rv = vgrad((60, 90, 140), (14, 24, 60), H - river_top)
    yy = np.arange(H - river_top, dtype=np.float32)[:, None]
    waves = 0.5 + 0.5 * np.sin(XX[river_top:] * 0.012 * (1 + yy / 400) - lt * 3 + yy * 0.05)
    rv += (waves ** 8)[..., None] * np.array([200, 170, 180], np.float32) * (0.25 + 0.3 * yy / H)[..., None]
    f[river_top:] = rv
    add(f, R.G_HALO, 540, 900, (255, 200, 180), 0.6 + 0.3 * e)
    cx, cy = 540, 1210
    op = smooth(lt / 2.6)
    # lily pads
    for px, py, pr in [(250, 1330, 150), (850, 1290, 120), (680, 1480, 170)]:
        sl, x, y = box(px, py, pr, pr * 0.35)
        d = np.sqrt(x ** 2 + (y / 0.35) ** 2)
        notch = ~((np.abs(np.arctan2(y, x) - 0.5) < 0.18))
        m = np.clip((pr - d) / 3, 0, 1) * notch
        paint(f, sl, m, (40, 110, 60))
    # petals: back ring then front ring
    rings = [(9, 390, 105, 1.25), (7, 345, 99, 0.85), (5, 300, 90, 0.45)]
    for n, L, Wd, spread in rings:
        for k in range(n):
            frac = (k / (n - 1)) * 2 - 1
            ang = frac * spread * (0.25 + 0.75 * op) + 0.03 * math.sin(lt * 1.5 + k)
            sl, m, shade = petal(L * (0.7 + 0.3 * op), Wd, ang, cx, cy)
            col = np.stack([255 - 30 * shade, 150 + 70 * shade, 190 + 40 * shade], -1) * (0.75 + 0.25 * shade[..., None])
            paint(f, sl, m * 0.97, 0)
            f[sl] += col * (m * 0.97)[..., None]
            edge = np.clip(m * 4, 0, 1) - m
            f[sl] -= edge[..., None] * 60
    add(f, G_MED, cx, cy - 40, (255, 230, 120), 0.8 + 0.6 * e)
    gold_dust(f, t, (255, 240, 200), 0.6)
    return f


# ---------------------------------------------------------------- G: bangles + gulal
n_bg = 14
bg = rng.uniform(0, 1, (n_bg, 6))
BG_COL = np.array([(220, 20, 60), (255, 190, 40), (30, 160, 90), (40, 90, 220), (240, 90, 180),
                   (255, 120, 20), (150, 40, 200)], np.float32)
GULAL = [(1.0, 300, 700, (255, 60, 150)), (1.6, 800, 1300, (60, 210, 110)), (2.1, 260, 1450, (255, 200, 40)),
         (2.6, 760, 600, (140, 70, 230)), (3.1, 520, 1000, (255, 90, 40))]
GL_SPR = glow_sprite(420, 1.4)


def scene_bangles(t, lt, e):
    f = vgrad((255, 180, 90), (220, 70, 60))
    for t0, gx, gy, gc in GULAL:
        a = lt - (t0 - 1.0)
        if a > 0:
            k = smooth(a / 0.5) * math.exp(-max(a - 0.5, 0) / 2.5)
            spr = GL_SPR if a > 0.4 else glow_sprite(int(60 + 900 * a), 1.4)
            add(f, spr, gx, gy, (np.asarray(gc) - 230) * 0.9, k)
    for i in range(n_bg):
        x = bg[i, 0] * W
        fall = (lt * (250 + 200 * bg[i, 1]) + bg[i, 2] * 2200) % 2300 - 200
        y = fall
        R0 = 70 + 50 * bg[i, 3]
        tilt = lt * (1 + 2 * bg[i, 4]) + bg[i, 5] * 6
        sq = 0.25 + 0.75 * abs(math.cos(tilt))
        rot = tilt * 0.7
        sl, xx, yy = box(x, y, R0 + 16, R0 + 16)
        c, s = math.cos(rot), math.sin(rot)
        u, v = xx * c + yy * s, -xx * s + yy * c
        d = np.sqrt(u ** 2 + (v / sq) ** 2)
        band = np.clip(1 - np.abs(d - R0) / 9, 0, 1) ** 0.6
        col = BG_COL[i % len(BG_COL)]
        stripes = 0.75 + 0.25 * np.sign(np.sin(np.arctan2(v / sq, u) * 18))
        paint(f, sl, band, 0)
        f[sl] += band[..., None] * col * stripes[..., None]
        spec = np.clip(1 - np.abs(d - R0 + 3) / 2, 0, 1) * (np.arctan2(v, u) < -1.2)
        f[sl] += spec[..., None] * 220
    gold_dust(f, t, (255, 255, 220), 0.9, 90)
    return f


# ---------------------------------------------------------------- H: red thread
def scene_thread(t, lt, e):
    f = vgrad((6, 4, 20), (24, 8, 40))
    for i in range(160):
        add(f, R.STAR_SPR, R.st_x[i], R.st_y[i] * 1.5, (255, 240, 230), R.st_b[i] * (0.6 + 0.4 * math.sin(t * 2 + i)))
    gap = 520 - 400 * smooth(lt / 2.8)
    lx, rx, cy = 540 - gap / 2, 540 + gap / 2, 1050
    ly = cy + 40 * math.sin(lt * 1.4)
    ry = cy - 40 * math.sin(lt * 1.4 + 0.5)
    n = 240
    for k in range(n + 1):
        s = k / n
        x = lx + (rx - lx) * s
        sag = 260 * math.sin(math.pi * s) * (gap / 520) + 30 * math.sin(s * 9 - lt * 4) * math.sin(math.pi * s)
        y = ly + (ry - ly) * s + sag
        add(f, G_SMALL, x, y, (255, 30, 50), 0.35 + 0.25 * e)
    for x, y in [(lx, ly), (rx, ry)]:
        add(f, R.G_HALO, x, y, (180, 30, 60), 0.35 + 0.25 * e)
        add(f, G_BIG, x, y, (255, 120, 90), 0.9 + 0.4 * e)
        add(f, G_SMALL, x, y, (255, 250, 230), 3.0)
    if gap < 180:                         # almost touching: sparkle
        k = 1 - gap / 180
        add(f, G_BIG, 540, cy + 200 * (gap / 520), (255, 200, 160), k * (0.5 + 0.5 * math.sin(lt * 20)))
    gold_dust(f, t, (255, 160, 180), 0.6)
    return f


# ---------------------------------------------------------------- timeline
def night(t, lt, e):
    return R.scene_night(t, e, 1.0)


def dusk(t, lt, e):
    return R.scene_dusk(t, e, 1.0)


SCENES = [
    (0.0, scene_eye, (255, 120, 120)),
    (2.5, scene_rain, (120, 170, 255)),
    (5.5, scene_feather, (80, 230, 200)),
    (8.0, scene_mandala, (255, 140, 90)),
    (10.5, night, (150, 130, 255)),
    (14.0, scene_lotus, (255, 90, 160)),
    (17.5, scene_bangles, (255, 60, 120)),
    (21.0, scene_thread, (255, 40, 60)),
    (24.0, dusk, (255, 150, 60)),
]
XF = 0.3   # crossfade seconds


def scene_frame(t, e):
    idx = max(i for i, s in enumerate(SCENES) if s[0] <= t)
    st, fn, gc = SCENES[idx]
    fr = fn(t, t - st, e)
    if idx > 0 and t - st < XF and st != 14.0:          # crossfade from previous scene
        pst, pfn, _ = SCENES[idx - 1]
        a = smooth((t - st) / XF)
        fr = pfn(t, t - pst, e) * (1 - a) + fr * a
    return fr, gc


ENV = None


def init(env):
    global ENV
    ENV = env


def render(fi):
    t = fi / FPS
    e = float(ENV[fi])
    f, gc = scene_frame(t, e)
    if t < 0.5:
        f *= smooth(t / 0.5)
    if t >= R.T_OUTRO:
        f *= 1 - 0.7 * smooth((t - R.T_OUTRO) / 0.8)
    flash = math.exp(-((t - 13.95) / 0.22) ** 2)
    f += flash * np.array([255, 210, 170], np.float32)
    txt, st, nx = lyric_at(t)
    if txt and t < R.T_OUTRO:
        a_in = smooth((t - st) / 0.25)
        a = a_in * (1 - smooth((t - (nx - 0.12)) / 0.12))
        size = 150 if txt == "Bairi Piya" else 112
        # dark backing so text reads on bright scenes
        draw_text(f, txt, 360, a, size, (255, 248, 236), gc, 22 * (1 - a_in))
    if t >= R.T_OUTRO:
        a = smooth((t - R.T_OUTRO - 0.3) / 0.7)
        draw_text(f, "Bairi Piya", 860, a, 190, (255, 240, 220), (255, 120, 70), 30 * (1 - a))
        a2 = smooth((t - R.T_OUTRO - 0.9) / 0.6)
        draw_text(f, "where every glance speaks", 1010, a2, 58, (240, 200, 180), (200, 80, 60), 0, R.FONT_LIGHT)
    f *= R.VIGNETTE
    f += np.random.default_rng(fi).normal(0, 2.0, (H, W, 1)).astype(np.float32)
    return np.clip(f, 0, 255).astype(np.uint8).tobytes()


def main():
    audio, out = sys.argv[1], sys.argv[2]
    env = R.load_env(audio)
    ff = subprocess.Popen([
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-i", audio, "-map", "0:v", "-map", "1:a",
        "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out,
    ], stdin=subprocess.PIPE)
    with Pool(4, initializer=init, initargs=(env,)) as pool:
        for k, buf in enumerate(pool.imap(render, range(NF), chunksize=4)):
            ff.stdin.write(buf)
            if k % 96 == 0:
                print(f"frame {k}/{NF}", flush=True)
    ff.stdin.close()
    ff.wait()


if __name__ == "__main__":
    main()
