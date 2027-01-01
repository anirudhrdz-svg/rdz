"""Realistic multi-scene Bairi Piya visual, rendered at 240 fps.

Same scenes and lyric timing as render_scenes.py, rebuilt with more physical
rendering: fBm textures (skin, wood, clouds, smoke), perspective water that
reflects and breaks up the sky, real-ish flames, lashes, iris fibres, henna on
skin, volumetric colour powder, bloom, highlight roll-off and camera push-ins.

Usage: python3 render_real.py <audio.m4a> <out.mp4> [fps] [motion-blur sub-frames]
e.g. 60 fps with 4 sub-frames of camera-style motion blur: ... out.mp4 60 4
Cinematic look (film grade, halation, anamorphic flares, letterbox, subtitles): ... out.mp4 24 4 cine
"""
import math
import subprocess
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

import render as R
from render import W, H, smooth, glow_sprite, draw_text, lyric_at, add, over

FPS = int(sys.argv[3]) if len(sys.argv) > 3 else 240
DUR = 30.0
NF = int(FPS * DUR)
SUB = int(sys.argv[4]) if len(sys.argv) > 4 else 1   # sub-frames blended per frame
CINE = len(sys.argv) > 5 and sys.argv[5] == "cine"
SHUTTER = 0.5 if CINE else 0.7                       # fraction of the frame interval the shutter is open (0.5 = 180 deg)
BAR = 130                                            # letterbox bar height in cine mode
XX, YY = R.XX, R.YY
rng = np.random.default_rng(21)


# =============================================================== noise
def fbm_tile(n, beta, seed, aniso=1.0):
    r = np.random.default_rng(seed)
    F = np.fft.fft2(r.normal(size=(n, n)))
    fy = np.fft.fftfreq(n)[:, None]
    fx = np.fft.fftfreq(n)[None, :]
    f = np.sqrt(fx ** 2 + (fy * aniso) ** 2)
    f[0, 0] = 1
    F *= f ** (-beta / 2)
    F[0, 0] = 0
    o = np.real(np.fft.ifft2(F))
    return ((o - o.mean()) / o.std()).astype(np.float32)


def samp(tex, u, v):
    n0, n1 = tex.shape
    u = np.mod(u, n1)
    v = np.mod(v, n0)
    x0 = u.astype(np.int32) % n1
    y0 = v.astype(np.int32) % n0
    fx = u - x0
    fy = v - y0
    x1 = (x0 + 1) % n1
    y1 = (y0 + 1) % n0
    a = tex[y0, x0]
    b = tex[y0, x1]
    c = tex[y1, x0]
    d = tex[y1, x1]
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy


T_CLOUD = fbm_tile(1024, 3.0, 1)
T_DET = fbm_tile(512, 2.0, 2)
T_FINE = fbm_tile(256, 1.2, 4)
T_WAT = fbm_tile(512, 3.0, 3)

# water gradient mip chain
MIP_SIG = [0, 1.5, 4, 10, 24]
MGX, MGY = [], []
for s_ in MIP_SIG:
    tw = gaussian_filter(T_WAT, s_, mode="wrap") if s_ else T_WAT
    MGX.append((np.roll(tw, -1, 1) - np.roll(tw, 1, 1)) / 2)
    MGY.append((np.roll(tw, -1, 0) - np.roll(tw, 1, 0)) / 2)
_gn = MGX[0].std()
MGX = [g / _gn for g in MGX]
MGY = [g / _gn for g in MGY]
MIP_FOOT = np.array([0.0, 3.0, 8.0, 20.0, 48.0])


def box(cx, cy, hw, hh):
    x0, x1 = max(int(cx - hw), 0), min(int(cx + hw), W)
    y0, y1 = max(int(cy - hh), 0), min(int(cy + hh), H)
    return (slice(y0, y1), slice(x0, x1)), XX[y0:y1, x0:x1] - cx, YY[y0:y1, x0:x1] - cy


def paint(f, sl, m, col):
    reg = f[sl]
    m3 = m[..., None]
    reg *= 1 - m3
    reg += m3 * np.asarray(col, np.float32)


def vgrad(stops, h0=0, h1=H):
    """Vertical gradient through (pos, color) stops over rows h0..h1."""
    t = np.linspace(0, 1, h1 - h0, dtype=np.float32)
    pos = [p for p, _ in stops]
    cols = np.array([c for _, c in stops], np.float32)
    out = np.stack([np.interp(t, pos, cols[:, k]) for k in range(3)], -1)
    return np.repeat(out[:, None, :], W, axis=1).astype(np.float32)


def up2(a, h, w):
    """Nearest 2x upsample then crop."""
    return np.repeat(np.repeat(a, 2, 0), 2, 1)[:h, :w]


# =============================================================== shared elements
def water(f, t, hz, deep, amp=1.0, speed=1.0, fres=(0.35, 0.95), rings=None):
    """Reflect rows above hz into rows below, perturbed by perspective ripples."""
    ys = np.arange(hz, H, 2, dtype=np.float32)
    xs = np.arange(0, W, 2, dtype=np.float32)
    dy = ys - hz + 4.0
    z = 900.0 / dy
    WS = 260.0
    u = (xs[None, :] - W / 2) * (z / 900.0 * WS)[:, None]
    v = np.broadcast_to((z * WS)[:, None], u.shape)
    lvf = np.clip(np.interp(WS * 900.0 / dy ** 2, MIP_FOOT, np.arange(5.0)), 0, 3.999)
    gx = np.zeros_like(u)
    gy = np.zeros_like(u)
    layers = ((1.0, 1.0, 9.0, 34.0, 1.0), (1.9, 1.6, -14.0, 22.0, 0.55))
    for k in range(4):
        rows = np.nonzero((lvf >= k) & (lvf < k + 1))[0]
        if len(rows) == 0:
            continue
        wgt = (lvf[rows] - k)[:, None]
        uu, vv = u[rows], v[rows]
        for su, sv, du, dv, a2 in layers:
            U = uu * su + t * du * speed
            V = vv * sv + t * dv * speed
            gx[rows] += a2 * (samp(MGX[k], U, V) * (1 - wgt) + samp(MGX[k + 1], U, V) * wgt)
            gy[rows] += a2 * (samp(MGY[k], U, V) * (1 - wgt) + samp(MGY[k + 1], U, V) * wgt)
    near = (dy / (H - hz))[:, None]
    if rings is not None:
        rgx, rgy = rings(xs, ys)
        gx += rgx
        gy += rgy
    dxs = gx * 16 * amp * near
    dys = gy * (10 + 40 * near) * amp
    hl = H - hz
    dxs = up2(dxs, hl, W)
    dys = up2(dys, hl, W)
    gy_full = up2(gy, hl, W)
    yy = np.arange(hz, H, dtype=np.float32)[:, None]
    sy = np.clip((2 * hz - yy + dys).astype(np.int32), 0, hz - 1)
    sx = np.clip((XX[hz:] + dxs).astype(np.int32), 0, W - 1)
    refl = f[sy, sx]
    nr = (yy - hz) / hl
    fr = (fres[0] + (fres[1] - fres[0]) * (1 - nr) ** 4)[..., None]
    refl = refl * (1 + 0.06 * gy_full[..., None])
    f[hz:] = refl * fr + np.asarray(deep, np.float32) * (1 - fr)


def clouds(f, t, hz, cover, lit, dark, sun, speed=6.0, amount=1.0, scale=1.0, top=0):
    ys = np.arange(top, hz, 2, dtype=np.float32)
    xs = np.arange(0, W, 2, dtype=np.float32)
    dyc = hz - ys + 60.0
    z = 900.0 / dyc
    u = (xs[None, :] - W / 2) * (z / 900.0 * 240 * scale)[:, None] + t * speed
    v = np.broadcast_to((z * 240 * scale)[:, None], u.shape) + t * speed * 0.2
    n = samp(T_CLOUD, u, v) + 0.45 * samp(T_DET, u * 2.1 + 17, v * 2.1 + t * 1.5)
    d = np.clip((n - cover) / 1.1, 0, 1)
    gyd, gxd = np.gradient(d)
    vx = sun[0] - xs[None, :]
    vy = sun[1] - ys[:, None]
    L = np.sqrt(vx ** 2 + vy ** 2) + 1
    dot = (gxd * vx + gyd * vy) / L
    shade = np.clip(0.7 - dot * 10, 0, 1.2)
    prox = np.exp(-L / 420)
    lit = np.asarray(lit, np.float32)
    dark = np.asarray(dark, np.float32)
    col = dark + (lit - dark) * shade[..., None]
    col += lit * (prox * np.clip(1 - d * 1.5, 0, 1) * 1.4)[..., None]       # silver lining
    a = d ** 0.8 * amount * np.clip((dyc - 60) / 260, 0, 1)[:, None]
    hh = hz - top
    a = up2(a, hh, W)[..., None]
    col = up2(col, hh, W)
    reg = f[top:hz]
    reg *= 1 - a
    reg += col * a


n_st = 800
st_x = rng.uniform(0, W, n_st)
st_y = rng.uniform(0, 1250, n_st)
st_b = rng.pareto(2.2, n_st) * 0.25 + 0.05
st_c = np.array([(255, 220, 200), (255, 250, 240), (210, 225, 255), (255, 240, 220)], np.float32)[
    rng.integers(0, 4, n_st)]
st_ph = rng.uniform(0, 6.28, n_st)
st_sp = rng.uniform(2, 7, n_st)
S_STAR = glow_sprite(3, 1.2)
S_STAR2 = glow_sprite(7, 2.5)


def stars(f, t, hz, k=1.0, ymax=None):
    for i in range(n_st):
        if st_y[i] > (ymax or hz) - 10:
            continue
        b = min(st_b[i], 2.5) * (0.7 + 0.3 * math.sin(t * st_sp[i] + st_ph[i])) * k
        add(f, S_STAR2 if b > 0.9 else S_STAR, st_x[i], st_y[i], st_c[i], b)


