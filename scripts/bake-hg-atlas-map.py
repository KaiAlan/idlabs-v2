"""The dotted maps of /exp/hg-atlas: app/exp/hg-atlas/dots.ts, from Natural Earth's 1:110m countries (public domain):
github.com/nvkelso/natural-earth-vector geojson/ne_110m_admin_0_countries.geojson
The world on an even grid, and the United States' lower 48 as exactly 1,000 dots, one for each billboard in the copy.
  python3 scripts/bake-hg-atlas-map.py <the geojson>"""
import json
import sys
import cv2
import numpy as np

K = 20  # px a degree, for the test of what is land
world, usa = np.zeros((180 * K, 360 * K), np.uint8), np.zeros((180 * K, 360 * K), np.uint8)
for f in json.load(open(sys.argv[1]))['features']:
    g, p = f['geometry'], f['properties']
    if p['ADMIN'] == 'Antarctica':
        continue
    for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
        rings = [np.array([[(x + 180) * K, (90 - y) * K] for x, y, *_ in r]).round().astype(np.int32) for r in poly]
        cv2.fillPoly(world, rings, 1)
        if p['ADMIN'] == 'United States of America':
            lon, lat = np.array(poly[0])[:, :2].mean(0)
            if -126 < lon < -66 and 24 < lat < 50:
                cv2.fillPoly(usa, rings, 1)


def land(m, lon, lat):
    return m[((90 - lat) * K).astype(int).clip(0, 180 * K - 1), ((lon + 180) * K).astype(int).clip(0, 360 * K - 1)] > 0


# the world: x 0 to 1000 for 168 W to 180 E, y stretched a little, as maps for reading are
STEP, S, UP = 8, 1000 / 348, 1.16
xs, ys = np.meshgrid(np.arange(STEP / 2, 1000, STEP), np.arange(STEP / 2, 134 * S * UP, STEP))
lon, lat = xs / S - 168, 78 - ys / S / UP
on = land(world, lon, lat)
w = list(zip(xs[on].astype(int), ys[on].astype(int)))

best = None
for step in np.arange(0.70, 0.95, 0.001):  # degrees up; across, as much on the ground at 38 N
    for off in np.arange(0, 1, 0.1):
        la, lo = np.meshgrid(np.arange(49.4 - off * step, 24, -step), np.arange(-125 + off * step, -66, step / 0.788), indexing='ij')
        ok = land(usa, lo, la)
        if ok.sum() == 1000:
            best = (lo[ok], la[ok], step)
    if best:
        break
lo, la, step = best
u = [(round((a + 125) * 0.788 * 21.5, 1), round((49.5 - b) * 21.5, 1)) for a, b in zip(lo, la)]
lo, la, step = best
print(len(w), 'world', len(u), 'usa', 'step', step, 'usa size', max(x for x, _ in u), max(y for _, y in u))
path = lambda d: ''.join(f'M{x:g} {y:g}h0' for x, y in d)
open('app/exp/hg-atlas/dots.ts', 'w').write(f"""// written by scripts/bake-hg-atlas-map.py (Natural Earth, public domain): each dot a point of a path, drawn by its round ends
export const WORLD = '{path(w)}';
export const USA = '{path(u)}';
/** where a place is on WORLD */
export const place = (lon: number, lat: number): [x: number, y: number] => [(lon + 168) * {S:.5f}, (78 - lat) * {S * UP:.5f}];
""")
