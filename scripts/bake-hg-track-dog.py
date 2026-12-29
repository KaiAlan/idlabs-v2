"""The running dog of /exp/hg-track: public/assets/hg-track/dog.webp, the twelve drawings of Muybridge's "Greyhound Galloping"
(Descriptive Zoopraxography, 1893, public domain; the gif named in bake-hg-dog.py), one stride, in a 3 by 4 sheet: ink on a white body,
nothing round it. A cell is 440 by 204 of the gif's pixels, the ground 192 down.
  python3 scripts/bake-hg-track-dog.py <the gif>"""
import sys
import cv2
import numpy as np
from PIL import Image, ImageSequence
from hg_dogs import DOGS, DOWN

X, Y, CW, CH, UP = 262, 85, 440, 204, 2.2
w, h = round(CW * UP), round(CH * UP)
sheet = np.zeros((h * 4, w * 3, 4), np.uint8)
for i, (f, traced, down) in enumerate(zip(ImageSequence.Iterator(Image.open(sys.argv[1])), DOGS, DOWN)):
    g = np.array(f.convert('L')).astype(np.float32)
    at = np.float32([[UP, 0, -X * UP], [0, UP, (down - Y) * UP]])
    g = cv2.warpAffine(g, at, (w, h), flags=cv2.INTER_CUBIC, borderValue=220)
    g = cv2.GaussianBlur(g, (0, 0), 0.9)
    body = np.zeros((h, w), np.uint8)
    for t in traced:
        p = np.array([[float(v) for v in q.split(',')] for q in t.split()]) * UP + at[:, 2]
        cv2.fillPoly(body, [np.round(p).astype(np.int32)], 255, cv2.LINE_AA)
    near = cv2.GaussianBlur(cv2.dilate(body, np.ones((11, 11), np.uint8)), (0, 0), 1) / 255
    ink = np.clip((168 - g) / 60, 0, 1) * near
    fill = cv2.erode(body, np.ones((7, 7), np.uint8)) / 255
    a = ink + fill * (1 - ink)
    c = np.where(a > 0, (26 * ink + 255 * fill * (1 - ink)) / np.maximum(a, 1e-4), 255)
    cell = np.dstack([c, c, c, a * 255]).clip(0, 255).astype(np.uint8)
    y, x = i // 3 * h, i % 3 * w
    sheet[y:y + h, x:x + w] = cell
Image.fromarray(sheet, 'RGBA').save('public/assets/hg-track/dog.webp', quality=82, alpha_quality=90, method=6)
print(sheet.shape)
if len(sys.argv) > 2:
    im = Image.new('RGB', (w * 3, h * 4), (225, 235, 245)); d = Image.fromarray(sheet, 'RGBA'); im.paste(d, (0, 0), d); im.resize((1452, 898)).save(sys.argv[2])
