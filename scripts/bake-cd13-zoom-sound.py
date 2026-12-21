"""The zoom's sound for /exp/cd-13 (a copy of bake-cd12-zoom-sound.py, 2026-12-21, the user: the whoosh subtler, the zoom
a little faster, in step): the zoom 1.0s, not 1.25; the arrow's pencil after it; the air ~6dB and the swoosh ~7dB under cd-12's; the swoosh's peak where the move is seen to stop (93% of the zoom), not its last frame.
Originally for /exp/cd-12: breeze + whoosh across the zoom, the user's swoosh as the box lands, pencil as the arrow draws.
t=0 is the zoom's start (Cd12Open ZOOM_AT). The zoom runs 1.25s on Material emphasized (fast early, long landing);
the arrow's shaft draws 1.25..1.75s, its two head strokes at 1.73 and 1.83 (0.1s each).
Sources: the sfx-library plugin's sounds/, each decoded to 48k mono 16-bit WAV in SRC (ffmpeg -ac 1 -ar 48000).
Then: ffmpeg -i zoom-glide.wav -c:a aac -b:a 160k public/assets/cd12/zoom-glide.m4a
"""
import numpy as np, wave, sys

SR = 48000
SRC = sys.argv[3] if len(sys.argv) > 3 else '/tmp/claude-1000/s/258941710481/scratchpad/sfx/src/'


def ld(n):
    w = wave.open(SRC + n + '.wav')
    return np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768


def db(g): return 10 ** (g / 20)


def band(x, lo=0, hi=SR / 2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo: m *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4)
    if hi < SR / 2: m *= 1 / np.sqrt(1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))


def cut(x, a, b, fi=0.01, fo=0.03):
    y = x[int(a * SR):int(b * SR)].copy(); n = len(y)
    i, o = int(fi * SR), int(fo * SR)
    if i: y[:i] *= np.linspace(0, 1, i) ** 2
    if o: y[-o:] *= np.linspace(1, 0, o) ** 2
    return y


def fade_out(y, at, length):
    a, n = int(at * SR), int(length * SR)
    if a < len(y):
        e = np.ones(len(y)); e[a:a + n] = np.cos(np.linspace(0, np.pi / 2, min(n, len(y) - a))) ** 2; e[a + n:] = 0
        y = y * e
    return y


out = np.zeros(int(2.3 * SR))


def put(y, t, g):
    a = int(t * SR); b = min(len(out), a + len(y)); out[a:b] += y[:b - a] * db(g)


v = sys.argv[1] if len(sys.argv) > 1 else 'main'
# the breeze and the whoosh as ONE gesture (2026-12-18, the user heard two breezes), its loudness the zoom's own speed
# (2026-12-19, the user: the sound out of step with the picture; it peaked at 0.3s, the old easing's top speed). The zoom
# is Cd12Open's whoop(0.62) over ZOOM_MS 1.25s: speed rising as (u/0.62)^1.5 to its top at 0.775s, then braking along half
# a cosine to nothing at 1.25s. The layers laid to cover it (their peaks round the top speed), their own loudness swapped
# for that speed (^1.1), and brighter as it goes faster (a copy to 700Hz at
# rest, to 6kHz at the top): air that gathers with the move and dies as it stops; a breath on after it.
ZOOM, TOP = 1.0, 0.62
air = np.zeros(int(1.6 * SR))
def lay(y, g, at=0.0):
    a = int(at * SR); n = min(len(air) - a, len(y)); air[a:a + n] += y[:n] * db(g)
