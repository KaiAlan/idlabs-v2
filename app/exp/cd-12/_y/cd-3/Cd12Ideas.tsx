'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import './cd12-ideas.css';

/* /exp/cd-12 (2026-12-15, the user: the cutting mat's pieces looked bad): the first card, "You're rejecting
   400+ ideas", as three things instead: the ideation in Figma (as the laptop's, Cd9Mac), the creative director
   at work in two vertical phone shots (public/assets/cd12), and the ideas written out by hand. Laid down as the
   line comes in; as it gets there the ideas are cut, on the board and on the page, one after another, and the
   one that stays is circled. Told where the line is by the stack's 'cd9-strip' event (c: in screens from the
   middle), as the rejects were. Reduced motion: all of it laid down and marked. */

const SHOW = 0.36, CUT = 0.1;

// the board: the ideas as cards, the kept one last in the marking
const BOARD: { t: string; n?: string; kept?: boolean }[] = [
  { t: 'Open on the logo', n: 'Four seconds gone' },
  { t: '“Meet your new AI teammate”', n: 'There are fifty' },
  { t: 'Founder at a desk, talking', n: 'We’ve all been on that call' },
  { t: 'Show all 14 features', n: 'The aha is in the 9th' },
  { t: 'Two people, one laptop, smiling', n: 'Scrolled past it' },
  { t: 'A number on a slide' },
  { t: 'The prospect’s face on sales call 3', n: 'This is the aha', kept: true },
  { t: 'Only the full video' },
];
const ORDER = [0, 3, 1, 5, 2, 4, 7, 6]; // the order they're marked in (the kept one last)

// the page: written fast, struck out after the board
const PAGE: { t: string; kept?: boolean }[] = [
  { t: 'open on logo?' },
  { t: '14 features in 30s' },
  { t: 'founder @ desk' },
  { t: 'the "future of work"' },
  { t: 'sales call 3 -> his face', kept: true },
];

const CROSS = ['M8 12C34 36 62 60 93 88', 'M91 10C64 34 36 62 9 90'];
const RING = 'M58 5C24 1 3 22 4 51c1 30 24 46 51 44 27-2 43-21 41-47C94 21 73 4 43 8';

/* eslint-disable @next/next/no-img-element */
export default function Cd12Ideas() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const set = (inn: boolean, cut: boolean) => { el.toggleAttribute('data-in', inn); el.toggleAttribute('data-cut', cut); };
    if (still) { set(true, true); el.dataset.still = ''; return; }
    const move = (e: Event) => {
      const { c } = (e as CustomEvent<{ c: number }>).detail;
      set(c <= SHOW, c <= CUT);
    };
    el.addEventListener('cd9-strip', move);
    return () => el.removeEventListener('cd9-strip', move);
  }, []);

  return (
    <div className="cd12-i" ref={root} role="img"
      aria-label="Ideas being cut: a Figma board of launch hooks crossed out, the creative director drawing at a table, and a handwritten list struck through, one idea circled">
      {/* 1. Figma */}
      <div className="cd12-i-fig cd12-i-piece" style={{ '--n': 0 } as CSSProperties}>
        <div className="cd12-i-bar">
          <i className="cd12-i-dots"><b /><b /><b /></i>
          <span className="cd12-i-tab">Wispr Flow — Launch</span>
          <span className="cd12-i-tab is-on">Hooks, round 3</span>
        </div>
        <div className="cd12-i-canvas">
          <div className="cd12-i-file">
            <svg viewBox="0 0 38 57" aria-hidden="true"><path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1abcfe" /><path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0acf83" /><path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#ff7262" /><path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#f24e1e" /><path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#a259ff" /></svg>
            Hooks, round 3
          </div>
          <div className="cd12-i-share"><i style={{ background: '#9747ff' }}>R</i><i style={{ background: '#0d99ff' }}>K</i><b>Share</b></div>
          <p className="cd12-i-sec">Section · 48 of 412</p>
          <div className="cd12-i-grid">
            {BOARD.map((b, k) => (
              <div key={k} className={`cd12-i-card${b.kept ? ' is-kept' : ''}`} style={{ '--m': ORDER.indexOf(k), '--n': k } as CSSProperties}>
                <small>{String(41 + k).padStart(3, '0')}</small>
                <p>{b.t}</p>
                {b.n && <em>{b.n}</em>}
                <svg className="cd12-i-mark" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {(b.kept ? [RING] : CROSS).map((d, j) => <path key={j} d={d} pathLength={1} style={{ '--j': j } as CSSProperties} />)}
                </svg>
              </div>
            ))}
          </div>
          {/* two of the team on the board */}
          <span className="cd12-i-cursor is-a"><svg viewBox="0 0 12 16"><path d="M1 1v12.5l3.4-3.2 2.4 5 2-1-2.3-4.8H11z" /></svg><b>Ruchir</b></span>
          <span className="cd12-i-cursor is-b"><svg viewBox="0 0 12 16"><path d="M1 1v12.5l3.4-3.2 2.4 5 2-1-2.3-4.8H11z" /></svg><b>Kai</b></span>
          <div className="cd12-i-tools"><i className="is-on" /><i /><i /><i /><i /></div>
        </div>
      </div>

      {/* 2. the creative director at work, two phone shots */}
      <img className="cd12-i-shot is-a cd12-i-piece" style={{ '--n': 1 } as CSSProperties} src="/assets/cd12/cd-drafting.webp" alt="" loading="lazy" draggable={false} />
      <img className="cd12-i-shot is-b cd12-i-piece" style={{ '--n': 2 } as CSSProperties} src="/assets/cd12/cd-table.webp" alt="" loading="lazy" draggable={false} />

      {/* 3. the ideas written */}
      <div className="cd12-i-page cd12-i-piece" style={{ '--n': 3 } as CSSProperties}>
        <p className="cd12-i-head">hooks — thurs</p>
        <ol>
          {PAGE.map((p, k) => (
            <li key={k} className={p.kept ? 'is-kept' : undefined} style={{ '--m': k } as CSSProperties}>
              <span>{p.t}</span>
              {p.kept && <svg className="cd12-i-mark" viewBox="0 0 100 100" preserveAspectRatio="none"><path d={RING} pathLength={1} /></svg>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
