/* /exp/cd-14 (2026-12-22, the user: a big lag as the deck's first card comes in after Scene 2): the ideas board's 501
   cut notes, their 501 grey covers and ~210 red crosses drawn on one canvas, not as ~1,200 elements of their own.
   Measured in Chrome: each of those elements ran its own CSS transition, so every frame the browser restyled and
   repainted all of them inside a moving card under the set's bend (1.5 frames a second as the card arrived; the board
   out of the page, 10 to 14). Here they are painted together, once a frame while anything moves and not at all after.
   The same look and timings as cd12-ideas.css had them: a note's opacity 0.35s ease and scale 0.6 to 1 in 0.5s
   (0.34, 1.4, 0.64, 1), both after its --d, either way; its cover 0.45s ease, after its --g as it is cut, at once back;
   a cross drawn in 0.18s ease-in after its --g, undrawn in 0.2s. The four kept notes stay elements (they lift and turn
   green, and the wires meet them). */

export type Note = { x: number; y: number; c: string; ink: string; l: number; d: number; g: number; cross: number | null };

// the board's own units (cd12-ideas.css --b): 1000 x 600, a note 20
const NOTE = 20, RADIUS = 1.2, COVER = '#e7e7e3', CROSS = '#e0573f';
// each line on a note: its width, as [data-l] gave them; all at x 3.5, at y 5, 9 and 13, 1.3 high
const LINES: [number, number, number][] = [[12, 9, 10.5], [13, 7, 0], [10, 12, 6]];

// a CSS cubic-bezier, solved for x by Newton's method then bisection
const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t, sy = (t: number) => ((ay * t + by) * t + cy) * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) { const e = sx(t) - x, d = (3 * ax * t + 2 * bx) * t + cx; if (Math.abs(e) < 1e-5) return sy(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
    let lo = 0, hi = 1; t = x;
    for (let i = 0; i < 24; i++) { const v = sx(t); if (Math.abs(v - x) < 1e-5) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return sy(t);
  };
};
const EASE = bezier(0.25, 0.1, 0.25, 1), EASE_IN = bezier(0.42, 0, 1, 1), POP = bezier(0.34, 1.4, 0.64, 1);

// one value easing toward its goal, as a CSS transition does: from where it stands, after its delay
type Track = { from: number; to: number; t0: number; dur: number; ease: (x: number) => number };
const track = (v: number): Track => ({ from: v, to: v, t0: 0, dur: 1, ease: EASE });
const at = (k: Track, now: number) => {
  const t = (now - k.t0) / k.dur;
  return t <= 0 ? k.from : t >= 1 ? k.to : k.from + (k.to - k.from) * k.ease(t);
};
const aim = (k: Track, to: number, now: number, delay: number, dur: number, ease: Track['ease']) => {
  if (k.to === to) return;
  k.from = at(k, now); k.to = to; k.t0 = now + delay; k.dur = dur; k.ease = ease;
};

// color-mix(in srgb, c 55%, #4a4a46): the note's scribbled lines
export const lineInk = (c: string) => {
  const n = parseInt(c.slice(1), 16), m = 0x4a4a46;
  const ch = (s: number) => Math.round(((n >> s) & 255) * 0.55 + ((m >> s) & 255) * 0.45);
  return `rgb(${ch(16)} ${ch(8)} ${ch(0)})`;
};

export function startNotes(canvas: HTMLCanvasElement, notes: Note[]) {
  const ctx = canvas.getContext('2d')!;
  const st = notes.map(() => ({ op: track(0), sc: track(0.6), cov: track(0), cr: track(0) }));
  let raf = 0, end = 0, s = 1, dpr = 1;

  const draw = (now: number) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(s * dpr, 0, 0, s * dpr, 0, 0);
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i], k = st[i], op = at(k.op, now);
      if (op <= 0.001) continue;
      const sc = at(k.sc, now), cov = at(k.cov, now), h = NOTE / 2;
      ctx.save();
      ctx.translate(n.x + h, n.y + h); ctx.scale(sc, sc);
      ctx.globalAlpha = op;
      ctx.fillStyle = n.c;
      ctx.beginPath(); ctx.roundRect(-h, -h, NOTE, NOTE, RADIUS); ctx.fill();
      ctx.fillStyle = n.ink;
      const w = LINES[n.l];
      if (w[0]) ctx.fillRect(3.5 - h, 5 - h, w[0], 1.3);
      if (w[1]) ctx.fillRect(3.5 - h, 9 - h, w[1], 1.3);
      if (w[2]) ctx.fillRect(3.5 - h, 13 - h, w[2], 1.3);
      if (cov > 0.001) {
        ctx.globalAlpha = op * cov; ctx.fillStyle = COVER;
        ctx.beginPath(); ctx.roundRect(-h, -h, NOTE, NOTE, RADIUS); ctx.fill();
      }
      ctx.restore();
    }
    // the crosses over every note (the pencil was above them): two strokes, the first drawn then the second
    ctx.strokeStyle = CROSS; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = 1.2 / s; // (1.2 screen pixels whatever the board's size, as vector-effect: non-scaling-stroke)
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i];
      if (n.cross === null) continue;
      const p = at(st[i].cr, now);
      if (p <= 0.001) continue;
      const a = Math.min(1, p * 2), b = Math.max(0, p * 2 - 1);
      ctx.moveTo(n.x + 3, n.y + 4); ctx.lineTo(n.x + 3 + 14 * a, n.y + 4 + 12 * a);
      if (b > 0) { ctx.moveTo(n.x + 16, n.y + 3); ctx.lineTo(n.x + 16 - 12 * b, n.y + 3 + 14 * b); }
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  const frame = (now: number) => {
    raf = 0;
    draw(now);
    if (now < end) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  // the canvas its board's size, in device pixels (at most 2 a pixel)
  const size = () => {
    const w = canvas.clientWidth, hh = canvas.clientHeight;
    if (!w || !hh) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(w * dpr), H = Math.round(hh * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    s = w / 1000;
    draw(performance.now());
  };
  const ro = new ResizeObserver(size);
  ro.observe(canvas);

  return {
    /* the beats: filled (in), cut; `now` (the reduced-motion page) puts everything where it ends at once */
    set(inn: boolean, cut: boolean, still = false) {
      const now = performance.now();
      let last = now;
      notes.forEach((n, i) => {
        const k = st[i];
        aim(k.op, inn ? 1 : 0, now, n.d, 350, EASE);
        aim(k.sc, inn ? 1 : 0.6, now, n.d, 500, POP);
        aim(k.cov, cut ? 1 : 0, now, cut ? n.g : 0, 450, EASE);
        if (n.cross !== null) aim(k.cr, cut ? 1 : 0, now, cut ? n.cross : 0, cut ? 180 : 200, EASE_IN);
        if (still) for (const t of [k.op, k.sc, k.cov, k.cr]) { t.from = t.to; t.t0 = now - 1; }
        last = Math.max(last, k.op.t0 + k.op.dur, k.sc.t0 + k.sc.dur, k.cov.t0 + k.cov.dur, k.cr.t0 + k.cr.dur);
      });
      end = Math.max(end, last + 20);
      kick();
    },
    stop() { cancelAnimationFrame(raf); raf = 0; ro.disconnect(); },
  };
}
