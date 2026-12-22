'use client';

import { useEffect, useRef } from 'react';
import './cd14-mission.css';

/* /exp/cd-14-dark-outlines (2026-12-22, the client: elements in the black as on departuremono.com, with meaning; the
   user: not profoundly good yet) "Mission": a launch run as a mission, the dark screens its mission file. Nothing in it
   is ornament: each mark is a fact from the story on the screen.
   - the countdown (right, the one loud thing): days to launch through the deck, T−60 to T−00 at the board, then
     months after it, T+01 to T+24, up the two years' curve; the place you are bracketed, in the curve's orange
   - the process (left): the stages a launch goes through, the one the card is about lit; after the deck, the last
     box: you
   - the notes (by the card): leader lines into each card, its numbers from its own words
   - the file's head (top): the mission and the two offices' clocks, live
   Reads where the deck is from Cd10Stack (window.__cd10m, `outlines` only). Wide screens only. */

type M = { p: number; n: number; cur: number; end: number; z: number; q2: number; imm: number; t: number };
type Note = [fx: number, fy: number, label: string, value: string];

// each card's notes, its own words' numbers (Cd3Page's cards, in order)
const NOTES: Note[][] = [
  [[0.5, 0.2, 'On the board', '412 ideas'], [0.52, 0.47, 'Kept', '3'], [0.76, 0.66, 'Crossed out', '409']],
  [[1, 0.4, 'Idea', 'Charlie Puth makes a beat, live'], [1, 0.62, 'Idea', 'Messi explains multi-agent AI in one pass']],
  [[0.83, 0.3, 'On the call', 'The founder'], [1, 0.58, 'Tweet 1', 'The demo link'], [1, 0.76, 'Tweet 2', 'Performs 400% worse']],
  [[1, 0.3, 'Slack', '2:14 am'], [1, 0.5, 'Thumbnail', '72M views'], [1, 0.7, 'Joined to', 'The Jubilee lineup']],
  [[0.58, 0.42, 'Frames', 'Second by second'], [0.9, 0.88, 'Direction', 'Slow push in, hold 2s']],
  [[0.42, 0.62, 'On set', 'Porsche 911'], [0.62, 0.36, 'Challengers', '6']],
  [[1, 0.4, 'Pulled', 'Every ad they ever ran'], [1, 0.62, 'Made', '40 new assets']],
  [[0.3, 0.74, '0:03', 'Founder walks in, left'], [0.5, 0.74, '0:08', 'Product demo'], [0.76, 0.74, '0:22', 'Logo on the beat drop']],
];
// (fx 1: nothing on the card to point at; the note held at its edge)
// the process, and which stage each card is
const STAGES = ['Founder', 'Research', 'Ideas', 'Story', 'Shoot', 'Edit', 'Launch'];
const CARD_STAGE = [2, 2, 0, 2, 3, 4, 1, 5];
const ROWS = 9, DAYS = 60, MONTHS = 24;

const clock = (tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date());
const pad = (v: number) => String(Math.abs(v)).padStart(2, '0');

