"""Renders the phone's wallpaper: public/wallpaper.webp, ridged mountains behind sand dunes on a transparent sky.

The sky is a CSS gradient, so the lock screen clock can sit between the two (depth effect).
Usage: python3 scripts/wallpaper.py   (needs numpy and pillow)
"""
import numpy as np
from PIL import Image

W, H = 2200, 1564  # same ratio as the inner display plus the cover's extra height (852 x 606)
GAIN = 0.44  # how rough the rock is
K = 0.5  # size of the peaks: lower is wider
OUT = "public/wallpaper.webp"
rng = np.random.default_rng(11)
P = rng.permutation(512)
P = np.concatenate([P, P, P])
ANG = rng.random(512) * 2 * np.pi
GX, GY = np.cos(ANG), np.sin(ANG)


def noise(x, y):
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    xf, yf = x - xi, y - yi
    xi &= 511
    yi &= 511
    u, v = xf**3 * (xf * (xf * 6 - 15) + 10), yf**3 * (yf * (yf * 6 - 15) + 10)

    def g(ix, iy, dx, dy):
        h = P[P[ix & 511] + (iy & 511)]
        return GX[h] * dx + GY[h] * dy

    a, b = g(xi, yi, xf, yf), g(xi + 1, yi, xf - 1, yf)
    c, d = g(xi, yi + 1, xf, yf - 1), g(xi + 1, yi + 1, xf - 1, yf - 1)
    return (a + u * (b - a)) * (1 - v) + (c + u * (d - c)) * v


def fbm(x, y, o=5, gain=0.5):
    s, a = 0, 1
    for i in range(o):
        s = s + a * noise(x * 2**i + 17.3 * i, y * 2**i + 9.1 * i)
        a *= gain
    return s


def ridged(x, y, o=8):
    s, a, w = 0, 0.5, 1.0
    for i in range(o):
        n = 1 - np.abs(noise(x * 2**i + 31.7 * i, y * 2**i + 11.9 * i)) * 1.7
        n = n * w
        w = np.clip(n * 1.25, 0, 1)
        s = s + a * n
        a *= GAIN
    return s


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


rgb = np.zeros((H, W, 3))
alpha = np.zeros((H, W))
yy, xx = np.mgrid[0:H, 0:W].astype(float)
u, v = xx / W, yy / H


def over(color, mask):
    global rgb, alpha
    m = mask[..., None]
    rgb = color * m + rgb * (1 - m)
    alpha = np.maximum(alpha, mask)


# ---------- mountains: three heightfields marched front to back, lit from the upper left ----------
LIGHT = np.array([-0.62, 0.62, -0.48])
LIGHT /= np.linalg.norm(LIGHT)
HAZE = np.array([196, 180, 160.0])


def range_layer(seed, base, amp, env, haze, dark, lit, scale):
    """base/amp in screen heights; env(u) shapes the skyline; the slope faces the viewer"""
    D = 1100
    z = np.linspace(0, 1, D)[:, None]
    X = (np.arange(W) / W)[None, :]
    wx = fbm(X * scale * K * 1.3 + seed, z * 3 + seed, 3) * 0.16
    hgt = ridged(X * scale * K + seed + wx, z * scale * K * 0.9 + seed * 1.7 + wx)
    e = env(X)
    hh = (1.5 * hgt - 0.42) * smooth(-0.15, 0.85, z) * e * amp  # rises away from the viewer
    gx = np.gradient(hh, axis=1) * W
    gz = np.gradient(hh, axis=0) * D * 0.85
    nrm = np.sqrt((gx * 1.25) ** 2 + gz**2 + 0.10)
    lam = (-gx * 1.25 * LIGHT[0] + 0.35 * LIGHT[1] - gz * LIGHT[2]) / nrm
    lam = np.clip(lam * 0.62 + 0.36, 0, 1)
    grain = fbm(X * 260, z * 120, 3) * 0.1
    lam = np.clip(lam + grain, 0, 1)
    ys = (base - hh - z * 0.012) * H  # screen row of every sample
    top = np.full(W, H, float)
    lum = np.zeros((H, W))
    mask = np.zeros((H, W))
    cols = np.arange(W)
    for i in range(D):
        y = ys[i]
        vis = y < top
        if not vis.any():
            continue
        y0 = np.maximum(np.ceil(y), 0).astype(int)
        y1 = np.minimum(np.ceil(top), H).astype(int)
        for k in range(int((y1 - y0)[vis].max(initial=0))):
            r = y0 + k
            ok = vis & (r < y1)
            lum[r[ok], cols[ok]] = lam[i][ok]
            mask[r[ok], cols[ok]] = 1
        top = np.minimum(top, y)
    # feather the skyline by one pixel
    mask[1:] = np.where((mask[:-1] == 0) & (mask[1:] == 1), 0.55, mask[1:])
    col = dark + (lit - dark) * (lum[..., None] ** 1.15)
    lift = smooth(base - amp * 0.9, base, v)[..., None]
    hz = np.clip(haze + 0.10 * (1 - lift), 0, 1)
    over(col * (1 - hz) + HAZE * hz, mask)


