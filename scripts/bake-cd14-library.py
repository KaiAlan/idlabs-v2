#!/usr/bin/env python3
"""/exp/cd-14-launch-library: the FigJam boards (whole, and the parts of them that read at a tile's size) and the one picture that
are outside the repo, into public/assets/cd14-grids/library. A part is x, y, w, h in the board's own pixels."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT.parent / 'bts-boards/boards', ROOT / 'public/assets/cd14-grids/library'
BOARDS = {
    'lovable': ('05-lovable', {'idea-map': (372, 92, 945, 1168), 'founder-and-people': (110, 610, 700, 500), 'colour-and-light': (1640, 150, 720, 720)}),
    'akai': ('02-akai', {'aha-and-set': (72, 41, 1395, 844), 'explainer': (72, 890, 1200, 560)}),
    'matic': ('04-matic', {'moodboard-wide': (110, 150, 2080, 825), 'living-room': (850, 150, 800, 760), 'colours': (340, 760, 1180, 460)}),
    'fishaudio': ('06-fish-audio', {'voices-and-phone': (146, 236, 2100, 690), 'faces': (290, 310, 960, 760), 'red-phone': (1390, 520, 800, 550), 'sticky-notes': (1594, 1096, 440, 281)}),
    'pocketfm': ('10-pocket-fm', {'camera-plan': (1600, 1065, 689, 440), 'photo-and-scene': (862, 100, 440, 1100), 'locations': (150, 80, 700, 760), 'street-photos': (70, 990, 1130, 580)}),
    'playerzero': ('09-playerzero', {'people-with-signs': (73, 1040, 2140, 703), 'notes-in-circles': (80, 100, 2120, 720), 'scenes': (100, 1850, 2100, 450)}),
    'any': (None, {}),
}
OTHERS = {'wispr-flow': '03-wispr-flow', 'gamma': '07-gamma', 'polyai': '08-polyai', 'triple-whale': '11-triple-whale', 'cartesia': '12-cartesia', 'creative-director': '01-creative-director'}

def save(im, to, w):
    to.parent.mkdir(parents=True, exist_ok=True)
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(to, quality=82, method=5)

for slug, (name, parts) in BOARDS.items():
    if not name: continue
    im = Image.open(SRC / f'{name}.png').convert('RGB')
    save(im, OUT / slug / '0-whole-board.webp', 1800)
    for part, (x, y, w, h) in parts.items(): save(im.crop((x, y, min(x + w, im.width), min(y + h, im.height))), OUT / slug / f'{part}.webp', 1200)
for to, name in OTHERS.items(): save(Image.open(SRC / f'{name}.png').convert('RGB'), OUT / 'any' / f'{to}.webp', 1800)
save(Image.open(ROOT.parent / 'cd-images/cd-working-vertical-3x4.png').convert('RGB'), OUT / 'any-photos/drawing-at-night.webp', 864)