def milky_way():
    d = ((XX - 0) * 0.55 + (YY - 0) * -0.83 + 420)
    band = np.exp(-(d / 230) ** 2)
    n1 = samp(T_CLOUD, XX * 0.5, YY * 0.5)
    n2 = samp(T_DET, XX * 1.3 + 50, YY * 1.3)
    dust = np.clip(1 - np.abs(samp(T_CLOUD, XX * 0.9 + 300, YY * 0.9)) * 2.2, 0, 1)
    g = band * np.clip(0.5 + 0.35 * n1 + 0.15 * n2, 0, 1) * (1 - 0.7 * dust * band)
    return (g[..., None] * np.array([40, 38, 55], np.float32))


MILKY = milky_way()


def make_moon(r=150):
    y, x = np.mgrid[-r - 2:r + 3, -r - 2:r + 3].astype(np.float32)
    d = np.sqrt(x * x + y * y)
    disc = np.clip(r + 0.5 - d, 0, 1)
    maria = np.clip(samp(T_CLOUD, x * 0.9 + 400, y * 0.9 + 200) * 0.9 + 0.1, 0, 1) ** 1.3
    tone = 1 - 0.32 * maria + 0.07 * samp(T_DET, x * 3, y * 3) + 0.04 * samp(T_FINE, x * 4, y * 4)
    r2 = np.random.default_rng(5)
    for _ in range(60):
        cx, cy = r2.uniform(-r, r, 2)
        cr = r2.pareto(2.5) * 4 + 2
        dd = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / cr
        tone += 0.12 * np.exp(-((dd - 1) / 0.18) ** 2) - 0.08 * np.clip(1 - dd, 0, 1)
    # Tycho-like ray crater
    dd = np.sqrt((x + 30) ** 2 + (y - 95) ** 2)
    ang = np.arctan2(y - 95, x + 30)
    tone += 0.12 * np.exp(-dd / 90) * np.clip(np.sin(ang * 13) ** 8, 0, 1)
    limb = np.clip(1 - (d / r) ** 2, 0, 1) ** 0.22
    col = np.stack([tone * 250, tone * 244, tone * 230], -1) * limb[..., None]
    return col.astype(np.float32), disc


MOON_COL, MOON_A = make_moon()


def treeline(hz, seed, hmax=70, col=(6, 7, 14)):
    r2 = np.random.default_rng(seed)
    x = np.arange(W, dtype=np.float32)
    h = 14 + 18 * samp(T_CLOUD, x * 0.35 + seed * 100, np.full_like(x, 7.0))
    for _ in range(26):
        cx, cw, ch = r2.uniform(0, W), r2.uniform(25, 90), r2.uniform(20, hmax)
        h += ch * np.clip(1 - ((x - cx) / cw) ** 2, 0, 1) ** 0.6
    h += 4 * samp(T_FINE, x * 3, np.full_like(x, 3.0))
    rows = np.arange(hz - 150, hz, dtype=np.float32)[:, None]
    m = np.clip(rows - (hz - h[None, :]) + 0.5, 0, 1)
    return m, col


def mist(f, t, hz, col, k=0.5, spread=60):
    y0, y1 = hz - 90, min(hz + 200, H)
    ys = np.arange(y0, y1, dtype=np.float32)[:, None]
    n = samp(T_CLOUD, XX[y0:y1] * 0.6 + t * 14, ys * 2.2)
    a = np.exp(-((ys - hz - 5) / spread) ** 2) * np.clip(0.55 + 0.45 * n, 0, 1) * k
    reg = f[y0:y1]
    reg *= 1 - a[..., None]
    reg += a[..., None] * np.asarray(col, np.float32)


def flame(f, cx, cy, s, t, ph, k=1.0):
    """Candle/diya flame, base at (cx, cy), additive HDR."""
    hf = 56 * s * (1 + 0.08 * math.sin(t * 17 + ph) + 0.05 * math.sin(t * 31 + ph * 2))
    sl, x, y = box(cx, cy - hf * 0.5, 16 * s + 4, hf * 0.6 + 6)
    sv = np.clip((-(y + hf * 0.5)) / hf + 1, 0, 1.2)     # 0 at base .. 1 at tip
    sv = (cy - (y + (cy - hf * 0.5))) / hf
    sv = np.clip(-(YY[sl] - cy) / hf, -0.2, 1.2)
    sway = 3.0 * s * math.sin(t * 8.3 + ph) * np.clip(sv, 0, 1) ** 2
    prof = 9.5 * s * np.clip(np.sin(np.pi * np.clip(sv * 0.85 + 0.15, 0, 1)), 0, 1) ** 0.9 \
        * np.clip(1 - sv, 0, 1) ** 0.25
    d = np.abs(XX[sl] - cx - sway) / (prof + 1e-3)
    body = np.clip((1 - d) * 2.5, 0, 1) * (sv > -0.05) * (sv < 1)
    core = np.clip(1 - d * 1.6, 0, 1) * np.exp(-((sv - 0.28) / 0.22) ** 2)
    blue = body * np.exp(-((sv + 0.02) / 0.06) ** 2)
    col = (body[..., None] * np.array([255, 110, 25], np.float32) * 1.3
           + core[..., None] * np.array([255, 235, 190], np.float32) * 2.2
           + blue[..., None] * np.array([60, 90, 255], np.float32) * 0.6)
    f[sl] += col * k
    add(f, R.G_MED, cx, cy - hf * 0.45, (255, 140, 50), 0.55 * k * s)
    add(f, R.G_BIG, cx, cy - hf * 0.4, (255, 110, 40), 0.35 * k * s)


def make_diya(s):
    w, h = int(80 * s) | 1, int(44 * s) | 1
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    xn = (x - w / 2) / (w / 2)
    yn = y / h
    rim_y = 0.22
    body = (np.abs(xn) < np.sqrt(np.clip(1 - ((yn - rim_y) / (1 - rim_y)) ** 2, 0, 1)) * (1 - 0.15 * yn)) \
        & (yn >= rim_y)
    rim = ((xn ** 2 + ((yn - rim_y) / 0.2) ** 2) < 1)
    a = (body | rim).astype(np.float32)
    a = gaussian_filter(a, 0.7)
    shade = 0.35 + 0.65 * np.clip(1 - yn, 0, 1) * (1 - 0.5 * np.abs(xn))
    col = np.stack([160 * shade, 72 * shade, 36 * shade], -1)
    rimhl = rim & (yn < rim_y)
    col[rimhl] = col[rimhl] * 0.4 + np.array([200, 120, 60]) * 0.9
    oil = ((xn ** 2 + ((yn - rim_y) / 0.13) ** 2) < 0.75)
    col[oil] = np.array([90, 50, 15])
    return col.astype(np.float32), a


DIYAS = {k: make_diya(k / 10) for k in range(4, 21)}


def diya(f, cx, cy, s, t, ph, k=1.0):
    col, a = DIYAS[int(min(max(round(s * 10), 4), 20))]
    h, w = a.shape
    x0, y0 = int(cx - w / 2), int(cy - h * 0.22)
    xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
    if xa < xb and ya < yb:
        m = a[ya - y0:yb - y0, xa - x0:xb - x0, None]
        reg = f[ya:yb, xa:xb]
        reg *= 1 - m
        reg += m * col[ya - y0:yb - y0, xa - x0:xb - x0] * (0.8 + 0.25 * k)
    flame(f, cx, cy - 2 * s, s, t, ph, k)


def make_bokeh(r):
    y, x = np.mgrid[-r - 2:r + 3, -r - 2:r + 3].astype(np.float32)
    d = np.sqrt(x * x + y * y)
    disc = np.clip(r - d, 0, 1)
    rim = np.exp(-((d - r * 0.92) / (r * 0.07 + 0.5)) ** 2) * 0.5
    return disc * (0.55 + 0.1 * (d / r)) + rim * disc


BOKEH = {r: make_bokeh(r) for r in range(6, 90, 2)}


def bokeh(f, x, y, r, col, k):
    add(f, BOKEH[int(min(max(round(r / 2) * 2, 6), 88))], x, y, col, k)


def make_lantern(s):
    h, wt, wb = int(92 * s) | 1, 64 * s, 44 * s
    w = int(wt + 6) | 1
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    v = y / h
    half = (wt * (1 - v) + wb * v) / 2 * (1 - 0.08 * np.sin(np.pi * v))
    xc = x - w / 2
    a = np.clip((half - np.abs(xc)) * 0.8, 0, 1) * np.clip(v * h, 0, 1) * np.clip((1 - v) * h, 0, 1)
    glow = 0.35 + 1.5 * np.exp(-((xc / (half + 1)) ** 2) * 1.8 - ((v - 0.92) / 0.45) ** 2)
    seams = 1 - 0.18 * np.exp(-((np.abs(xc) - half * 0.45) / (1.2 * s + 0.5)) ** 2)
    top = 1 - 0.45 * np.exp(-(v / 0.08) ** 2)
    paper = 1 + 0.06 * samp(T_FINE, x * 2 / s, y * 2 / s)
    b = glow * seams * top * paper
    col = np.stack([255 * b, 150 * b, 60 * b ** 1.3], -1)
    return col.astype(np.float32), a


LANTERNS = {k: make_lantern(k / 20) for k in range(6, 31)}


def lantern(f, cx, cy, s, flick):
    col, a = LANTERNS[int(min(max(round(s * 20), 6), 30))]
    h, w = a.shape
    x0, y0 = int(cx - w / 2), int(cy - h / 2)
    xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
    if xa >= xb or ya >= yb:
        return
    m = a[ya - y0:yb - y0, xa - x0:xb - x0, None]
    reg = f[ya:yb, xa:xb]
    reg *= 1 - m
    reg += m * col[ya - y0:yb - y0, xa - x0:xb - x0] * flick
    add(f, R.G_MED if s < 1 else R.G_BIG, cx, cy + h * 0.2, (255, 120, 40), 0.35 * s * flick)
    add(f, R.G_SMALL, cx, cy + h * 0.42, (255, 240, 200), 0.8 * s * flick)


