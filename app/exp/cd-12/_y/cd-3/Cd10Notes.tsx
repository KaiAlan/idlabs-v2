import type { CSSProperties, ReactNode } from 'react';

/* /exp/cd-10's hand-drawn marks (2026-12-13, the user's references: a scribbled "try this" with an arrow, a
   word in the serif underlined by hand). Each stroke draws itself once its
   line is in (cd10-stack.css, [data-in]); reduced motion: there at once. The hand: Nothing You Could Do (OFL). */

const Stroke = ({ d, at = 0 }: { d: string; at?: number }) => <path d={d} pathLength={1} style={{ '--at': at } as CSSProperties} />;

// the word the line turns on: its underline, a slightly different stroke for every other card
const UNDER = ['M2 6.5C30 4.2 68 3 98 3.4C70 4.6 40 6 22 8.6', 'M2 5C34 3.4 70 3.6 98 5.4', 'M3 7C28 3.6 62 2.6 97 4.2C76 5 58 6.2 46 8.4'];
export const Mark = ({ children, n }: { children: ReactNode; n: number }) => (
  <span className="cd10-mark">{children}<svg className="cd10-ink" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><Stroke d={UNDER[n % UNDER.length]} /></svg></span>
);

// the scribble beside a line and its arrow to it; side: which end of the line it stands at
export const Aside = ({ children, side }: { children: ReactNode; side: 'l' | 'r' }) => (
  <span className="cd10-aside" data-side={side} aria-hidden="true">
    <span>{children}</span>
    <svg className="cd10-ink" viewBox="0 0 44 22"><Stroke d="M2 3C10 13 24 18 41 16" /><Stroke d="M33 10.5C36 12.6 38.6 14.4 41 16C38 17.4 35 18.8 32.4 20.6" at={1} /></svg>
  </span>
);
