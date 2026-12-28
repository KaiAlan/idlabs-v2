'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import './cd12-ideas.css';
import { lineInk, startNotes, type Note } from './cd14-notes';

/* /exp/cd-12 (2026-12-15, the user: the cutting mat's pieces looked bad): the first card, "You're rejecting
   400+ ideas". Then (the user's layout and a moodboard for reference): black, a Figma screen in the middle,
   no cursors; the creative director at work in two shots over its edges, a tall one at the left, a 4:5 one
   at the bottom right (public/assets/cd12). On the screen, the ideas as a working board, hand-annotated:
   a handwritten title, a collage of references with notes and arrows, a row of thumbnails crossed out with a
   pencil, the kept one big and circled, two sticky notes pointing at it, the questions at the foot.
   Laid down as the line comes in; as it gets there the pencil crosses the rejects and circles the keeper.
   Told where the line is by the stack's 'cd9-strip' event (c: in screens from the middle). Reduced motion:
   all of it there and marked. The board is 1000 x 600 of its own units (--b), the canvas's whole room (the user: full screen within Figma). */

const SHOW = 0.36, CUT = 0.1;
// (/exp/cd-13) the three beats' least spacing: the wall filled before it is cut, cut before the four are kept
const FILL_MS = 1000, CUT_MS = 1000, KEPT = 4; // (2026-12-21, the user: it seemed stuck before it played out: 1.5s each to 1s)

/* /exp/cd-13 (2026-12-19, the user: "make something around this", their reference three FigJam boards, every idea in
   sections, most crossed, a few kept and wired to one result; "but better"): one board, the three beats played in place.
   The wall fills with sticky notes in sixteen sections (the counter running up to 412); as the line gets there every
   idea but four goes grey, from the edges in, the dead sections' names struck through (the counter running down);
   then the four turn green, lift, and are wired to the question in the middle, which opens into the card the launch
   is built around. The board is 1000 x 600 of its own units (--b), the canvas's whole room (the user: full screen within Figma); a note 20, a step 24. */
type Sec = { t: string; c: string; x: number; y: number; cols: number; rows: number; keep?: [number, number] /* [note, its number] */ };
const SECS: Sec[] = [
  { t: 'Product features', c: '#f6df92', x: 22, y: 58, cols: 7, rows: 6, keep: [13, 2] },
  { t: 'Viral content and stunts', c: '#f5c3d8', x: 22, y: 238, cols: 7, rows: 3 },
  { t: 'Accessibility impact', c: '#bfeae4', x: 22, y: 346, cols: 7, rows: 3 },
  { t: 'The big picture', c: '#e3e3df', x: 22, y: 454, cols: 7, rows: 4 },
  { t: 'Famous users', c: '#d8c9f3', x: 214, y: 58, cols: 5, rows: 4 },
  { t: 'Founder credibility', c: '#f8cfab', x: 214, y: 190, cols: 5, rows: 3 },
  { t: 'Languages', c: '#bedcf5', x: 214, y: 298, cols: 5, rows: 4, keep: [4, 4] },
  { t: 'Developers', c: '#cfd8e6', x: 214, y: 430, cols: 5, rows: 5 },
  { t: 'Personalisation', c: '#f5c3d8', x: 656, y: 58, cols: 5, rows: 4 },
  { t: 'Voice editing and AI', c: '#d8c9f3', x: 656, y: 190, cols: 5, rows: 4, keep: [5, 3] },
  { t: 'Model and tech', c: '#bedcf5', x: 656, y: 322, cols: 5, rows: 3 },
  { t: 'Companies using it', c: '#bfeae4', x: 656, y: 430, cols: 5, rows: 5 },
  { t: 'Core dictation', c: '#f6df92', x: 800, y: 58, cols: 7, rows: 6, keep: [7, 1] },
  { t: 'Growth and investor stats', c: '#f8cfab', x: 800, y: 238, cols: 7, rows: 4 },
  { t: 'Usage stats', c: '#f5c3d8', x: 800, y: 370, cols: 7, rows: 3 },
  { t: 'Trust and small stuff', c: '#e3e3df', x: 800, y: 478, cols: 7, rows: 3 },
  // (the user: fill the white frame) the middle too, over and under the card
  { t: 'Hooks and openings', c: '#f8cfab', x: 363, y: 82, cols: 11, rows: 5 },
  { t: 'Ideas in the room', c: '#d8c9f3', x: 363, y: 406, cols: 11, rows: 6 },
];
// every note on the board, as the counter runs to
const TOTAL = SECS.reduce((n, s) => n + s.cols * s.rows, 0);
const KEEPS = ['Speak, and it’s written', 'Works in every app', 'Edits itself as you talk', '100+ languages'];
// the card in the middle, and where each kept note's wire meets it (by its number)
const CARD = { x: 400, y: 236, w: 200, h: 128 };
const PLUG: Record<number, [number, number]> = { 1: [600, 276], 2: [400, 276], 3: [600, 330], 4: [400, 330] };
const MID = [500, 300], FAR = Math.hypot(480, 280);
// a note's place in its section
const noteAt = (s: Sec, i: number) => [s.x + 7 + (i % s.cols) * 24, s.y + 23 + Math.floor(i / s.cols) * 24];
// (the user: more crosses, for the scale) about two in five of the cut notes crossed in red, by a fixed hash
const crossed = (k: number, i: number) => ((k * 131 + i * 977 + ((i * i) % 13) * 61) % 100) < 42;

