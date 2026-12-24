"""/exp/cd-14-launch-grids: a launch's pictures for cd-14's own scenes, from its film.
   python3 scripts/bake-cd14-grid.py <film.mp4> <slug> [frames|board|line|room|edit|loops]   (no part: all)
   Writes public/assets/cd14-grids/<slug>/: f-<seconds>.webp (the film's frames), the pencil frames for the storyboard (into
   $SKETCH, for scripts/bake-cd14-sheets.mjs) and edit-cut.mp4/.jpg (cd's Resolve recording, idlabs-edit-cut, with this film in its viewer, its
   clips on the timeline, the ruler and the playhead on the film's own seconds)."""
import json, os, subprocess, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'assets')
SHEETS = json.load(open(os.path.join(ROOT, '..', '..', 'app/exp/cd-14/_y/grids/sheets.json')))  # the storyboard's beats, the page's too
# a launch's room: the second, then the crop's left, top and size (0 to 1), and whether it is mirrored
ROOMS = {'lovable': (79.2, 0.56, 0.17, 0.35, False), 'akai': (26, 0, 0, 0.45, True), 'matic': (36.5, 0, 0.02, 0.64, False), 'fishaudio': (0.3, 0, 0.1, 0.68, False),
         'pocketfm': (198.8, 0, 0.08, 0.33, True), 'playerzero': (105, 0.14, 0, 0.86, False)}
CUT = (2.4, 7.8)  # the stretch of the film in the cut (the timeline's ruler is drawn for 0:02 to 0:10)
LAUNCH = {
    'lovable': {
        'frames': [1.2, 4.8, 7.4, 9.6, 12, 16.8, 20.5, 24, 27, 28.8, 33.6, 52.8, 56, 62.4, 64.8, 67.2, 72, 75, 79.2, 88.8, 93.6, 98],
        'title': 'LOVABLE AGENT - Master Edit', 'timeline': 'AGENT_v15_final_FINAL', 'clip': 'anton-wide.mp4',
        'crops': {'ref': (62.4, 180, 122, 896, 504), 'mark': (77, 110, 322, 76, 76)},  # name: seconds, then x, y, w, h in the film's 1280 x 720
        # launch: the launch; set: the set, if there is no behind-the-scenes clip of ours
        'loops': {'launch': (0.6, 8.4), 'set': (78.8, 83.4)},  # (the user: until a second after “Introducing Agent” is all there)
        'clips': ['anton-wide', 'raise-200m', 'title-agent', 'anton-close', 'docusign-site', 'prompt-type', 'agent-plan', 'agent-tree',
                  'stripe-docs', 'sign-app', 'cease-desist', 'quicktables', 'errors-chart', 'credits-card', 'heart-lamp'],
    },
    'akai': {
        'frames': [1, 5, 8, 16, 24.5, 32, 45.5, 61, 76, 88, 96.5, 118.5, 121, 132, 142, 172, 176, 191.5],
        'title': 'AKAI LAUNCH - Master Edit', 'timeline': 'AKAI_v15_final_FINAL', 'clip': 'alex-tablet.mp4',
        'clips': ['alex-wide', 'alex-tablet', 'arr-curve', 'alex-close', 'record-flow', 'cursors-1200', 'connections', 'agent-tree',
                  'saves-190k', 'iceberg', 'slack-thread', 'icebergs-all', 'hours-1m', 'refund-card', 'set-lights'],
        'crops': {'ref': (146.5, 270, 30, 660, 371), 'mark': (24.5, 156, 298, 98, 98)},
        'loops': {'launch': (168.5, 174.2)},
    },
    'matic': {
        'frames': [3, 5.8, 15, 17.5, 20, 22.5, 33, 37.5, 41, 50, 55, 60, 72.5, 86, 91, 97, 103, 106, 121],
        'title': 'MATIC CUES - Master Edit', 'timeline': 'CUES_v15_final_FINAL', 'clip': 'stage-wide.mp4',
        'clips': ['stage-wide', 'raise-115m', 'years-line', 'spill-macro', 'follow-me', 'kitchen-kid', 'living-room', 'robot-eyes',
                  'cable-drop', 'grandpa-door', 'languages-75', 'dog-plant', 'data-door', 'wired-review', 'family-sofa'],
        'crops': {'ref': (106, 0, 0, 1280, 640)},
        'loops': {'launch': (118.2, 124.2)},
    },
    'fishaudio': {
        'frames': [3, 8.5, 15, 20.5, 27, 35, 41, 46.5, 52.5, 58.5, 69, 84, 95.8, 99.5, 107, 118, 136.3, 140, 142.8],
        'title': 'FISH AUDIO S2.1 - Master Edit', 'timeline': 'S21_v15_final_FINAL', 'clip': 'rissa-sits.mp4',
        'clips': ['room-empty', 'rissa-sits', 'voice-clone', 'rissa-leaves', 'swap-chairs', 'chart-240ms', 's21-title', 'shijia-close',
                  'tonys-pizza', 'phone-insert', 'team-orders', 'spells-name', 'cost-bars', 'one-hour-later', 'pizza-set'],
        'crops': {'ref': (136.3, 0, 0, 1280, 720), 'mark': (142.8, 446, 232, 168, 168)},
        'loops': {'launch': (112.8, 120.6)},
    },
    'pocketfm': {
        'frames': [2.8, 12.5, 25.5, 38, 50, 58, 69, 73, 86, 90, 99, 109.2, 114, 134.4, 142, 150, 165, 176, 202],
        'title': 'POCKET FM SHERPA - Master Edit', 'timeline': 'SHERPA_v15_final_FINAL', 'clip': 'hallway-call.mp4',
        'clips': ['hallway-call', 'beard-line', 'glass-door', 'board-react', 'pitch-wide', 'rohan-close', 'radio-man', 'boardroom-wide',
                  'whiteboard', 'said-ai-8x', 'sherpa-prompt', 'sherpa-asks', 'martian-cover', 'buy-a-country', 'her-face'],
        'crops': {'ref': (83.6, 400, 0, 880, 495), 'mark': (99, 316, 258, 112, 112)},
        'loops': {'launch': (203.95, 206.7)},
    },
    'playerzero': {
        'frames': [1, 4, 9.5, 17.8, 24.5, 28.3, 32, 39, 45.5, 49.5, 56, 66.5, 77, 91.8, 101.5, 119, 126.5, 133.5, 156],
        'title': 'PLAYERZERO - Master Edit', 'timeline': 'PZ_v15_final_FINAL', 'clip': 'table-write-test.mp4',
        'clips': ['ball-hand', 'table-write', 'table-test', 'balls-10x', 'animesh-front', 'table-red', 'worlds-first', 'autopilot',
                  'orange-room', 'complaints', 'resolution-bar', 'context-graph', 'desk-push', 'globe-sim', 'pink-room'],
        'crops': {'ref': (0.4, 0, 0, 1280, 720), 'mark': (171.8, 352, 318, 104, 104)},
        'loops': {'launch': (0, 2.08, 26, 29.28), 'set': (42.9, 47.8)},
    },
}

