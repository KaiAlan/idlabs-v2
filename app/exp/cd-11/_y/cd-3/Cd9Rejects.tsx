'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import './cd9-rejects.css';

/* /exp/cd-9 (2026-12-12, the user): the rejected ideas beside "You're rejecting 400+". One arranged group to
   the line's left (after a reference: an open book, a dark poster standing behind it, a cut-out figure in
   front, a stamp at its corner), in place of scraps scattered round the line. Ours: a notebook open on the
   user's own meeting room and scribbled note, a pitch poster behind it, an hourglass in front, two sticky
   notes and a film frame.
   A piece of the sideways strip (Cd9Strip) as wide as any text block, so the next text sits where it would
   without it. None of it there until the line is well on its way in: then it is laid down from the back to
   the front, and as the line reaches the middle a red grease pencil crosses the ideas out and circles the
   one that stays; the strip never stops for it. Told where the line is by the strip's 'cd9-strip' event (c:
   its middle from the screen's, in screen widths). Reduced motion: all marked.
   Ideas taken out on the way, their words kept:
   - Accuracy, latency, integrations (40 min of the founder call) / The founder talked features. The prospect on sales call 3 found the aha.
   - 0:08 The callout lands half a second late / Half a second late and the moment is gone.
   - Two people, one laptop, smiling / Seen it. Scrolled past it.
   - “Meet your new AI teammate” / Which one? There are fifty.
   - 0:00 Founder at a desk, talking / We’ve all been on that call.
   - 0:04 Six challengers, in a line
   - “Beat it and take it home”
   - 0:00 Open on the logo / Four seconds gone, nobody’s hooked.
   - Show all 14 features / The aha gets buried in the 9th.
   - The processor and the battery / Incredible, but every laptop has them. Thinness is the aha. */

// laid down in this order, back to front (cd9-rejects.css places them); and the marks' order, the kept last
const PIECES = ['poster', 'tuck', 'book', 'glass', 'frame', 'sticky'] as const;
const MARKED: string[] = ['poster', 'tuck', 'book', 'sticky', 'frame'];

/* On their own clock, not the scroll's, started by where the line is: laid down one after another; then
   crossed the same way and the kept one circled; undone, quicker, if it is scrolled back. */
// how near the middle the line is, in screen widths: they are laid down well before it (the user: earlier),
// and crossed as it gets there
const SHOW = 0.36, CROSS = 0.1;
const LAY = 320, LAY_STEP = 60; // ms: one laid down, and from one to the next
const EACH = 220, STEP = 80; // the same for their marks
const MARK0 = (PIECES.length - 1) * LAY_STEP + LAY + 80;
const start = (i: number) => (i < 0 ? Infinity : MARK0 + i * STEP + (i === MARKED.length - 1 ? 120 : 0)); // the hourglass has none
const TOTAL = start(MARKED.length - 1) + EACH;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

// the pencil's strokes, uneven, a different hand for every other piece; each drawn twice, for the wax
const CROSSES = [
  ['M9 14C32 33 61 62 92 89', 'M90 9C66 36 38 60 11 93'],
  ['M7 9C36 38 58 58 94 92', 'M93 16C69 33 33 66 8 88'],
  ['M12 8C30 35 66 63 89 94', 'M95 11C62 35 41 65 6 91'],
];
const CIRCLE = 'M58 5C24 1 3 22 4 51c1 30 24 46 51 44 27-2 43-21 41-47C94 21 73 4 43 8';

function Mark({ kept, n = 0 }: { kept?: boolean; n?: number }) {
  const strokes = kept ? [CIRCLE] : CROSSES[n % CROSSES.length];
  return (
    <svg className={`cd9-r-mark${kept ? ' is-kept' : ''}`} viewBox="0 0 100 100" preserveAspectRatio={kept ? 'none' : undefined}>
      {strokes.map((d, k) => [0, 1].map((w) => (
        <path key={`${k}${w}`} d={d} pathLength={1} data-wax={w || undefined}
          style={{ '--from': kept ? 0 : k / 2, '--len': kept ? 1 : 0.5 } as CSSProperties} />
      )))}
    </svg>
  );
}

export default function Cd9Rejects({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const pieces = [...el.querySelectorAll<HTMLElement>('.cd9-r-piece')];
    const line = el.querySelector<HTMLElement>('.cd9-r-text')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, then = 0, t = still ? TOTAL : 0, to = t; // where the clock is, and is going, ms
    const paint = () => pieces.forEach((n, i) => {
      const a = clamp((t - i * LAY_STEP) / LAY);
      n.style.setProperty('--in', (1 - Math.pow(1 - a, 3)).toFixed(3));
      n.style.setProperty('--x', clamp((t - start(MARKED.indexOf(n.dataset.piece!))) / EACH).toFixed(3));
    });
    const tick = (now: number) => {
      const dt = Math.min(64, then ? now - then : 16.7);
      then = now;
      t = t < to ? Math.min(to, t + dt) : Math.max(to, t - 2.5 * dt);
      paint();
      if (t !== to) raf = requestAnimationFrame(tick);
      else raf = then = 0;
    };
    const move = (e: Event) => {
      const { c } = (e as CustomEvent<{ c: number }>).detail;
      // the line's ink, full as it reaches the middle
      line.style.setProperty('--p', still ? '1' : clamp((0.5 - c) / (0.5 - CROSS)).toFixed(4));
      if (still) return;
      const want = c <= CROSS ? TOTAL : c <= SHOW ? MARK0 : 0;
      if (want === to) return;
      to = want;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    paint();
    el.addEventListener('cd9-strip', move);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('cd9-strip', move); };
  }, []);

  const at = '/assets/cd9/rejects';
  return (
    <div className="cd9-h-item cd9-r" ref={root}>
      <div className="cd9-r-text">{children}</div>
      {/* eslint-disable @next/next/no-img-element */}
      <div className="cd9-r-set" aria-hidden="true">
        <div className="cd9-r-piece cd9-r-poster" data-piece="poster">
          <p>“Introducing the future of work”</p>
          <svg viewBox="0 0 120 90"><path d="M22 74h62l4 3H18z" /><path d="M84 74 98 30" /><path d="M6 80h108" opacity=".4" /></svg>
          <Mark n={1} />
        </div>
        <div className="cd9-r-piece cd9-r-sticky cd9-r-tuck" data-piece="tuck"><p>Only the full video</p><Mark n={2} /></div>
        <div className="cd9-r-piece cd9-r-book" data-piece="book">
          <div className="cd9-r-page"><img src={`${at}/room.webp`} alt="" draggable={false} /><Mark /></div>
          <div className="cd9-r-page"><img src={`${at}/note.webp`} alt="" draggable={false} /></div>
        </div>
        <img className="cd9-r-piece cd9-r-glass" data-piece="glass" src={`${at}/hourglass.webp`} alt="" draggable={false} />
        <div className="cd9-r-piece cd9-r-frame" data-piece="frame">
          <svg viewBox="0 0 120 78"><path d="M12 56c2-9 10-11 22-13 8-9 17-14 30-14 15 0 23 7 30 14 9 1 14 5 14 13H97M77 56H47M27 56H12" /><circle cx="37" cy="57" r="8" /><circle cx="87" cy="57" r="8" /><path d="M42 42h44M64 30v12" /></svg>
          <Mark kept />
        </div>
        <div className="cd9-r-piece cd9-r-sticky" data-piece="sticky"><p>A number on a slide</p><Mark n={1} /></div>
      </div>
    </div>
  );
}
