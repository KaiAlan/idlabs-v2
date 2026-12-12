'use client';

import { useEffect, useRef } from 'react';

/* The creative-process clip, driven by the scroll (after venice.inc/about): it never plays on its own.
   The section is tall (.cd-scrub) and holds a sticky, full-screen stage, the frame centred in it. While
   the stage is pinned (the frame centred on the screen), the first ZOOM of the scroll grows the frame
   from its place in the column to the whole screen, and the
   whole scroll moves the clip from its first frame to its last.

   Not a <video>: seeking one can't keep up with a scroll. The clip is a run of WebPs drawn to a canvas,
   and between two frames it draws the next one over the last at the in-between fraction, so the picture
   moves continuously. The scroll is eased (a lerp each animation frame) so wheel steps glide, on top of
   Lenis's own smoothing: following the scroll exactly felt too abrupt (tried and reverted 2026-12-09).

   Memory (2026-12-09): a decoded frame is width x height x 4 bytes (1280x720: 3.7MB), so holding every
   one decoded ran to gigabytes and could take a phone's tab down. The frames are fetched once, coarse to
   fine (every 16th, then 8th, 4th, 2nd, all) and kept compressed (Blobs); only those near the scroll's
   place (WIN either side) and the every-16th ones are held decoded, as ImageBitmaps made off the main
   thread (createImageBitmap), nearest first, ahead in the scroll's direction first. Off screen, only the
   coarse ones are kept. A fast scrub draws from the nearest decoded frames and fills in.
   `small`: a lighter set (fewer, narrower frames) for screens up to 760px wide. Reduced motion: the still.
   `over`: a line laid on the film for a stretch of it (from → to, fractions of the clip), as a subtitle
   (--q, cd.css .cd-over); aria-hidden: the canvas's label and the page carry the words.
   `preload` (2026-12-09): the frames start coming in the background once the page has loaded and the
   browser is idle, two at a time at low priority, so they are in by the time the reader gets here; nothing
   is decoded until then. A screen or two away it goes to full speed, as without it. */

const ZOOM = 0.3; // share of the pinned scroll spent growing to full screen
const EASE = 0.14; // how far the drawn position moves toward the scroll's each frame
const COARSE = 16; // every COARSEth frame stays decoded once decoded
const FETCHES = 6; // frames fetched at once
const DECODES = 3; // frames decoded at once
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

type Seq = { dir: string; count: number };

export type Over = { text: string; from: number; to: number };