def read(cap, t):
    cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000); ok, f = cap.read(); assert ok, t
    return f

def pencil(f):
    if f.mean() < 95:  # a dark scene: its shapes brought up first, or the pencil barely finds them
        l = cv2.cvtColor(f, cv2.COLOR_BGR2LAB); l[..., 0] = cv2.createCLAHE(5, (6, 6)).apply(cv2.LUT(l[..., 0], np.array([255 * (i / 255) ** 0.6 for i in range(256)], np.uint8))); f = cv2.cvtColor(l, cv2.COLOR_LAB2BGR)
    """the whole frame, 1240 wide, in pencil: its lines, and light hatching where it is dark"""
    g = cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (1240, 698), interpolation=cv2.INTER_CUBIC)
    if g.mean() < 60: g = 255 - g                                      # a dark screen is drawn as paper
    soft = cv2.bilateralFilter(g, 11, 45, 11)
    line = np.clip((cv2.divide(soft, cv2.GaussianBlur(soft, (0, 0), 7), scale=250).astype(np.float32) - 150) * 1.75 + 60, 0, 250)
    rng = np.random.default_rng(7); n = rng.normal(0, 1, g.shape).astype(np.float32)
    k = np.zeros((31, 31), np.float32); cv2.line(k, (2, 28), (28, 2), 1, 1); n = cv2.filter2D(n, -1, k / k.sum()); n /= n.std()
    tone = 1 - cv2.GaussianBlur(soft, (0, 0), 4).astype(np.float32) / 255
    out = line - np.clip(tone - .5, 0, .4) * np.clip(60 + 110 * n, 0, 230)
    return np.clip((out - 24) * 1.22 + 24, 24, 255).astype(np.uint8)  # (the paper left white)

K = 1.5  # the recording is 960 x 540; drawn at 1440 x 810 so the new words are sharp
def font(px, medium=False):
    # Inter from the site's own fonts if there, else DejaVu
    for p in FONTS:
        if os.path.exists(p): return ImageFont.truetype(p, int(round(px * K)))
    raise SystemExit('no font')