def skin(h0, h1, base, seed, pores=1.0):
    ys = slice(h0, h1)
    x, y = XX[ys], YY[ys]
    n = samp(T_CLOUD, x * 0.6 + seed, y * 0.6)
    d = samp(T_DET, x * 2.2 + seed, y * 2.2)
    p = samp(T_FINE, x * 2.5, y * 2.5)
    var = 1 + 0.05 * n + 0.025 * d + 0.03 * pores * np.clip(p, -1, 1)
    col = np.asarray(base, np.float32) * var[..., None]
    col[..., 0] *= 1 + 0.03 * n                                      # blotchy redness
    return col.astype(np.float32)


# =============================================================== A: realistic eye
EC = (540, 1000)
EA, EH = 420.0, 185.0
EBOX = box(EC[0], EC[1], 540, 520)
ESL, EX, EY = EBOX


def lid(x, o):
    xn = np.clip(x / EA, -1, 1)
    c = np.clip(1 - xn ** 2, 0, 1) ** 0.85
    cu = c * (1 + 0.12 * xn)
    lo = EH * 0.74 * c
    up = -EH * cu * o + lo * 0.92 * (1 - o)
    return up, lo, c


def lash_mask(o):
    hh, ww = EY.shape
    S = 2
    img = Image.new("L", (ww * S, hh * S), 0)
    d = ImageDraw.Draw(img)
    r2 = np.random.default_rng(8)
    ox, oy = EC[0] - ESL[1].start, EC[1] - ESL[0].start
    for i in range(130):
        xr = -EA * 0.9 + EA * 1.92 * (i / 129) ** 0.85 + r2.uniform(-4, 4)
        up, lo, c = lid(np.float32(xr), o)
        xn = xr / EA
        L = (40 + 55 * (xn + 1) / 2) * r2.uniform(0.75, 1.1)
        th = math.radians(-90 + 40 * xn + r2.uniform(-8, 8) + (1 - o) * 120)
        dx, dy = math.cos(th), math.sin(th)
        px, py = -dy, dx
        curl = -L * 0.35 * (1 if xn >= -0.2 else 0.6)
        pts = []
        for k in range(8):
            s = k / 7
            pts.append(((ox + xr + L * s * dx + curl * s * s * px * 0) * S,
                        (oy + float(up) - 2 + L * s * dy + curl * s * s * (0.6 if o > 0.3 else -0.2)) * S))
        for k in range(7):
            wd = max(int((3.6 - 3.2 * k / 7) * S), 1)
            d.line([pts[k], pts[k + 1]], fill=255, width=wd)
    for i in range(55):
        xr = -EA * 0.75 + EA * 1.65 * (i / 54) + r2.uniform(-5, 5)
        up, lo, c = lid(np.float32(xr), o)
        xn = xr / EA
        L = (10 + 22 * (xn + 1) / 2) * r2.uniform(0.6, 1.1)
        th = math.radians(90 - 35 * xn + r2.uniform(-10, 10))
        x1, y1 = ox + xr, oy + float(lo) + 3
        d.line([(x1 * S, y1 * S), ((x1 + L * math.cos(th)) * S, (y1 + L * math.sin(th)) * S)],
               fill=150, width=S)
    img = img.resize((ww, hh), Image.LANCZOS)
    return np.asarray(img, np.float32) / 255


def brow_mask():
    hh, ww = EY.shape
    S = 2
    img = Image.new("L", (ww * S, hh * S), 0)
    d = ImageDraw.Draw(img)
    r2 = np.random.default_rng(9)
    ox, oy = EC[0] - ESL[1].start, EC[1] - ESL[0].start
    for _ in range(1400):
        xb = r2.uniform(-400, 430)
        xn = (xb + 20) / 420
        yc = -330 - 55 * np.clip(1 - xn ** 2, 0, 1) + 25 * xn
        thick = 38 * np.clip(1 - ((xb + 400) / 830) ** 3, 0.15, 1)
        yb = yc + r2.uniform(-thick / 2, thick / 2)
        ang = math.radians(-25 + 45 * (xb + 400) / 830 + r2.uniform(-12, 12))
        if xb < -320:
            ang = math.radians(-70 + r2.uniform(-15, 15))
        L = r2.uniform(18, 34)
        x1, y1 = ox + xb, oy + yb
        d.line([(x1 * S, y1 * S), ((x1 + L * math.cos(ang)) * S, (y1 + L * math.sin(ang)) * S)],
               fill=int(r2.uniform(120, 230)), width=S)
    img = img.resize((ww, hh), Image.LANCZOS)
    return np.asarray(img, np.float32) / 255


LASH_LEVELS = 33
LASHES = [lash_mask(k / (LASH_LEVELS - 1)) for k in range(LASH_LEVELS)]
BROW = brow_mask()
EYE_SKIN_FULL = skin(0, H, (206, 156, 126), 11, pores=1.3)
EYE_SKIN = EYE_SKIN_FULL[ESL]


def glance(lt):
    keys = [(0.0, 0.0), (0.45, -95.0), (1.35, 80.0), (2.05, 10.0), (3.0, 10.0)]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= lt < t1:
            return a + (b - a) * smooth((lt - t0) / 0.1)
    return keys[-1][1]


def scene_eye(t, lt, e):
    f = EYE_SKIN_FULL * (0.8 + 0.25 * np.clip(1 - np.sqrt((XX - 400) ** 2 + (YY - 700) ** 2) / 1600, 0, 1))[..., None]
    x, y = EX, EY
    bl = min(abs(lt - 1.15), abs(lt - 2.3))
    o = smooth(bl / 0.13) ** 0.8
    up, lo, c = lid(x, o)
    sk = f[ESL].copy()
    # soft key light from upper-left, lid crease, socket shading
    key = 1.0
    winb = np.clip(1 - (x / 540) ** 8, 0, 1) * np.clip(1 - (y / 520) ** 8, 0, 1)
    crease_y = -EH * c * 1.5 - 35 - 20 * (1 - c)
    crease = np.exp(-((y - crease_y) / 22) ** 2) * (np.abs(x) < EA * 1.05) * 0.28
    socket = np.exp(-((x / (EA * 1.25)) ** 2 + ((y + 40) / 330) ** 2) * 1.0) * 0.18
    lidsheen = np.exp(-((y - (up - 45)) / 30) ** 2) * (c > 0.2) * 0.08 * o
    smudge = np.exp(-np.clip(up - y, 0, None) / 26) * (y < up) * (np.abs(x) < EA * 1.02) * 0.45
    smudge += np.exp(-np.clip(y - lo, 0, None) / 14) * (y > lo) * (np.abs(x) < EA * 0.95) * 0.35
    sk *= (key * (1 - (crease + socket) * winb - smudge * 0.9) + lidsheen)[..., None]
    f[ESL] = sk
    # eyeball
    inside = np.clip(np.minimum(y - up, lo - y) / 2.0, 0, 1) * (np.abs(x) < EA)
    ix, iy = glance(lt), 12.0
    RI = 132.0
    r = np.sqrt((x - ix) ** 2 + (y - iy) ** 2)
    xn = x / EA
    sclera = np.stack([238 - 10 * xn ** 2, 226 - 22 * xn ** 2, 216 - 26 * xn ** 2], -1)
    ridged = 1 - np.abs(samp(T_DET, x * 1.4, y * 1.4))
    veins = np.clip((ridged - 0.9) * 10, 0, 1) * np.abs(xn) ** 1.5 * 0.5
    sclera = sclera * (1 - veins[..., None]) + np.array([190, 70, 70], np.float32) * veins[..., None]
    car = np.exp(-(((x + EA * 0.93) / 40) ** 2 + ((y - 10) / 30) ** 2))
    sclera = sclera * (1 - car[..., None]) + np.array([210, 120, 115], np.float32) * car[..., None]
    ang = np.arctan2(y - iy, x - ix)
    rn = r / RI
    fib = samp(T_DET, ang * 81.5 * 2, r * 0.7) * 0.6 + samp(T_FINE, ang * 40.7 * 3, r * 0.4) * 0.4
    crypt = np.clip(samp(T_CLOUD, ang * 163, r * 0.9) - 0.6, 0, 1)
    base = np.interp(rn, [0, 0.38, 0.5, 0.85, 1.0], [0, 0, 1, 1, 2])
    c0 = np.array([205, 145, 70], np.float32)
    c1 = np.array([120, 72, 32], np.float32)
    c2 = np.array([45, 26, 14], np.float32)
    b1 = np.clip(base, 0, 1)[..., None]
    b2 = np.clip(base - 1, 0, 1)[..., None]
    icol = (c0 * (1 - b1) + c1 * b1) * (1 - b2) + c2 * b2
    icol = icol * (0.8 + 0.3 * fib[..., None]) * (1 - 0.5 * crypt[..., None])
    icol *= (1 - 0.55 * np.exp(-((rn - 1) / 0.07) ** 2))[..., None]
    iris = np.clip(RI - r, 0, 1)
    rp = 44 + 14 * e
    pupil = np.clip(rp - r, 0, 1)
    col = sclera * (1 - iris[..., None]) + icol * iris[..., None]
    col = col * (1 - pupil[..., None]) + np.array([5, 3, 3], np.float32) * pupil[..., None]
    # spherical shading + lid shadow
    col *= (1 - 0.3 * xn ** 2)[..., None]
    col *= (0.42 + 0.58 * np.clip((y - up) / 34, 0, 1))[..., None]
    col *= (0.75 + 0.25 * np.clip((lo - y) / 20, 0, 1))[..., None]
    # cornea reflections: window + fill + rim
    wx, wy = x - (ix - 48), y - (iy - 52)
    win = np.clip(1 - np.maximum(np.abs(wx) / 24, np.abs(wy) / 17) ** 6, 0, 1)
    win *= 1 - 0.8 * np.exp(-(wx / 2.2) ** 2) * (np.abs(wy) < 17)                  # window frame
    col += (win * 250 + 160 * np.exp(-(((x - ix - 38) ** 2 + (y - iy - 46) ** 2) / 50.0)))[..., None]
    col += (np.exp(-((rn - 0.75) / 0.25) ** 2) * (y < iy) * 18 * iris)[..., None]
    wet = np.exp(-((y - (lo - 4)) / 2.2) ** 2) * (np.abs(x) < EA * 0.85) * 0.6
    reg = f[ESL]
    reg *= 1 - inside[..., None]
    reg += col * inside[..., None]
    reg += wet[..., None] * np.array([255, 235, 230], np.float32) * (1 - inside[..., None] * 0.3)
    # liner (crisp), wing
    dup = np.where(np.abs(x) < EA * 1.02, np.abs(y - up), 1e3)
    dlo = np.where(np.abs(x) < EA * 0.95, np.abs(y - lo), 1e3)
    liner = np.clip(1 - dup / (5 + 7 * c), 0, 1) + 0.7 * np.clip(1 - dlo / 4, 0, 1)
    wx_ = x - EA
    wing_y = -wx_ * 0.5 + up.max() * 0
    wing = (wx_ > -40) & (wx_ < 110)
    wing = wing * np.clip(1 - np.abs(y - (-wx_ * 0.52)) / (8 * (1 - np.clip(wx_ / 110, 0, 1)) + 0.8), 0, 1) * o
    liner = np.clip(liner + wing, 0, 1)
    paint(f, ESL, liner * 0.95, (12, 6, 6))
    paint(f, ESL, LASHES[int(round(o * (LASH_LEVELS - 1)))] * 0.95, (14, 9, 8))
    paint(f, ESL, BROW * 0.85, (38, 22, 16))
    return f


