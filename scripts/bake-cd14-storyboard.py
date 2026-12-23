"""/exp/cd-14-launch-grids: the storyboard tile's twenty pencil pages a launch, black and white on one same paper, with the
   filter cd-14's Wispr Flow sheets had (public/assets/cd9/storyboard).
   python3 scripts/bake-cd14-storyboard.py "<folder of the pages>" [slug ...]   (no slug: all six)
   Writes public/assets/cd14-grids/<slug>/storyboard/01..20.webp, 760 square, by the fig. number written on each page.
   Fish Audio's 16 was then edited by hand (2026-12-23): '<- Fish Audio' moved down to the $15 bar. Baking fishaudio again undoes it.
   After it: scripts/bake-cd14-grids-small.py images, the copies the page loads."""
import glob, os, sys
import cv2, numpy as np

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'assets', 'cd14-grids')
# the pages by the end of their file names, fig 1 to fig 20
PAGES = {
    'lovable': ('lovable', 'b31faba8 62c2a2fc bcbbf68e e5542eff 3637f089 976aa841 e1ba1dfb d88b26ab 838ff169 d3ec1aa4 43e2d6b1 973c9fe3 714ee50a 82ac8d04 341b50f5 52dc12bb 78eb544a acc61142 21d24b53 1b2c74a4'),
    'akai': ('Deel Akai', '6f448f1e 5d833796 ff83c303 d2423386 3dd6cc56 22b68803 e387fbda 5ac71134 6856c0c4 5e4df283 a9074651 e06339e5 e5a8406a 6f4f28c2 9da39300 a3bdc067 ce875ae0 790ae58c 50b4ed4f 2b32b8f1'),
    'matic': ('Matic', 'ec104e44 1bd4b327 6baa4dde 6eb59abb cc4fb449 cb535550 61c1d4fd 4748b0ca 2b10abd1 a7e82c54 e9e027a6 1ca64252 bb2919fb 7f530e69 843482ae fe6e6484 b0e822bd ea54ef03 49fcc373 9ae91b16'),
    'fishaudio': ('Fish Audio', 'c3922a78 af488344 18aa7daf 60c95567 6e291576 11df6a9e 2d285830 d4b341c7 110204a3 7e310ab0 e3788897 0496a399 d3c16a0d f93d8472 effcf172 1941d6cb a23039c3 40a470b5 f5b7c8c9 39dff2ad'),
    'pocketfm': ('Pocket FM', '4a9b00df d48b8b29 c4c61d01 2bedeaa6 8e15c714 458152f6 85ab2324 21f83c09 040b49b4 85810a5a ba4f2279 e5745d62 b030bf7d 67a2ca43 fc31fe7a f8298cbb 9509655e 8313a63d ad7e144a ba2772d3'),
    'playerzero': ('Player Zero', '465d0816 e78fc16e c947628c 6cd80812 7e561ea3 27e2a709 18c9cb76 11f83aa7 8f63127b 7078da0c 1e894d34 9c7fb6c6 f6377903 c71d1607 c4f181a0 900063e8 368a56bf 41f0de08 346e3fd0 ae532d9e'),
}
PAPER = 244

def trim(im):
    """a scan's black corners cut away: in from all four sides until the corners are paper"""
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); n = len(g)
    for t in range(0, 60, 4):
        a = g[t:n - t, t:n - t]
        if min(c.min() for c in (a[:8, :8], a[:8, -8:], a[-8:, :8], a[-8:, -8:])) > 170: break
    return im[t:n - t, t:n - t], t

def bw(im):
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    # the paper alone: strokes closed over, then blurred; divided out, so every page is the same white
    bg = cv2.GaussianBlur(cv2.medianBlur(cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((41, 41), 'uint8')), 51), (0, 0), 30).astype('float32')
    x = np.clip(g / bg, 0, 1)
    x = np.clip((x - .30) / (.955 - .30), 0, 1) ** 1.35  # paper grain to flat, pencil darker
    x = cv2.resize(x, (760, 760), interpolation=cv2.INTER_AREA)
    return (28 + (PAPER - 28) * x).round().astype('uint8')

src = sys.argv[1]
for slug in sys.argv[2:] or PAGES:
    folder, ids = PAGES[slug]; ids = ids.split(); assert len(set(ids)) == 20, slug
    out = f'{OUT}/{slug}/storyboard'; os.makedirs(out, exist_ok=True); size = 0
    for n, k in enumerate(ids, 1):
        f, = glob.glob(f'{src}/{folder}/*{k}.png')
        to = f'{out}/{n:02d}.webp'
        im, t = trim(cv2.imread(f))
        if t: print(slug, n, 'trimmed', t)
        cv2.imwrite(to, cv2.cvtColor(bw(im), cv2.COLOR_GRAY2BGR), [cv2.IMWRITE_WEBP_QUALITY, 80]); size += os.path.getsize(to)
    print(slug, size // 1024, 'KB')