FONTS = ['/usr/share/fonts/truetype/open-sans/OpenSans-Regular.ttf', '/usr/share/fonts/truetype/inter/Inter-Regular.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf']

def edit(cap, cfg, out):
    f = read(cv2.VideoCapture(f'{ROOT}/cd/idlabs-edit-cut.mp4'), 10.9)
    # the playhead off
    for x in range(747, 759): f[228:514, x] = f[228:514, 745 if x < 753 else 760]
    base = Image.fromarray(cv2.cvtColor(cv2.resize(f, None, fx=K, fy=K, interpolation=cv2.INTER_LANCZOS4), cv2.COLOR_BGR2RGB)); d = ImageDraw.Draw(base)
    b = lambda *r: [int(round(v * K)) for v in r]
    def words(x, y, s, px, col, box, anchor='lm'):
        c = tuple(int(v) for v in np.median(f[box[1]:box[1] + 2, box[0]:box[2]], (0, 1))[::-1]); d.rectangle(b(*box), fill=c); d.text(b(x, y), s, font=font(px), fill=col, anchor=anchor)
    words(480, 24.5, cfg['title'], 8, '#e8e8ea', (430, 18, 560, 31), 'mm')
    words(486, 39.5, cfg['timeline'], 7, '#d0d0d4', (440, 34, 532, 45), 'mm')
    words(785, 39.5, cfg['clip'], 7.4, '#d0d0d4', (782, 34, 845, 45))
    # the ruler on the film's seconds
    d.rectangle(b(364, 235.5, 952, 243.5), fill=tuple(int(v) for v in f[236, 700][::-1]))
    X = lambda t: 472 + (t - 2) * 54.7
    for t in (2, 4, 6, 8, 10): d.text(b(X(t), 240), f'01:00:{t:02d}:00', font=font(6), fill='#8d8d93', anchor='mm')
    # each video track's clips: found by their colour, filled, and named again
    names, n = cfg['clips'], 0
    for row, y in enumerate((259, 273.5, 288, 302.5, 317, 331.5, 346, 360.5, 375, 389.5)):
        yy = int(y); line = np.median(f[[yy - 5, yy - 4, yy + 4, yy + 5], 362:952], 0).astype(int); hot = (line.max(1) - line.min(1) > 30) & (line.max(1) > 85)
        x = 0
        while x < len(hot):
            if not hot[x]: x += 1; continue
            e = x
            while e < len(hot) and hot[e]: e += 1
            if e - x > 6:
                c = np.median(line[x:e], 0)[::-1].astype(int); a, z = 362 + x, 362 + e
                d.rectangle(b(a, y - 6, z - .8, y + 6), fill=tuple(c)); d.rectangle(b(a, y - 6, z - .8, y - 5.2), fill=tuple(np.minimum(c + 34, 255)))
                s = names[(n * 4 + row) % len(names)] + '.mp4'; sec = f'0{(z - a) // 55}:{(z - a) * 24 // 55 % 24:02d}'
                fnt = font(6.6); full = f'{s}  {sec}'
                while full and d.textlength(full, font=fnt) > (z - a - 6) * K: full = full[:-1]
                if len(full) > 3: d.text(b(a + 3, y), full, font=fnt, fill='#f4f4f6', anchor='lm')
                n += 1
            x = max(e, x + 1)
    t0, t1 = CUT; fps = 24; W, H = base.size
    px = base.getpixel((int(300 * K), int(252 * K)))
    proc = subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                             '-an', '-c:v', 'libx264', '-crf', '25', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out + '.mp4'], stdin=subprocess.PIPE)
    vx, vy, vw, vh = b(375, 46, 229, 129)
    cap.set(cv2.CAP_PROP_POS_MSEC, t0 * 1000); rate = cap.get(cv2.CAP_PROP_FPS); got, shot = -1, None  # (read on in order: a seek a frame is slow)
    for i in range(int((t1 - t0) * fps)):
        t = t0 + i / fps
        while got < int(i / fps * rate): got += 1; shot = cap.read()[1]
        im = base.copy(); dd = ImageDraw.Draw(im)
        film = Image.fromarray(cv2.cvtColor(cv2.resize(shot, (vw, vh), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)); im.paste(film, (vx, vy))
        tc = f'01:00:{int(t):02d}:{int(t % 1 * 24):02d}'
        dd.rectangle(b(262, 233, 330, 248), fill=px); dd.text(b(296, 240.5), tc, font=font(10.5), fill='#ededf0', anchor='mm')
        dd.rectangle(b(562, 34, 634, 45), fill=tuple(int(v) for v in np.median(f[34:36, 640:660], (0, 1))[::-1])); dd.text(b(612, 39.5), tc, font=font(7), fill='#d0d0d4', anchor='mm')
        x = X(t) * K; dd.line([x, 234 * K, x, 512 * K], fill='#e5484d', width=2); dd.polygon([(x - 6, 232 * K), (x + 6, 232 * K), (x + 6, 236 * K), (x, 240 * K), (x - 6, 236 * K)], fill='#e5484d')
        if i == 0: im.save(out + '.jpg', quality=84)
        proc.stdin.write(im.tobytes())
    proc.stdin.close(); assert proc.wait() == 0

if __name__ == '__main__':
    src, slug = sys.argv[1:3]; part = sys.argv[3] if len(sys.argv) > 3 else None; cfg = LAUNCH[slug]; out = f'{ROOT}/cd14-grids/{slug}'; os.makedirs(out, exist_ok=True)
    cap = cv2.VideoCapture(src)
    for t in cfg['frames'] if part in (None, 'frames') else []: cv2.imwrite(f'{out}/f-{t:g}.webp', cv2.resize(read(cap, t), (960, 540), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 82])
    if part in (None, 'board'):
        for i, (t, *_) in enumerate(SHEETS[slug]['sheets']): cv2.imwrite(f"{os.environ['SKETCH']}/{i + 1:02d}.png", pencil(read(cap, t)))
    if part in (None, 'line'):  # the timeline's frames (Timeline.tsx), black and white as the Wispr Flow storyboard's: above the film's subtitles, the greys stretched, a dark scene lifted
        os.makedirs(f'{out}/line', exist_ok=True); k = {'akai': 0.8, 'pocketfm': 0.75, 'lovable': 1, 'playerzero': 0.84}.get(slug, 0.88)
        for i, (t, *_) in enumerate(SHEETS[slug]['sheets']):
            f = read(cap, t); h, w = f.shape[:2]; d = round(w * (1 - k) / 2); g = cv2.cvtColor(f[:round(h * k), d:w - d], cv2.COLOR_BGR2GRAY).astype(np.float32)
            lo, hi = np.percentile(g, (1, 99)); g = np.clip((g - lo) / max(hi - lo, 60), 0, 1); m = g.mean()
            if m < 0.5 and np.median(g) > 0.04: g = g ** max(0.55, np.log(0.5) / np.log(max(m, 0.05)))  # (a black screen stays black)
            cv2.imwrite(f'{out}/line/{i + 1:02d}.webp', cv2.resize((g * 255).astype(np.uint8), (640, 360), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80])
    if part in (None, 'room'):  # the room behind the laptop (Cd10Stack Room): where the launch was filmed, the part of a frame with nobody in it (PlayerZero's: silhouettes, mostly behind the laptop)
        t, x, y, w, flip = ROOMS[slug]; f = read(cap, t); H, W = f.shape[:2]; f = f[int(y * H):int((y + w) * H), int(x * W):int((x + w) * W)]
        f = cv2.GaussianBlur(cv2.resize(f[:, ::-1] if flip else f, (1280, 720), interpolation=cv2.INTER_CUBIC), (0, 0), 5); cv2.imwrite(f'{out}/room.webp', f, [cv2.IMWRITE_WEBP_QUALITY, 82])
    if part in (None, 'edit'): edit(cap, cfg, out + '/edit-cut')
    if part in (None, 'frames'):
        for n, (t, x, y, w, h) in cfg['crops'].items(): cv2.imwrite(f'{out}/{n}.webp', cv2.resize(read(cap, t)[y:y + h, x:x + w], ((1120, round(1120 * h / w)) if n != 'mark' else (120, 120)), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 84])
    if part in (None, 'loops'):
        for n, (a, z, *more) in cfg['loops'].items():  # one shot, or two cut together
            subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-y', '-ss', str(a), '-t', str(z - a), '-i', src, *(['-ss', str(more[0]), '-t', str(more[1] - more[0]), '-i', src] if more else []), '-an',
                            '-filter_complex', '[0:v][1:v]concat=n=2:v=1,scale=960:-2' if more else '[0:v]scale=960:-2', '-c:v', 'libx264', '-crf', '25',
                            '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{out}/{n}.mp4'], check=True)
            cv2.imwrite(f'{out}/{n}.webp', cv2.resize(read(cap, a), (960, 540), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 82])
