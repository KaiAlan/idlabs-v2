'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import './cd9-rejects.css';

/* /exp/cd-9 (2026-12-12, the user: the 400+ rejected ideas scattered round the line, after a board of
   crossed-out sticky notes, in the page's own look): a creative director's desk. A piece of the sideways
   strip (Cd9Strip) as wide as any text block, so the next text sits where it would without the scraps;
   the rejects very small to the line's left and over and under it, none to its right (2026-12-12, the
   user), a kind of scrap for each
   thing the line names: typed cards (features), contact-sheet frames (visuals), a scribbled
   note (storyboard ideas), torn script strips (hooks). None of them there until the line is well on
   its way in (2026-12-12, the user): then they are laid down one after another, and as it reaches the middle a red grease
   pencil crosses them out and circles the one that stays; the strip never stops for it (2026-12-12, the user: free flow). Told where the line is by the
   strip's 'cd9-strip' event (c: its middle from the screen's, in screen widths). Reduced motion: all marked.
   The drawings stand in until there are real frames and boards. */

type Kind = 'card' | 'sticky' | 'visual' | 'hook' | 'note';
type Scrap = {
  kind: Kind; text: string; why?: string; /* not shown, too small for it (2026-12-12) */ art?: keyof typeof ART; src?: string; // a drawing, or a picture
  at: [number, number]; // its middle: from the line's middle, vw; down the screen, %
  small?: [number, number]; // the same on phones; left out there without it
  turn: number; size: number; // degrees; some a little bigger, some small (2026-12-12, the user)
};

const ART = {
  profile: <><path d="M22 74h62l4 3H18z" /><path d="M84 74 98 30" /><path d="M10 80h100" opacity=".35" /></>,
  car: <><path d="M12 62c2-9 10-11 22-13 8-9 17-14 30-14 15 0 23 7 30 14 9 1 14 5 14 13H97M77 62H47M27 62H12" /><circle cx="37" cy="63" r="8" /><circle cx="87" cy="63" r="8" /><path d="M42 48h44M64 36v12" /></>,
};

// in the order they are crossed. Only a few, two of them sticky notes (2026-12-12, the user); taken out then,
// their words kept here (the launch's kept ones last):
/*
   - Accuracy, latency, integrations (40 min of the founder call) / The founder talked features. The prospect on sales call 3 found the aha.
   - 0:08 The callout lands half a second late / Half a second late and the moment is gone.
   - Two people, one laptop, smiling / Seen it. Scrolled past it.
   - “Meet your new AI teammate” / Which one? There are fifty.
   - 0:00 Founder at a desk, talking / We’ve all been on that call.
   - 0:04 Six challengers, in a line
   - “Beat it and take it home”
   - 0:00 Open on the logo / Four seconds gone, nobody’s hooked.
*/
const REJECTS: Scrap[] = [
  { kind: 'card', text: 'Show all 14 features', why: 'The aha gets buried in the 9th.', at: [-43, 16], small: [-27, 15], turn: -3, size: 1.35 },
  { kind: 'sticky', text: 'A number on a slide', why: '0.76 inches means nothing. An envelope everyone has held does.', at: [-23, 25], small: [25, 14], turn: 4, size: 1.55 },
  { kind: 'hook', text: '“Introducing the future of work”', why: 'Every launch says this.', at: [-8, 15], small: [0, 23], turn: -1.5, size: 1 },
  // the user's own: a meeting room, an hourglass and a scribbled note (cut from its grey ground)
  { kind: 'note', text: '9:00am. 12 people, 30 min, nobody reads slide 7 -> what if the deck wrote itself?', src: '/assets/cd9/rejects/meeting.webp', at: [-36.5, 42], small: [-3, 70], turn: -2, size: 1 },
  { kind: 'visual', text: 'A side-profile shot', art: 'profile', why: 'Could work. Doesn’t really do it.', at: [-27, 64], small: [-28, 82], turn: 2, size: 1.5 },
  { kind: 'sticky', text: 'Only the full video', why: 'A launch video doesn’t go viral alone.', at: [3, 84], small: [26, 83], turn: -4, size: 1 },
  { kind: 'card', text: 'The processor and the battery', why: 'Incredible, but every laptop has them. Thinness is the aha.', at: [-42, 84], turn: 2.5, size: 1.05 },
];
// what the launch gets built around, circled: the Wispr Flow launch's, from the page's own story
const KEPT: Scrap[] = [
  { kind: 'visual', text: 'One white Porsche 911', art: 'car', at: [-17, 82], small: [0, 86], turn: 2, size: 1.3 },
];
const ALL = [...REJECTS, ...KEPT];

