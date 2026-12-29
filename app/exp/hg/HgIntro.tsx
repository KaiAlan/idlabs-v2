'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import HgDeck from './HgDeck';
import { DECK } from './HgMore';
import HgCompass, { compassPaint } from '../hg-3/HgCompass';

/* The first fold (2026-12-28, the user's four frames): one sentence that the scroll reads out, a word at a time. Each phrase
   opens its own pictures inside the line and the next one closes them: the companies' logos (after reboot.studio), the
   founders, the launch films (HgDeck).
   Every pixel of scroll does something (2026-12-28, the user: could not feel the scroll; docs/hg-scroll-research.md): the front
   of the reading, the room opening in the line, the pictures and a slow climb of the whole sentence all come from
   the scroll, forwards and back, eased so that none of it snaps. Nothing is laid out while scrolling: where the words stand with
   each picture open is measured beforehand, and transforms move them there. */

// the reading, in steps of one word: how long a picture takes to open or close, and to be looked at
// (2026-12-28, the user: all of it too fast and snappy) long, soft openings, several words lighting at once
// then longer and softer again (2026-12-28, the user: slower, smoother). OVER, DIM: a phrase stays dark this long into the next, then fades this long
const READ = { OPEN: 13, CLOSE: 9, HOLD: 9, LAST: 6, SPREAD: 13, OVER: 5, DIM: 11 };
const BIG_READ = { OPEN: 10, CLOSE: 6, HOLD: 9, LAST: 5, SPREAD: 7, OVER: 5, DIM: 6 }; // /exp/hg-2
// ms: how long the reading takes to come after the scroll. Two in a row, so a notch of the wheel starts softly as well as ends softly
const EASE = 60;
// words a second: the fastest it reads, however hard the page is flicked (it speeds up only when left more than CATCH words behind).
// The page itself is never slowed
const PACE = 60, CATCH = 26; // (8 was too slow, the user)

/* Laptops and wider, with a mouse or trackpad (2026-12-28, the user): one scroll, however small or big, plays the next
   phrase whole, and only that one. Phones and tablets: continuous, under the finger. */
const STEPPED = '(min-width: 900px) and (hover: hover) and (pointer: fine)';
const TURN = 1.5;      // seconds a phrase takes (0.85 was too quick, 2.4 too slow, the user)
const REST = 120;      // ms of quiet that end one scroll (a trackpad's glide is part of the scroll that threw it)
const AGAIN = 300;     // ms before a new push inside that glide counts as another scroll
const LOCK = 1200;     // ms: one scroll, one phrase, however hard (2026-12-28, the user: one scroll passed two): until it has all but played, the rest of the scroll does nothing
const BIG = 500;       // px of steady scrolling after that, never letting go, before the next phrase plays. A glide dying away doesn't count
const QUICK = 0.95, QUICK_LOCK = 780; // /exp/hg-3 (2026-12-29, the user: 1.5 was too slow there): every change, the one to the clients too
const glide = (t: number) => 1 - (1 - t ** 1.25) ** 2.1; // starts softly but at once, and settles long

type Lenis = { scrollTo: (y: number, o: { duration?: number; easing?: (t: number) => number; immediate?: boolean; force?: boolean }) => void };
const GREY = [231, 231, 231], INK = [26, 26, 26];
const BIG_GREY = [231, 231, 231], BIG_EASE = 150, BIG_PACE = 18, BIG_CATCH = 9, BIG_END = 0.45; // paler, slower, each phrase kept longer and until the next is lighting; its foot ends this far down the screen