// the toolbar's tools: move, frame, shape, pen, text, comment
const TOOLS = [
  'M4 2.5v10l3-3 2 4.5 1.6-.7-2-4.4H13z',
  'M5 2v12M11 2v12M2 5h12M2 11h12',
  'M3 3h10v10H3z',
  'M8 2 4 9l4 5 4-5zM8 2v6',
  'M3 3.5h10M8 3.5V13',
  'M3 3h10v7H7l-3 3v-3H3z',
];

/* /exp/cd-14 (2026-12-22): the cut notes and their crosses, for the canvas (cd14-notes.ts); the same places and timings
   the elements had: --d the note's delay, --g its cover's, and its cross's when it has one */
const NOTES: Note[] = SECS.flatMap((s, k) => Array.from({ length: s.cols * s.rows }, (_, i) => {
  if (s.keep?.[0] === i) return null;
  const [x, y] = noteAt(s, i);
  return { x, y, c: s.c, ink: lineInk(s.c), l: (i * 7 + k) % 3, d: 150 + k * 70 + i * 12,
    g: Math.round((1 - Math.hypot(x + 10 - MID[0], y + 10 - MID[1]) / FAR) * 900),
    cross: crossed(k, i) ? Math.round((1 - Math.hypot(x + 10 - MID[0], y + 10 - MID[1]) / FAR) * 900 + 120 + ((i * 37) % 9) * 15) : null };
})).filter((n): n is Note => n !== null);

