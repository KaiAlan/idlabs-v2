'use client';

import { useRef } from 'react';
import { useLoop, type Step } from './useLoop';

/* /exp/cd-14-launch-grids (2026-12-23, the user: the first tile the very first thing of the process, not the film): day one.
   The kickoff goes on the calendar, eight weeks before the launch's own date; the calendar moves aside for the brief, the
   launch's facts as its post has them, and under them, by hand, the one question the launch had to answer. At rest (no
   motion, or off screen) the finished page. */
export type Brief = {
  /** the day the launch went out (its X post) */
  launch: string;
  facts: [string, string, string];
  /** the question, in the hand's lines */
  ask: string[];
};

const DAY = 864e5, MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const LOOP = 13;

export default function Kickoff({ brand, who, mark, brief }: { brand: string; who: string; mark?: string; brief: Brief }) {
  const root = useRef<HTMLDivElement>(null);
  const out = new Date(`${brief.launch}T00:00:00Z`);
  const first = new Date(out.getTime() - 56 * DAY); // (eight weeks: the same weekday, never a weekend)
  const y = first.getUTCFullYear(), m = first.getUTCMonth(), day = first.getUTCDate();
  const lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const at = lead + day - 1, row = Math.floor(at / 7); // its cell; the event is written under it, over it low on the page

  useLoop(root, LOOP, (q, play) => {
    const show = (el: Element, t: number, from: Step) => play(el, [[0, { opacity: 0, ...from }], [t, { opacity: 0, ...from }], [t + 0.5, { opacity: 1, transform: 'none' }], [LOOP - 0.5, { opacity: 1, transform: 'none' }], [LOOP, { opacity: 0, transform: 'none' }]]);
    const draw = (el: Element, t: number, d: number) => play(el, [[0, { strokeDashoffset: 1, opacity: 0 }], [t, { strokeDashoffset: 1, opacity: 0 }], [t + 0.01, { strokeDashoffset: 1, opacity: 1 }], [t + d, { strokeDashoffset: 0, opacity: 1 }], [LOOP - 0.5, { strokeDashoffset: 0, opacity: 1 }], [LOOP, { strokeDashoffset: 0, opacity: 0 }]]);
    // the calendar alone and large, then aside
    q('.lk-cal').forEach((el) => play(el, [[0, { transform: 'translate(268px, 8px) scale(1.12)' }], [3.4, { transform: 'translate(268px, 8px) scale(1.12)' }], [4.3, { transform: 'none' }], [LOOP, { transform: 'none' }]]));
    q('.lk-ring path').forEach((el) => draw(el, 0.8, 0.7));
    q('.lk-chip').forEach((el) => show(el, 1.7, { transform: 'translateY(8px) scale(0.96)' }));
    q('.lk-brief').forEach((el) => show(el, 3.7, { transform: 'translateX(60px)' }));
    q('.lk-fact').forEach((el, i) => show(el, 4.5 + i * 0.35, { transform: 'translateY(8px)' }));
    q('.lk-ask span').forEach((el, i) => play(el, [[0, { clipPath: 'inset(-20% 100% -20% 0)' }], [6 + i * 0.9, { clipPath: 'inset(-20% 100% -20% 0)' }], [6.8 + i * 0.9, { clipPath: 'inset(-20% -5% -20% 0)' }], [LOOP, { clipPath: 'inset(-20% -5% -20% 0)' }]]));
    q('.lk-line path').forEach((el) => draw(el, 6.1 + brief.ask.length * 0.9, 0.5));
  });

  return (
    <div className="lk" ref={root} role="img" aria-label={`Day one: the kickoff with ${who} on ${day} ${MONTHS[m]}, and the ${brand} brief. The question: ${brief.ask.join(' ')}`}>
      <div className="lk-cal">
        <p className="lk-month">{MONTHS[m]} <span>{y}</span></p>
        <div className="lk-days">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <i key={i}>{d}</i>)}
          {Array.from({ length: 42 }, (_, i) => <span key={i} data-off={i < lead || i >= lead + count || i % 7 > 4 ? '' : undefined}>{i >= lead && i < lead + count ? i - lead + 1 : ''}</span>)}
          <svg className="lk-ring" viewBox="0 0 60 50" style={{ left: `${((at % 7) + 0.5) * (100 / 7)}%`, top: 34 + (row + 0.5) * 50 }} aria-hidden="true"><path pathLength={1} d="M44 8C30 1 9 6 6 22c-3 15 13 23 28 21 15-2 24-13 20-25C51 8 38 4 24 6" /></svg>
        </div>
        <p className="lk-chip" style={{ top: 109 + (row < 4 ? (row + 1) * 50 + 8 : row * 50 - 82) }}>{mark ? <img src={mark} alt="" /> : <b>{brand[0]}</b>}<span>{brand} kickoff<em>with {who}, 10:00</em></span></p>
      </div>
      <div className="lk-brief">
        <p className="lk-h">{brand}, the brief<span>Launch: {out.getUTCDate()} {MONTHS[out.getUTCMonth()].slice(0, 3)}</span></p>
        {brief.facts.map((t) => <p key={t} className="lk-fact">{t}</p>)}
        <p className="lk-ask">{brief.ask.map((t) => <span key={t}>{t}</span>)}</p>
        <svg className="lk-line" viewBox="0 0 300 14" aria-hidden="true"><path pathLength={1} d="M3 8C70 3 150 4 297 6C210 7 140 8 96 12" /></svg>
      </div>
    </div>
  );
}