bump = lambda c, w: lambda x: np.exp(-(((x - c) / w) ** 2))
range_layer(3.1, 0.60, 0.215, lambda x: 0.42 + 0.55 * bump(0.30, 0.22)(x) + 0.62 * bump(0.74, 0.26)(x), 0.62, np.array([74, 66, 58.0]), np.array([176, 156, 132.0]), 5.5)
range_layer(8.4, 0.645, 0.235, lambda x: 0.30 + 0.72 * bump(0.50, 0.24)(x) + 0.25 * bump(0.95, 0.2)(x), 0.24, np.array([52, 45, 39.0]), np.array([156, 133, 109.0]), 6.5)
range_layer(14.7, 0.70, 0.215, lambda x: 0.30 + 0.62 * bump(0.24, 0.17)(x) + 0.66 * bump(0.76, 0.20)(x), 0.08, np.array([40, 34, 30.0]), np.array([138, 115, 92.0]), 7.5)

# ---------- dunes: smooth crests, wind ripples that shrink with distance ----------


def curve(pts):
    """smooth interpolation through the crest's control points"""
    px, py = np.array(pts).T
    x = np.arange(W) / W
    t = np.interp(x, px, py)
    k = 171
    ker = np.hanning(k) / np.hanning(k).sum()
    for _ in range(3):
        t = np.convolve(np.pad(t, k // 2, mode="reflect", reflect_type="odd"), ker, "valid")
    return t


def dune(pts, light, shade, ripple, freq, tilt, seed, side):
    top = curve(pts)
    slope = np.gradient(top) * W
    d = v - top[None, :]
    depth = 1 / (0.10 + np.clip(d, 0, None))  # further rows are more compressed
    m = np.clip(d * H + 0.5, 0, 1)
    warp = fbm(u * 3 + seed, v * 4 + seed, 4)
    phase = (freq * (np.log(0.10 + np.clip(d, 0, None)) * 1.0) + tilt * u * freq * 0.42 + warp * freq * 0.13)
    broken = fbm(u * 26 + seed, v * 46, 3) * 1.6
    s = np.sin(phase * 2 * np.pi + broken)
    s = np.sign(s) * np.abs(s) ** 0.8
    near = smooth(0.0, 0.10, d) * (0.55 + 0.45 * smooth(0.05, 0.5, d))
    patch = 0.62 + 0.6 * np.clip(fbm(u * 2.2 + seed * 2, v * 3.1, 3) + 0.25, 0, 1)
    rip = s * ripple * near * patch
    big = fbm(u * 1.6 + seed * 3, v * 2.6 + seed, 4) * 0.22
    lit = np.clip(0.66 - side * slope[None, :] * 0.62 * np.exp(-d * 2.2) + big - d * 0.38, 0, 1)
    crest = np.exp(-d * 130) * 0.16
    val = np.clip(lit + crest, 0, 1.08)
    col = shade + (light - shade) * val[..., None]
    col = col * (1 + rip)[..., None]
    col = col * (1 + noise(xx / 1.7, yy / 1.7) * 0.05)[..., None]
    # contact shade where this dune covers what is behind it
    sh = np.exp(-np.clip(-d, 0, None) * 38) * 0.22 * (d < 0)
    global rgb
    rgb = rgb * (1 - sh * alpha)[..., None]
    over(col, m)


SAND, SHADE = np.array([224, 205, 180.0]), np.array([128, 104, 82.0])
dune([(0, 0.66), (0.2, 0.655), (0.32, 0.632), (0.5, 0.652), (0.68, 0.63), (0.8, 0.60), (1, 0.575)], SAND * 1.0, SHADE * 1.15, 0.03, 30, 0.5, 2.0, 0.5)
dune([(0, 0.53), (0.14, 0.575), (0.3, 0.645), (0.42, 0.695), (0.54, 0.70), (0.68, 0.672), (0.84, 0.59), (1, 0.51)], SAND, SHADE, 0.085, 34, 0.9, 5.0, 0.55)
dune([(0, 0.93), (0.22, 0.885), (0.48, 0.90), (0.72, 0.965), (1, 1.06)], SAND * 0.97, SHADE * 0.92, 0.10, 26, -0.8, 9.0, 0.7)

out = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8)
Image.fromarray(out, "RGBA").save(OUT, quality=80, method=6)
