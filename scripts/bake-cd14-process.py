#!/usr/bin/env python3
"""/exp/cd-14-launch-bento: the creative process pictures round PlayerZero's film (app/exp/cd-14/_y/grids/own/playerzero.tsx): its FigJam board and
the creative director at work; and the living room part of Matic's board (centred.ts `pick`), the pictures next to it painted out.
The boards are outside the repo, in ../bts-boards/boards. Boxes are x, y, w, h in the source's own pixels."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUB, BOARDS = ROOT / 'public/assets', ROOT.parent / 'bts-boards/boards'
C, CD, G = PUB / 'cd12/candid', PUB / 'cd', PUB / 'cd14-grids'

# launch: name -> source, box (None: all of it), width out
PICS = {
    'playerzero': {
        'jam': (BOARDS / '09-playerzero.png', (73, 1040, 2140, 703), 1200),
        'prints': (C / 'shot-09.webp', None, 552), 'cut': (C / 'shot-11.webp', None, 552),
        **{f's{i + 1}': (BOARDS / '09-playerzero.png', (x, 1873, w, 222), 400) for i, (x, w) in enumerate([(121, 333), (474, 333), (826, 333), (1179, 297), (1496, 324), (1840, 333)])},
    },
    'lovable': {'board': (BOARDS / '05-lovable.png', (95, -49, 2240, 1882), 560), 'dinner': (PUB / 'launches/hd/lovable-fundraise.webp', (318, 110, 882, 1014), 420)},
    'fishaudio': {'board': (BOARDS / '06-fish-audio.png', (48, 60, 2304, 1599), 720)},
    'matic': {'room': (BOARDS / '04-matic.png', (798, 144, 928, 762), 640)},
}
# x0, y0, x1, y1 filled with the board's own grey first
PAINT = {('lovable', 'board'): [(0, 0, 2400, 45), (0, 1738, 2400, 1784), (0, 0, 45, 1784), (2312, 0, 2400, 1784)],
         ('matic', 'room'): [(700, 100, 857, 1100), (700, 452, 890, 498), (700, 452, 874, 556), (1655, 100, 1800, 1100)]}
for slug, pics in PICS.items():
    out = G / 'sm' / slug / 'own'
    for name, (src, box, w) in pics.items():
        im = Image.open(src).convert('RGB')
        for area in PAINT.get((slug, name), []): im.paste(im.getpixel((1300, 110)), area)
        if box:  # (past the board's edges: more of its own grey or white)
            out_im = Image.new('RGB', box[2:], im.getpixel((1300, 110)))
            out_im.paste(im, (-box[0], -box[1]))
            im = out_im
        if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        im.save(out / f'x-{name}.webp', quality=86, method=6)
