'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import './cd12-ideas.css';

/* /exp/cd-12 (2026-12-15, the user: the cutting mat's pieces looked bad): the first card, "You're rejecting
   400+ ideas". Then (the user's layout and a moodboard for reference): black, a Figma screen in the middle,
   no cursors; the creative director at work in two shots over its edges, a tall one at the left, a 4:5 one
   at the bottom right (public/assets/cd12). On the screen, the ideas as a working board, hand-annotated:
   a handwritten title, a collage of references with notes and arrows, a row of thumbnails crossed out with a
   pencil, the kept one big and circled, two sticky notes pointing at it, the questions at the foot.
   Laid down as the line comes in; as it gets there the pencil crosses the rejects and circles the keeper.
   Told where the line is by the stack's 'cd9-strip' event (c: in screens from the middle). Reduced motion:
   all of it there and marked. The board is 1000 x 500 of its own units (--b). */

const SHOW = 0.36, CUT = 0.1;
const CD = '/assets/cd/', LF = '/assets/launches/frames/';

/* eslint-disable @next/next/no-img-element */
// a piece of the board, placed in board units, laid down in turn (--n)
const At = ({ x, y, w, h, n, r = 0, className = '', children }: { x: number; y: number; w: number; h: number; n: number; r?: number; className?: string; children: ReactNode }) => (
  <div className={`cd12-i-at ${className}`} style={{ '--x': x, '--y': y, '--w': w, '--n': n, '--r': `${r}deg` } as CSSProperties}>{children}</div>
);
const Pic = ({ src }: { src: string }) => <img src={src} alt="" loading="lazy" draggable={false} />;

// the rejected thumbnails: a reference frame each, a title under it as a player's
const REJECTS: [string, string][] = [
  [`${CD}wispr-opening.jpg`, 'Founder at a desk, talking'],
  [`${LF}gamma-100m-arr-announcement-3.webp`, 'Open on the logo'],
  [`${LF}polyai-product-demo-2.webp`, 'Show all 14 features'],
  [`${CD}matic-studio.jpg`, 'Two people, one laptop'],
  [`${LF}matic-robots-launch-4.webp`, 'Meet your AI teammate'],
  [`${LF}cartesia-fundraise-model-launch-2.webp`, 'A number on a slide'],
];

// the toolbar's tools: move, frame, shape, pen, text, comment
const TOOLS = [
  'M4 2.5v10l3-3 2 4.5 1.6-.7-2-4.4H13z',
  'M5 2v12M11 2v12M2 5h12M2 11h12',
  'M3 3h10v10H3z',
  'M8 2 4 9l4 5 4-5zM8 2v6',
  'M3 3.5h10M8 3.5V13',
  'M3 3h10v7H7l-3 3v-3H3z',
];

