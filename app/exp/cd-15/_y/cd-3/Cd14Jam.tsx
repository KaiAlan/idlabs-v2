'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { WISPR_JAM, type Jam } from './cd14-jam-data';
import { myTurn, onTurn, tileOf } from './turn';
import './cd14-jam.css';

/* /exp/cd-14 (2026-12-22, the user: "this doesn't look a real Figma project, we want it like a real snippet from one";
   docs/superpowers/specs/2026-12-22-figjam-ideas-board-design.md): the deck's first card as a FigJam session. FigJam's
   window (its bar at the top, its toolbar at the foot), a board of six sections of stickies written by four people
   whose cursors move about it, played as a loop (LOOP s) while it is seen:
     fill  the stickies go up, one person's then another's, the counter running up
     vote  the dots pile onto the ones people like
     cut   all but four greyed, a few struck through, the counter running down
     keep  the four lifted and green, wired to the launch card, "4 kept"
   then the board clears behind a short fade and fills again. Asleep, its clock stopped and its board skipped by the
   browser, while it can't be seen (off screen, or two or more cards over it), as Cd12Ideas. Reduced motion: keep, still.
   The old board: ?ideas=board (Cd3Page). */

const LOOP = 13.5;
const BEATS: [number, 'fill' | 'vote' | 'cut' | 'keep'][] = [[0, 'fill'], [4.2, 'vote'], [7, 'cut'], [9.4, 'keep']];
const COUNT_ALL = 412;
// where each note's appearance falls in the fill (s), by its place in the order the people write in
const FILL = 3.6;
// the launch card
const CARD = { x: 392, y: 226, w: 216, h: 150 };

// a session's timings, off its notes: when each goes up, the cursors' ways, the kept ones' wires to the card
function timed({ people: PEOPLE, notes: NOTES }: Jam) {
  const order = NOTES.map((_, i) => i).sort((a, b) => (NOTES[a].by - NOTES[b].by) * 0.35 + (a - b) / NOTES.length);
  const appear: number[] = []; order.forEach((n, k) => { appear[n] = 0.15 + (k / NOTES.length) * FILL; });
  // each cursor's path: [s into the loop, x, y] in board units, to where its own notes go up, then about the board
  const PATHS: [number, number, number][][] = PEOPLE.map((_, p) => {
    const mine = NOTES.map((n, i) => ({ n, i })).filter(({ n }) => n.by === p);
    const pts: [number, number, number][] = [];
    for (let k = 0; k < mine.length; k += Math.ceil(mine.length / 5)) { const { n, i } = mine[k]; pts.push([appear[i], n.x + 30, n.y + 34]); }
    const voted = NOTES.map((n, i) => ({ n, i })).filter(({ n }) => n.votes > 1);
    for (let k = 0; k < 3; k++) { const { n } = voted[(p * 7 + k * 11) % voted.length]; pts.push([4.4 + k * 0.9 + p * 0.15, n.x + 26, n.y + 30]); }
    const kept = NOTES.find((n) => n.keep === p + 1)!;
    pts.push([7.4 + p * 0.3, 380 + p * 70, 330 + (p % 2) * 40], [9.6 + p * 0.25, kept.x + 30, kept.y + 36], [LOOP - 0.6, 470 + p * 30, 520 - p * 20]);
    return pts.sort((a, b) => a[0] - b[0]);
  });
  const wire = (k: number) => {
    const n = NOTES.find((m) => m.keep === k)!, right = n.x > CARD.x + CARD.w / 2;
    const sx = right ? n.x : n.x + 46, sy = n.y + 23, ex = right ? CARD.x + CARD.w : CARD.x, ey = CARD.y + 52 + (k - 1) * 22;
    const mx = (sx + ex) / 2;
    return `M${sx} ${sy}C${mx} ${sy} ${mx} ${ey} ${ex} ${ey}`;
  };
  return { appear, PATHS, wire };
}
type Timed = ReturnType<typeof timed>;

const TOOLS = ['M4 2.5v10l3-3 2 4.5 1.6-.7-2-4.4H13z', 'M3 13 11 5l2 2-8 8H3zM10 6l2 2', 'M3 3h10v10H3z', 'M3 4h7l3 3v6H3z', 'M3 3.5h10M8 3.5V13', 'M3 12C6 4 10 4 13 12', 'M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM6 6.5v.5M10 6.5v.5M5.8 9.5c1.2 1.4 3.2 1.4 4.4 0'];