export default function ScrubVideo({ dir, count, poster, label, caption, small, over, preload = false }: { dir: string; count: number; poster: string; label: string; caption?: React.ReactNode; small?: Seq; over?: Over; preload?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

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

    // the set for this screen, picked once
    const phone = !!small && window.matchMedia('(max-width: 760px)').matches;
    const seq = phone && small ? small : { dir, count };
    const n = seq.count;
    const WIN = phone ? 24 : 30; // frames held decoded either side of the scroll's place
    const keep = (i: number) => i % COARSE === 0 || i === n - 1;

    const blobs: (Blob | null)[] = new Array(n).fill(null);
    const bmps: (ImageBitmap | null)[] = new Array(n).fill(null);
    const busy = new Uint8Array(n); // being decoded
    let alive = true;

    // fetching, coarse to fine
    const order: number[] = [];
    const seen = new Uint8Array(n);
    const push = (i: number) => { if (!seen[i]) { seen[i] = 1; order.push(i); } };
    push(0); push(n - 1);
    for (let step = COARSE; step >= 1; step /= 2) for (let i = 0; i < n; i += step) push(i);
    let next = 0;
    // fetching in lanes, each going on to the next frame; `urgent` once the section is near
    let lanes = 0, urgent = false;
    const fetchOne = () => {
      if (!alive || next >= order.length) { lanes--; return; }
      const i = order[next++];
      fetch(`${seq.dir}/${String(i).padStart(3, '0')}.webp`, { priority: urgent ? 'high' : 'low' } as RequestInit)
        .then((r) => (r.ok ? r.blob() : null))
        .then((b) => { if (alive && b) { blobs[i] = b; pump(); } }, () => {})
        .finally(fetchOne);
    };
    const run = (k: number) => { while (lanes < k && next < order.length) { lanes++; fetchOne(); } };
    const start = () => { if (urgent) return; urgent = true; run(FETCHES); pump(); };
    // in the background: once the page has loaded and the browser is idle
    let idleId = 0;
    if (preload) {
      const later = () => {
        const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
        idleId = ric ? ric(() => { if (alive) run(2); }, { timeout: 4000 }) : window.setTimeout(() => { if (alive) run(2); }, 2500);
      };
      if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
    }
    // start loading when the section is a screen or two away
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { start(); io.disconnect(); } }, { rootMargin: '200% 0px' });
    io.observe(w);

    // decoding: what should be held decoded right now
    let centre = 0; // the frame the scroll is at
    let dirn = 1; // the scroll's direction, +1 / -1
    let near = false; // on or near the screen
    const wanted = (i: number) => keep(i) || (near && Math.abs(i - centre) <= WIN);
    let decoding = 0;
    let dirty = true;
    // the next frame to decode: nearest the centre first, ahead of the scroll before behind; then coarse
    const pick = () => {
      if (near) for (let d = 0; d <= WIN; d++) {
        for (const i of [centre + d * dirn, centre - d * dirn]) {
          if (i >= 0 && i < n && blobs[i] && !bmps[i] && !busy[i]) return i;
        }
      }
      for (let i = 0; i < n; i += COARSE) if (blobs[i] && !bmps[i] && !busy[i]) return i;
      if (blobs[n - 1] && !bmps[n - 1] && !busy[n - 1]) return n - 1;
      return -1;
    };
    function pump() {
      if (!urgent) return; // fetched in the background: kept compressed until the section is near
      while (alive && decoding < DECODES) {
        const i = pick();
        if (i < 0) return;
        busy[i] = 1; decoding++;
        createImageBitmap(blobs[i]!).then((b) => {
          if (alive && wanted(i)) { bmps[i] = b; dirty = true; } else b.close();
        }, () => {}).finally(() => { busy[i] = 0; decoding--; pump(); });
      }
    }
    // let go of the decoded frames no longer wanted
    const evict = () => { for (let i = 0; i < n; i++) if (bmps[i] && !wanted(i)) { bmps[i]!.close(); bmps[i] = null; } };

    // the nearest decoded frame at or before / after i
    const before = (i: number) => { for (let k = Math.min(i, n - 1); k >= 0; k--) if (bmps[k]) return k; return -1; };
    const after = (i: number) => { for (let k = Math.max(i, 0); k < n; k++) if (bmps[k]) return k; return -1; };

    // size the canvas's pixels to its box (device pixels, capped at 2x)
    const size = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; dirty = true; }
    };
    // draw a frame to cover the canvas (as object-fit: cover)
    const cover = (img: ImageBitmap, alpha: number) => {
      const cw = cv.width, ch = cv.height, iw = img.width, ih = img.height;
      const s = Math.max(cw / iw, ch / ih);
      const dw = iw * s, dh = ih * s;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    };

    let raf = 0;
    let pos = -1; // the eased position, in frames
    let drawn = -1; // the position last drawn
    let lastQ = '';
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const r = w.getBoundingClientRect();
      const vh = window.innerHeight;
      const isNear = !(r.bottom < -vh || r.top > vh * 2);
      if (isNear !== near) { near = isNear; if (near) pump(); else evict(); }
      if (!near) return; // far off screen
      const p = clamp(-r.top / (r.height - vh));
      w.style.setProperty('--z', ease(clamp(p / ZOOM)).toFixed(4));
      size();
      const target = p * (n - 1);
      pos = pos < 0 ? target : pos + (target - pos) * EASE;
      if (Math.abs(target - pos) < 0.002) pos = target;
      if (over) {
        const q = clamp((pos / (n - 1) - over.from) / (over.to - over.from)).toFixed(4);
        if (q !== lastQ) { lastQ = q; w.style.setProperty('--q', q); }
      }
      // the window follows the target (where the scroll is headed), not the eased position
      const c = Math.round(target);
      if (c !== centre) {
        dirn = c > centre ? 1 : -1;
        centre = c;
        // every move, however small: a slow scroll (a trackpad, the smoothed wheel) moves a frame or two
        // at a time, and letting go only on big jumps kept every frame decoded by the clip's end (~2GB),
        // which left Chrome painting the rest of the page as blurred low-res tiles (2026-12-09)
        evict();
        pump();
      }
      if (!dirty && Math.abs(pos - drawn) < 0.004) return;
      const a = before(Math.floor(pos));
      if (a < 0) return;
      const b = after(Math.floor(pos) + 1);
      ctx.clearRect(0, 0, cv.width, cv.height);
      cover(bmps[a]!, 1);
      if (b > a) {
        const t = (pos - a) / (b - a);
        if (t > 0.001) cover(bmps[b]!, t);
      }
      ctx.globalAlpha = 1;
      drawn = pos;
      dirty = false;
    };
    raf = requestAnimationFrame(frame);
    const onResize = () => { dirty = true; };
    window.addEventListener('resize', onResize);
    return () => {
      alive = false; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', onResize);
      if (idleId) { (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(idleId); clearTimeout(idleId); }
      for (const b of bmps) b?.close();
    };
  }, [dir, count, small?.dir, small?.count, over?.from, over?.to, preload]);

  return (
    <div className="cd-scrub" ref={wrap}>
      <div className="cd-stage">
        {/* the line above the clip, 36px over it while it waits centred; it fades as the zoom starts */}
        {caption && <div className="cd-stage-cap">{caption}</div>}
        <div className="cd-frame" style={{ backgroundImage: `url('${poster}')` }}>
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