export default function Cd12Ideas() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const set = (inn: boolean, cut: boolean) => { el.toggleAttribute('data-in', inn); el.toggleAttribute('data-cut', cut); };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.dataset.still = ''; set(true, true); return; }
    const move = (e: Event) => { const { c } = (e as CustomEvent<{ c: number }>).detail; set(c <= SHOW, c <= CUT); };
    el.addEventListener('cd9-strip', move);
    return () => el.removeEventListener('cd9-strip', move);
  }, []);

  return (
    <div className="cd12-i" ref={root} role="img"
      aria-label="A Figma board of launch ideas, hand-annotated: references, four thumbnails crossed out, one idea circled; around it, the creative director drawing at a table">
      {/* the Figma screen */}
      <div className="cd12-i-fig cd12-i-piece" style={{ '--n': 0 } as CSSProperties}>
        {/* the toolbar: the window's dots, the tools (move on), the file, who's in it, share, zoom */}
        <div className="cd12-i-bar">
          <i className="cd12-i-dots"><b /><b /><b /></i>
          <span className="cd12-i-tools">
            {TOOLS.map((d, k) => <svg key={k} className={k === 0 ? 'is-on' : ''} viewBox="0 0 16 16" aria-hidden="true"><path d={d} /></svg>)}
          </span>
          <span className="cd12-i-file"><span>Wispr Flow — Launch /</span> Hooks, round 3</span>
          <span className="cd12-i-who"><b style={{ '--c': '#f24e1e' } as CSSProperties}>A</b><b style={{ '--c': '#a259ff' } as CSSProperties}>J</b><b style={{ '--c': '#14ae5c' } as CSSProperties}>M</b></span>
          <span className="cd12-i-share">Share</span>
          <span className="cd12-i-zoom">42%</span>
        </div>

        {/* the layers, the board's frame selected */}
        <div className="cd12-i-side is-layers">
          <p className="cd12-i-head">Layers</p>
          <ul>
            <li className="is-on"><i>#</i>Hooks, round 3</li>
            {['The founder’s story', 'Rejects', 'Sales call 3', 'Stickies', 'Questions'].map((t) => <li key={t} className="is-in"><i>▢</i>{t}</li>)}
            {['Hooks, round 2', 'Hooks, round 1', 'Storyboard v2', 'Moodboard'].map((t) => <li key={t}><i>#</i>{t}</li>)}
          </ul>
        </div>

        <div className="cd12-i-canvas">
          <div className="cd12-i-sel">
            <span className="cd12-i-name">Hooks, round 3</span>
        <div className="cd12-i-board">
          <p className="cd12-i-title">Exploring hooks : <em>Wispr Flow</em></p>

          {/* 2026-12-15 (the user: the board "needs to be better"): two halves, plain to read. At the left the
              hooks we'd seen before, six as a player's thumbnails, each crossed; the look under them. At the
              right the one kept, big and circled, its sticky note on its corner, the questions under it. */}
          <p className="cd12-i-hand is-head" style={{ '--x': 40, '--y': 62 } as CSSProperties}>Seen it.</p>
          <p className="cd12-i-hand is-grey" style={{ '--x': 136, '--y': 72, '--w': 200 } as CSSProperties}>no, no, no…</p>
          {REJECTS.map(([src, t], k) => (
            <At key={t} x={40 + (k % 3) * 150} y={104 + Math.floor(k / 3) * 132} w={136} h={112} n={1 + k} className="cd12-i-thumb">
              <Pic src={src} /><span>{t}</span>
            </At>
          ))}

          {/* the look */}
          <p className="cd12-i-hand is-small" style={{ '--x': 40, '--y': 384, '--w': 190 } as CSSProperties}>Greys, blacks, one warm light.<br /><u>Keep it minimal</u></p>
          <span className="cd12-i-swatch" style={{ '--x': 40, '--y': 438, '--c': '#1b1b1b' } as CSSProperties} />
          <span className="cd12-i-swatch" style={{ '--x': 72, '--y': 438, '--c': '#8a8a86' } as CSSProperties} />
          <span className="cd12-i-swatch" style={{ '--x': 104, '--y': 438, '--c': '#e0873a' } as CSSProperties} />
          <p className="cd12-i-hand is-caps is-box" style={{ '--x': 262, '--y': 392, '--w': 150 } as CSSProperties}>No logo till 0:22</p>

          {/* the keeper */}
          <p className="cd12-i-hand is-head" style={{ '--x': 510, '--y': 62 } as CSSProperties}>The one.</p>
          <At x={510} y={112} w={370} h={208} n={8} className="cd12-i-keep">
            <Pic src={`${CD}playerzero-rally.jpg`} />
            <p>Sales call 3 — the prospect&rsquo;s face when it clicks</p>
          </At>
          <p className="cd12-i-meta" style={{ '--x': 510, '--y': 362 } as CSSProperties}>The aha, on camera · 0:00 – 0:03</p>
          <At x={866} y={238} w={118} h={122} n={9} r={7} className="cd12-i-sticky is-back"><p>Hook → sales call 3</p></At>
          <At x={858} y={230} w={118} h={122} n={10} r={-3} className="cd12-i-sticky"><p>Hook → sales call 3</p><ul><li>Open on his face</li><li>Demo link in tweet 1</li><li>Logo on the drop</li></ul></At>

          <ul className="cd12-i-asks">
            <li>is this the aha?</li>
            <li>would we stop scrolling for it?</li>
            <li>what does it feel like in 3 seconds?</li>
          </ul>

          {/* the pencil */}
          <svg className="cd12-i-pencil" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <path className="is-note" d="M40 96c34-3 66-4 92-1" pathLength={1} />
            {/* crossing out the rejects */}
            {REJECTS.map((_, k) => {
              const x = 40 + (k % 3) * 150, y = 104 + Math.floor(k / 3) * 132;
              return (
                <g key={k} style={{ '--m': k } as CSSProperties}>
                  <path className="is-cut" d={`M${x + 12} ${y + 10}C${x + 44} ${y + 30} ${x + 88} ${y + 56} ${x + 124} ${y + 72}`} pathLength={1} />
                  <path className="is-cut is-2" d={`M${x + 122} ${y + 8}C${x + 92} ${y + 30} ${x + 46} ${y + 56} ${x + 14} ${y + 74}`} pathLength={1} />
                </g>
              );
            })}
            {/* the keeper circled */}
            <path className="is-keep" d="M530 101c110-8 228-7 360 2 8 72 7 146-2 222-122 7-246 6-372-2-7-74-6-148 3-220 40-3 86-4 136-3" pathLength={1} />
            <path className="is-note" d="M510 96c32-3 62-4 88-1" pathLength={1} />
          </svg>
        </div>
            <i className="cd12-i-h is-tl" /><i className="cd12-i-h is-tr" /><i className="cd12-i-h is-bl" /><i className="cd12-i-h is-br" />
            <span className="cd12-i-size">1920 × 960</span>
          </div>
        </div>

        {/* the design panel, for the frame */}
        <div className="cd12-i-side is-props">
          <p className="cd12-i-tabs"><span className="is-on">Design</span><span>Prototype</span></p>
          <p className="cd12-i-head">Frame</p>
          <p className="cd12-i-row"><span><i>X</i>0</span><span><i>Y</i>0</span></p>
          <p className="cd12-i-row"><span><i>W</i>1920</span><span><i>H</i>960</span></p>
          <p className="cd12-i-head">Fill</p>
          <p className="cd12-i-row"><span className="is-fill"><b />FBFBF9</span><span>100%</span></p>
          <p className="cd12-i-head">Stroke <em>+</em></p>
          <p className="cd12-i-head">Effects <em>+</em></p>
          <p className="cd12-i-head">Export <em>+</em></p>
        </div>
      </div>

      {/* the creative director at work */}
      <img className="cd12-i-shot is-a cd12-i-piece" style={{ '--n': 1 } as CSSProperties} src="/assets/cd12/cd-drafting.webp" alt="" loading="lazy" draggable={false} />
      <img className="cd12-i-shot is-b cd12-i-piece" style={{ '--n': 2 } as CSSProperties} src="/assets/cd12/cd-table.webp" alt="" loading="lazy" draggable={false} />
    </div>
  );
}