# =============================================================== B: rainy street
n_rain = 420
rn_ = rng.uniform(0, 1, (n_rain, 4))
RAIN = {}
for L_, w_ in ((30, 1), (60, 2), (120, 4)):
    yv = np.linspace(0, 1, L_, dtype=np.float32)[:, None]
    xv = np.linspace(-1, 1, w_ * 2 + 1, dtype=np.float32)[None, :]
    RAIN[L_] = (np.clip(np.sin(np.pi * yv), 0, 1) ** 0.7) * np.clip(1 - np.abs(xv), 0, 1)
n_bk = 46
bk = rng.uniform(0, 1, (n_bk, 5))
BK_COL = np.array([(255, 170, 80), (255, 120, 60), (120, 180, 255), (255, 220, 150), (200, 90, 160)], np.float32)
n_sp = 40
sp_ = rng.uniform(0, 1, (n_sp, 3))
RHZ = 1270
LAMP = (790, 430)
CONE = None


def _cone():
    y = YY[:RHZ] - LAMP[1]
    x = XX[:RHZ] - LAMP[0]
    w = 0.5 * np.clip(y, 0, None) + 16
    m = np.clip(1 - np.abs(x) / w, 0, 1) ** 1.6 * (y > 0) * np.exp(-np.clip(y, 0, None) / 1100)
    return m.astype(np.float32)


CONE = _cone()


def rain_rings(lt):
    def fn(xs, ys):
        gx = np.zeros((len(ys), len(xs)), np.float32)
        gy = np.zeros_like(gx)
        for i in range(n_sp):
            per = 0.7 + 0.6 * sp_[i, 2]
            age = (lt + sp_[i, 1] * per) % per
            rx = sp_[i, 0] * W
            ry = RHZ + 30 + (sp_[i, 1] ** 1.5) * (H - RHZ - 60)
            sc = 0.3 + 0.9 * (ry - RHZ) / (H - RHZ)
            rr = (6 + age * 110) * sc
            iy0 = max(int((ry - RHZ - rr * 0.35 - 6) / 2), 0)
            iy1 = min(int((ry - RHZ + rr * 0.35 + 6) / 2) + 1, len(ys))
            ix0 = max(int((rx - rr - 6) / 2), 0)
            ix1 = min(int((rx + rr + 6) / 2) + 1, len(xs))
            if iy0 >= iy1 or ix0 >= ix1:
                continue
            X = xs[ix0:ix1][None, :] - rx
            Y = (ys[iy0:iy1][:, None] - ry) / 0.35
            d = np.sqrt(X ** 2 + Y ** 2) + 1e-3
            wave = np.sin((d - rr) * 0.6) * np.exp(-((d - rr) / (5 * sc + 2)) ** 2) * (1 - age / per) * 2.5
            gx[iy0:iy1, ix0:ix1] += wave * X / d
            gy[iy0:iy1, ix0:ix1] += wave * Y / d
        return gx, gy
    return fn


def scene_rain(t, lt, e):
    f = np.zeros((H, W, 3), np.float32)
    f[:RHZ] = vgrad([(0, (8, 12, 22)), (0.7, (20, 26, 40)), (1, (34, 34, 46))], 0, RHZ)
    clouds(f, t, RHZ, 0.1, (60, 58, 70), (14, 16, 26), LAMP, speed=4, amount=0.6, scale=0.8)
    # distant buildings
    for i in range(9):
        bx0 = i * 130 - 40 + 30 * math.sin(i * 7)
        bh = 180 + 160 * ((i * 37) % 5) / 5
        f[RHZ - int(bh):RHZ, max(int(bx0), 0):min(int(bx0 + 120), W)] *= 0.45
    # out-of-focus city lights
    for i in range(n_bk):
        bx, by = bk[i, 0] * W, RHZ - 40 - bk[i, 1] * 420
        r = 10 + 34 * bk[i, 2]
        pul = 0.85 + 0.15 * math.sin(t * (0.5 + bk[i, 3]) + i)
        bokeh(f, bx, by, r, BK_COL[i % 5], (0.35 + 0.4 * bk[i, 4]) * pul)
    # lamp: post, head, bulb, volumetric cone
    f[LAMP[1] + 10:RHZ, LAMP[0] + 56:LAMP[0] + 70] = np.array([10, 11, 14], np.float32)
    f[LAMP[1] + 10:RHZ, LAMP[0] + 56:LAMP[0] + 58] += 25
    f[LAMP[1] - 14:LAMP[1] - 2, LAMP[0] - 40:LAMP[0] + 70] = np.array([12, 12, 16], np.float32)
    f[:RHZ] += CONE[..., None] * np.array([255, 190, 120], np.float32) * (0.22 + 0.08 * e)
    add(f, R.G_HALO, LAMP[0], LAMP[1], (255, 170, 90), 0.45 + 0.15 * e)
    add(f, R.G_BIG, LAMP[0], LAMP[1], (255, 210, 150), 1.0)
    add(f, R.G_SMALL, LAMP[0], LAMP[1] + 2, (255, 250, 235), 3.5)
    # rain in 3 depth layers, lit by the cone
    for i in range(n_rain):
        layer = 30 if i < 220 else (60 if i < 360 else 120)
        sp = {30: 1300, 60: 2100, 120: 3200}[layer] * (0.85 + 0.3 * rn_[i, 2])
        x = (rn_[i, 0] * (W + 200) - 100 + lt * 90) % W
        y = (rn_[i, 1] * (RHZ + 300) + lt * sp) % (RHZ + 300) - 150
        cy_ = int(min(max(y, 0), RHZ - 1))
        lit = 0.1 + 2.2 * CONE[cy_, int(x) % W]
        k = {30: 0.25, 60: 0.45, 120: 0.35}[layer] * lit
        add(f, RAIN[layer], x, y, (200, 215, 240), k)
    water(f, t, RHZ, (6, 8, 12), amp=0.35, speed=0.3, fres=(0.45, 0.9), rings=rain_rings(lt))
    # splashes
    for i in range(n_sp):
        per = 0.7 + 0.6 * sp_[i, 2]
        age = (lt + sp_[i, 1] * per) % per
        if age < 0.06:
            ry = RHZ + 30 + (sp_[i, 1] ** 1.5) * (H - RHZ - 60)
            add(f, R.G_SMALL, sp_[i, 0] * W, ry - 4, (220, 220, 230), 0.6 * (1 - age / 0.06))
    mist(f, t, RHZ, (60, 60, 72), 0.35, 90)
    return f


# =============================================================== C: peacock feather (macro)
n_fb = 30
fb = rng.uniform(0, 1, (n_fb, 5))


def irid(phase):
    """Thin-film iridescence palette."""
    return np.stack([0.5 + 0.5 * np.cos(6.283 * (phase + 0.0)),
                     0.5 + 0.5 * np.cos(6.283 * (phase + 0.33)),
                     0.5 + 0.5 * np.cos(6.283 * (phase + 0.67))], -1)