/* (2026-12-22, measured in real Chrome: 108 notes, their dots and overlays each with its own transitions held the board at
   ~8fps on the card, 11 without the set's bend; the main thread laying out and animating them; the other session's lesson
   on the old board too) the board's paper (sections, stickies, votes, grey, pen strikes, wires) drawn on one canvas by
   the loop's clock, redrawn only while something on it changes; only the cursors, the chats, the launch card, the title
   and the counter stay elements */
const ease = (x: number) => 1 - (1 - x) ** 3;
const back = (x: number) => { const c = 1.6; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const dot = (i: number) => 4.4 + 0.2 + ((i * 37) % 23) / 10;
// when the paper last changes in each beat (s): between these it is still, and not drawn again
const STILL: [number, number][] = [[0, 4.1], [4.4, 7.1], [7, 9.3], [9.4, 11.2]];
const moving = (t: number) => STILL.some(([a, b]) => t >= a && t <= b);
// a sticky's words, wrapped to its width once for a size
const wrap = (ctx: CanvasRenderingContext2D, text: string, w: number) => {
  const out: string[] = []; let line = '';
  for (const word of text.split(' ')) { const tryL = line ? `${line} ${word}` : word; if (ctx.measureText(tryL).width > w && line) { out.push(line); line = word; } else line = tryL; }
  if (line) out.push(line);
  return out.slice(0, 4);
};
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(' ')})`;
};
function paint(ctx: CanvasRenderingContext2D, s: number, t: number, lines: string[][], { people: PEOPLE, sections: SECTIONS, notes: NOTES }: Jam, { appear, wire }: Timed) {
  ctx.setTransform(s, 0, 0, s, 0, 0);
  ctx.clearRect(0, 0, 1000, 600);
  ctx.textBaseline = 'top';
  for (const sec of SECTIONS) {
    ctx.fillStyle = sec.tint; ctx.beginPath(); ctx.roundRect(sec.x, sec.y, sec.w, sec.h, 6); ctx.fill();
    ctx.font = '500 8px Inter, system-ui, sans-serif';
    const tw = ctx.measureText(sec.title).width;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(sec.x + 8, sec.y + 7, tw + 10, 13, 3); ctx.fill();
    ctx.fillStyle = '#3b3b3b'; ctx.fillText(sec.title, sec.x + 13, sec.y + 9.5);
  }
  const kAt = clamp((t - 9.4) / 0.55), kE = ease(kAt);
  // the kept ones last, over the rest
  const idx = NOTES.map((_, i) => i).sort((a, b) => (NOTES[a].keep ? 1 : 0) - (NOTES[b].keep ? 1 : 0));
  for (const i of idx) {
    const n = NOTES[i], a = clamp((t - appear[i]) / 0.4);
    if (a <= 0) continue;
    const sc = (0.7 + 0.3 * back(a)) * (n.keep ? 1 + 0.22 * kE : 1);
    ctx.save();
    ctx.globalAlpha = Math.min(1, a * 2.5);
    ctx.translate(n.x + 23, n.y + 23); if (n.tilt) ctx.rotate((n.tilt * Math.PI) / 180); ctx.scale(sc, sc); ctx.translate(-23, -23);
    ctx.fillStyle = n.keep ? mix(PEOPLE[n.by].paper, '#a9e2a2', kE) : PEOPLE[n.by].paper;
    ctx.beginPath(); ctx.roundRect(0, 0, 46, 46, 1.4); ctx.fill();
    ctx.fillStyle = n.keep && kE > 0.5 ? '#0f3d22' : '#262626'; ctx.font = '400 6.3px Inter, system-ui, sans-serif';
    lines[i].forEach((l, k) => ctx.fillText(l, 4, 4.5 + k * 7.6));
    ctx.fillStyle = 'rgb(0 0 0 / 0.42)'; ctx.font = '400 4.2px Inter, system-ui, sans-serif'; ctx.fillText(PEOPLE[n.by].name, 4, 38);
    // cut: grey paper over it, and through a few a pen line
    if (!n.keep) {
      const g = clamp((t - (7 + appear[i] * 0.45)) / 0.4);
      if (g > 0) { ctx.globalAlpha = Math.min(1, a * 2.5) * 0.74 * g; ctx.fillStyle = '#ececea'; ctx.beginPath(); ctx.roundRect(0, 0, 46, 46, 1.4); ctx.fill(); ctx.globalAlpha = 1; }
      const st = n.struck ? clamp((t - (7.3 + appear[i] * 0.45)) / 0.25) : 0;
      if (st > 0) { ctx.strokeStyle = '#e0573f'; ctx.lineWidth = 0.9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(3, 21.6); ctx.lineTo(3 + 40 * st, 21.6); ctx.stroke(); }
    }
    // the votes
    const v = n.votes ? clamp((t - dot(i)) / 0.3) : 0;
    if (v > 0) {
      ctx.globalAlpha = (n.keep || t < 7 ? 1 : 0.3 + 0.7 * (1 - clamp((t - 7) / 0.4))) * v;
      for (let k = 0; k < n.votes; k++) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(40 - k * 6.8, -0.2, 3.7 * back(v), 0, 7); ctx.fill(); ctx.fillStyle = PEOPLE[(n.by + k + 1) % 4].color; ctx.beginPath(); ctx.arc(40 - k * 6.8, -0.2, 2.8 * back(v), 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  // the wires from the four kept to the card
  ctx.strokeStyle = '#14ae5c'; ctx.lineWidth = 1.6 / s; ctx.lineCap = 'round';
  for (let k = 1; k <= 4; k++) {
    const w = clamp((t - 9.75 - k * 0.15) / 0.7);
    if (w <= 0) continue;
    const n = NOTES.find((m) => m.keep === k)!, L = Math.hypot(n.x - CARD.x, n.y - CARD.y) * 1.25 + 40;
    ctx.setLineDash([L * ease(w), L + 50]); ctx.stroke(new Path2D(wire(k)));
  }
  ctx.setLineDash([]);
}

export default function Cd14Jam({ jam = WISPR_JAM }: { jam?: Jam }) {
  const { people: PEOPLE, kept: KEPT, chats: CHATS } = jam;
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const paper = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, num = count.current, cv = paper.current;
    if (!el || !num || !cv) return;
    const { notes: NOTES, kept: KEPT, chats: CHATS } = jam, tm = timed(jam), { PATHS } = tm;
    el.closest('.cd10-card')?.classList.add('is-ideas'); // (cd12-ideas.css: the card without its own frame, as Cd12Ideas's)
    el.dataset.notes = String(NOTES.length);
    const ctx = cv.getContext('2d')!;
    const cursors = [...el.querySelectorAll<HTMLElement>('.cd14-jam-cursor')];
    const chats = [...el.querySelectorAll<HTMLElement>('.cd14-jam-chat')];
    const set = (b: string) => { if (el.dataset.beat !== b) el.dataset.beat = b; };
    // the canvas's pixels sized to the board's box (device pixels, at most 2x), its words wrapped once
    let s = 1, lines: string[][] = [], drawnAt = -1;
    // (/exp/cd-14-launch-grids, 2026-12-24: in a tile the board is scaled far down, so its canvas is sized to what is seen; the
    // deck's card on /exp/cd-14 is scaled as it is dealt, so there its own size)
    const tile = tileOf(el);
    const wide = () => (tile ? cv.getBoundingClientRect().width : cv.offsetWidth);
    const size = (w: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr); cv.height = Math.round(w * 0.6 * dpr); s = cv.width / 1000;
      ctx.font = '400 6.3px Inter, system-ui, sans-serif';
      lines = NOTES.map((n) => wrap(ctx, n.text, 38));
      drawnAt = -1;
    };
    const ro = new ResizeObserver(() => { const w = wide(); if (w) { size(w); draw(true); } });
    ro.observe(cv); if (tile) ro.observe(tile);
    document.fonts.ready.then(() => { const w = wide(); if (w) { size(w); draw(true); } });

    let held = false; // (/exp/cd-15: only held, while its board moves: on from there, not from the start)
    let t = 0, last = 0, raf = 0, seg = PATHS.map(() => -1), shown = '';
    const draw = (force = false) => {
      if (!lines.length) return;
      if (!force && !moving(t) && drawnAt >= 0 && (drawnAt === t || !moving(drawnAt) || Math.abs(drawnAt - t) < 0.001)) return;
      paint(ctx, s, t, lines, jam, tm); drawnAt = t;
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { t = LOOP - 1.5; set('keep'); num.textContent = String(KEPT.length); draw(true); return () => ro.disconnect(); }

    const place = (c: HTMLElement, x: number, y: number, d: number) => {
      c.style.transitionDuration = `${Math.max(0.05, d).toFixed(2)}s`;
      c.style.transform = `translate(calc(${x.toFixed(1)} * var(--b)), calc(${y.toFixed(1)} * var(--b)))`;
    };
    // the loop from its start: the board cleared at once, then filled
    const restart = () => {
      t = 0; seg = PATHS.map(() => -1); shown = '';
      el.setAttribute('data-snap', ''); set('blank');
      PATHS.forEach((p, i) => place(cursors[i], p[0][1], p[0][2], 0));
      void el.offsetWidth;
      el.removeAttribute('data-snap');
      draw(true);
    };
    let wasMoving = true;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (tile && now - last < 30) return; // (30 a second is plenty at a tile's size)
      t += Math.max(0, Math.min(0.25, (now - last) / 1000)); last = now; // (never back: a frame's time can be a hair before the wake's performance.now())
      // (a slow or throttled frame does not hold the story back)
      if (t >= LOOP) { restart(); return; }
      set(BEATS.findLast(([st]) => t >= st)![1]);
      el.dataset.t = t.toFixed(1);
      el.toggleAttribute('data-fade', t > LOOP - 0.45);
      // the counter: up through the fill, down through the cut
      const c = t < 4.2 ? Math.round(COUNT_ALL * Math.min(1, t / FILL)) : t < 7 ? COUNT_ALL : t < 9.4 ? Math.round(COUNT_ALL - (COUNT_ALL - KEPT.length) * (1 - (1 - (t - 7) / 2.4) ** 3)) : KEPT.length;
      const cs = String(c); if (num.textContent !== cs) num.textContent = cs;
      // the paper: only while something on it moves, and once more as it stops
      const mv = moving(t);
      if (mv || wasMoving) draw(true);
      wasMoving = mv;
      // the cursors: each on to its next point when it has reached the one before
      PATHS.forEach((p, i) => {
        const k = p.findIndex(([at]) => at > t);
        if (k < 0 || k === seg[i]) return;
        seg[i] = k;
        place(cursors[i], p[k][1], p[k][2], p[k][0] - t);
      });
      const chat = CHATS.map((ch, i) => (t >= ch.at && t < ch.at + 2.4 ? String(i) : '')).join('');
      if (chat !== shown) { shown = chat; chats.forEach((ch) => ch.toggleAttribute('data-on', chat.includes(ch.dataset.k!))); }
    };

    // not its turn: the board finished, four kept
    const rest = () => {
      t = LOOP - 1.5; el.setAttribute('data-snap', ''); el.removeAttribute('data-fade'); set('keep'); num.textContent = String(KEPT.length);
      PATHS.forEach((p, i) => place(cursors[i], p[p.length - 1][1], p[p.length - 1][2], 0)); chats.forEach((ch) => ch.removeAttribute('data-on')); shown = '';
      draw(true);
      void el.offsetWidth;
      el.removeAttribute('data-snap');
    };

    // asleep while it can't be seen (as Cd12Ideas): off screen, or two or more of the deck's cards over it
    const card = el.closest('.cd10-card'), deck = el.closest('.cd10');
    const cards = deck ? [...deck.querySelectorAll('.cd10-card')] : [];
    const mine = card ? cards.indexOf(card) : -1;
    let near = false;
    const gate = () => {
      const now = cards.findIndex((c) => c.hasAttribute('data-now'));
      const asleep = !near || (mine >= 0 && now - mine >= 2) || document.hidden;
      el.toggleAttribute('data-asleep', asleep);
      const run = !asleep && myTurn(el);
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; if (tile) rest(); else held = !asleep; }
      // (its turn: from the finished board, faded out, then from the start)
      if (run && !raf) { if (tile) t = LOOP - 0.45; else if (!held) restart(); held = false; last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    if (tile) rest();
    const off = onTurn(el, gate);
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; gate(); }, { rootMargin: '10% 0px' });
    io.observe(el);
    const mo = deck ? new MutationObserver(gate) : null;
    mo?.observe(deck!, { subtree: true, attributes: true, attributeFilter: ['data-now'] });
    document.addEventListener('visibilitychange', gate);
    return () => { off(); ro.disconnect(); io.disconnect(); mo?.disconnect(); document.removeEventListener('visibilitychange', gate); cancelAnimationFrame(raf); };
  }, [jam]);

  return (
    <div className="cd14-jam" ref={root} data-beat="blank" role="img"
      aria-label={`A FigJam board on a Mac at 2:14 AM: four people put up over a hundred launch ideas in six sections, vote on them, cut all but four, and wire the four (${jam.label}) to what the launch is built around`}>
      {/* (2026-12-22, the user: the Mac's menu bar and Dock round it, as the laptop's screen later on) both cut from that
         same screenshot (public/assets/cd9/mac/figma.webp; its clock Sat 12 Dec 2:14 AM) */}
      <img className="cd14-jam-menu" src="/assets/cd14/jam/menubar.webp" alt="" decoding="async" />
      <img className="cd14-jam-dock" src="/assets/cd14/jam/dock.webp" alt="" decoding="async" />
      <div className="cd14-jam-win">
      {/* FigJam's bar: the window's lights, the file, who's here, Share, the zoom */}
      <div className="cd14-jam-bar">
        <span className="cd14-jam-lights"><i /><i /><i /></span>
        <span className="cd14-jam-file"><b>{jam.file}</b> / Ideas, round 1</span>
        <span className="cd14-jam-who">{PEOPLE.map((p) => <i key={p.name} style={{ '--c': p.color } as CSSProperties}>{p.name[0]}</i>)}</span>
        <span className="cd14-jam-share">Share</span>
        <span className="cd14-jam-zoom">38%</span>
      </div>
      <div className="cd14-jam-canvas">
        <div className="cd14-jam-board">
          <p className="cd14-jam-title">{jam.title} <em>v3.2</em></p>{/* (the user: the old board's title kept) */}
          <p className="cd14-jam-count"><span ref={count}>0</span> <em className="is-all">ideas</em><em className="is-kept">kept</em></p>
          {/* the paper: sections, stickies, votes, cuts, wires (paint) */}
          <canvas ref={paper} className="cd14-jam-paper" aria-hidden="true" />
          <div className="cd14-jam-card" style={{ left: `calc(${CARD.x} * var(--b))`, top: `calc(${CARD.y} * var(--b))`, width: `calc(${CARD.w} * var(--b))`, height: `calc(${CARD.h} * var(--b))` }}>
            <p>The launch, built around</p>
            <ol>{KEPT.map((k, i) => <li key={k} style={{ transitionDelay: `${(0.5 + i * 0.12).toFixed(2)}s` }}><b>{i + 1}</b>{k}</li>)}</ol>
          </div>
          {PEOPLE.map((p, i) => (
            <div key={p.name} className="cd14-jam-cursor" style={{ '--c': p.color } as CSSProperties}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 1.5v12l3.4-3.3 2.4 5 2-.9-2.3-4.9H12z" /></svg>
              <span>{p.name}</span>
              {CHATS.map((ch, k) => ch.by === i && <q key={k} className="cd14-jam-chat" data-k={k}>{ch.text}</q>)}
            </div>
          ))}
        </div>
        {/* FigJam's toolbar at the foot, the sticky picked */}
        <div className="cd14-jam-tools">
          {TOOLS.map((d, k) => <svg key={k} className={k === 3 ? 'is-on' : ''} viewBox="0 0 16 16" aria-hidden="true"><path d={d} /></svg>)}
          <span className="cd14-jam-papers">{PEOPLE.map((p) => <i key={p.name} style={{ background: p.paper }} />)}</span>
        </div>
      </div>
      </div>
    </div>
  );
}
