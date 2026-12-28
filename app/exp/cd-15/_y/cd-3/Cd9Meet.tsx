'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { myTurn, onTurn, tileOf } from './turn';
import './cd9-meet.css';

/* /exp/cd-9 (2026-12-12, the user: a Google Meet in place of "the call with the founder", our creative
   director and the two co-founders in it, the captions on): the line beside it, played out. The creative
   director is speaking, large, the co-founders listening, muted; the live caption comes in a word at a time,
   on one line, holds, and starts again. It runs only while it is on the screen and the tab is showing.
   Cameras off, an initial each, as Meet shows them: give a person a `photo` (a still, or a webcam grab) and it
   fills their tile. Reduced motion: the whole caption, still. */
type Person = { name: string; role?: string; initial: string; tone: string; photo?: string }; // role: after the name on the tile, with a comma (/exp/cd-13)

const WORD = 210, HOLD = 4200, GAP = 900; // ms: a word, the line held whole, and empty before it starts again

const Icon = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 24 24">{children}</svg>;
const MIC = <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></>;
const CONTROLS: { icon: ReactNode; kind?: 'on' | 'end'; more?: boolean }[] = [
  { icon: MIC },
  { icon: <><rect x="3" y="6.5" width="12" height="11" rx="2" /><path d="m15 11 6-3.5v9L15 13" /></> },
  { icon: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M10.5 10.2a2.3 2.3 0 1 0 0 3.6M17 10.2a2.3 2.3 0 1 0 0 3.6" /></>, kind: 'on' },
  { icon: <><rect x="3" y="5" width="18" height="13" rx="2" /><path d="M12 15V9m-2.6 2.4L12 8.8l2.6 2.6" /></>, more: true },
  { icon: <path d="M8 12.5V6.2a1.3 1.3 0 0 1 2.6 0V11V4.6a1.3 1.3 0 0 1 2.6 0V11V5.6a1.3 1.3 0 0 1 2.6 0V12V8.4a1.2 1.2 0 0 1 2.4 0V15a6 6 0 0 1-6 6h-.8a6 6 0 0 1-4.9-2.6L3.9 14a1.4 1.4 0 0 1 2.2-1.6z" />, more: true },
  { icon: <><circle cx="12" cy="5.5" r=".8" /><circle cx="12" cy="12" r=".8" /><circle cx="12" cy="18.5" r=".8" /></>, more: true },
  { icon: <path d="M3.2 14.6c-.8-1.6-.4-3.2 1-4.1 4.6-2.8 11-2.8 15.6 0 1.4.9 1.8 2.5 1 4.1l-.4.7c-.3.5-.9.7-1.4.5l-3-1.1c-.5-.2-.8-.6-.8-1.1v-1.7c-2.1-.7-4.3-.7-6.4 0v1.7c0 .5-.3.9-.8 1.1l-3 1.1c-.5.2-1.1 0-1.4-.5z" />, kind: 'end' },
];

function Tile({ who, speaking }: { who: Person; speaking?: boolean }) {
  return (
    <div className="cd9-g-tile" data-speaking={speaking || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {who.photo ? <img src={who.photo} alt="" draggable={false} loading="lazy" decoding="async" /> : <span className="cd9-g-face" style={{ background: who.tone }}>{who.initial}</span>}
      <span className="cd9-g-mic">{speaking ? <><i /><i /><i /></> : <Icon>{MIC}<path d="M4 4l16 16" /></Icon>}</span>
      <span className="cd9-g-name">{who.name}{who.role && `, ${who.role}`}</span>
    </div>
  );
}

export default function Cd9Meet({ label, people, caption }: { label: string; people: [Person, Person, Person]; caption?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const words = caption ? caption.split(' ') : []; // (/exp/cd-13, 2026-12-19, the user: no caption; the tiles take its room)

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const spans = [...el.querySelectorAll<HTMLElement>('.cd9-g-word')];
    const tile = tileOf(el);
    let n = tile ? spans.length : 0, timer = 0, seen = false; // (in a tile, not its turn: the line said, whole)
    const show = () => spans.forEach((s, i) => s.toggleAttribute('data-off', i >= n));
    // a word, then the next; whole, held; empty, then from the start
    const step = () => {
      n = n >= spans.length ? 0 : n + 1;
      show();
      el.toggleAttribute('data-talk', n > 0 && n < spans.length);
      timer = window.setTimeout(step, n === 0 ? GAP : n === spans.length ? HOLD : WORD);
    };
    const set = () => {
      const run = seen && !document.hidden && myTurn(el);
      if (run && !timer) timer = window.setTimeout(step, GAP);
      if (!run && timer) { clearTimeout(timer); timer = 0; el.removeAttribute('data-talk'); if (tile) { n = spans.length; show(); } }
    };
    show();
    const off = onTurn(el, set);
    const io = new IntersectionObserver(([e]) => { seen = e.intersectionRatio >= 0.35; set(); }, { threshold: [0, 0.35, 0.36] });
    io.observe(el);
    document.addEventListener('visibilitychange', set);
    return () => { off(); clearTimeout(timer); io.disconnect(); document.removeEventListener('visibilitychange', set); };
  }, [caption]);

  const [cd, ...founders] = people;
  return (
    <div className="cd9-h-item cd9-g" ref={root} role="img" aria-label={label}>
      <div className="cd9-g-in" aria-hidden="true">
        <div className="cd9-g-tiles">
          <Tile who={cd} speaking />
          {founders.map((f) => <Tile key={f.name} who={f} />)}
        </div>
        {caption && <div className="cd9-g-cap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {cd.photo ? <img className="cd9-g-face" src={cd.photo} alt="" draggable={false} loading="lazy" decoding="async" /> : <span className="cd9-g-face" style={{ background: cd.tone }}>{cd.initial}</span>}
          <div>
            <p className="cd9-g-who">{cd.name}</p>
            <p className="cd9-g-line">{words.map((w, i) => <span key={i} className="cd9-g-word">{w} </span>)}</p>
          </div>
        </div>}
        <div className="cd9-g-bar">
          <p>11:02 AM<i />Launch call</p>
          <div className="cd9-g-btns">{CONTROLS.map((c, i) => <span key={i} data-kind={c.kind} data-more={c.more || undefined}><Icon>{c.icon}</Icon></span>)}</div>
          <p className="cd9-g-side"><Icon><circle cx="9" cy="8.5" r="3.2" /><path d="M3 19c0-3.3 2.7-5.3 6-5.3s6 2 6 5.3M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.5 14.2c2.1.7 3.5 2.4 3.5 4.8" /></Icon>3</p>
        </div>
      </div>
    </div>
  );
}