def scene_feather(t, lt, e):
    f = vgrad([(0, (2, 10, 12)), (0.5, (4, 24, 22)), (1, (2, 8, 10))])
    for i in range(n_fb):
        bokeh(f, fb[i, 0] * W, fb[i, 1] * H, 20 + 60 * fb[i, 2],
              (60 + 150 * fb[i, 3], 160 + 60 * fb[i, 4], 90), 0.12 + 0.1 * fb[i, 3])
    sway = 0.1 * math.sin(lt * 1.2) + 0.03 * math.sin(lt * 3.1)
    c, s = math.cos(sway), math.sin(sway)
    px, py = 540, 1820
    sl, x, y = box(540, 980, 540, 980)
    gxp, gyp = x + 540 - px, y + 980 - py
    u = gxp * c + gyp * s
    v = -gxp * s + gyp * c                        # negative is up
    vv = -v
    L = 1400.0
    vn = np.clip(vv / L, 0, 1)
    au = np.abs(u)
    # barbs leave the shaft at ~40 deg; p is the shaft position a barb came from
    p = vv - au * 1.15 + 18 * samp(T_CLOUD, vv * 0.08, au * 0.02 + 3)
    width = 360 * np.clip(np.sin(np.pi * np.clip(vn * 0.95 + 0.04, 0, 1)), 0, 1) ** 0.6
    ragged = width * (0.85 + 0.25 * samp(T_DET, p * 0.5, np.full_like(p, 5.0)))
    fr = p * 0.32
    barb = np.clip(1 - np.abs((fr - np.floor(fr)) - 0.5) * 2.6, 0, 1) ** 0.5
    inside = np.clip((ragged - au) / 10, 0, 1) * (vv > 0) * (vv < L)
    # eye of the feather
    ex, ey = u, vv - 1000
    dd = np.sqrt((ex / 1.0) ** 2 + (ey / 1.25) ** 2) * (1 + 0.025 * samp(T_CLOUD, ex * 0.2, ey * 0.2))
    phase = 0.15 * math.sin(lt * 1.3) + 0.002 * u
    c_outer = (np.array([70, 120, 60], np.float32) * (0.8 + 0.35 * irid(0.3 + phase + 0.0004 * vv)[..., 1:2])
               + np.array([40, 30, 5], np.float32) * np.clip(vn, 0, 1)[..., None])
    col = c_outer * (0.35 + 0.65 * barb[..., None])
    rings = [(255, (150, 120, 40), 0.0), (205, (40, 150, 70), 0.1), (160, (215, 170, 70), 0.0),
             (120, (30, 160, 170), 0.2), (78, (12, 22, 100), 0.35)]
    for rr, rc, ir in rings:
        m = np.clip((rr - dd) / 3, 0, 1)[..., None]
        rc2 = np.asarray(rc, np.float32) * (0.9 + 0.15 * irid(phase + ir + dd / 600))
        col = col * (1 - m) + rc2 * m * (0.6 + 0.4 * barb[..., None])
    sheen = np.exp(-((u * 0.4 + vv * 0.9 - 900 - 500 * math.sin(lt * 0.9)) / 120) ** 2)
    col = col * (1 + 0.7 * sheen[..., None])
    shaft = np.clip(1 - au / (2.5 + 6 * (1 - vn)), 0, 1) * (vv > 0) * (vv < L * 0.96)
    col = col * (1 - shaft[..., None]) + np.array([235, 225, 195], np.float32) * shaft[..., None]
    a = np.clip(inside + shaft, 0, 1) * (0.55 + 0.45 * np.maximum(barb, shaft))
    reg = f[sl]
    reg *= 1 - a[..., None]
    reg += col * a[..., None]
    # rim light along the right edge
    rim = np.exp(-((ragged - au) / 6) ** 2) * (u > 0) * (vv > 0) * (vv < L)
    reg += rim[..., None] * np.array([120, 200, 180], np.float32) * (0.5 + 0.3 * e)
    # dust in the light
    for i in range(50):
        xx_ = (fb[i % n_fb, 0] * W + 80 * math.sin(t * 0.3 + i)) % W
        yy_ = (fb[i % n_fb, 1] * H - t * 15 * (1 + i % 3)) % H
        add(f, R.G_SMALL, xx_, yy_, (200, 255, 220), 0.12 + 0.1 * math.sin(t * 2 + i))
    return f


# =============================================================== D: henna on a palm
MC = (540, 1020)
MSL = (slice(420, 1620), slice(0, W))
MR = np.sqrt((XX[MSL] - MC[0]) ** 2 + (YY[MSL] - MC[1]) ** 2)
MT = np.arctan2(YY[MSL] - MC[1], XX[MSL] - MC[0])
PALM = skin(0, H, (226, 170, 140), 33, pores=0.6)
_cx, _cy = XX, YY
for (a0, b0, c0, w0) in [(-0.9, 1350, 0.0004, 5), (0.25, 820, -0.0003, 4), (-0.15, 1500, 0.0002, 3)]:
    line_y = b0 + a0 * (_cx - 540) + c0 * (_cx - 540) ** 2
    PALM *= (1 - 0.18 * np.exp(-((_cy - line_y) / w0) ** 2))[..., None]
PALM *= (0.75 + 0.35 * np.clip(1 - np.sqrt((XX - 380) ** 2 + (YY - 700) ** 2) / 1800, 0, 1))[..., None]
PASTE_N = samp(T_DET, XX[MSL] * 3, YY[MSL] * 3)


def scene_mandala(t, lt, e):
    f = PALM.copy()
    reveal = 60 + 560 * smooth(lt / 2.2)
    acc = np.zeros(MR.shape, np.float32)
    layers = [(70, 18, 8, 5.5), (130, 30, 12, 5.5), (200, 38, 16, 6.0),
              (290, 45, 20, 6.0), (380, 40, 24, 5.5), (465, 26, 36, 4.5)]
    for r0, amp, n, w in layers:
        rr = r0 + amp * np.abs(np.cos(n * MT / 2))
        acc += np.exp(-((MR - rr) / w) ** 2)
        acc += 0.8 * np.exp(-((MR - r0 + 6) / (w * 0.8)) ** 2)
        dots = np.clip((np.cos(n * MT) - 0.975) * 40, 0, 1)
        acc += dots * np.exp(-((MR - (r0 + amp + 14)) / 4.5) ** 2)
        fill = (MR < rr) & (MR > r0 + 8) & (np.cos(n * MT / 2 + 0.0) ** 2 > 0.92)
        acc += 0.25 * fill
    acc += 0.9 * np.exp(-(MR / 30) ** 2)
    front = np.clip((reveal - MR) / 25, 0, 1)
    acc = np.clip(acc, 0, 1.1) * front
    # fresh paste near the drawing front, dried stain behind
    fresh = np.clip(1 - (reveal - MR) / 260, 0, 1) * front
    thick = acc * (0.85 + 0.15 * PASTE_N)
    stain = np.array([120, 42, 14], np.float32)
    paste = np.array([48, 26, 14], np.float32)
    colm = stain * (1 - fresh[..., None]) + paste * fresh[..., None]
    a = np.clip(thick * 1.1, 0, 0.93)[..., None]
    reg = f[MSL]
    reg *= 1 - a
    reg += colm * a
    hl = np.clip(np.roll(acc, 2, 0) - acc, 0, 1) * fresh
    reg += hl[..., None] * 90
    # nozzle tip glint at the drawing front
    ang = lt * 2.4
    add(f, R.G_SMALL, MC[0] + reveal * math.cos(ang), MC[1] + reveal * math.sin(ang), (255, 230, 200), 0.5)
    return f


# =============================================================== E: moonlit lake
n_dy = 11
dy_d = np.sort(rng.uniform(0.1, 1.0, n_dy))
dy_x0 = rng.uniform(60, W - 60, n_dy)
dy_sp = rng.uniform(-10, 10, n_dy)
dy_ph = rng.uniform(0, 6.28, n_dy)
LHZ = 1180
TREES_N = treeline(LHZ, 3, 80)
n_ff = 40
ff = rng.uniform(0, 1, (n_ff, 6))


