"""The borders of the lower 48, for /exp/hg-atlas's billboard map, in the space of dots.ts USA.
   python3 -I scripts/bake-hg-atlas-states.py ne_110m_admin_1_states_provinces.geojson   (Natural Earth, public domain)"""
import json, sys
d = ''
for f in json.load(open(sys.argv[1]))['features']:
    p, g = f['properties'], f['geometry']
    if p.get('iso_a2') != 'US' or p.get('postal') in ('AK', 'HI'): continue
    for poly in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
        d += 'M' + 'L'.join(f'{(x + 125) * 16.94:.0f} {(49.5 - y) * 21.5:.0f}' for x, y, *_ in poly[0]) + 'Z'
open('app/exp/hg-atlas/states.ts', 'w').write(f"/* baked: scripts/bake-hg-atlas-states.py */\nexport const STATES = '{d}';\n")
print(len(d))
