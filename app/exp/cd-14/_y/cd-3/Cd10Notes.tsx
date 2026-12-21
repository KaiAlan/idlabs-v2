import type { CSSProperties, ReactNode } from 'react';

/* /exp/cd-10's hand-drawn marks (2026-12-13, the user's references: a scribbled "try this" with an arrow, a
   word in the serif underlined by hand). Each stroke draws itself once its
   line is in (cd10-stack.css, [data-in]); reduced motion: there at once. The hand: Nothing You Could Do (OFL). */

const Stroke = ({ d, at = 0 }: { d: string; at?: number }) => <path d={d} pathLength={1} style={{ '--at': at } as CSSProperties} />;

// the word the line turns on: its underline, a slightly different stroke for every other card
/* (/exp/cd-14, 2026-12-21, the user: the underlines broke into pieces; one whole line under the words) one stroke each, no
   doubling back; drawn by a wipe from the left (cd10-stack.css), not by a dash: on a stretched underline Chrome got the
   dash's length wrong and left gaps along the long ones */
const UNDER = ['M2 6C34 4.4 68 3.8 98 4.6', 'M2 5C34 3.4 70 3.6 98 5.4', 'M2 5.4C30 3.8 66 3.4 98 4.4'];
export const Mark = ({ children, n }: { children: ReactNode; n: number }) => (
  <span className="cd10-mark">{children}<svg className="cd10-ink" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><Stroke d={UNDER[n % UNDER.length]} /></svg></span>
);
// (/exp/cd-14, 2026-12-21, the user: circle "Charlie Puth" and "Messi") a loose loop round the words by hand, its end running
// a little past its start; drawn round in one sweep (cd10-stack.css .cd10-ring)
const RING = ['M14 33C2 26 3 10 26 5C52 0 92 3 97 17C101 31 72 38 46 37C22 36 5 31 9 15C11 9 16 6 22 5', 'M86 34C98 27 98 9 72 5C46 1 8 3 3 18C0 31 28 38 54 37C78 36 95 30 91 14C89 9 84 6 78 5'];
export const Ring = ({ children, n }: { children: ReactNode; n: number }) => (
  <span className="cd10-mark cd10-ring">{children}<svg className="cd10-ink" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><Stroke d={RING[n % RING.length]} /></svg></span>
);

// the scribble beside a line and its arrow to it; side: which end of the line it stands at
export const Aside = ({ children, side }: { children: ReactNode; side: 'l' | 'r' }) => (
  <span className="cd10-aside" data-side={side} aria-hidden="true">
    <span>{children}</span>
    <svg className="cd10-ink" viewBox="0 0 44 22"><Stroke d="M2 3C10 13 24 18 41 16" /><Stroke d="M33 10.5C36 12.6 38.6 14.4 41 16C38 17.4 35 18.8 32.4 20.6" at={1} /></svg>
  </span>
);
