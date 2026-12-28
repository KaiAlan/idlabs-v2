'use client';

import { useRef, type CSSProperties } from 'react';
import type { Shot } from '../cd-3/Cd9Board';
import { useLoop } from './useLoop';

/* /exp/cd-14-launch-grids (2026-12-23, the user: "like the Wispr Flow has a timeline based storyboard, something like that"):
   the launch's storyboard on one page, after careers/cd/wispr-storyboard: its beats hung over a dashed time axis, what is
   said above it and why below, the three acts under them. The camera follows the beats as they are pinned,
   then pulls back to the whole page. At rest the whole page. Pictures: line/NN.webp (bake-cd14-grid.py, part `line`). */
export type Line = {
  /** ten of the eighteen sheets, by number (from 1) */
  pick: number[];
  /** the three acts: a name and the beat (of the ten, from 0) it starts on */
  acts: [string, number][];
  /** the plan in two lines */
  why: string;
};

const X = 34, GAP = 99, LOOP = 15, PIN = 0.82; // (px on the 1056 page; seconds; a beat's turn)
const PIC = [[46, 138], [2, 128], [78, 122], [18, 146], [92, 116], [6, 138], [70, 126], [0, 142], [84, 120], [26, 117]]; // each picture's own: how far down it hangs, how wide
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function Timeline({ brand, line, shots, dir }: { brand: string; line: Line; shots: Shot[]; dir: string }) {
  const root = useRef<HTMLDivElement>(null);
  const beats = line.pick.map((n) => ({ n, s: shots[n - 1] }));

  useLoop(root, LOOP, (q, play) => {
    const Z = 1.7, cam = (i: number) => `translate(${Math.min(0, Math.max(1056 - 1056 * Z, 640 - (X + i * GAP + 50) * Z))}px, -61px) scale(${Z})`;
    const last = 0.6 + 10 * PIN;
    q('.lt-page').forEach((el) => play(el, [[0, { transform: cam(0) }], ...beats.map((_, i) => [0.6 + i * PIN, { transform: cam(i) }] as [number, { transform: string }]), [last, { transform: cam(9) }], [last + 1.3, { transform: 'none' }], [LOOP, { transform: 'none' }]]));
    q('.lt-beat').forEach((el, i) => {
      const t = 0.2 + i * PIN, hid = { opacity: 0 }, on = { opacity: 1 };
      play(el, [[0, hid], [t, hid], [t + 0.4, on], [LOOP - 0.4, on], [LOOP, hid]]);
      play(el.querySelector('img')!, [[0, { transform: 'translateY(-14px)' }], [t, { transform: 'translateY(-14px)' }], [t + 0.5, { transform: 'none' }], [LOOP, { transform: 'none' }]]);
    });
    q('.lt-stem').forEach((el, i) => { const t = 0.2 + i * PIN; play(el, [[0, { opacity: 0 }], [t, { opacity: 0 }], [t + 0.4, { opacity: 1 }], [LOOP - 0.4, { opacity: 1 }], [LOOP, { opacity: 0 }]]); });
    q('.lt-act, .lt-why').forEach((el, i) => play(el, [[0, { opacity: 0 }], [last + 0.7 + i * 0.25, { opacity: 0 }], [last + 1.2 + i * 0.25, { opacity: 1 }], [LOOP - 0.4, { opacity: 1 }], [LOOP, { opacity: 0 }]]));
  });

  return (
    <div className="lt" ref={root} role="img" aria-label={`The ${brand} launch on a timeline: ${beats.map((b) => `${clock(b.s[0])} ${b.s[1]}`).join(', ')}`}>
      <div className="lt-page">
        <p className="lt-h">{brand}, launch storyboard</p>
        <div className="lt-axis" />
        {/* (the lines first, so they pass behind the pictures) */}
        {beats.map(({ n }, i) => <i key={n} className="lt-stem" style={{ left: X + i * GAP, top: 36 + PIC[i][0] + PIC[i][1] * 0.5625 }} />)}
        {beats.map(({ n, s }, i) => (
          <div key={n} className="lt-beat" style={{ left: X + i * GAP, '--up': `${PIC[i][0]}px`, '--w': `${PIC[i][1]}px` } as CSSProperties}>
            <img src={`${dir}line/${String(n).padStart(2, '0')}.webp`} alt="" loading="lazy" />
            <p className="lt-say"><b>{clock(s[0])}</b>{s[1]}</p>
            <i className="lt-tick" />
            <p className="lt-note">{s[2]}</p>
          </div>
        ))}
        {line.acts.map(([name, from], i) => {
          const to = line.acts[i + 1]?.[1] ?? 10;
          return <p key={name} className="lt-act" style={{ left: X + from * GAP, width: (to - from) * GAP - 16 }}>{name}</p>;
        })}
        <p className="lt-why">{line.why}</p>
      </div>
    </div>
  );
}