/* On their own clock, not the scroll's, started by where the line is: laid down one after another;
   then crossed the same way and the kept one circled; undone, quicker, if it is scrolled back. */
// how near the middle the line is, in screen widths: they are laid down well before it (the user: earlier),
// and crossed as it gets there
const SHOW = 0.36, CROSS = 0.1;
const LAY = 260, LAY_STEP = 40; // ms: one laid down, and from one to the next
const EACH = 200, STEP = 55; // the same for their marks
const MARK0 = (ALL.length - 1) * LAY_STEP + LAY + 80;
const start = (i: number) => MARK0 + i * STEP + (i >= REJECTS.length ? 120 : 0);
const TOTAL = start(ALL.length - 1) + EACH;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

// the pencil's strokes, uneven, a different hand for every other scrap; each drawn twice, for the wax
const CROSSES = [
  ['M9 14C32 33 61 62 92 89', 'M90 9C66 36 38 60 11 93'],
  ['M7 9C36 38 58 58 94 92', 'M93 16C69 33 33 66 8 88'],
  ['M12 8C30 35 66 63 89 94', 'M95 11C62 35 41 65 6 91'],
];
const CIRCLE = 'M58 5C24 1 3 22 4 51c1 30 24 46 51 44 27-2 43-21 41-47C94 21 73 4 43 8';
const RING = 'M118 5C50 0 5 15 6 37c1 23 60 33 112 31 50-2 78-14 76-33C192 15 140 3 84 9'; // round a strip

function Mark({ kept, n, wide }: { kept?: boolean; n: number; wide?: boolean }) {
  const strokes = kept ? [wide ? RING : CIRCLE] : CROSSES[n % CROSSES.length];
  return (
    <svg className={`cd9-r-mark${kept ? ' is-kept' : ''}`} viewBox={kept && wide ? '0 0 200 73' : '0 0 100 100'} preserveAspectRatio={kept ? 'none' : undefined}>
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
    const scraps = [...el.querySelectorAll<HTMLElement>('.cd9-r-scrap')];
    const line = el.querySelector<HTMLElement>('.cd9-r-text')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, then = 0, t = still ? TOTAL : 0, to = t; // where the clock is, and is going, ms
    const paint = () => scraps.forEach((n, i) => {
      const a = clamp((t - i * LAY_STEP) / LAY);
      n.style.setProperty('--in', (1 - Math.pow(1 - a, 3)).toFixed(3));
      n.style.setProperty('--x', clamp((t - start(i)) / EACH).toFixed(3));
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

  return (
    <div className="cd9-h-item cd9-r" ref={root}>
      <div className="cd9-r-text">
        {children}
      </div>
      <div aria-hidden="true">
        {ALL.map((p, i) => {
          const keep = i >= REJECTS.length;
          // the drawings on their own, no words: the scraps are too small for a caption
          return (
            <div key={p.text} className="cd9-r-scrap" data-kind={p.kind} data-kept={keep || undefined} data-small={p.small ? '' : undefined}
              style={{ '--l': `${p.at[0]}vw`, '--t': `${p.at[1]}%`, '--sl': `${(p.small ?? p.at)[0]}vw`, '--st': `${(p.small ?? p.at)[1]}%`, '--turn': `${p.turn}deg`, '--size': p.size } as CSSProperties}>
              <div className="cd9-r-sheet">
                <div className="cd9-r-paper">
                  {p.art && <svg className="cd9-r-art" viewBox="0 0 120 90">{ART[p.art]}</svg>}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.src && <img className="cd9-r-pic" src={p.src} alt="" draggable={false} />}
                  {!p.art && !p.src && <p className="cd9-r-idea">{p.text}</p>}
                </div>
                <Mark kept={keep} n={i} wide={p.kind === 'hook'} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
