"""The sealed pouch round the memory card and the cassette of /exp/hg-4 (2026-12-29, the user's picture of a vacuum bag): the film's folds as a surface, lit by a few long
lamps in a dark room. Writes the foil that lies behind (back) and the clear film that lies over (film), for scripts/bake-hg4-pics.mjs.
python3 scripts/bake-hg4-pouch.py"""
import numpy as np
from PIL import Image
def blur(f, sd, mode=None):       # a gaussian, wrapped round
    sy, sx = sd if isinstance(sd, tuple) else (sd, sd); fy, fx = np.fft.fftfreq(f.shape[0])[:, None], np.fft.rfftfreq(f.shape[1])[None]
    return np.fft.irfft2(np.fft.rfft2(f) * np.exp(-2 * np.pi ** 2 * ((fy * sy) ** 2 + (fx * sx) ** 2)), f.shape)
def pick(f, vu, order=1, mode=None):   # read between the points, wrapped round
    v, u = vu; v0, u0 = np.floor(v).astype(int), np.floor(u).astype(int); a, b = v - v0, u - u0; h, w = f.shape; g = lambda i, j: f[(v0 + i) % h, (u0 + j) % w]
    return (g(0, 0) * (1 - b) + g(0, 1) * b) * (1 - a) + (g(1, 0) * (1 - b) + g(1, 1) * b) * a
K = 4                            # how finely, to the folder's measure
smooth = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def field(r, w, h, sx, sy):      # smooth noise, about -1 to 1; sx along the second way, sy along the first
    n = blur(r.standard_normal((h, w)), (sy, sx), mode='wrap'); return n / n.std() / 2