lay(band(cut(ld('woosh-effect-11'), 0.33, 2.0, 0.06, 0.2), 120, 5000), -3, 0.05)   # breeze (its peak 0.3s in the cut)
lay(band(cut(ld('woosh-effect-12'), 0.05, 1.0, 0.06, 0.2), 250), 0, 0.42)          # shoooo (peak 0.33s: at 0.75s)
# (2026-12-19, the user: smoother, more pleasing) the flutter layer (whoosh-blow-flutter-short) off: its flutter read as grit
k = int(0.15 * SR)  # (a longer window, 0.15s: the layers' own bumps evened out, no pumping)
env = np.sqrt(np.convolve(air ** 2, np.ones(k) / k, 'same'))
air = air / np.maximum(env, env.max() * db(-60))
t = np.arange(len(air)) / SR; u = np.clip(t / ZOOM, 0, 1)
speed = np.where(u <= TOP, (u / TOP) ** 1.5, 0.5 + 0.5 * np.cos(np.pi * (u - TOP) / (1 - TOP)))
speed = np.where(t < ZOOM, speed, 0)
breath = np.where(t < ZOOM, 0.05, 0.05 * np.exp(-(t - ZOOM) / 0.08))  # the air's last breath, out within ~0.25s after
# (2026-12-19, the user: the breeze at the start too loud) the speed taken as it is (^1.1, was ^0.7, which lifted the slow
# start), and the air 5dB down under the swoosh
shape = (np.maximum(speed, 0) ** 1.1) * 0.95 + breath
# softer: a dark copy at rest (to 700Hz), at speed no higher than 6kHz (no hiss on top), a little low cut
lo, hi = band(air, 90, 700), band(air, 90, 6000)
air = (lo * (1 - speed) + hi * speed) * shape
# (2026-12-19, the user: smoother) its loudness held to the shape: twice, its level measured (40ms) and evened to it, the
# correction itself smoothed (40ms), so no bump or dip where the layers meet
for _ in range(2):
    k2 = int(0.04 * SR); sm = np.ones(k2) / k2
    lvl = np.sqrt(np.convolve(air ** 2, sm, 'same'))
    want = np.convolve(shape, sm, 'same') * np.sqrt(np.mean(air ** 2)) / max(np.sqrt(np.mean(shape ** 2)), 1e-9)
    air = air * np.convolve(np.clip(want / np.maximum(lvl, lvl.max() * db(-50)), 0, 4), sm, 'same')
put(air, 0.0, -24.5)
# the settle as the box lands (2026-12-19, the user: their own swoosh in place of the paper and finger snaps; then: in
# step, natural): makoto-ae-swoosh-1-359827.wav (from the user, Documents/Audacity4), its peak (0.359s in) 15ms before
# the box comes to rest (1.25s: a sound a hair early reads as on the frame, late as after it); its early hiss (the first
# 0.2s, under the zoom's fastest part, a second whoosh there) cut away, so it gathers only through the braking; as loud
# as the air at its top, so it is the move's end, not a second sound
SW_PEAK, SW_FROM = 0.359, 0.2
put(cut(ld('makoto-ae-swoosh-1-359827'), SW_FROM, 0.71, 0.06, 0.08), ZOOM * 0.93 - (SW_PEAK - SW_FROM), -11.5)  # (the swoosh now the loudest, the air ~5dB under)
# the pencil: one stroke with the arrow's shaft, two short flicks for its head
pen = ld('pencil-foley-write-7')
put(band(cut(pen, 0.27, 0.77, 0.04, 0.08), 600, 7500), ZOOM + 0.02, -17)
put(band(cut(pen, 1.62, 1.72, 0.01, 0.04), 600, 7500), ZOOM + 0.48, -19)
put(band(cut(pen, 2.43, 2.53, 0.01, 0.04), 600, 7500), ZOOM + 0.58, -19)

out *= db(-17.5) / np.abs(out).max()  # (cd-13) the air ~6dB and the swoosh ~7dB under cd-12's
last = np.nonzero(np.abs(out) > db(-70))[0][-1]
out = out[:last + int(0.05 * SR)]
w = wave.open(sys.argv[2] if len(sys.argv) > 2 else 'zoom-glide-13.wav', 'wb')
w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print(f'{len(out) / SR:.2f}s')
