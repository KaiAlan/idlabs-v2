'use client';

import { useRef, type CSSProperties } from 'react';
import { useLoop } from './useLoop';

/* /exp/cd-14-launch-grids (2026-12-23, the user: the first tile the very first thing of the process; the calendar and the
   written brief before it didn't look professional): day one, on the phone. 9:58 on the lock screen, the kickoff's reminder
   comes in; at 10:00 the founder calls, and it is answered (the next tile is that call). The day is eight weeks before the
   launch's own date. One big thing at a time, to read in a tile. At rest (no motion): the founder calling. */
export type Brief = {
  /** the day the launch went out (its X post) */
  launch: string;
  /** the phone's wallpaper, the launch's own colours: its top, its middle, its foot */
  wall: [string, string, string];
  /** the founder's face in their photo: its middle, across and down (0 to 1), and the photo's height in avatars */
  face: [x: number, y: number, zoom: number];
};

const LOOP = 11, RING = 4.6, YES = 8.6;
const AV = 164; // the avatar, px (launch-grids.css .lk-face)

export default function Kickoff({ brand, who, photo, mark, brief }: { brand: string; who: string; photo: string; mark?: string; brief: Brief }) {
  const root = useRef<HTMLDivElement>(null);
  const day = new Date(new Date(`${brief.launch}T00:00:00Z`).getTime() - 56 * 864e5) // (eight weeks: the same weekday, never a weekend)
    .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
  const [x, y, zoom] = brief.face, h = AV * zoom, w = (h * 16) / 9;

  useLoop(root, LOOP, (q, play) => {
    const swap = (s: string, from: number, to: number) => q(s).forEach((el) => play(el, [[0, { opacity: from ? 0 : 1 }], ...(from ? [[from, { opacity: 0 }], [from + 0.35, { opacity: 1 }]] as [number, { opacity: number }][] : []), [to, { opacity: 1 }], [to + 0.35, { opacity: 0 }], [LOOP, { opacity: 0 }]]));
    swap('.lk-lock', 0, RING);
    swap('.lk-t0', 0, 3.4);
    q('.lk-t1').forEach((el) => play(el, [[0, { opacity: 0 }], [3.4, { opacity: 0 }], [3.75, { opacity: 1 }], [LOOP, { opacity: 1 }]]));
    q('.lk-note').forEach((el) => play(el, [[0, { opacity: 0, transform: 'translateY(-30px) scale(0.94)' }], [1, { opacity: 0, transform: 'translateY(-30px) scale(0.94)' }], [1.6, { opacity: 1, transform: 'none' }], [LOOP, { opacity: 1, transform: 'none' }]]));
    swap('.lk-call', RING, LOOP - 0.5);
    q('.lk-wave').forEach((el, i) => play(el, [[0, { opacity: 0, transform: 'scale(1)' }], ...[0, 1.3, 2.6].flatMap((t): [number, { opacity: number; transform: string }][] => {
      const at = RING + 0.3 + t + i * 0.3;
      return [[at, { opacity: 0.5, transform: 'scale(1)' }], [at + 0.95, { opacity: 0, transform: `scale(${1.32 + i * 0.16})` }], [at + 0.96, { opacity: 0, transform: 'scale(1)' }]];
    }), [LOOP, { opacity: 0, transform: 'scale(1)' }]]));
    // answered: the green button pressed, the other one gone, the line under the name says so
    q('.lk-yes').forEach((el) => play(el, [[0, { transform: 'none' }], [YES - 0.2, { transform: 'none' }], [YES, { transform: 'scale(0.84)' }], [YES + 0.3, { transform: 'none' }], [LOOP, { transform: 'none' }]]));
    q('.lk-no').forEach((el) => play(el, [[0, { opacity: 1 }], [YES, { opacity: 1 }], [YES + 0.3, { opacity: 0 }], [LOOP, { opacity: 0 }]]));
    q('.lk-s0').forEach((el) => play(el, [[0, { opacity: 1 }], [YES, { opacity: 1 }], [YES + 0.25, { opacity: 0 }], [LOOP, { opacity: 0 }]]));
    q('.lk-s1').forEach((el) => play(el, [[0, { opacity: 0 }], [YES + 0.1, { opacity: 0 }], [YES + 0.35, { opacity: 1 }], [LOOP, { opacity: 1 }]]));
  });

  return (
    <div className="lk" ref={root} role="img" aria-label={`Day one, ${day}: a phone shows the ${brand} kickoff at 10:00, then ${who} calls`}
      style={{ '--w0': brief.wall[0], '--w1': brief.wall[1], '--w2': brief.wall[2] } as CSSProperties}>
      <div className="lk-phone"><div className="lk-screen">
        <i className="lk-isle" />
        <div className="lk-lock">
          <p className="lk-date">{day}</p>
          <p className="lk-clock"><span className="lk-t0">9:58</span><span className="lk-t1">10:00</span></p>
          <div className="lk-note">
            {mark ? <img src={mark} alt="" /> : <b>{brand[0]}</b>}
            <p>{brand} kickoff<span>{who}, 10:00</span></p>
          </div>
        </div>
        <div className="lk-call">
          <div className="lk-face">
            <i className="lk-wave" /><i className="lk-wave" />
            <span style={{ backgroundImage: `url("${photo}")`, backgroundSize: `${w}px ${h}px`, backgroundPosition: `${AV / 2 - x * w}px ${AV / 2 - y * h}px` }} />
          </div>
          <p className="lk-who">{who}</p>
          <p className="lk-sub"><span className="lk-s0">{brand} kickoff</span><span className="lk-s1">Connecting</span></p>
          <div className="lk-keys">
            <span className="lk-no"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></span>
            <span className="lk-yes"><svg viewBox="0 0 24 24"><rect x="2.5" y="6.5" width="12.5" height="11" rx="3" /><path d="M17 10.8l4.5-2.9v8.2L17 13.2z" /></svg></span>
          </div>
        </div>
      </div></div>
    </div>
  );
}
