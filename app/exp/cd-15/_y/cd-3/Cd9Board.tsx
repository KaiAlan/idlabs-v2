'use client';

// @refresh reset (in development: start over on an edit, or an open tab keeps the old motion on the new markup)

import { useEffect, useRef, type ReactNode } from 'react';
import { myTurn, onTurn, tileOf } from './turn';
import './cd9-board.css';

/* /exp/cd-9 (2026-12-12, the user, after a recording of "every : second"): the storyboard as a deck of
   sheets standing in depth. The ones to come wait in a stack at the right end of a line
   rising across the screen, behind; one at a time they come to the middle, bigger, alone there, and go on
   to the stack at the left end, in front (each has its own place at either end, so nothing done lingers
   by the middle). The
   page's line about it at the top left (children), the film's time small at the lower right, the shot's
   line under it.
   It deals itself, and at the end runs back to the first, fast; nothing to hover (2026-12-12, the user).
   Only while on the screen.
   The sheets are the team's sketches (public/assets/cd9/storyboard, by their fig. numbers, black and white on one same paper). The
   words and the times at the head of each scene are the launch's storyboard's
   (careers/cd/wispr-storyboard-full); the times between those are set evenly in their scenes.
   Reduced motion: the sheets stand still. */

// seconds into the film, the shot, its line
export type Shot = [number, string, string];
const SHOTS: Shot[] = [
  [0, 'The prize', '“We’re giving away a Porsche 911 GT3 RS.”'],
  [5, 'The car, alone', 'Slow push in. Hold for two seconds.'],
  [10, 'The lineup', 'Five challengers who think they can beat Flow.'],
  [14, 'Title card', 'Human vs Wispr Flow.'],
  [17, 'The studio', 'A cam, B cam, one take each.'],
  [20, 'Challenger one', 'She dictates a WhatsApp message, changing her mind mid-sentence.'],
  [28, 'Her face', 'It sells the result before the screen does.'],
  [40, 'The suit', '“I’m in a meeting. Can you do these three things?”'],
  [46, 'Auto-formatting', 'Split screen. Formatted in bullets, got all names.'],
  [52, 'The dev', '“Take a look at Hub.tsx and add a new function.”'],
  [58, 'Developer mode', 'Autotags @Hub.tsx, picks camelCase. Wispr 3–0.'],
  [64, 'The rapper', 'His fastest verse, swear words and all.'],
  [76, 'The mom', 'A baby in one arm, her phone in the other.'],
  [82, 'Hinglish', '“Can you get the diapers on the way back?”'],
  [90, 'The score', 'Wispr 5–0. Nobody wins.'],
  [94, 'To camera', '“It’s the most accurate voice dictation ever built.”'],
  [102, 'The chart', 'Output accuracy, Wispr Flow far ahead.'],
  [110, 'The launch', '“And today, we’re launching Flow on Android.”'],
];

const STEP = 1250, END = 2200; // ms on each sheet, and on the last before it runs back
const EASE = 0.11; // how far the deck moves toward its place each frame (at 60fps)
// the line's rise, and the sheets' own slant in degrees; where the stacks stand is in cd9-board.css (--be, --bs)
const SLOPE = 0.31, TILT = 13;
const BIG = 1.5; // the middle sheet, to the stacks'

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

// shots, dir: another launch's sheets (/exp/cd-14-launch-grids)
export default function Cd9Board({ label, children, shots = SHOTS, dir = '/assets/cd9/storyboard' }: { label: string; children: ReactNode; shots?: Shot[]; dir?: string }) {
  const N = shots.length;
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const sheets = [...el.querySelectorAll<HTMLElement>('.cd9-b-sheet')];
    const time = el.querySelector<HTMLElement>('.cd9-b-time')!;
    const line = el.querySelector<HTMLElement>('.cd9-b-line')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cur = still ? 2 : 0, to = cur, shown = -1, drawn = -1;
    let raf = 0, last = 0, due = 0, seen = false;

    const tile = tileOf(el), was: string[] = [];

    const draw = () => {
      if (cur === drawn) return;
      drawn = cur;
      sheets.forEach((n, i) => {
        const o = i - cur, near = smooth(clamp(Math.abs(o)));
        // its place at the end it's on: the first done and the last to come outermost
        const k = o < 0 ? i : N - 1 - i, f = Math.sign(o) * near;
        const x = `(var(--be) - ${k} * var(--bs)) * ${f.toFixed(4)}`;
        const at = `translate(-50%, -50%) translate(calc(${x}), calc(${x} * ${-SLOPE})) skewY(${TILT}deg) scale(${(0.8 * (BIG - (BIG - 1) * near)).toFixed(4)}, ${(BIG - (BIG - 1) * near).toFixed(4)})`;
        if (at !== was[i]) n.style.transform = was[i] = at; // (only the two or three on the move, not the stacks)
      });
      const i = Math.floor(cur), k = cur - i;
      const s = Math.round(shots[i][0] + ((shots[i + 1]?.[0] ?? 0) - shots[i][0]) * k);
      time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      const on = Math.round(cur);
      if (on !== shown) {
        shown = on;
        line.textContent = shots[on][2];
      }
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (tile && now - last < 30) return; // (30 a second is plenty at a tile's size)
      const dt = Math.min(250, now - last);
      last = now;
      // (its turn over: the sheet on its way comes to rest, and no other starts)
      if (!myTurn(el)) { if (cur === to) { cancelAnimationFrame(raf); raf = 0; return; } } else if (now >= due) {
        to = to >= N - 1 ? 0 : Math.round(to) + 1;
        due = now + (to === N - 1 ? END : STEP) + (to === 0 ? 900 : 0);
      }
      cur += (to - cur) * (1 - Math.pow(1 - EASE, dt / 16.7));
      if (Math.abs(to - cur) < 0.002) cur = to;
      draw();
    };
    const set = () => {
      const run = seen && !document.hidden && !still;
      if (run && !raf && myTurn(el)) { last = performance.now(); due = last + STEP; raf = requestAnimationFrame(frame); }
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    draw();
    const off = onTurn(el, set);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; set(); }, { threshold: 0.25 });
    io.observe(el);
    document.addEventListener('visibilitychange', set);
    return () => {
      off(); cancelAnimationFrame(raf); io.disconnect();
      document.removeEventListener('visibilitychange', set);
    };
  }, [shots, N]);

  return (
    <figure className="cd9-h-item cd9-b" ref={root} aria-label={label}>
      <div className="cd9-b-deck" aria-hidden="true">
        {shots.map((s, i) => (
          // the ones gone by in front, the ones to come behind
          <div key={s[1]} className="cd9-b-sheet" style={{ zIndex: N - i }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${dir}/${String(i + 1).padStart(2, '0')}.webp`} alt="" width={760} height={760} loading="lazy" draggable={false} />
          </div>
        ))}
      </div>
      <div className="cd9-b-say cd9-h-ink">{children}</div>
      <figcaption className="cd9-b-cap">
        <span key="time" className="cd9-b-time">0:00</span>
        <span key="line" className="cd9-b-line">{shots[0][2]}</span>
      </figcaption>
    </figure>
  );
}
