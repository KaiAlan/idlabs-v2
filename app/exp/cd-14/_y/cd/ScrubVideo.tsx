'use client';

import { useEffect, useRef } from 'react';
import useNear from './useNear';

/* The creative-process clip, driven by the scroll (after venice.inc/about): it never plays on its own.
   The section is tall (.cd-scrub) and holds a sticky, full-screen stage, the frame centred in it. While
   the stage is pinned (the frame centred on the screen), the first ZOOM of the scroll grows the frame
   from its place in the column to the whole screen, and the
   whole scroll moves the clip from its first frame to its last.

   Not a <video>: seeking one can't keep up with a scroll. The clip is a run of images drawn to a canvas
   (public/assets/cd/akai-seq: 636 WebPs, the 30fps source taken to 60fps with ffmpeg's minterpolate),
   and between two frames it draws the next one over the last at the in-between fraction, so the
   picture moves continuously. The scroll is
   eased (a lerp each animation frame) so wheel steps glide. Frames load coarse to fine — every 16th,
   then 8th, 4th, 2nd, all — so the scrub works at once and fills in. Reduced motion: the still frame. */

const ZOOM = 0.3; // share of the pinned scroll spent growing to full screen
const EASE = 0.14; // how far the drawn position moves toward the scroll's each frame
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/* glitch (/exp/cd-9, 2026-12-09, the user): the tape breaking up over a stretch of the clip, so a quirk in
   it (the AI cut's jumps) seems to happen through the glitch. [frame, strength 0-1] points, strength
   between them in a line, none outside; it follows the scrub, not the clock, and while it is above 0
   the picture is redrawn every display frame, so it keeps moving under a still scroll. In the language
   of the set's switch glitch (cd-5 Cd5Switch): the picture torn sideways in strips, hairlines lit white
   and grey, thin black bands, and from 0.75 dark static laid over it, nearly opaque at 1. */
type Glitch = [number, number][];
const level = (g: Glitch | undefined, f: number) => {
  if (!g || !g.length || f <= g[0][0] || f >= g[g.length - 1][0]) return 0;
  for (let k = 1; k < g.length; k++) {
    const [f1, v1] = g[k];
    if (f <= f1) { const [f0, v0] = g[k - 1]; return v0 + ((v1 - v0) * (f - f0)) / (f1 - f0); }
  }
  return 0;
};
const NOISE = 3; // the static's pixels, in canvas pixels
/* over (/exp/cd-9, as /exp/cd-5's ScrubVideo, 2026-12-09): a line laid on the film for a stretch of it
   (from → to, fractions of the clip), as a subtitle (--q, cd.css .cd-over); aria-hidden: the canvas's
   label and the page carry the words */
export type Over = { text: string; from: number; to: number };