export default function Cd12Ideas() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const paper = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, num = count.current, cv = paper.current;
    if (!el || !num || !cv) return;
    const notes = startNotes(cv, NOTES);
    el.closest('.cd10-card')?.classList.add('is-ideas'); // (/exp/cd-14, cd12-ideas.css: in place of .cd10-card:has(> .cd12-i))
    // the counter, run from where it stands to n
    let n = 0, raf = 0;
    const run = (to: number, ms: number) => {
      cancelAnimationFrame(raf);
      const from = n, t0 = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / ms), e = 1 - (1 - t) ** 3;
        n = Math.round(from + (to - from) * e); num.textContent = String(n);
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.dataset.still = ''; el.dataset.in = el.dataset.cut = el.dataset.keep = ''; n = KEPT; num.textContent = String(KEPT); notes.set(true, true, true); return () => notes.stop();
    }
    // the beats in order, each no sooner than its spacing after the one before; back out, all undone
    let stage = 0, at = 0, timer = 0, want = 0;
    const to = (k: number) => {
      stage = k; at = performance.now();
      el.toggleAttribute('data-in', k >= 1); el.toggleAttribute('data-cut', k >= 2); el.toggleAttribute('data-keep', k >= 3);
      notes.set(k >= 1, k >= 2);
      if (k === 1) run(TOTAL, FILL_MS); else if (k === 2) run(KEPT, CUT_MS); else if (k === 0) run(0, 300);
    };
    const step = () => {
      clearTimeout(timer);
      if (want < stage) { to(want); return; }
      if (want === stage) return;
      const wait = stage === 0 ? 0 : (stage === 1 ? FILL_MS : CUT_MS) - (performance.now() - at);
      if (wait > 0) { timer = window.setTimeout(step, wait); return; }
      to(stage + 1); step();
    };
    /* /exp/cd-14 (2026-12-21, the user: the deck laggy): the board asleep (none of its 1,000 notes, overlays and
       crosses styled, laid out or painted: cd12-ideas.css [data-asleep]) while it can't be seen: off the screen, or with two
       or more of the deck's cards over it (its card the first, it stays under the rest as they come). Measured: scrolling
       through the deck went from 2 frames a second to 15 with the board out of the work. Awake again as the deck deals
       its cards out at the end (the current card back to the first) */
    const card = el.closest('.cd10-card'), deck = el.closest('.cd10');
    const cards = deck ? [...deck.querySelectorAll('.cd10-card')] : [];
    const mine = card ? cards.indexOf(card) : -1;
    let near = true;
    const gate = () => {
      const now = cards.findIndex((c) => c.hasAttribute('data-now'));
      el.toggleAttribute('data-asleep', !near || (mine >= 0 && now - mine >= 2));
    };
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; gate(); }, { rootMargin: '50% 0px' });
    io.observe(el);
    const mo = deck ? new MutationObserver(gate) : null;
    mo?.observe(deck!, { subtree: true, attributes: true, attributeFilter: ['data-now'] });
    const move = (e: Event) => { const { c } = (e as CustomEvent<{ c: number }>).detail; const w = c > SHOW ? 0 : c > CUT ? 1 : 3; if (w !== want) { want = w; step(); } };
    el.addEventListener('cd9-strip', move);
    return () => { io.disconnect(); mo?.disconnect(); el.removeAttribute('data-asleep'); el.removeEventListener('cd9-strip', move); clearTimeout(timer); cancelAnimationFrame(raf); notes.stop(); };
  }, []);

  return (
    <div className="cd12-i" ref={root} role="img"
      aria-label="A board of over 500 launch ideas in eighteen sections; all but four are cut, and the four are wired to what the launch is built around">
      {/* the Figma screen */}
      <div className="cd12-i-fig cd12-i-piece" style={{ '--n': 0 } as CSSProperties}>
        {/* the toolbar: the window's dots, the tools (move on), the file, who's in it, share, zoom */}
        <div className="cd12-i-bar">
          <i className="cd12-i-dots"><b /><b /><b /></i>
          <span className="cd12-i-tools">
            {TOOLS.map((d, k) => <svg key={k} className={k === 0 ? 'is-on' : ''} viewBox="0 0 16 16" aria-hidden="true"><path d={d} /></svg>)}
          </span>
          <span className="cd12-i-file"><span>Wispr Flow — Launch /</span> Ideas, round 1</span>
          <span className="cd12-i-who"><b style={{ '--c': '#f24e1e' } as CSSProperties}>A</b><b style={{ '--c': '#a259ff' } as CSSProperties}>J</b><b style={{ '--c': '#14ae5c' } as CSSProperties}>M</b></span>
          <span className="cd12-i-share">Share</span>
          <span className="cd12-i-zoom">42%</span>
        </div>

        {/* the layers, the board's frame selected */}
        <div className="cd12-i-side is-layers">
          <p className="cd12-i-head">Layers</p>
          <ul>
            <li className="is-on"><i>#</i>Ideas, round 1</li>
            {[`Sections (${SECS.length})`, `Stickies (${TOTAL})`, 'Wires', 'The launch'].map((t) => <li key={t} className="is-in"><i>▢</i>{t}</li>)}
            {['Hooks, round 3', 'Hooks, round 2', 'Storyboard v2', 'Moodboard'].map((t) => <li key={t}><i>#</i>{t}</li>)}
          </ul>
        </div>

        <div className="cd12-i-canvas">
          <div className="cd12-i-sel">
            <span className="cd12-i-name">Ideas, round 1</span>
        <div className="cd12-i-board">
          <p className="cd12-i-title">WisprFlow storyboard workshop <em>v3.2</em></p>{/* (2026-12-21, the user: the title) */}
          <p className="cd12-i-count"><span ref={count}>0</span> <em className="is-all">ideas</em><em className="is-kept">kept</em></p>

          {/* the sections, their notes in them */}
          {SECS.map((s, k) => (
            <div key={s.t} className={`cd12-i-sec${s.keep ? ' is-kept' : ''}`}
              style={{ '--x': s.x, '--y': s.y, '--w': s.cols * 24 + 10, '--h': s.rows * 24 + 26, '--c': s.c, '--n': k,
                '--g': `${((1 - Math.hypot(s.x + s.cols * 12 - MID[0], s.y + s.rows * 12 - MID[1]) / FAR) * 900).toFixed(0)}ms` } as CSSProperties}>
              <p><span>{s.t}</span></p>
            </div>
          ))}
          {/* (/exp/cd-14) the cut notes, their covers and crosses on one canvas (cd14-notes.ts); the four kept ones elements, over it */}
          <canvas ref={paper} className="cd12-i-paper" aria-hidden="true" />
          {SECS.map((s, k) => {
            if (!s.keep) return null;
            const i = s.keep[0], [x, y] = noteAt(s, i);
            const g = (1 - Math.hypot(x + 10 - MID[0], y + 10 - MID[1]) / FAR) * 900;
            return <i key={`${k}-${i}`} className="cd12-i-st is-kept" data-l={(i * 7 + k) % 3}
              style={{ '--x': x, '--y': y, '--c': s.c, '--d': `${(150 + k * 70 + i * 12).toFixed(0)}ms`, '--g': `${g.toFixed(0)}ms` } as CSSProperties} />;
          })}

          {/* the question in the middle, opening into the card the launch is built around */}
          <p className="cd12-i-ask">What is this launch about?</p>
          <div className="cd12-i-card" style={{ '--x': CARD.x, '--y': CARD.y, '--w': CARD.w, '--h': CARD.h } as CSSProperties}>
            <p className="cd12-i-card-head">The launch, built around</p>
            <ol>{KEEPS.map((t, k) => <li key={t} style={{ '--m': k } as CSSProperties}><b>{k + 1}</b>{t}</li>)}</ol>
          </div>
          <p className="cd12-i-hand is-grey cd12-i-rest" style={{ '--x': 430, '--y': 370, '--w': 140 } as CSSProperties}>everything else: cut.</p>

          {/* the pencil: the dead sections struck through, a few notes crossed on its way, the four wired in */}
          <svg className="cd12-i-pencil" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
            {SECS.map((s, k) => s.keep ? null : (
              <path key={k} className="is-strike" style={{ '--g': `${((1 - Math.hypot(s.x - MID[0], s.y - MID[1]) / FAR) * 900 + 150).toFixed(0)}ms` } as CSSProperties}
                d={`M${s.x + 5} ${s.y + 12.5}c${s.t.length * 2.2} -1.6 ${s.t.length * 4} -0.6 ${s.t.length * 5.2 + 6} 0.4`} pathLength={1} />
            ))}
            {SECS.map((s) => {
              if (!s.keep) return null;
              const [x, y] = noteAt(s, s.keep[0]), [px, py] = PLUG[s.keep[1]], right = px > MID[0];
              const sx = right ? x : x + 20, sy = y + 10, mx = (sx + px) / 2;
              return <path key={s.t} className="is-wire" style={{ '--m': s.keep[1] - 1 } as CSSProperties} d={`M${sx} ${sy}C${mx} ${sy} ${mx} ${py} ${px} ${py}`} pathLength={1} />;
            })}
          </svg>
        </div>
            <i className="cd12-i-h is-tl" /><i className="cd12-i-h is-tr" /><i className="cd12-i-h is-bl" /><i className="cd12-i-h is-br" />
            <span className="cd12-i-size">1920 × 1152</span>
          </div>
        </div>

        {/* the design panel, for the frame */}
        <div className="cd12-i-side is-props">
          <p className="cd12-i-tabs"><span className="is-on">Design</span><span>Prototype</span></p>
          <p className="cd12-i-head">Frame</p>
          <p className="cd12-i-row"><span><i>X</i>0</span><span><i>Y</i>0</span></p>
          <p className="cd12-i-row"><span><i>W</i>1920</span><span><i>H</i>1152</span></p>
          <p className="cd12-i-head">Fill</p>
          <p className="cd12-i-row"><span className="is-fill"><b />FBFBF9</span><span>100%</span></p>
          <p className="cd12-i-head">Stroke <em>+</em></p>
          <p className="cd12-i-head">Effects <em>+</em></p>
          <p className="cd12-i-head">Export <em>+</em></p>
        </div>
      </div>

    </div>
  );
}