// the companies' own marks, cut from their logos: the file, its shape, how much of its width is the mark
type Tile = { name: string; src: string; ratio: number; part: number; size: number; bg: string; invert?: boolean };
const TILES: Tile[] = [
  { name: 'Lovable', src: '/assets/clients/lovable.svg', ratio: 911 / 155, part: 0.166, size: 0.62, bg: '#1b1b1b' },
  { name: 'PlayerZero', src: '/assets/clients/playerzero.svg', ratio: 2551 / 373, part: 0.133, size: 0.64, bg: '#f7922d' },
  { name: 'Wispr Flow', src: '/assets/clients/wispr.svg', ratio: 446 / 125, part: 0.284, size: 0.56, bg: '#fbf7e6' },
  { name: 'Cursor', src: '/assets/clients/cursor.svg', ratio: 2193 / 545, part: 0.212, size: 0.62, bg: '#1b1b1b', invert: true },
  { name: 'Fish Audio', src: '/assets/clients/fishaudio-mark.svg', ratio: 434.6 / 160.9, part: 1, size: 0.7, bg: '#ffffff' },
  { name: 'Cartesia', src: '/assets/clients/cartesia.svg', ratio: 579 / 83, part: 0.156, size: 0.6, bg: '#2a34f5', invert: true },
];
const TILT = [11, -6, 8, -9, 6, -11];

const FACES: [file: string, company: string][] = [['lovable', 'Lovable'], ['wispr', 'Wispr Flow'], ['gamma', 'Gamma'], ['lindy', 'Lindy'], ['cartesia', 'Cartesia']];

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Logos({ on }: { on: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on || still()) return;
    const t = setInterval(() => { if (!document.hidden) setN((v) => v + 1); }, 3200);
    return () => clearInterval(t);
  }, [on]);
  const L = TILES.length, front = n % L, back = (n + L - 1) % L;
  return (
    <span className="hg-slot hg-logos" data-slot="1" data-on={on || undefined} aria-hidden="true"><span className="hg-room">
      <span className="hg-pop">
        {TILES.map((t, i) => (
          <span key={t.name} className="hg-tile" data-at={i === front ? (n ? 'in' : 'front') : i === back ? 'back' : undefined}
            style={vars({ '--tilt': `${TILT[i]}deg`, background: t.bg })}>
            <span className="hg-mark-cut" style={t.ratio * t.part > 1
              ? { width: `${t.size * 100}%`, aspectRatio: t.ratio * t.part }
              : { height: `${t.size * 100}%`, aspectRatio: t.ratio * t.part }}>
              <img src={t.src} alt="" draggable={false} style={t.invert ? { filter: 'invert(1)' } : undefined} />
            </span>
          </span>
        ))}
      </span>
      <span className="hg-pill">{TILES[front].name}</span>
    </span></span>
  );
}

export function Faces({ on }: { on: boolean }) {
  return (
    <span className="hg-slot hg-faces" data-slot="2" data-on={on || undefined} aria-hidden="true"><span className="hg-room">
      {FACES.map(([file, company], i) => (
        <span key={file} className="hg-face" style={vars({ '--n': i })}>
          <img src={`/assets/cd12/founders/${file}.webp`} alt="" draggable={false} />
          <span className="hg-pill">Founder, {company}</span>
        </span>
      ))}
    </span></span>
  );
}

// a phrase's words, each its own box to be lit and moved along
const words = (text: string, phrase: number, key = false): ReactNode[] =>
  text.split(' ').flatMap((w, i) => [i ? ' ' : '', <span key={i} className="hg-w" data-p={phrase} data-key={key || undefined}>{w}</span>]);

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const soft = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };

// writes a style only when it has changed: most words are at rest in any one frame
const written = new WeakMap<HTMLElement, Record<string, string>>();
const put = (e: HTMLElement, name: string, value: string) => {
  let had = written.get(e);
  if (!had) written.set(e, (had = {}));
  if (had[name] === value) return;
  had[name] = value;
  e.style.setProperty(name, value);
};

type Spot = { x: number };
type Plan = {
  h: HTMLElement; words: HTMLElement[]; slots: HTMLElement[];
  phrase: number[]; at: number[];                    // each word's phrase, and when the front reaches it
  starts: number[]; opens: number[]; total: number;  // when each phrase starts, when its picture opens, the whole length
  spots: Spot[][]; drift: number;
};

/* From the sentence to the clients (2026-12-28, the user: a fold of its own, the change between them as on /exp/cd-15): cd-15's
   Cd3Stage, its numbers. Both on the one held screen. The sentence goes a word at a time, lifting and fading, the whole of it
   blurring, easing smaller and drifting up; just before it has gone the clients rise in, a name at a time. */