export default function ScrubVideo({ dir, count, poster, label, caption, glitch, over }: { dir: string; count: number; poster: string; label: string; caption?: React.ReactNode; glitch?: Glitch; over?: Over }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const near = useNear(wrap); // (/exp/cd-14) its poster only near the screen

  useEffect(() => {
    const w = wrap.current;
    const cv = canvas.current;
    if (!w || !cv) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      w.dataset.static = '';
      return;
    }
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    /* the frames: every 16th first, so the scrub works at once; then (/exp/cd-9, 2026-12-09) the ones
       nearest where the scroll is, ahead of it first, so what is on screen fills in before the rest (on
       the live site, loading coarse to fine all the way, the scrub showed frames 16 apart blended into
       each other while the near ones were still coming: double pictures, the user) */
    const frames: (HTMLImageElement | null)[] = new Array(count).fill(null);
    const asked = new Uint8Array(count);
    const coarse: number[] = [0, count - 1];
    for (let i = 16; i < count - 1; i += 16) coarse.push(i);
    let at = 0, dirn = 1; // the frame the scroll is at, and its direction (set in frame())
    const pick = () => {
      for (const i of coarse) if (!asked[i]) return i;
      for (let d = 0; d < count; d++) {
        for (const i of [at + d * dirn, at - d * dirn]) if (i >= 0 && i < count && !asked[i]) return i;
      }
      return -1;
    };
    let alive = true;
    const loadOne = () => {
      if (!alive) return;
      const i = pick();
      if (i < 0) return;
      asked[i] = 1;
      const img = new Image();
      img.decoding = 'async';
      img.src = `${dir}/${String(i).padStart(3, '0')}.webp`;
      img.decode().then(() => { if (alive) frames[i] = img; }, () => {}).finally(loadOne);
    };
    let started = false;
    const start = () => { if (started) return; started = true; for (let k = 0; k < 6; k++) loadOne(); };
    // start loading when the section is a screen or two away
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { start(); io.disconnect(); } }, { rootMargin: '200% 0px' });
    io.observe(w);

    // the nearest loaded frame at or before / after i
    const before = (i: number) => { for (let k = i; k >= 0; k--) if (frames[k]) return k; return -1; };
    const after = (i: number) => { for (let k = i; k < count; k++) if (frames[k]) return k; return -1; };

    // size the canvas's pixels to its box (device pixels, capped at the frames' own 1440 wide × 2)
    const size = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; drawn = -1; }
    };
    /* /exp/cd-14 (2026-12-21, the user: the gallery laggy; past it, scrolling through the office ran at 5 frames a second,
       6.4s of every 8 the browser decoding frames on the spot): 699 frames decoded are ~3GB, so the browser threw them away
       and decoded each again as it was drawn. Now the frames round the one shown (WIN each way) are kept decoded, at the
       canvas's own size (ImageBitmap, made off the page's thread), and the rest let go; drawn from those, nothing to decode */
    const WIN = 6;
    const bits = new Map<number, ImageBitmap>(), making = new Set<number>();
    let bitsFor = '';
    const want = (i: number) => {
      if (i < 0 || i >= count || !frames[i] || bits.has(i) || making.has(i)) return;
      const img = frames[i]!, cw = cv.width, ch = cv.height;
      if (!cw || !ch) return;
      const sc = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const rw = Math.max(1, Math.round(img.naturalWidth * sc)), rh = Math.max(1, Math.round(img.naturalHeight * sc)), key = `${cw}x${ch}`;
      making.add(i);
      createImageBitmap(img, { resizeWidth: rw, resizeHeight: rh, resizeQuality: 'medium' }).then((bm) => {
        making.delete(i);
        if (!alive || key !== bitsFor) { bm.close(); return; }
        bits.get(i)?.close(); bits.set(i, bm);
        if (Math.abs(i - pos) < 1.5) drawn = -1; // the one on show: drawn again from it
      }, () => { making.delete(i); });
    };
    const keep = (c: number) => {
      const key = `${cv.width}x${cv.height}`;
      if (key !== bitsFor) { bitsFor = key; bits.forEach((bm) => bm.close()); bits.clear(); }
      for (let d = 0; d <= WIN; d++) { want(c + d * dirn); if (d) want(c - d * dirn); }
      for (const [k, bm] of bits) if (Math.abs(k - c) > WIN + 2) { bm.close(); bits.delete(k); }
    };
    // draw frame i to cover the canvas (as object-fit: cover): from its kept bitmap when there is one
    const cover = (i: number, alpha: number) => {
      const cw = cv.width, ch = cv.height;
      ctx.globalAlpha = alpha;
      const bm = bits.get(i);
      if (bm) { ctx.drawImage(bm, (cw - bm.width) / 2, (ch - bm.height) / 2); return; }
      const img = frames[i]!, iw = img.naturalWidth, ih = img.naturalHeight;
      const s = Math.max(cw / iw, ch / ih);
      const dw = iw * s, dh = ih * s;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    };

    // the glitch's static, drawn small and stretched, pixelated
    const nz = document.createElement('canvas');
    const nx = nz.getContext('2d')!;
    let nimg: ImageData | null = null;
    const staticOver = (alpha: number) => {
      const W = Math.ceil(cv.width / NOISE), H = Math.ceil(cv.height / NOISE);
      if (nz.width !== W || nz.height !== H || !nimg) { nz.width = W; nz.height = H; nimg = nx.createImageData(W, H); }
      const px = new Uint32Array(nimg.data.buffer);
      for (let y = 0; y < H; y++) {
        const bright = Math.random() < 0.06 ? 60 : 0; // a few rows brighter
        for (let x = 0, o = y * W; x < W; x++) {
          const v = Math.random() < 0.08 ? 90 + Math.random() * 140 : 4 + Math.random() * 30 + bright;
          const g = v | 0;
          px[o + x] = 0xff000000 | (g << 16) | (g << 8) | g;
        }
      }
      nx.putImageData(nimg, 0, 0);
      ctx.globalAlpha = alpha;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(nz, 0, 0, cv.width, cv.height);
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = 1;
    };
    const breakUp = (L: number) => {
      const W = cv.width, H = cv.height, u = Math.max(1, Math.round(H / 540)); // u: a row, about 2 css px
      // the picture torn sideways in strips
      const strips = 2 + Math.round(L * 14);
      for (let k = 0; k < strips; k++) {
        const h = Math.max(u, Math.round(H * (0.004 + Math.random() ** 2 * 0.07)));
        const y = Math.round(Math.random() * (H - h));
        const dx = Math.round((Math.random() - 0.5) * 2 * W * (0.015 + L * 0.07));
        ctx.drawImage(cv, 0, y, W, h, dx, y, W, h);
      }
      // thin black bands
      ctx.fillStyle = '#060606';
      for (let k = Math.round(L * 8); k > 0; k--) ctx.fillRect(0, Math.random() * H, W, u * (1 + ((Math.random() * 4) | 0)));
      // hairlines, lit white and grey, torn across part of the width
      for (let k = Math.round(6 + L * 46); k > 0; k--) {
        const s0 = Math.random() < 0.5 ? 0 : Math.random() * W * 0.7;
        const len = W * (0.2 + Math.random() * 0.9);
        const tone = Math.random() < 0.7 ? 190 + Math.random() * 65 : 30 + Math.random() * 60;
        ctx.fillStyle = `rgba(${tone | 0},${tone | 0},${tone | 0},${0.55 + Math.random() * 0.4})`;
        ctx.fillRect(s0, Math.random() * H, len, u);
      }
      // dark static over it all, from 0.75
      if (L > 0.75) staticOver(Math.min(0.94, ((L - 0.75) / 0.25) * 0.94));
    };

    let raf = 0;
    let pos = -1; // the eased position, in frames
    let drawn = -1; // the position last drawn
    let lastQ = '';
    // /exp/cd-9?frame: the frame on screen, its time at 24fps and the scroll's place, in a corner, to point at
    // a quirk in the film (2026-12-09)
    let tag: HTMLDivElement | null = null;
    if (new URLSearchParams(location.search).has('frame')) {
      tag = document.createElement('div');
      tag.style.cssText = 'position:fixed;left:12px;top:12px;z-index:99999;padding:6px 10px;background:#000;color:#fff;font:13px/1.2 ui-monospace,monospace;pointer-events:none';
      document.body.appendChild(tag);
    }
    /* the mouse (/exp/cd-9, 2026-12-11, the user): the film, a little zoomed in its frame (cd3.css), drifts
       toward the pointer, eased, for depth. --mx/--my -1 → 1, the pointer's place on the screen. Only with
       a mouse; not for reduced motion (the still frame, no loop). */
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let mx = 0, my = 0, sx = 0, sy = 0;
    const onMove = (e: PointerEvent) => { mx = (e.clientX / window.innerWidth) * 2 - 1; my = (e.clientY / window.innerHeight) * 2 - 1; };
    if (fine) window.addEventListener('pointermove', onMove, { passive: true });
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const r = w.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < -vh || r.top > vh * 2) return; // far off screen
      if (fine && (Math.abs(mx - sx) > 0.0005 || Math.abs(my - sy) > 0.0005)) {
        sx += (mx - sx) * 0.08; sy += (my - sy) * 0.08;
        w.style.setProperty('--mx', sx.toFixed(4)); w.style.setProperty('--my', sy.toFixed(4));
      }
      const p = clamp(-r.top / (r.height - vh));
      w.style.setProperty('--z', ease(clamp(p / ZOOM)).toFixed(4));
      size();
      const target = p * (count - 1);
      pos = pos < 0 ? target : pos + (target - pos) * EASE;
      if (Math.abs(target - pos) < 0.002) pos = target;
      if (over) {
        const q = clamp((pos / (count - 1) - over.from) / (over.to - over.from)).toFixed(4);
        if (q !== lastQ) { lastQ = q; w.style.setProperty('--q', q); }
      }
      const L = level(glitch, pos);
      if (Math.abs(pos - drawn) < 0.004 && L <= 0) return;
      const fi = Math.floor(pos);
      if (fi !== at) { dirn = fi > at ? 1 : -1; at = fi; }
      keep(fi);
      const a = before(fi);
      if (a < 0) return;
      const b = after(fi + 1);
      ctx.clearRect(0, 0, cv.width, cv.height);
      /* two neighbouring frames blended at the in-between fraction; frames further apart (the ones
         between not loaded yet) never blended, the nearer one shown alone: blended, they were two
         pictures at once (/exp/cd-9, 2026-12-09) */
      if (b === a + 1) {
        cover(a, 1);
        const t = pos - a;
        if (t > 0.001) cover(b, t);
      } else {
        cover(b > a && b - pos < pos - a ? b : a, 1);
      }
      ctx.globalAlpha = 1;
      drawn = pos;
      // glitching, drawn again next frame whatever the scroll, so it clears once out of it
      if (L > 0) { breakUp(L); drawn = -1; }
      if (tag) tag.textContent = `frame ${Math.round(pos)} / ${count - 1} · ${(pos / 24).toFixed(2)}s · ${Math.round(p * 100)}%`;
    };
    raf = requestAnimationFrame(frame);
    const onResize = () => { drawn = -1; };
    window.addEventListener('resize', onResize);
    return () => { tag?.remove(); alive = false; bits.forEach((bm) => bm.close()); bits.clear(); cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', onResize); window.removeEventListener('pointermove', onMove); };
  }, [dir, count, glitch, over?.from, over?.to]);

  return (
    <div className="cd-scrub" ref={wrap}>
      <div className="cd-stage">
        {/* the line above the clip, 36px over it while it waits centred; it fades as the zoom starts */}
        {caption && <div className="cd-stage-cap">{caption}</div>}
        <div className="cd-frame" style={near ? { backgroundImage: `url('${poster}')` } : undefined}>
          <canvas ref={canvas} className="cd-canvas" role="img" aria-label={label} />
          {over && (
            <div className="cd-over" aria-hidden="true">
              <p>{over.text}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
