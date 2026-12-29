"""The running dog of /exp/hg-grains: public/assets/hg-grains/dog.bin.
From Eadweard Muybridge, Descriptive Zoopraxography (1893), "Greyhound Galloping", public domain:
commons.wikimedia.org/wiki/File:Descriptive_Zoopraxography_Greyhound_Galloping_Animated_12.gif
Twelve drawings, one stride. Each becomes SLOTS points, closer together where there is ink, and every point is paired with one near it
in the next drawing, so a grain keeps to its bit of the body. Uint16s: SLOTS, frames, next[SLOTS] (who each point is after a stride),
then x, y (0 to 65535 across a 2:1 box) per frame per point.
  python3 scripts/bake-hg-dog.py <the gif> [a folder for a sheet to look at]"""
import sys
from concurrent.futures import ProcessPoolExecutor
import cv2
import numpy as np
from PIL import Image, ImageSequence
from hg_dogs import DOGS, DOWN

SLOTS, INK = 4500, 5
rng = np.random.default_rng(7)
frames = [np.array(f.convert('L')) for f in ImageSequence.Iterator(Image.open(sys.argv[1]))]
H, W = frames[0].shape


def dog(g, traced):
    body = np.zeros((H, W), np.uint8)
    for t in traced:
        cv2.fillPoly(body, [np.array([[int(v) for v in q.split(',')] for q in t.split()], np.int32)], 1)
    ink = (g < 135).astype(np.uint8) & cv2.dilate(body, np.ones((5, 5), np.uint8)) # the pen line just outside the tracing too
    return body, ink


def pair(a, b, rounds=9000):
    """b, reordered so that b[i] is near a[i]: rough first, then swaps wherever a swap is shorter"""
    n = len(a); o = np.empty(n, int)
    ia, ib = np.argsort(a[:, 0]), np.argsort(b[:, 0])
    for s in range(0, n, 90):
        p, q = ia[s:s + 90], ib[s:s + 90]
        o[p[np.argsort(a[p, 1])]] = q[np.argsort(b[q, 1])]
    for _ in range(rounds):
        r = rng.permutation(n)[: n // 2 * 2]; i, j = r[::2], r[1::2]
        x, y = o[i], o[j]
        d = ((a[i] - b[x]) ** 2).sum(1) + ((a[j] - b[y]) ** 2).sum(1) - ((a[i] - b[y]) ** 2).sum(1) - ((a[j] - b[x]) ** 2).sum(1)
        w = d > 0
        o[i[w]], o[j[w]] = y[w], x[w]
    return o


sets, masks = [], []
for g, traced, down in zip(frames, DOGS, DOWN):
    body, ink = dog(g, traced)
    masks.append(body)
    p = (body + INK * ink).astype(float).ravel(); p /= p.sum()
    # evenly along the running total, not at random: no clumps
    k = np.searchsorted(np.cumsum(p), (np.arange(SLOTS) + rng.random(SLOTS)) / SLOTS).clip(0, W * H - 1)
    sets.append(np.stack([k % W, k // W], 1) + rng.random((SLOTS, 2)) + [0, down])

allx = np.concatenate(sets)
lo, hi = allx.min(0), allx.max(0)
print('across', lo, hi, 'areas', [int(m.sum()) for m in masks])
wide = max((hi[0] - lo[0]) * 1.02, (hi[1] - lo[1]) * 2 * 1.06)
org = np.array([(lo[0] + hi[0]) / 2 - wide / 2, hi[1] + wide * 0.018 - wide / 2])

# each drawing with the next, all at once, then followed through from the first
with ProcessPoolExecutor(4) as pool:
    to = list(pool.map(pair, sets, sets[1:] + sets[:1]))
who = [np.arange(SLOTS)]
for o in to:
    who.append(o[who[-1]])
track = [s[w] for s, w in zip(sets, who)]
last = who[-1].astype(np.uint16)
steps = [np.hypot(*(track[i + 1] - track[i]).T) for i in range(len(track) - 1)]
print('mean step px', [round(float(s.mean()), 1) for s in steps], 'back to the start', round(float(np.hypot(*(track[0][last] - track[-1]).T).mean()), 1))
at = np.stack([((t - org) / [wide, wide / 2] * 65535).clip(0, 65535) for t in track]).astype(np.uint16)
np.concatenate([np.array([SLOTS, len(track)], np.uint16), last, at.ravel()]).tofile('public/assets/hg-grains/dog.bin')

if len(sys.argv) > 2:
    S = np.full((4 * 260, 3 * 520), 255, np.uint8)
    for i, t in enumerate(at):
        for x, y in t / 65535 * [519, 259]:
            S[int(y) + i // 3 * 260, int(x) + i % 3 * 520] = 0
    cv2.imwrite(sys.argv[2] + '/dog.png', S)
