"""/exp/cd-14-launch-grids: the small copies the page loads, in public/assets/cd14-grids/sm/<launch>/ (2026-12-23, the user: every
video webm, every size as low as it goes). A tile is at most 305px wide, so everything here is a little over twice the size it is
drawn at. The full-size files next door are the sources, and what to use if a grid is ever shown larger.
    python3 scripts/bake-cd14-grids-small.py [images|videos] [--masters DIR]      (a video already there is kept: delete it to bake it again)
On-set clips: from the full-size onset.mp4, or, given --masters DIR, from the lossless loops there."""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from glob import glob
import imageio_ffmpeg
from PIL import Image
P = 'public/assets/'; G = P + 'cd14-grids/'; FF = imageio_ffmpeg.get_ffmpeg_exe()
SLUGS = ['lovable', 'akai', 'matic', 'fishaudio', 'pocketfm', 'playerzero']
MASTERS = sys.argv[sys.argv.index('--masters') + 1] if '--masters' in sys.argv else None
LOOPS = {'lovable': 'pp', 'akai': 'akl', 'pocketfm': 'pkl', 'playerzero': 'pzl'}

def pic(src, out, w, q):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    im = Image.open(src); im = im.convert('RGBA' if 'A' in im.getbands() or 'transparency' in im.info else 'RGB')
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(out, quality=q, method=6)

def images():
    J = []
    for s in SLUGS:
        o = f'{G}sm/{s}/'
        J += [(f, f'{o}storyboard/{os.path.basename(f)}', 240, 68) for f in glob(f'{G}{s}/storyboard/*.webp')]
        J += [(f, f'{o}line/{os.path.basename(f)}', 200, 70) for f in glob(f'{G}{s}/line/*.webp')]
        J += [(f, o + os.path.basename(f), 400, 72) for f in glob(f'{G}{s}/f-*.webp')]
        J += [(f'{G}{s}/{n}.webp', f'{o}{n}.webp', w, q) for n, w, q in [('ref', 480, 74), ('founder', 480, 76), ('room', 800, 74), ('mark', 120, 90), ('day1', 640, 76), ('meet-cd', 440, 74), ('meet-producer', 240, 74)] if os.path.exists(f'{G}{s}/{n}.webp')]
    J += [(f, f'{G}sm/ours/{os.path.basename(f)[:-4]}.webp', 320, 72) for f in glob(P + 'cd/idlabs-*.jpg')]
    J.append((P + 'launches/hd/lovable-fundraise.webp', G + 'sm/ours/lovable-fundraise.webp', 320, 72))
    with ThreadPoolExecutor(6) as ex: list(ex.map(lambda j: pic(*j), J))

# clips with burned-in subtitles are zoomed on the page (scenes/*.ts zoom); a phone's copy has that in it: zoom, 'left' or centre, from the top
ZOOM = {'matic/onset': (1.27, '')}

def video(src, out, cut=(), crop='', size='640:360', crf=('37', '28')):
    if os.path.exists(out + '.webp'): return  # (the last of its three)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    i = [FF, '-v', 'error', '-y', *cut, '-i', src, '-an', '-vf', f'{crop}scale={size}:flags=lanczos']
    subprocess.run([*i, '-c:v', 'libvpx-vp9', '-crf', crf[0], '-b:v', '0', '-row-mt', '1', '-threads', '3', '-cpu-used', '3', '-g', '240', out + '.webm'], check=True)
    subprocess.run([*i, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', crf[1], '-preset', 'slow', '-threads', '3', '-movflags', '+faststart', out + '.mp4'], check=True)
    subprocess.run([*i, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '72', out + '.webp'], check=True)

def videos():
    J = [(f'{G}{s}/{n}.mp4', f'{G}sm/{s}/{n}') for s in SLUGS for n in ('launch', 'edit-cut')]
    J += [(f'{MASTERS}/{m}.mkv' if MASTERS else f'{G}{s}/onset.mp4', f'{G}sm/{s}/onset') for s, m in LOOPS.items()]
    J.append((P + 'cd/fishaudio-rig.mp4', G + 'sm/fishaudio/onset'))
    J.append((P + 'cd/matic-bts.mp4', G + 'sm/matic/onset', ('-ss', '7.125', '-t', '6.65')))  # of its 32 seconds: the crew, the founder, the crew, the robot
    # a phone's: sm/<launch>/m/, 480 wide
    for src, out, *cut in [j for j in J if not j[1].endswith('edit-cut')]:
        s, n = out.split('/')[-2:]; z, side = ZOOM.get(f'{s}/{n}', (1, ''))
        J.append((src, f'{G}sm/{s}/m/{n}', *(cut or [()]), f'crop=iw/{z}:ih/{z}:{"0" if side else "(iw-ow)/2"}:0,', '480:270', ('39', '30')))
    with ThreadPoolExecutor(6) as ex: list(ex.map(lambda j: video(*j), J))

if 'videos' not in sys.argv: images()
if 'images' not in sys.argv: videos()
