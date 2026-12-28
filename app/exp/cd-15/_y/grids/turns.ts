import { useEffect, type RefObject } from 'react';

/* (2026-12-24, an engineer friend of the user's: the page lagged, some nine scenes of a board running at once) the scenes take
   turns: TOGETHER of them play, page-wide, the rest stand finished. A tile that takes turns has data-turn (its seconds: once
   through its story, stopping on its finished state) and, while it plays, data-play; it hears 'turn' when that changes. Its
   turn comes when half of it is on screen, the one that has waited longest first. The launch films are outside this: they
   play whenever on screen. Reduced motion: no turns, every scene stands as it did. The scenes shared with /exp/cd-14
   (../cd-3) ask cd-3/turn.ts, which there always says yes. */
const TOGETHER = 2;
type T = { el: HTMLElement; ms: number; seen: boolean; ended: number; until: number };
const all = new Set<T>();
let timer = 0;

const say = (t: T, on: boolean) => { t.el.toggleAttribute('data-play', on); t.el.dispatchEvent(new Event('turn')); };
const stop = (t: T) => { t.until = 0; t.ended = performance.now(); say(t, false); };
function pass() {
  clearTimeout(timer);
  const now = performance.now();
  for (const t of all) if (t.until && (!t.seen || document.hidden || now >= t.until)) stop(t);
  if (document.hidden || (window as unknown as { __cd15moving?: boolean }).__cd15moving) return; // (/exp/cd-15: none set going while the row moves)
  const waiting = [...all].filter((t) => t.seen && !t.until).sort((a, b) => a.ended - b.ended);
  let on = [...all].filter((t) => t.until).length;
  while (on < TOGETHER && waiting.length) { const t = waiting.shift()!; t.until = now + t.ms; say(t, true); on++; }
  const next = Math.min(...[...all].map((t) => t.until || Infinity));
  if (next < Infinity) timer = window.setTimeout(pass, next - now + 20);
}

export function useTurn(ref: RefObject<HTMLElement | null>, seconds?: number) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !seconds || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t: T = { el, ms: seconds * 1000, seen: false, ended: 0, until: 0 };
    all.add(t);
    if (all.size === 1) { document.addEventListener('visibilitychange', pass); window.addEventListener('cd15-still', pass); }
    const io = new IntersectionObserver(([e]) => { t.seen = e.intersectionRatio >= 0.5; pass(); }, { threshold: [0, 0.5] });
    io.observe(el);
    return () => { io.disconnect(); all.delete(t); el.removeAttribute('data-play'); if (!all.size) { document.removeEventListener('visibilitychange', pass); window.removeEventListener('cd15-still', pass); } pass(); };
  }, [ref, seconds]);
}