const FOLD = 0.5;                                // its length in scroll, against the reading's (hg.css: 100svh to 200svh)
const FOLD_TURN = 1.3;                            // seconds, stepped
const foldEase = (t: number) => 1 - (1 - t) ** 2;
const OUT = 0.45, IN0 = 0.38, IN1 = 0.95;        // shares of it: gone by OUT, coming from IN0 to IN1
const STAGGER = 0.55, LIFT = 34;
export const RISE = 46, BLUR = 10, DRIFT = 70;
export const easeOut = (t: number) => 1 - (1 - t) ** 3, easeIn = (t: number) => t ** 3;
export const piece = (t: number, i: number, n: number) => clamp01(t * (1 + STAGGER) - (n > 1 ? (i / (n - 1)) * STAGGER : 0));
// the pieces, one after another. come, go: 0 to 1
export const wave = (parts: HTMLElement[], come: number, go: number) => parts.forEach((e, i) => {
  const a = easeOut(piece(come, i, parts.length)), b = easeIn(piece(go, i, parts.length)), rest = come >= 1 && go <= 0;
  put(e, 'opacity', rest ? '' : (a * (1 - b)).toFixed(3));
  put(e, 'translate', rest ? '' : `0 ${(RISE * (1 - a) - LIFT * b).toFixed(1)}px`);
});
// the fold itself
const block = (e: HTMLElement, come: number, go: number, y: number) => {
  const gone = come <= 0 || go >= 1, change = Math.max(1 - easeOut(come), easeIn(go));
  put(e, 'visibility', gone ? 'hidden' : 'visible');
  put(e, 'filter', gone || change < 0.002 || still() ? 'none' : `blur(${(BLUR * change).toFixed(2)}px)`);
  put(e, 'transform', `translate3d(0, ${y.toFixed(1)}px, 0) scale(${(still() ? 1 : 1 + 0.035 * (1 - easeOut(come)) - 0.03 * easeIn(go)).toFixed(4)})`);
};

