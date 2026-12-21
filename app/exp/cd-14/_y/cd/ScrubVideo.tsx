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
const scrollAt = () => (window as unknown as { __lenis?: { animatedScroll: number } }).__lenis?.animatedScroll ?? window.scrollY;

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
    /* (/exp/cd-14, 2026-12-22, the user: Scene 1 lagging) each frame kept as its file (a Blob, ~70KB), not an <img>: an
       <img> drawn while not decoded was decoded right there on the page's thread, ~66ms a frame, half the scene's cost
       in Chrome's trace. Blobs are decoded only by createImageBitmap, off the page's thread (want, below) */
    const frames: (Blob | null)[] = new Array(count).fill(null);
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
      fetch(`${dir}/${String(i).padStart(3, '0')}.webp`).then((r) => (r.ok ? r.blob() : null)).then((bl) => { if (alive && bl) frames[i] = bl; }, () => {}).finally(loadOne);
    };
    let started = false;
    const start = () => { if (started) return; started = true; for (let k = 0; k < 6; k++) loadOne(); };
    // start loading when the section is a screen or two away
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { start(); io.disconnect(); } }, { rootMargin: '200% 0px' });
    io.observe(w);


    /* (/exp/cd-14, 2026-12-22, the user: Scene 1 lagging) the canvas's pixels sized to the stage, the most the frame
       ever grows to, and kept: the frame shows it object-fit: cover (cd.css). It was sized to the frame's box each
       frame, and the zoom changes that box every frame, so the canvas was made anew and every kept bitmap thrown away
       and the frames decoded on the spot again, all through the zoom. Its size now read only when the stage's changes */
    const stage = w.querySelector<HTMLElement>('.cd-stage') ?? w;
    const size = (sw: number, sh: number) => {
      // (no wider than 1920: the frames are 1440 wide, more pixels only cost the GPU)
      const k = Math.min(Math.min(window.devicePixelRatio || 1, 2), 1920 / Math.max(1, sw));
      const W = Math.round(sw * k), H = Math.round(sh * k);
      if (W && H && (cv.width !== W || cv.height !== H)) { cv.width = W; cv.height = H; drawn = -1; }
    };
    // (its first size from the observer's first report, after this has run: drawn is declared below)
    const sro = new ResizeObserver(([e]) => size(e.contentRect.width, e.contentRect.height));
    sro.observe(stage);
    /* where the section is, kept, and the scroll read from Lenis (window.__lenis.animatedScroll): it read its box every
       frame wherever the page was, then the canvas's after writing --z, two layouts of the whole long page a frame */
    let top = 0, height = 0;
    const place = () => { const r = w.getBoundingClientRect(); top = r.top + scrollAt(); height = r.height; };
    place();
    const pro = new ResizeObserver(place);
    pro.observe(document.body); pro.observe(w);
    // and run only while near the screen
    let nearNow = false;
    const runIo = new IntersectionObserver(([e]) => {
      nearNow = e.isIntersecting;
      if (nearNow) { place(); if (!raf) raf = requestAnimationFrame(frame); } else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }, { rootMargin: '100% 0px' });
    runIo.observe(w);
    /* /exp/cd-14 (2026-12-21, the user: the gallery laggy; past it, scrolling through the office ran at 5 frames a second,
       6.4s of every 8 the browser decoding frames on the spot): 699 frames decoded are ~3GB, so the browser threw them away
       and decoded each again as it was drawn. Now the frames round the one shown (WIN each way) are kept decoded, at the
       canvas's own size (ImageBitmap, made off the page's thread), and the rest let go; drawn from those, nothing to decode */
    /* (/exp/cd-14, 2026-12-22) decoded at the frames' own size (1440 x 810, ~4.7MB each) and kept from a few behind
       the one shown to well ahead of it in the scroll's direction, as far as the scroll is going (the eased position
       trails the scroll's: everything between is about to be shown), at most AHEAD; a flick crossed a hundred frames
       and outran the 6 each way kept before. Four decodes at a time, nearest first */
    const BEHIND = 4, AHEAD = 24, BUSY = 4;
    const bits = new Map<number, ImageBitmap>(), making = new Set<number>();
    const want = (i: number) => {
      if (i < 0 || i >= count || !frames[i] || bits.has(i) || making.has(i) || making.size >= BUSY) return;
      making.add(i);
      createImageBitmap(frames[i]!).then((bm) => {
        making.delete(i);
        if (!alive) { bm.close(); return; }
        bits.get(i)?.close(); bits.set(i, bm);
        drawn = -1; // perhaps nearer what should show than what does: drawn again
      }, () => { making.delete(i); });
    };
    const keep = (c: number, goal: number) => {
      const ahead = Math.min(AHEAD, Math.max(6, Math.ceil(Math.abs(goal - c)) + 4));
      for (let d = 0; d <= ahead; d++) { want(c + d * dirn); if (d <= BEHIND && d) want(c - d * dirn); }
      for (const [k, bm] of bits) { const o = (k - c) * dirn; if (o < -BEHIND - 2 || o > AHEAD + 2) { bm.close(); bits.delete(k); } }
    };
    // the nearest decoded frame to i (none decoded on the spot: until i's is, the nearest stands in)
    const nearest = (i: number) => {
      for (let d = 0; d < count; d++) { if (bits.has(i - d)) return i - d; if (bits.has(i + d)) return i + d; }
      return -1;
    };
    // draw frame i to cover the canvas (as object-fit: cover), from its decoded bitmap
    const cover = (i: number, alpha: number) => {
      const cw = cv.width, ch = cv.height, bm = bits.get(i)!;
      ctx.globalAlpha = alpha;
      const sc = Math.max(cw / bm.width, ch / bm.height), dw = bm.width * sc, dh = bm.height * sc;
      ctx.drawImage(bm, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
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
    let lastQ = '', lastZ = '';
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
      raf = nearNow ? requestAnimationFrame(frame) : 0;
      const vh = window.innerHeight, rTop = top - scrollAt();
      if (fine && (Math.abs(mx - sx) > 0.0005 || Math.abs(my - sy) > 0.0005)) {
        sx += (mx - sx) * 0.08; sy += (my - sy) * 0.08;
        w.style.setProperty('--mx', sx.toFixed(4)); w.style.setProperty('--my', sy.toFixed(4));
      }
      const p = clamp(-rTop / (height - vh));
      const z = ease(clamp(p / ZOOM)).toFixed(4);
      if (z !== lastZ) { lastZ = z; w.style.setProperty('--z', z); }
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
      keep(fi, target);
      const a = bits.has(fi) ? fi : nearest(fi);
      if (a < 0) return;
      const b = fi + 1;
      ctx.clearRect(0, 0, cv.width, cv.height);
      /* two neighbouring frames blended at the in-between fraction; frames further apart (the ones
         between not loaded yet) never blended, the nearer one shown alone: blended, they were two
         pictures at once (/exp/cd-9, 2026-12-09) */
      if (a === fi && bits.has(b)) {
        cover(a, 1);
        const t = pos - a;
        if (t > 0.001) cover(b, t);
      } else {
        cover(a, 1);
      }
      ctx.globalAlpha = 1;
      // (a stand-in shown: drawn again once the right one is decoded, want sets drawn = -1)
      drawn = pos;
      // glitching, drawn again next frame whatever the scroll, so it clears once out of it
      if (L > 0) { breakUp(L); drawn = -1; }
      if (tag) tag.textContent = `frame ${Math.round(pos)} / ${count - 1} · ${(pos / 24).toFixed(2)}s · ${Math.round(p * 100)}%`;
    };
    const onResize = () => { drawn = -1; place(); };
    window.addEventListener('resize', onResize);
    return () => { tag?.remove(); alive = false; bits.forEach((bm) => bm.close()); bits.clear(); cancelAnimationFrame(raf); io.disconnect(); runIo.disconnect(); sro.disconnect(); pro.disconnect(); window.removeEventListener('resize', onResize); window.removeEventListener('pointermove', onMove); };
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