def make(seed, W, H, CW, CH):    # the pouch, and half of what is in it
    y, x = np.mgrid[0:H * K, 0:W * K] / K; x = x - W / 2; y = y - H / 2
    r = np.random.default_rng(seed)
    at = lambda f, u, v: pick(f, [v % f.shape[0], u % f.shape[1]], order=1, mode='grid-wrap')
    # the outline: cut straight, then drawn in by the vacuum
    n = field(r, 900, 900, 34, 34); wob = at(n, x + 450, y + 450) * 1.6
    hw = W / 2 - 5 - 5 * np.cos(np.clip(y / (H / 2), -1, 1) * np.pi / 2) ** 2 + wob; hh = H / 2 - 5 - 4 * np.cos(np.clip(x / (W / 2), -1, 1) * np.pi / 2) ** 2 + wob
    edge = np.minimum(hw - np.abs(x), hh - np.abs(y))
    # round the cassette: how far from it, and how far along its edge
    qx, qy = np.abs(x) - CW, np.abs(y) - CH; d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0)
    cx, cy = np.clip(x, -CW, CW), np.clip(y, -CH, CH); a = np.arctan2(y - cy, x - cx)
    s = cx * np.sign(y) * (np.abs(qy) >= 0) * -1 * (qy > qx) + cy * np.sign(x) * (qx >= qy) + a * 26 + 900
    out = np.maximum(d, 0); ring = smooth(0, 9, out) * smooth(7, 20, edge)
    warp = at(field(r, 900, 900, 14, 14), x + 450, y + 450)
    f1, f2, f3 = field(r, 2000, 400, 24, 10), field(r, 2000, 400, 12, 5), field(r, 900, 900, 7, 7)
    fold = lambda f, k: 1 - np.abs(at(f, s * k + warp * 9, out + 200 + warp * 6)) * 1.7       # sharp crests, as film has
    h = 11 * np.exp(-out / 11) * (d > 0) + 11 * (d <= 0)
    h = h + ring * (6.6 * fold(f1, 1.) + 1.9 * fold(f2, 1.) + 2.6 * (1 - np.abs(at(f3, x + 450, y + 450)) * 1.6))
    for i, (px, py) in enumerate([(-1, -1), (1, -1), (-1, 1), (1, 1)]):   # from each corner a fold of its own to the bag's corner
        ax, ay = px * CW, py * CH; bx, by = px * (W / 2 - 16), py * (H / 2 - 16); ln = np.hypot(bx - ax, by - ay); ux, uy = (bx - ax) / ln, (by - ay) / ln
        t = (x - ax) * ux + (y - ay) * uy; c = np.abs(-(x - ax) * uy + (y - ay) * ux + warp * 2.5); h = h + 6 * np.exp(-c / 3.2) * smooth(-14, 6, t) * smooth(ln + 8, ln - 14, t)
    # the seal: flat, pressed with a fine grain
    grain = at(field(r, 1200, 1200, 1.1, 1.1), (x + 300) * 2, (y + 300) * 2); seal = smooth(20, 12, edge)
    h = h + seal * (grain * .13 + 1.5 * at(f3, x * 1.4 + 100, y * 1.4 + 100))
    # over the cassette the film is tight: long pulls from its corners, and the reels show through as a little unevenness
    pull = np.zeros_like(h); inside = smooth(1, -5, d)
    for _ in range(15):
        px, py = r.choice([-1, 1]), r.choice([-1, 1]); ax, ay = px * (CW - r.uniform(0, 60)), py * CH; th = np.arctan2(-py * r.uniform(.5, 1.1), -px * r.uniform(.4, 1.3)); L = r.uniform(34, 104)
        t = (x - ax) * np.cos(th) + (y - ay) * np.sin(th); c = -(x - ax) * np.sin(th) + (y - ay) * np.cos(th) + warp * 1.2
        pull += r.uniform(.5, 1.) * np.exp(-(c / (1.3 + .03 * np.maximum(t, 0))) ** 2) * smooth(-6, 2, t) * np.clip(1 - t / L, 0, 1)
    h = h + inside * (pull * 1.7 + at(f3, x * .35, y * .35) * .9)
    h = blur(h, 1.5)
    gy, gx = np.gradient(h, 1 / K); nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = -gx * nz, -gy * nz
    rx, ry, rz = 2 * nz * nx, 2 * nz * ny, 2 * nz * nz - 1       # what the film mirrors
    lamp = lambda px, py, th, w, l: np.exp(-np.abs(((rx - px) * np.cos(th) + (ry - py) * np.sin(th)) / w) ** 3) * np.exp(-np.abs((-(rx - px) * np.sin(th) + (ry - py) * np.cos(th)) / l) ** 4)
    L = 1.05 * lamp(-.52, -.52, .8, .13, .55) + .75 * lamp(.62, -.30, -.35, .09, .6) + .55 * lamp(.1, .72, 1.45, .10, .7) + .35 * lamp(-.75, .3, .2, .16, .5) + .16 * smooth(-.2, -1, ry) + .10 * (1 - nz) ** .8
    L = L + .35 * blur(L, 5)     # the lamps bloom a little
    cover = smooth(0, .5, edge)
    tone = .040 + .05 * smooth(18, 0, edge) + .02 * at(f3, x, y) * ring
    back = np.clip(tone + L * (.85 - .30 * seal), 0, 1) ** .92
    rim = np.exp(-((edge - .8) / .7) ** 2) * .30 + np.exp(-((edge - 13) / .8) ** 2) * .16
    back = np.clip(back + rim, 0, 1)
    rgb = np.stack([back * .985, back * .995, back * 1.0, cover], -1)
    # the film over the cassette: only its light, and a thin line where it turns down
    lit = np.clip(L * .95 + .30 * np.exp(-((d + .6) / 1.0) ** 2), 0, 1) * smooth(3, -1, d)
    film = np.stack([np.ones_like(lit)] * 3 + [lit * .9], -1)
    return rgb, film
for n, seed, *size in (('a', 5, 214, 262, 63., 84.), ('b', 12, 336, 246, 118., 75.)):   # the memory card's, the cassette's
    for name, im in zip(('back', 'film'), make(seed, *size)):
        Image.fromarray((np.clip(im, 0, 1) * 255).astype('uint8')).save(f'scripts/hg4/pouch-{name}-{n}.webp', quality=92)