// children: the next fold, changed to on the held screen (HgClients); without one the page just scrolls on after the last phrase. big: /exp/hg-2, its own
// line breaks, and no steps (2026-12-28, the user): the page scrolls as usual, the sentence starts low and rises at about half the
// page's speed while it is read, so every phrase has time and nothing ever stands still. compass: /exp/hg-3, a phrase at a time beside the
// compass (HgCompass draws it); the scroll, its steps and the change to the clients are this one's
export default function HgIntro({ children, big = false, compass = false }: { children?: ReactNode; big?: boolean; compass?: boolean }) {
  const section = useRef<HTMLElement>(null);
  const title = useRef<HTMLDivElement & HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sec = section.current, h = title.current;
    if (!sec || !h) return;
    let plan: Plan | null = null, raf = 0, last = 0, mid = 0, shown = 0;
    let stops = [0, 1], going: number | null = null, until = 0; // where each phrase rests; the one being played, and when it is done
    const stepped = window.matchMedia(STEPPED), stepping = () => !big && stepped.matches;
    const grey = big ? BIG_GREY : GREY, ease = big ? BIG_EASE : EASE, quick = big ? BIG_PACE : PACE;
    const { OPEN, CLOSE, HOLD, LAST, SPREAD, OVER, DIM } = big ? BIG_READ : READ;
    let ride = 0; // big: px the sentence rises while it is read
    let low = 0;  // or, held: px below the middle it starts, all of it showing at the foot of the screen (the user); it is up by the last phrase
    const clients = sec.querySelector<HTMLElement>('.hg-clients');
    let names: HTMLElement[] = [];
    // the folds after the clients (HgMore), while the window can hold them; each a change like the one to the clients
    const more = sec.nextElementSibling?.classList.contains('hg-more') ? (sec.nextElementSibling as HTMLElement) : null, holds = window.matchMedia(DECK);
    const rest = more ? ([...more.firstElementChild!.children] as HTMLElement[]) : [];
    const deck = () => !!clients && !!more && holds.matches;
    const turns = () => (clients ? 1 : 0) + (deck() ? rest.length : 0), far = () => 1 + FOLD * turns();
    const bits = rest.map((e) => [...e.querySelectorAll<HTMLElement>('[data-bit]')]);
    let wasDeck = false;

    let hero: ReturnType<typeof compassPaint> | null = null;
    const inOrder = () => {
      // in the order they are read: phones have their own (hg.css)
      if (clients) names = [...clients.querySelectorAll<HTMLElement>('h2, li')].sort((a, b) => a.offsetTop - b.offsetTop || a.offsetLeft - b.offsetLeft);
    };

    const after = () => Array.from({ length: turns() }, (_, i) => 1 + FOLD * (i + 1));
    // the four layouts, measured once (and again on a resize): offsets, so the transforms in play don't count
    const measure = () => {
      if (compass) {
        hero = compassPaint(h, stepping(), put);
        stops = [...hero.stops, ...after()];
        inOrder();
        return;
      }
      const els = [...h.querySelectorAll<HTMLElement>('.hg-w')], slots = [...h.querySelectorAll<HTMLElement>('.hg-slot')];
      const spots: Spot[][] = [];
      for (let s = 0; s < 4; s++) {
        h.dataset.room = String(s);
        spots.push(els.map((e) => ({ x: e.offsetLeft })));
      }
      h.dataset.room = '0';
      const phrase = els.map((e) => Number(e.dataset.p)), at: number[] = [], starts = [0, 0, 0, 0], opens = [0, 0, 0, 0];
      let t = 0;
      const ends = [0];
      for (let p = 1; p < 4; p++) {
        starts[p] = t;
        const mine = els.map((_, i) => i).filter((i) => phrase[i] === p);
        const key = mine.find((i) => els[i].dataset.key)!; // the word its picture follows
        mine.forEach((i, n) => { at[i] = t + n; });
        opens[p] = Math.max(at[key] + 1, t + (p > 1 ? CLOSE : 0)); // never before the last picture has gone
        ends[p] = Math.max(t + mine.length + SPREAD - 1, opens[p] + OPEN);
        t = ends[p] + (stepping() ? 0 : p === 3 ? LAST : HOLD); // stepped, it rests at each phrase anyway
      }
      stops = [...ends.map((e) => e / t), ...after()];
      inOrder();
      if (big) { const H = (h.parentElement as HTMLElement).offsetHeight; ride = Math.max(0, h.offsetTop + h.offsetHeight - H * BIG_END); }
      low = big || still() ? 0 : Math.max(0, (window.innerHeight - h.offsetHeight) / 2 - Math.max(18, window.innerHeight * 0.055));
      const logo = document.querySelector('.hg-mark')!.getBoundingClientRect().bottom; // fixed, so the same wherever the page is
      const free = (window.innerHeight - h.offsetHeight) / 2 - logo - (big ? 44 : 14);
      plan = { h, words: els, slots, phrase, at, starts, opens, total: t, spots,
        drift: big || still() ? 0 : Math.max(0, Math.min(window.innerHeight * 0.06, free)) };
    };

    // v: 0 to 1 the reading, then FOLD more to the clients
    const leaves = (v: number, y: number, parts: HTMLElement[]) => {
      const part = (i: number) => { const t = clamp01((v - 1) / FOLD - i); return still() ? Math.round(t) : t > 0.998 ? 1 : t; }; // how far the i-th change is
      const going = (t: number) => clamp01(t / OUT), coming = (t: number) => clamp01((t - IN0) / (IN1 - IN0));
      const turn = part(0), go = going(turn), come = coming(turn);
      block(h, 1, go, y - DRIFT * turn);
      wave(parts, 1, go);
      if (!clients) return turn;
      const on = deck(), next = on ? part(1) : 0, away = going(next);
      block(clients, come, away, 0.5 * DRIFT * (1 - turn) - DRIFT * next);
      if (come > 0) wave(names, come, away);
      clients.toggleAttribute('data-here', come > 0.85 && away < 0.15);
      if (on) rest.forEach((e, i) => {
        const a = part(i + 1), b = i < rest.length - 1 ? part(i + 2) : 0, c = coming(a), d = going(b);
        block(e, c, d, 0.5 * DRIFT * (1 - a) - DRIFT * b);
        if (c > 0 && d < 1) wave(bits[i], c, d);
        e.toggleAttribute('data-here', c > 0.1 && d < 1);
      });
      else if (wasDeck) { // the window made too small for them: they follow each other again, nothing left on them
        rest.forEach((e, i) => { for (const n of ['visibility', 'filter', 'transform']) put(e, n, ''); wave(bits[i], 1, 0); e.setAttribute('data-here', ''); });
      }
      wasDeck = on;
      return turn;
    };
    const paint = (v: number) => {
      if (hero) {
        const at = hero.paint(Math.min(1, v), clamp01((v - 1) / FOLD), still());
        setStep(leaves(v, 0, v > 1 ? hero.parts : []) > 0.01 ? 0 : at);
        return;
      }
      if (!plan) return;
      const progress = Math.min(1, v);
      const { words: els, slots, phrase, at, starts, opens, total, spots, drift } = plan;
      const now = progress * total;
      // how open each picture is: it opens after its word, and closes as the next phrase starts
      const room = [0, 1, 2, 3].map((s) => (s ? clamp01((now - opens[s]) / OPEN) * (s < 3 ? 1 - clamp01((now - starts[s + 1]) / CLOSE) : 1) : 0));
      els.forEach((e, i) => {
        const p = phrase[i];
        const lit = (p ? soft((now - at[i]) / SPREAD) : 1) * (p < 3 ? 1 - soft((now - starts[p + 1] - OVER) / DIM) : 1);
        put(e, 'color', `rgb(${grey.map((g, c) => Math.round(g + (INK[c] - g) * lit)).join(' ')})`);
        const push = [1, 2, 3].reduce((x, r) => x + (room[r] ? (spots[r][i].x - spots[0][i].x) * soft(room[r]) : 0), 0);
        put(e, 'transform', push ? `translate3d(${push}px, 0, 0)` : '');
      });
      slots.forEach((e, i) => {
        put(e, '--o', soft((room[i + 1] - 0.25) / 0.75).toFixed(3));
      });
      const turn = leaves(v, big ? -ride * target() : low - (low + drift) * progress, [...els, slots[2]]);
      setStep(turn > 0.01 ? 0 : /* the films stop as it goes: playing under the blur, they made it stutter */ Math.max(0, room.findIndex((o) => o > 0.4)));
    };

    // the scroll says where to be; the reading eases there, on its own frames, and stops when it has arrived
    const reading = () => Math.max(1, (sec.offsetHeight - window.innerHeight) / (1 + FOLD * ((clients ? 1 : 0) + (deck() ? 1 : 0)))); // px
    const target = () => { const r = sec.getBoundingClientRect(); return Math.min(far(), Math.max(0, -r.top / reading())); };
    const tick = (time: number) => {
      raf = 0;
      const to = target(), dt = Math.min(50, time - last), turning = time < until, k = still() ? 1 : 1 - Math.exp(-dt / (turning ? 35 : ease));
      last = time;
      const span = plan?.total ?? 50, behind = (to - mid) * span, most = still() || turning ? Infinity : quick * Math.max(1, Math.abs(behind) / (big ? BIG_CATCH : CATCH)) * dt / 1000;
      mid += Math.sign(behind) * Math.min(Math.abs(behind) * k, most) / span;
      shown += (mid - shown) * k;
      if (Math.abs(to - mid) + Math.abs(to - shown) < 0.0002) mid = shown = to;
      paint(shown);
      if (shown !== to) raf = requestAnimationFrame(tick);
    };
    const follow = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const again = () => { measure(); mid = shown = target(); paint(shown); };

    // stepped: go to a phrase's resting place, in its own time
    const range = () => ({ y: sec.getBoundingClientRect().top + window.scrollY, len: reading() });
    const go = (i: number) => {
      const { y, len } = range(), to = Math.round(y + stops[i] * len), lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
      going = i;
      // to the clients, or back from them: cd-15's pace
      const folding = !!clients && (stops[i] > 1.004 || target() > 1.004), turn = compass ? QUICK : folding ? FOLD_TURN : TURN;
      until = performance.now() + (turn + 0.2) * 1000;
      if (lenis && !still()) lenis.scrollTo(to, { duration: turn, easing: folding || compass ? foldEase : glide, force: true });
      else window.scrollTo({ top: to, behavior: 'instant' });
    };
    // the phrase before or after this one; null at either end, where the page scrolls on as usual
    const beside = (dir: number) => {
      if (going !== null && performance.now() < until) { const i = going + dir; return stops[i] === undefined ? null : i; }
      going = null;
      const at = target(), i = dir > 0 ? stops.findIndex((v) => v > at + 0.004) : stops.findLastIndex((v) => v < at - 0.004);
      return i < 0 ? null : i;
    };
    const held = () => { const r = sec.getBoundingClientRect(); return stepping() && r.top <= 1 && (deck() ? more!.getBoundingClientRect() : r).bottom >= window.innerHeight - 1; };

    // left part way between the folds (touch, the scrollbar): it finishes, the way it was going
    let idle = 0, was = window.scrollY, dirY = 1, touching = false;
    const settle = () => {
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        const v = target();
        // stepped, left part way through a phrase (coming back up into it, the scrollbar): on to that phrase's rest
        if (!touching && held() && performance.now() >= until && v > 0.004 && v < 0.996 && !stops.some((x) => Math.abs(x - v) < 0.006)) {
          const next = beside(dirY);
          if (next !== null) go(next);
          return;
        }
        const t = (v - 1) / FOLD, k = Math.floor(t);
        if (!clients || touching || performance.now() < until || t < 0.02 || t > turns() - 0.02 || t - k < 0.02 || t - k > 0.98) return;
        go(stops.length - 1 - turns() + k + (dirY > 0 ? 1 : 0));
      }, 180);
    };
    const onScroll = () => { const y = window.scrollY; if (y !== was) dirY = Math.sign(y - was); was = y; settle(); follow(); };
    const onTouch = (e: TouchEvent) => { touching = e.touches.length > 0; if (touching) until = 0; else settle(); };

    // one scroll = every wheel event until a pause, a turn back, or a new push. Taken before Lenis sees it
    let seen = 0, began = 0, sum = 0, pace = 0, way = 0, mine = false, lock = 0, heading = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
      const now = e.timeStamp, d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1), size = Math.abs(d), dir = Math.sign(d);
      const push = now - began > AGAIN && size > 24 && size > pace * 2.2;
      // after a pause: a new scroll, unless it is only a glide that stuttered (smaller than before, and soon after)
      const rested = now - seen > REST && (size >= pace * 0.9 || now - seen > (now < until ? 900 : 320)); // (while a phrase plays, a weak one after a long stutter is still the same glide)
      const fresh = rested || dir !== way || push;
      const steady = fresh || size >= pace * 0.97;
      seen = now; pace = fresh ? size : pace * 0.7 + size * 0.3; way = dir;
      const play = (i: number) => { go(i); lock = performance.now() + (compass ? QUICK_LOCK : LOCK); sum = 0; began = now; };
      if (performance.now() < lock && (dir === heading || !fresh)) mine = true; // the phrase is playing: nothing more until it has (a turn back is let through)
      else if (fresh) {
        const next = held() ? beside(dir) : null;
        mine = next !== null; heading = dir;
        if (mine) play(next!);
      } else if (mine && steady && (sum += size) > BIG) {
        const next = beside(dir);
        if (next !== null) play(next);
      }
      if (mine) { e.preventDefault(); e.stopImmediatePropagation(); }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !held() || (e.target as HTMLElement).closest?.('button, a, input, textarea')) return;
      const dir = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === ' ' ? -1 : 0;
      const next = dir ? beside(dir) : null;
      if (next === null) return;
      e.preventDefault();
      if (!e.repeat) go(next);
    };

    again();
    document.fonts.ready.then(again);
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    for (const t of ['touchstart', 'touchend', 'touchcancel'] as const) window.addEventListener(t, onTouch, { passive: true });
    window.addEventListener('resize', again);
    // the words changing size for any other reason (their font arriving, the browser's text size): their places are measured again
    const sizes = new ResizeObserver(again);
    h.querySelectorAll('.hg-w, .hg3-p').forEach((e) => sizes.observe(e));
    return () => { cancelAnimationFrame(raf); sizes.disconnect(); window.removeEventListener('wheel', onWheel, { capture: true }); window.removeEventListener('keydown', onKey); window.removeEventListener('scroll', onScroll); window.clearTimeout(idle); for (const t of ['touchstart', 'touchend', 'touchcancel'] as const) window.removeEventListener(t, onTouch); window.removeEventListener('resize', again); };
  }, [big, compass]);

  return (
    <section className="hg-intro" ref={section}>
      <div className="hg-stage">
        {compass ? <HgCompass ref={title} step={step} open={open} setOpen={setOpen} /> : <h1 className="hg-line" ref={title} data-open={open || undefined}>
          {/* the line breaks are set, never left to wrap (2026-12-28, the user: the way the text shifts; the ups and downs of the
              right edge; the founders sticking out on their own at a line's end). Chosen by measuring every way to break the
              sentence: an even edge, and words after the founders on their line, so the faces sit inside the text; those words
              slide along to make room, none changes line. hg-p: phones only (eleven lines), hg-l: anything wider (six, the user) */}
          {big ? <>
            {/* six lines, chosen as those below; the last the short one */}
            {words('As a Head of Growth at', 0)} <br className="hg-p" />{words('Identity Labs,', 0)} {words('you will', 1)} <br />
            {words('be forward-deployed', 1)} <br className="hg-p" />{words('in the fastest growing', 1)} <br />
            {words('tech', 1)} <span>{words('companies', 1, true)}<Logos on={step === 1} /></span>{' '}
            {words('in the', 1)} <br className="hg-p" />{words('world,', 1)} {words('working', 2)} <br className="hg-l" />
            {words('directly', 2)} <br className="hg-p" />{words('with', 2)}{' '}
            <span>{words('founders', 2, true)}<Faces on={step === 2} />{words(',', 2)}</span>{' '}
            {words('to', 3)} <br className="hg-p" />{words('orchestrate', 3)} <br className="hg-l" />{words('company-', 3)}<br className="hg-p" />
            {words('defining launches that', 3)} <br className="hg-p" />{words('drive 10M+', 3)} <br className="hg-l" />
            {words('views and', 3)} <br className="hg-p" />{words('$5M+ in', 3)}{' '}
            <span>{words('sales.', 3, true)}<HgDeck on={step === 3} open={open} setOpen={setOpen} /></span>
          </> : <>
            {/* wider: the founders' line is the shortest, so with their faces open it is as long as the others */}
            {words('As a Head of Growth at', 0)} <br className="hg-p" />{words('Identity Labs,', 0)}{' '}
            {words('you', 1)} <br className="hg-l" />{words('will', 1)} <br className="hg-p" />{words('be forward-deployed', 1)} <br className="hg-p" />
            {words('in the fastest', 1)} <br className="hg-l" />{words('growing', 1)} <br className="hg-p" />
            {words('tech', 1)} <span>{words('companies', 1, true)}<Logos on={step === 1} /></span>{' '}
            {words('in the', 1)} <br className="hg-p" />{words('world,', 1)} <br className="hg-l" />{words('working directly', 2)} <br className="hg-p" />{words('with', 2)}{' '}
            <span>{words('founders', 2, true)}<Faces on={step === 2} />{words(',', 2)}</span>{' '}
            {words('to', 3)} <br />{words('orchestrate company-', 3)}<br className="hg-p" />
            {words('defining launches', 3)} <br className="hg-l" />{words('that', 3)} <br className="hg-p" />
            {words('drive 10M+ views and', 3)} <br className="hg-p" />{words('$5M+ in', 3)}{' '}
            <span>{words('sales.', 3, true)}<HgDeck on={step === 3} open={open} setOpen={setOpen} /></span>
          </>}
        </h1>}
        {children}
      </div>
    </section>
  );
}
