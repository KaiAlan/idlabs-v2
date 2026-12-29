'use client';

import { useEffect, useRef } from 'react';

/* The figures of the third, fifth, seventh and eighth folds (2026-12-29, the user: it has to look like a research lab's work). Each is drawn from the number in its own
   quote and nothing else, so there is no data here that nobody gave us:
   words     4,000 marks, one a word, set down in reading order; when the last is down they are all kept
   rates     200% more is three times: one length against three
   processes a hundred of them, thirty done
   views     1B views, a mark a million; $100M of revenue is a hundred of the thousand
   years     twenty, a mark a month; the first two
   dome      nothing to count: the one to press at the end
   Drawn once as it is reached, then a slow swell goes through the marks, only while on the screen. */

export type Kind = 'words' | 'rates' | 'processes' | 'views' | 'years' | 'dome';
const INK = '#1a1a1a', PALE = '#dcdcdc', HOT = '#ff5a2c';
const LASTS: Record<Kind, number> = { words: 4200, rates: 2600, processes: 2600, views: 2600, years: 2200, dome: 1600 }; // ms
const soft = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function draw(g: CanvasRenderingContext2D, kind: Kind, w: number, h: number, ms: number, still: boolean, press = 0) {
  const p = soft(clamp01(ms / LASTS[kind])), after = clamp01((ms - LASTS[kind]) / 1400), t = ms / 1000;
  g.clearRect(0, 0, w, h);
  const swell = (x: number, y: number) => (still ? 0.5 : 0.5 + 0.5 * Math.sin(x * 5 + y * 3.4 - t * 0.9));
  const dot = (x: number, y: number, s: number, c: string) => { g.fillStyle = c; g.fillRect(x - s / 2, y - s / 2, s, s); };
  if (kind === 'words') {
    const C = 80, R = 50, dx = w / C, dy = h / R, down = Math.round(p * C * R);
    for (let i = 0; i < C * R; i++) {
      const c = i % C, r = (i - c) / C, x = c / C, y = r / R;
      const kept = after * 1.5 > Math.hypot(1 - x, 1 - y); // from the last word back over all of them
      // from its cell's corner, not its middle: a cell is 2px, so on an ordinary screen that keeps each mark on a pixel of its own
      const s = dx * (i < down ? 0.5 + 0.2 * swell(x, y) : 0.5);
      dot(c * dx + s / 2, r * dy + s / 2, s, i >= down ? PALE : kept || i > down - 14 ? HOT : INK);
    }
    return;
  }
  if (kind === 'rates') {
    const C = 39, R = 10, d = w / C, band = R * d, reach = p * C;
    [[0, C / 3, INK], [h - band, C, HOT]].forEach(([top, len, c]) => {
      for (let i = 0; i < C; i++) for (let r = 0; r < R; r++) {
        const on = i < reach && i < (len as number);
        dot((i + 0.5) * d, (top as number) + (r + 0.5) * d, d * (on ? 0.46 + 0.24 * swell(i / C, r / R) : 0.24), on ? (c as string) : PALE);
      }
    });
    return;
  }
  if (kind === 'views') {
    const C = 100, R = 10, d = w / C, reach = p * C;
    for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) {
      const on = c < reach, paid = r === R - 1 && after * 1.3 * C > c;
      dot((c + 0.5) * d, (r + 0.5) * d, d * (on ? (paid ? 0.72 : 0.36 + 0.22 * swell(c / 40, r / R)) : 0.22), on ? (paid ? HOT : INK) : PALE);
    }
    return;
  }
  if (kind === 'years') {
    const M = 240, d = w / M, reach = p * M;
    for (let m = 0; m < M; m++) {
      const on = m < reach, mine = m < 24 ? after : 0, year = m % 12 === 0;
      const tall = h * ((year ? 0.5 : 0.3) + 0.06 * swell(m / 60, 0) + mine * (year ? 0.45 : 0.4));
      g.fillStyle = !on ? PALE : mine > 0.02 ? HOT : INK;
      g.fillRect(Math.round((m + 0.25) * d * 2) / 2, h - tall, Math.max(1, d * (mine ? 0.55 : 0.32)), tall);
    }
    return;
  }
  if (kind === 'dome') {
    const d = Math.max(7, w / 110), top = h * (1 - (0.86 + 0.1 * press) * p), up = h - top;
    if (up < 1) return;
    const rad = (up * up + (w * w) / 4) / (2 * up), cy = top + rad;
    for (let y = h - d / 2; y > top; y -= d) for (let x = (w / 2) % d; x < w; x += d) {
      const deep = (rad - Math.hypot(x - w / 2, y - cy)) / h; // from the rim in
      if (deep > 0) dot(x, y, d * (0.16 + 0.5 * Math.exp(-deep * 5) + 0.2 * swell(x / w, y / h) + 0.12 * press), HOT);
    }
    return;
  }
  const dx = w / 10, dy = h / 10, done = p * 30;
  for (let i = 0; i < 100; i++) {
    const c = i % 10, r = 9 - (i - c) / 10, f = clamp01(done - i), x = c * dx + dx * 0.1, y = r * dy + dy * 0.24, bw = dx * 0.8, bh = dy * 0.52;
    g.strokeStyle = i < 30 && f > 0 ? HOT : '#c4c4c4'; g.lineWidth = 1; g.strokeRect(x, y, bw, bh);
    if (f > 0) { g.globalAlpha = 0.78 + 0.22 * swell(c / 10, r / 10); g.fillStyle = HOT; g.fillRect(x, y, bw * f, bh); g.globalAlpha = 1; }
  }
  g.setLineDash([3, 4]); g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 7 * dy); g.lineTo(w * p, 7 * dy); g.stroke(); g.setLineDash([]);
}

export default function HgFigure({ kind, on, delay = 0 }: { kind: Kind; on: boolean; delay?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current, g = c?.getContext('2d');
    if (!c || !g) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, ms = still ? 1e6 : -delay, last = 0, seen = false, press = 0;
    const paint = () => draw(g, kind, w, h, Math.max(0, ms), still, press);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 30) return; // about 30 a second is enough
      if (c.checkVisibility?.({ visibilityProperty: true }) === false) { last = now; return; } // its fold is not the one on the held screen
      ms += Math.min(80, now - last); last = now;
      press += ((c.parentElement!.matches(':hover, :focus-visible') ? 1 : 0) - press) * 0.12;
      paint();
    };
    const size = () => {
      const k = Math.min(3, Math.max(2, window.devicePixelRatio || 1)); // never less than 2: the marks are small
      w = c.clientWidth; h = c.clientHeight; c.width = Math.round(w * k); c.height = Math.round(h * k); g.setTransform(k, 0, 0, k, 0, 0); paint();
    };
    const go = () => { cancelAnimationFrame(raf); if (on && seen && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); });
    ro.observe(c); io.observe(c);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, [kind, on, delay]);
  return <canvas ref={canvas} className="hgl-fig" aria-hidden="true" />;
}
