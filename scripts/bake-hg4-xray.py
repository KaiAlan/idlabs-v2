"""The two films in /exp/hg-4's folder, both the user's own pictures (2026-12-29): the X-ray of a racing car on top, and a drawing of an engine
in the middle. As light and dark only, one under the other; the shader gives them the film's colours.
python3 scripts/bake-hg4-xray.py <the car> <the engine>"""
import sys
from PIL import Image, ImageChops
W, H = 1240, 1574
def light(f): r, g, b = Image.open(f).convert('RGB').split(); return ImageChops.lighter(ImageChops.lighter(r, g), b)
o = Image.new('L', (W, H * 2))
a = light(sys.argv[1]); k = H / (a.height - 44); v = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS)
car = Image.new('L', (W, H)); car.paste(v, ((W - v.width) // 2, -round(36 * k))); o.paste(car, (0, 0))
# the drawing fills its film, which is cut to its shape (HOME in Folder.tsx): its grey ground goes to black
b = light(sys.argv[2]).resize((W, H), Image.LANCZOS).point(lambda x: max(0, min(255, round((x - 34) * 1.22)))); o.paste(b, (0, H))
o.save('public/assets/hg-4/films.webp', quality=88, method=5)
