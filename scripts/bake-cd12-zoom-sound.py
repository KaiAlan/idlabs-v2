"""The zoom's sound for /exp/cd-12: breeze + whoosh across the zoom, a snap as the box lands, pencil as the arrow draws.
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
# the breeze and the whoosh as ONE gesture (2026-12-18, the user heard two breezes): the layers laid so their peaks meet
# (~0.3s in, the zoom's fastest part), summed, then their own loudness swapped for a single smooth shape: up over
# 0.28s, then easing down into the landing (-18dB by 1.25s), out by 1.5s. So one swell, never two humps
air = np.zeros(int(1.6 * SR))
def lay(y, g):
    n = min(len(air), len(y)); air[:n] += y[:n] * db(g)
lay(band(cut(ld('woosh-effect-11'), 0.33, 2.0, 0.02, 0.2), 120, 5000), -3)   # breeze (peak 0.63s in its file)
lay(band(cut(ld('woosh-effect-12'), 0.05, 1.0, 0.02, 0.2), 250), 0)          # shoooo (peak 0.38s)
lay(band(cut(ld('whoosh-blow-flutter-short'), 0.05, 0.85, 0.02, 0.15), 60, 3000), -4)  # low air (peak 0.38s)
k = int(0.06 * SR); env = np.sqrt(np.convolve(air ** 2, np.ones(k) / k, 'same'))
t = np.arange(len(air)) / SR
rise = np.sin(np.minimum(t / 0.28, 1) * np.pi / 2) ** 2
fall = np.where(t < 0.28, 1, db(-18) ** ((t - 0.28) / 0.97))
tail = np.where(t < 1.25, 1, np.cos(np.minimum((t - 1.25) / 0.25, 1) * np.pi / 2) ** 2)
air = air / np.maximum(env, env.max() * db(-60)) * rise * fall * tail
put(air, 0.0, -14)
# the settle as the box lands (2026-12-18, the user: a paper snap and a finger snap at the end; no pop): a paper snap
# (handle-paper-foley-2's sharp edge) and a finger snap on it, the snap the loudest thing in the sound. The finger snap:
# Wikimedia Commons 'Finger clicks.ogg' (by cori, public domain), its first snap (0.98s), decoded as finger-clicks-commons
put(band(cut(ld('handle-paper-foley-2'), 0.575, 0.69, 0.002, 0.05), 300, 9000), 1.25, -6)
put(band(cut(ld('finger-clicks-commons'), 0.965, 1.12, 0.002, 0.06), 200), 1.245, 2)
# the pencil: one stroke with the arrow's shaft, two short flicks for its head
pen = ld('pencil-foley-write-7')
put(band(cut(pen, 0.27, 0.77, 0.04, 0.08), 600, 7500), 1.27, -17)
put(band(cut(pen, 1.62, 1.72, 0.01, 0.04), 600, 7500), 1.73, -19)
put(band(cut(pen, 2.43, 2.53, 0.01, 0.04), 600, 7500), 1.83, -19)

out *= db(-10.1) / np.abs(out).max()  # the same peak as the whoosh it replaces
last = np.nonzero(np.abs(out) > db(-70))[0][-1]
out = out[:last + int(0.05 * SR)]
w = wave.open(sys.argv[2] if len(sys.argv) > 2 else 'zoom-glide.wav', 'wb')
w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print(f'{len(out) / SR:.2f}s')