export default function Cd14Mission() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    const sf = el.querySelector<HTMLElement>('[data-clock="sf"]')!, ny = el.querySelector<HTMLElement>('[data-clock="ny"]')!;
    const tick = () => { sf.textContent = clock('America/Los_Angeles'); ny.textContent = clock('America/New_York'); };
    tick();
    const clocks = window.setInterval(tick, 1000);

    const reel = el.querySelector<HTMLElement>('.m-reel')!, unit = el.querySelector<HTMLElement>('.m-unit')!;
    const rows = [...reel.children] as HTMLElement[];
    const stages = [...el.querySelectorAll<HTMLElement>('.m-stage')], you = el.querySelector<HTMLElement>('.m-you')!;
    const svg = el.querySelector<SVGSVGElement>('.m-lines')!, labels = el.querySelector<HTMLElement>('.m-notes')!;
    let raf = 0, drawnAt = '', lastLook = 0, drawnFor = -2, shownCard = -2, shownBase = NaN, shownSign = 0, shownStage = -2, notesO = '';

    const drawNotes = (k: number) => {
      // the card where it rests on the screen
      const r = document.querySelectorAll<HTMLElement>('.cd10-card')[k]?.getBoundingClientRect();
      if (!r) return;
      const cw = r.width, ch = r.height, x0 = r.left, y0 = r.top;
      drawnAt = `${Math.round(x0)},${Math.round(y0)},${Math.round(cw)}`;
      const list = NOTES[k] ?? [];
      const order = list.map((n, i) => [n, i] as const).sort((a, b) => a[0][1] - b[0][1]);
      let paths = '';
      labels.innerHTML = '';
      order.forEach(([[fx, fy, label, value]], j) => {
        const ly = y0 + ch * (0.18 + (0.64 * (j + 0.5)) / order.length), lx = x0 + cw + 28;
        const tx = x0 + fx * cw, ty = y0 + fy * ch;
        paths += `<path d="M${lx - 6} ${ly}H${x0 + cw + 10}L${tx} ${ty}"/><circle cx="${tx}" cy="${ty}" r="2.5"/>`;
        const d = document.createElement('div');
        d.className = 'm-note'; d.style.left = `${lx}px`; d.style.top = `${ly}px`;
        d.innerHTML = `<small></small><span></span>`;
        d.firstElementChild!.textContent = label; d.lastElementChild!.textContent = value;
        labels.appendChild(d);
      });
      svg.innerHTML = paths;
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const m = (window as unknown as { __cd10m?: M }).__cd10m;
      const deck = document.querySelector('.cd10');
      if (!m || !deck) return;
      const gone = deck.getBoundingClientRect().bottom < 0;
      // where on the mission: days before the launch through the deck, months after it up the curve
      let v: number, sign: number;
      if (gone || m.q2 > 0) { v = gone ? MONTHS : Math.max(1, m.q2 * MONTHS); sign = 1; }
      else { v = DAYS * (1 - Math.min(1, Math.max(0, m.cur) / m.end)); sign = -1; }
      const base = Math.floor(v), frac = v - base;
      if (base !== shownBase || sign !== shownSign) {
        shownBase = base; shownSign = sign;
        rows.forEach((r, i) => {
          const val = sign < 0 ? base + (i - (ROWS >> 1)) * -1 + 0 : base + (i - (ROWS >> 1));
          const ok = sign < 0 ? val >= 0 && val <= DAYS : val >= 0 && val <= MONTHS;
          r.textContent = ok ? `T${sign < 0 ? '−' : '+'}${pad(val)}` : '';
        });
        unit.textContent = sign < 0 ? 'Days to launch' : 'Months since';
      }
      reel.style.transform = `translateY(${((sign < 0 ? frac : -frac) * 100 / ROWS).toFixed(3)}%)`;

      // the stage lit: the card's; at the board and after, the launch; past the deck, you
      const card = Math.round(m.p);
      const stage = gone ? 7 : m.z > 0 ? 6 : CARD_STAGE[card] ?? -1;
      if (stage !== shownStage) {
        shownStage = stage;
        stages.forEach((s, i) => s.toggleAttribute('data-on', i === stage));
        stages.forEach((s, i) => s.toggleAttribute('data-done', stage >= 6 && i < 6));
        you.toggleAttribute('data-on', stage === 7);
      }

      // the notes: the card at rest's, fading as the next comes over it; none while the card fills the screen or is dealt
      const o = gone || m.z > 0 || m.imm > 0.02 ? 0 : Math.max(0, 1 - 2.4 * Math.abs(m.p - card));
      // (drawn once the card is at rest, from where it really is)
      if (card !== shownCard) shownCard = card;
      if (drawnFor !== card && Math.abs(m.p - card) < 0.02) { drawnFor = card; drawNotes(card); lastLook = performance.now(); }
      // (a card still sliding into its place: looked at again four times a second, redrawn if it has moved; a layout read every frame would cost)
      else if (drawnFor === card && o > 0 && performance.now() - lastLook > 250) {
        lastLook = performance.now();
        const r = document.querySelectorAll<HTMLElement>('.cd10-card')[card]?.getBoundingClientRect();
        if (r && `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)}` !== drawnAt) drawNotes(card);
      }
      if (drawnFor !== card && o > 0) { svg.style.opacity = '0'; labels.style.opacity = '0'; notesO = ''; return; }
      el.toggleAttribute('data-imm', m.imm > 0.05 && !gone && m.z === 0);
      const os = o.toFixed(2);
      if (os !== notesO) { notesO = os; svg.style.opacity = os; labels.style.opacity = os; }
    };
    raf = requestAnimationFrame(frame);
    const re = () => { drawnFor = -2; };
    window.addEventListener('resize', re);
    return () => { cancelAnimationFrame(raf); clearInterval(clocks); window.removeEventListener('resize', re); };
  }, []);

  return (
    <div className="cd14-m" ref={root} aria-hidden="true">
      <div className="m-head m-head-l">
        <p><small>Mission</small><span>Wispr Flow launch</span></p>
        <p><small>Lead</small><span>Creative director</span></p>
      </div>
      <div className="m-head m-head-r">
        <p><small>SF</small><span data-clock="sf">00:00:00</span></p>
        <p><small>NYC</small><span data-clock="ny">00:00:00</span></p>
      </div>

      <div className="m-process">
        <small className="m-cap">Process</small>
        <ol>
          {STAGES.map((s) => <li key={s} className="m-stage">{s}</li>)}
          <li className="m-you">You</li>
        </ol>
      </div>

      <div className="m-count">
        <small className="m-unit">Days to launch</small>
        <div className="m-window">
          <div className="m-reel">{Array.from({ length: ROWS }, (_, i) => <span key={i} />)}</div>
          <i className="m-bracket" />
        </div>
      </div>

      <svg className="m-lines" />
      <div className="m-notes" />

      <p className="m-foot"><small>Views guaranteed</small><span>10M</span><small>Offices</small><span>SF, NYC</span><small>Seat</small><span>Open</span></p>
    </div>
  );
}