def scene_night(t, lt, e):
    f = np.zeros((H, W, 3), np.float32)
    f[:LHZ] = vgrad([(0, (2, 4, 14)), (0.6, (10, 14, 38)), (1, (34, 36, 70))], 0, LHZ)
    f[:LHZ] += MILKY[:LHZ] * 0.8
    stars(f, t, LHZ)
    mx, my = 560, 640 - 30 * smooth(lt / 3.5)
    add(f, R.G_HALO, mx, my, (70, 80, 140), 0.55 + 0.25 * e)
    add(f, R.G_BIG, mx, my, (200, 200, 230), 0.5)
    h, w = MOON_A.shape
    reg = f[int(my) - h // 2:int(my) - h // 2 + h, mx - w // 2:mx - w // 2 + w]
    reg *= 1 - MOON_A[..., None]
    reg += MOON_COL * MOON_A[..., None] * 1.05
    clouds(f, t, LHZ, 0.55, (150, 150, 180), (14, 16, 34), (mx, my), speed=9, amount=0.85)
    m, tc = TREES_N
    reg = f[LHZ - 150:LHZ]
    reg *= 1 - m[..., None]
    reg += m[..., None] * np.asarray(tc, np.float32)
    water(f, t, LHZ, (3, 5, 12), amp=1.0, speed=0.8)
    mist(f, t, LHZ, (70, 78, 110), 0.45, 70)
    for i in range(n_dy):
        d = dy_d[i]
        yy_ = LHZ + 40 + d ** 1.3 * (H - LHZ - 170) + 5 * math.sin(t * 1.4 + dy_ph[i])
        xx_ = (dy_x0[i] + dy_sp[i] * t) % (W + 160) - 80
        s = 0.45 + 1.35 * d ** 1.3
        add(f, R.G_MED, xx_, yy_ + 40 * s, (255, 120, 40), 0.25 * s)          # reflection
        for k in range(6):
            add(f, R.G_SMALL, xx_ + 3 * math.sin(t * 5 + k), yy_ + (14 + 11 * k) * s, (255, 150, 60),
                0.25 * (1 - k / 6) * s)
        diya(f, xx_, yy_, s, t, dy_ph[i], 1.0 + 0.3 * e)
    for i in range(n_ff):
        xx_ = ff[i, 0] * W + 50 * math.sin(t * (0.5 + ff[i, 2]) + ff[i, 3] * 6)
        yy_ = 700 + ff[i, 1] * 700 + 40 * math.sin(t * (0.4 + ff[i, 4]) + ff[i, 5] * 6)
        blink = max(0.0, math.sin(t * 1.9 + ff[i, 3] * 20)) ** 4
        add(f, R.G_SMALL, xx_, yy_, (180, 255, 120), 0.1 + 0.6 * blink)
    return f


# =============================================================== F: lotus at dawn
PHZ = 1150
TREES_D = treeline(PHZ, 7, 60, (70, 60, 80))


def petal_px(L, Wd, ang, bx, by):
    r = int(L) + 4
    sl, x, y = box(bx, by, r, r)
    c, s = math.cos(ang), math.sin(ang)
    u = x * s - y * c
    v = x * c + y * s
    un = u / L
    half = Wd * np.clip(np.sin(np.pi * np.clip(un, 0, 1)), 0, 1) ** 0.75 * (1 - 0.25 * un)
    m = np.clip((half - np.abs(v)) / 2.0, 0, 1) * (un > 0) * (un < 1)
    vn = np.clip(v / (half + 1e-3), -1.2, 1.2)
    return sl, m, np.clip(un, 0, 1), vn


def lotus(f, cx, cy, op, lt, e):
    rings = [(10, 400, 100, 1.3, 0.78), (8, 350, 96, 0.9, 0.9), (6, 300, 88, 0.5, 1.0), (4, 250, 80, 0.2, 1.05)]
    for n, L, Wd, spread, bright in rings:
        for k in range(n):
            frac = (k / (n - 1)) * 2 - 1
            ang = frac * spread * (0.2 + 0.8 * op) + 0.02 * math.sin(lt * 1.3 + k)
            Lk = L * (0.65 + 0.35 * op)
            sl, m, un, vn = petal_px(Lk, Wd, ang, cx, cy)
            veins = 1 - 0.12 * np.exp(-((np.abs(np.sin(vn * 5.5)) - 0) / 0.2) ** 2) * un
            tip = un ** 2.2
            base = np.stack([250 - 10 * tip, 236 - 110 * tip, 240 - 60 * tip], -1)
            shade = (0.62 + 0.38 * un) * (1 - 0.25 * vn ** 2) * veins * bright
            trans = np.exp(-((1 - np.abs(vn)) / 0.12)) * 0.35                    # backlit edges
            col = base * shade[..., None] + np.array([255, 190, 200], np.float32) * trans[..., None]
            paint(f, sl, m * 0.98, 0)
            f[sl] += col * (m * 0.98)[..., None]
            edge = np.clip(m * 3, 0, 1) - m
            f[sl] *= (1 - 0.25 * edge)[..., None]
    # seed pod + stamens
    sl, x, y = box(cx, cy - 60, 70, 40)
    pod = np.clip(1 - np.sqrt((x / 55) ** 2 + (y / 24) ** 2), 0, 1)
    paint(f, sl, np.clip(pod * 8, 0, 1) * op, (220, 190, 60))
    add(f, R.G_MED, cx, cy - 60, (255, 230, 120), (0.5 + 0.4 * e) * op)


def scene_lotus(t, lt, e):
    f = np.zeros((H, W, 3), np.float32)
    f[:PHZ] = vgrad([(0, (120, 110, 160)), (0.55, (240, 170, 160)), (1, (255, 215, 170))], 0, PHZ)
    sun = (760, PHZ - 160)
    add(f, R.G_SUN, sun[0], sun[1], (255, 170, 120), 0.6 + 0.2 * e)
    add(f, R.G_BIG, sun[0], sun[1], (255, 240, 210), 1.3)
    clouds(f, t, PHZ, 0.35, (255, 220, 200), (150, 110, 150), sun, speed=5, amount=0.7)
    m, tc = TREES_D
    reg = f[PHZ - 150:PHZ]
    reg *= 1 - m[..., None] * 0.9
    reg += m[..., None] * 0.9 * np.asarray(tc, np.float32)
    water(f, t, PHZ, (40, 50, 80), amp=0.7, speed=0.5, fres=(0.4, 0.95))
    mist(f, t, PHZ, (250, 215, 205), 0.55, 90)
    # lily pads
    for px_, py_, pr in [(200, 1320, 150), (880, 1280, 110), (720, 1520, 190), (120, 1650, 160)]:
        sl, x, y = box(px_, py_, pr + 4, pr * 0.36 + 4)
        yy2 = y / 0.36
        d = np.sqrt(x ** 2 + yy2 ** 2)
        a = np.arctan2(yy2, x)
        notch = np.clip((np.abs(a - 0.6) - 0.1) * 30, 0, 1)
        mk = np.clip((pr - d) / 2, 0, 1) * notch
        veins = 1 - 0.18 * np.clip(np.cos(a * 22) ** 40, 0, 1) * (d / pr)
        sh = (0.7 + 0.3 * (-y / (pr * 0.36))) * veins
        col = np.stack([40 * sh, 100 * sh, 45 * sh], -1) + (np.exp(-((d - pr * 0.96) / 3) ** 2) * 60)[..., None]
        col += (np.exp(-((x - pr * 0.2) ** 2 + (yy2 + pr * 0.3) ** 2) / (pr * 0.4) ** 2) * 50)[..., None]
        paint(f, sl, mk * 0.97, 0)
        f[sl] += col * (mk * 0.97)[..., None]
    cx, cy = 540, 1240
    op = smooth(lt / 2.8)
    lotus(f, cx, cy, op, lt, e)
    # reflection of the lotus
    src = f[cy - 330:cy].copy()[::-1]
    rows = np.arange(330)
    shift = (6 * np.sin(rows * 0.15 + lt * 3) * (rows / 330)).astype(int)
    idx = (np.arange(W)[None, :] - shift[:, None]) % W
    src = np.take_along_axis(src, idx[..., None].repeat(3, 2), 1)
    bright = src.mean(-1, keepdims=True)
    m = np.clip((bright - 150) / 60, 0, 1) * 0.4 * (1 - rows / 330)[:, None, None]
    reg = f[cy:cy + 330]
    reg *= 1 - m
    reg += src * m
    return f


# =============================================================== G: Holi colour powder + bangles
GUL = [(0.15, 300, 700, (255, 40, 140)), (0.7, 800, 1250, (40, 200, 90)),
       (1.2, 260, 1420, (255, 200, 30)), (1.8, 760, 620, (140, 60, 230)), (2.4, 540, 1000, (255, 90, 30))]
n_bg = 12
bgl = rng.uniform(0, 1, (n_bg, 6))
BG_COL = np.array([(200, 20, 50), (240, 170, 30), (30, 140, 80), (40, 80, 200), (220, 70, 160),
                   (240, 110, 20)], np.float32)
HX2, HY2 = XX[::2, ::2], YY[::2, ::2]


def scene_holi(t, lt, e):
    f = vgrad([(0, (255, 235, 200)), (0.5, (240, 190, 140)), (1, (170, 100, 70))])
    for i in range(24):
        bokeh(f, fb[i, 0] * W, fb[i, 1] * H * 0.7, 30 + 50 * fb[i, 2], (255, 240, 200), 0.1)
    rays = np.clip(samp(T_CLOUD, np.arctan2(YY + 300, XX + 200) * 300, np.full_like(XX, 3.0)) * 0.5 + 0.3, 0, 1)
    f += (rays * np.exp(-np.sqrt((XX + 200) ** 2 + (YY + 300) ** 2) / 1400))[..., None] * 40
    hh, ww = HX2.shape
    A = np.zeros((hh, ww), np.float32)
    C = np.zeros((hh, ww, 3), np.float32)
    for k, (t0, cx, cy, gc) in enumerate(GUL):
        a = lt - t0
        if a <= 0:
            continue
        Rr = 90 + 520 * (1 - math.exp(-a * 1.6))
        warp = samp(T_CLOUD, HX2 * 0.35 + k * 200 + a * 25, HY2 * 0.35 - a * 35)
        n = samp(T_CLOUD, HX2 * 0.7 + 45 * warp + k * 90, HY2 * 0.7 + 45 * warp - a * 60)
        n2 = samp(T_CLOUD, HX2 * 1.6 + k * 50, HY2 * 1.6 - a * 90)
        r = np.sqrt(((HX2 - cx) / Rr) ** 2 + ((HY2 - cy + 40 * a) / (Rr * 0.9)) ** 2)
        dens = np.clip(1 - r + 0.32 * n + 0.12 * n2, 0, 1) ** 1.4 * math.exp(-max(a - 0.6, 0) / 3.0)
        dens = gaussian_filter(dens * smooth(a / 0.15), 1.5)
        gyd, gxd = np.gradient(dens)
        lit = np.clip(1.0 - gaussian_filter(gxd + gyd, 2) * 12, 0.7, 1.2)
        gcol = np.asarray(gc, np.float32)[None, None, :] * lit[..., None]
        a_ = np.clip(dens * 1.3, 0, 0.95)
        C = C * (1 - a_[..., None]) + gcol * a_[..., None]
        A = A + a_ * (1 - A)
    A2 = up2(A, H, W)[..., None]
    C2 = up2(C, H, W)
    f = f * (1 - A2) + C2
    # glass bangles
    for i in range(n_bg):
        x = bgl[i, 0] * W
        y = (lt * (130 + 110 * bgl[i, 1]) + bgl[i, 2] * 2300) % 2400 - 250
        R0 = 75 + 45 * bgl[i, 3]
        tilt = lt * (0.5 + 0.9 * bgl[i, 4]) + bgl[i, 5] * 6
        sq = 0.22 + 0.78 * abs(math.cos(tilt))
        rot = tilt * 0.6
        sl, xx_, yy_ = box(x, y, R0 + 14, R0 + 14)
        c, s = math.cos(rot), math.sin(rot)
        u, v = xx_ * c + yy_ * s, -xx_ * s + yy_ * c
        d = np.sqrt(u ** 2 + (v / sq) ** 2)
        band = np.clip(1 - np.abs(d - R0) / 8, 0, 1) ** 0.5
        ang = np.arctan2(v / sq, u)
        col = BG_COL[i % len(BG_COL)]
        glitter = np.clip(samp(T_FINE, ang * 200, d * 3) - 1.2, 0, 1) * 3
        spec = np.exp(-((ang + 2.2) / 0.25) ** 2) + 0.6 * np.exp(-((ang - 0.9) / 0.2) ** 2)
        gold = (np.abs(d - R0) < 2.0) * 0.8
        reg = f[sl]
        a = (band * 0.75)[..., None]
        reg *= 1 - a
        reg += a * (col * (0.7 + 0.3 * np.cos(ang * 2))[..., None] + gold[..., None] * np.array([120, 90, 20]))
        reg += (band * (spec * 230 + glitter * 200))[..., None]
    for i in range(80):
        add(f, R.G_SMALL, (dust_x[i] + 30 * math.sin(t + i)) % W, (dust_y[i] - t * 40) % H,
            (255, 240, 200), 0.15 + 0.15 * math.sin(t * 3 + i))
    return f


dust_x = rng.uniform(0, W, 120)
dust_y = rng.uniform(0, H, 120)


# =============================================================== H: red thread between diyas
TABLE_Y = 1150
WOOD = None


def _wood():
    y, x = YY[TABLE_Y:], XX[TABLE_Y:]
    z = 900.0 / (y - TABLE_Y + 120)
    u = (x - W / 2) * z
    v = z * 900
    ring = np.sin(u * 0.05 + 3 * samp(T_CLOUD, u * 0.04, v * 0.003))
    fine = samp(T_DET, u * 0.8, v * 0.01)
    ring = ring * (1 - 0.5 * np.exp(-((np.mod(u, 220) - 110) / 2.0) ** 2))
    b = 0.75 + 0.15 * ring + 0.1 * fine
    return np.stack([110 * b, 60 * b, 30 * b], -1).astype(np.float32)


WOOD = _wood()
n_fl = 40
fl = rng.uniform(0, 1, (n_fl, 4))
ROPE = None


def _rope(r=6):
    y, x = np.mgrid[-r - 1:r + 2, -r - 1:r + 2].astype(np.float32)
    d = np.sqrt(x * x + y * y)
    return np.clip(r - d, 0, 1), np.clip(1 - np.sqrt((x + 2) ** 2 + (y + 2) ** 2) / (r * 0.8), 0, 1)


ROPE_A, ROPE_H = _rope()


def scene_thread(t, lt, e):
    f = np.zeros((H, W, 3), np.float32)
    f[:TABLE_Y] = vgrad([(0, (10, 4, 8)), (1, (40, 14, 18))], 0, TABLE_Y)
    for i in range(n_fl):
        bokeh(f, fl[i, 0] * W, 150 + fl[i, 1] * 800, 18 + 30 * fl[i, 2], (255, 190, 110),
              0.18 + 0.15 * math.sin(t * 1.5 + i))
    gap = 640 - 470 * smooth(lt / 2.9)
    lx, rx = 540 - gap / 2, 540 + gap / 2
    dyy = 1330
    light = 0.12
    for fx_ in (lx, rx):
        light = light + 1.1 * np.exp(-np.sqrt((XX[TABLE_Y:] - fx_) ** 2 + ((YY[TABLE_Y:] - dyy) * 1.6) ** 2) / 300)
    f[TABLE_Y:] = WOOD * (light * (1 + 0.1 * e))[..., None] * np.array([1.0, 0.85, 0.7], np.float32)
    for fx_ in (lx, rx):
        sl, x, y = box(fx_, dyy + 22, 120, 30)
        sh = np.exp(-((x / 80) ** 2 + (y / 14) ** 2))
        f[sl] *= (1 - 0.6 * sh)[..., None]
    # thread (kalava): twisted cord sagging between the diyas
    n = 260
    for k in range(n + 1):
        s = k / n
        x = lx + 30 + (rx - lx - 60) * s
        sag = 150 * math.sin(math.pi * s) * (gap / 640) ** 0.7
        y = dyy - 20 + sag + 6 * math.sin(s * 7 - lt * 3) * math.sin(math.pi * s)
        tw = 0.6 + 0.4 * math.sin(s * 90 + lt * 2)
        over(f, ROPE_A, x, y, (150 * tw, 12 * tw, 18 * tw), 0.98)
        add(f, ROPE_H, x, y, (255, 120, 90), 0.35 * tw)
    for fx_, ph in ((lx, 0.3), (rx, 2.1)):
        diya(f, fx_, dyy, 2.0, t, ph, 1.0 + 0.3 * e)
    if gap < 220:
        k = 1 - gap / 220
        add(f, R.G_BIG, 540, dyy - 60, (255, 200, 150), 0.6 * k)
    return f


# =============================================================== I: dusk with sky lanterns
DHZ = 1180
TREES_S = treeline(DHZ, 11, 70, (20, 8, 16))
n_ln = 34
ln_x = rng.uniform(40, W - 40, n_ln)
ln_t0 = rng.uniform(18, 28, n_ln)
ln_sp = rng.uniform(60, 130, n_ln)
ln_sc = rng.uniform(0.35, 1.45, n_ln)
ln_ph = rng.uniform(0, 6.28, n_ln)
n_pt = 90
pt = rng.uniform(0, 1, (n_pt, 6))
PT_COL = np.array([(255, 150, 10), (255, 190, 30), (230, 80, 10), (250, 120, 30)], np.float32)


def scene_dusk(t, lt, e):
    f = np.zeros((H, W, 3), np.float32)
    f[:DHZ] = vgrad([(0, (30, 20, 60)), (0.45, (120, 40, 80)), (0.8, (240, 110, 60)), (1, (255, 170, 80))],
                    0, DHZ)
    sun = (540, DHZ - 50 + 40 * smooth(lt / 3.0))
    add(f, R.G_SUN, sun[0], sun[1], (255, 110, 40), 0.7 + 0.25 * e)
    add(f, R.G_BIG, sun[0], sun[1], (255, 220, 150), 1.4)
    sl, x, y = box(sun[0], sun[1], 70, 70)
    paint(f, sl, np.clip(62 - np.sqrt(x ** 2 + y ** 2), 0, 1) * (YY[sl] < DHZ), (255, 235, 190))
    clouds(f, t, DHZ, 0.25, (255, 170, 110), (70, 30, 70), sun, speed=7, amount=0.9)
    m, tc = TREES_S
    reg = f[DHZ - 150:DHZ]
    reg *= 1 - m[..., None]
    reg += m[..., None] * np.asarray(tc, np.float32)
    for i in range(n_ln):
        age = t - ln_t0[i] + 6
        if age < 0:
            continue
        s = ln_sc[i]
        y = DHZ + 60 * s - age * ln_sp[i] * s
        if y < -120:
            continue
        x = ln_x[i] + 22 * math.sin(age * 0.8 + ln_ph[i])
        flick = 0.85 + 0.15 * math.sin(t * 11 + ln_ph[i] * 3)
        lantern(f, x, y, s, flick * (1 + 0.2 * e))
    water(f, t, DHZ, (30, 8, 20), amp=0.9, speed=0.7)
    mist(f, t, DHZ, (255, 160, 110), 0.3, 60)
    for i in range(n_pt):
        age = t - 22 + pt[i, 0] * 8
        y = -40 + age * (110 + 110 * pt[i, 1])
        if age < 0 or y > H + 40:
            continue
        x = pt[i, 2] * W + 60 * math.sin(age * 1.3 + pt[i, 3] * 6)
        ang = pt[i, 4] * 6 + age * (pt[i, 5] - 0.5) * 3
        sz = 10 + 12 * pt[i, 5]
        r = int(sz * 1.2) + 2
        sl2, xx_, yy_ = box(x, y, r, r)
        c, s_ = math.cos(ang), math.sin(ang)
        uu, vv = xx_ * c + yy_ * s_, -xx_ * s_ + yy_ * c
        flip = abs(math.cos(age * 2.2 + i))
        dd = (uu / sz) ** 2 + (vv / (sz * 0.45 * (0.3 + 0.7 * flip))) ** 2
        mk = np.clip((1 - dd) * 3, 0, 1)
        col = PT_COL[i % 4] * (0.7 + 0.3 * flip) * (0.85 + 0.15 * np.clip(-uu / sz, -1, 1))[..., None]
        paint(f, sl2, mk * 0.95, 0)
        f[sl2] += col * (mk * 0.95)[..., None]
    return f


# =============================================================== timeline + post
SCENES = [
    (0.0, scene_eye, (255, 150, 130), 0.07),
    (2.5, scene_rain, (140, 180, 255), 0.05),
    (5.5, scene_feather, (90, 230, 200), 0.06),
    (8.0, scene_mandala, (255, 150, 100), 0.05),
    (10.5, scene_night, (150, 140, 255), 0.05),
    (14.0, scene_lotus, (255, 110, 160), 0.05),
    (17.5, scene_holi, (255, 70, 130), 0.04),
    (21.0, scene_thread, (255, 60, 70), 0.06),
    (24.0, scene_dusk, (255, 150, 70), 0.05),
]
ENDS = [s[0] for s in SCENES[1:]] + [30.0]
XF = 0.3


def scene_frame(t, e):
    idx = max(i for i, s in enumerate(SCENES) if s[0] <= t)
    st, fn, gc, zm = SCENES[idx]
    fr = fn(t, t - st, e)
    z = 1 + zm * smooth((t - st) / (ENDS[idx] - st))
    if idx > 0 and t - st < XF and st != 14.0:
        pst, pfn, _, pzm = SCENES[idx - 1]
        a = smooth((t - st) / XF)
        pf = pfn(t, t - pst, e)
        fr = pf * (1 - a) + fr * a
        z = z * a + (1 + pzm) * (1 - a)
    return fr, gc, z


def scene_frame_colour(t):
    return None, max((s for s in SCENES if s[0] <= t), key=lambda s: s[0])[2]


def tonemap(f):
    k = 215.0
    hi = f > k
    f[hi] = k + 40 * (1 - np.exp(-(f[hi] - k) / 40))
    return f


def bloom(f):
    br = np.clip(f - 170, 0, None)
    sm = br.reshape(H // 8, 8, W // 8, 8, 3).mean((1, 3))
    b = gaussian_filter(sm, (2, 2, 0)) * 0.6 + gaussian_filter(sm, (7, 7, 0)) * 0.5
    img = [Image.fromarray(b[..., c].astype(np.float32), "F").resize((W, H), Image.BILINEAR) for c in range(3)]
    return f + np.stack([np.asarray(i) for i in img], -1) * 0.9


def bloom_cine(f):
    """Bloom + warm halation + horizontal anamorphic streaks."""
    sm = np.clip(f - 160, 0, None).reshape(H // 8, 8, W // 8, 8, 3).mean((1, 3))
    hot = np.clip(f - 215, 0, None).reshape(H // 8, 8, W // 8, 8, 3).mean((1, 3)).mean(-1)
    b = gaussian_filter(sm, (2, 2, 0)) * 0.45
    b += gaussian_filter(sm, (8, 8, 0)) * np.array([0.75, 0.38, 0.22], np.float32)          # halation
    streak = gaussian_filter(hot, (0.5, 28)) * 2.2
    b += streak[..., None] * np.array([0.40, 0.62, 1.0], np.float32)                            # anamorphic
    img = [Image.fromarray(b[..., c].astype(np.float32), "F").resize((W, H), Image.BILINEAR) for c in range(3)]
    return f + np.stack([np.asarray(i) for i in img], -1)


LUMA = np.array([0.2126, 0.7152, 0.0722], np.float32)


def grade(f):
    """Film grade: desaturate a touch, S-curve, teal shadows / warm highlights, lifted blacks."""
    x = np.clip(f / 255.0, 0, 1)
    lum = (x @ LUMA)[..., None]
    x = lum + (x - lum) * 0.86
    x = np.clip(x, 0, 1)
    x = 0.55 * x + 0.45 * (x * x * (3 - 2 * x))
    lum = (x @ LUMA)[..., None]
    x += (1 - lum) ** 2 * np.array([-0.025, 0.012, 0.04], np.float32)
    x += lum ** 2 * np.array([0.045, 0.012, -0.04], np.float32)
    x = np.array([0.022, 0.03, 0.036], np.float32) + x * 0.955
    return x * 255.0


VIG_C = (1 - 0.6 * np.clip(((XX - W / 2) / (W * 0.78)) ** 2 + ((YY - H / 2) / (H * 0.66)) ** 2, 0, 1) ** 1.3
         )[..., None].astype(np.float32)
SERIF = "/usr/share/fonts/truetype/freefont/FreeSerif.ttf"


VIG = (1 - 0.4 * np.clip(((XX - W / 2) / (W * 0.8)) ** 2 + ((YY - H / 2) / (H * 0.72)) ** 2, 0, 1)
       )[..., None].astype(np.float32)
GRAIN = np.random.default_rng(0).normal(0, 2.2, (H + 64, W + 64, 1)).astype(np.float32)

ENV = None


def load_env(audio):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", audio, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32)
    hop = 48000 // FPS
    win = 48000 // 24
    n = NF
    out = np.zeros(n, np.float32)
    for i in range(n):
        c = i * hop
        seg = a[max(c - win // 2, 0):c + win // 2]
        out[i] = np.sqrt((seg ** 2).mean()) if len(seg) else 0
    out /= np.percentile(out, 97) + 1e-6
    rel = 0.88 ** (24 / FPS)
    v, sm = 0.0, np.zeros_like(out)
    for i, x in enumerate(out):
        v = x if x > v else v * rel + x * (1 - rel)
        sm[i] = v
    return np.clip(sm, 0, 1.4)


def init(env):
    global ENV
    ENV = env


def picture(t):
    e = float(ENV[min(max(int(t * FPS), 0), NF - 1)])
    f, gc, z = scene_frame(t, e)
    if t < (1.0 if CINE else 0.4):
        f *= smooth(t / (1.0 if CINE else 0.4))
    if CINE and t > 29.2:
        f *= 1 - smooth((t - 29.2) / 0.8)
    if t >= R.T_OUTRO:
        f *= 1 - 0.75 * smooth((t - R.T_OUTRO) / 0.8)
    f += math.exp(-((t - 13.95) / 0.2) ** 2) * np.array([255, 215, 180], np.float32)
    if CINE:
        f *= 0.93                                           # a touch under-exposed, moodier
        f = bloom_cine(f)
        f *= VIG_C
        # camera: push-in + slow lateral drift + subtle gate weave
        z = max(z, 1.0) + 0.035
        ox = 16 * math.sin(t * 0.33) + 0.7 * math.sin(t * 7.3) + 0.4 * math.sin(t * 12.7)
        oy = 8 * math.sin(t * 0.21 + 1) + 0.6 * math.sin(t * 6.1 + 2) + 0.3 * math.sin(t * 15.1)
        img = Image.fromarray(np.clip(grade(tonemap(f)), 0, 255).astype(np.uint8))
        cw, ch = W / z, H / z
        x0, y0 = (W - cw) / 2 + ox, (H - ch) / 2 + oy
        img = img.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + cw, y0 + ch))
        return np.asarray(img, np.float32).copy(), gc
    f = bloom(f)
    f *= VIG
    # camera push-in
    if z > 1.0005:
        img = Image.fromarray(np.clip(tonemap(f), 0, 255).astype(np.uint8))
        cw, ch = W / z, H / z
        img = img.resize((W, H), Image.BICUBIC, box=((W - cw) / 2, (H - ch) / 2, (W + cw) / 2, (H + ch) / 2))
        f = np.asarray(img, np.float32).copy()
    else:
        f = tonemap(f)
    return f, gc


def render(fi):
    t = fi / FPS
    if SUB > 1:
        acc = None
        for k in range(SUB):
            tk = max(t + ((k + 0.5) / SUB - 0.5) * SHUTTER / FPS, 0.0)
            fk, gc = picture(tk)
            acc = fk if acc is None else acc + fk
        f = acc / SUB
        _, gc = scene_frame_colour(t)
    else:
        f, gc = picture(t)
    if CINE:
        return finish_cine(f, t, fi)
    txt, st, nx = lyric_at(t)
    if txt and t < R.T_OUTRO:
        a_in = smooth((t - st) / 0.25)
        a = a_in * (1 - smooth((t - (nx - 0.12)) / 0.12))
        size = 150 if txt == "Bairi Piya" else 112
        if a > 0:
            sharp, _ = R.text_layers(txt, size)
            over(f, sharp, W // 2 + 3, 366 + 22 * (1 - a_in), (0, 0, 0), 0.45 * a)   # soft shadow
        draw_text(f, txt, 360, a, size, (255, 248, 236), gc, 22 * (1 - a_in))
    if t >= R.T_OUTRO:
        a = smooth((t - R.T_OUTRO - 0.3) / 0.7)
        draw_text(f, "Bairi Piya", 860, a, 190, (255, 240, 220), (255, 120, 70), 30 * (1 - a))
        a2 = smooth((t - R.T_OUTRO - 0.9) / 0.6)
        draw_text(f, "where every glance speaks", 1010, a2, 58, (240, 200, 180), (200, 80, 60), 0, R.FONT_LIGHT)
    gy0, gx0 = (fi * 37) % 64, (fi * 53) % 64
    f += GRAIN[gy0:gy0 + H, gx0:gx0 + W]
    return np.clip(f, 0, 255).astype(np.uint8).tobytes()


def finish_cine(f, t, fi):
    txt, st, nx = lyric_at(t)
    if txt and t < R.T_OUTRO:
        a = smooth((t - st) / 0.3) * (1 - smooth((t - (nx - 0.15)) / 0.15))
        size = 96 if txt == "Bairi Piya" else 74
        if a > 0:
            sharp, _ = R.text_layers(txt, size, R.FONT_LIGHT)
            over(f, sharp, W // 2 + 2, 1524, (0, 0, 0), 0.55 * a)
        draw_text(f, txt, 1520, a, size, (242, 234, 218), (30, 22, 16), 0, R.FONT_LIGHT)
    if t >= R.T_OUTRO:
        a = smooth((t - R.T_OUTRO - 0.3) / 0.9) * (1 - smooth((t - 29.3) / 0.6))
        draw_text(f, "B A I R I     P I Y A", 900, a, 92, (240, 230, 212), (60, 30, 20), 0, SERIF)
        a2 = smooth((t - R.T_OUTRO - 1.0) / 0.8) * (1 - smooth((t - 29.3) / 0.6))
        draw_text(f, "where every glance speaks", 1010, a2, 44, (210, 195, 175), (30, 20, 15), 0, R.FONT_LIGHT)
    # luminance-dependent film grain
    lum = f.mean(-1, keepdims=True) / 255.0
    gy0, gx0 = (fi * 37) % 64, (fi * 53) % 64
    f += GRAIN[gy0:gy0 + H, gx0:gx0 + W] * (0.8 + 2.6 * lum * (1 - lum))
    f[:BAR] = 0
    f[H - BAR:] = 0
    return np.clip(f, 0, 255).astype(np.uint8).tobytes()


def main():
    audio, out = sys.argv[1], sys.argv[2]
    env = load_env(audio)
    ff = subprocess.Popen([
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-i", audio, "-map", "0:v", "-map", "1:a",
        "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out,
    ], stdin=subprocess.PIPE)
    with Pool(4, initializer=init, initargs=(env,)) as pool:
        for k, buf in enumerate(pool.imap(render, range(NF), chunksize=8)):
            ff.stdin.write(buf)
            if k % (FPS * 2) == 0:
                print(f"frame {k}/{NF}", flush=True)
    ff.stdin.close()
    ff.wait()


if __name__ == "__main__":
    main()
