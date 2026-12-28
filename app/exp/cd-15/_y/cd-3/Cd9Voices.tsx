'use client';

import { inRowNow } from './turn';
import { useEffect, useRef, useState } from 'react';
import './cd9-voices.css';

/* /exp/cd-9 (2026-12-12, the user): the page's end, "Videos of Alex, Jonathan, Mehul talking about our
   creative process" (the copy doc's 4), as the home page's launches (components/flow/LaunchesReel, Float IV):
   big 16:9 cards side by side, one in the middle, the next peeking in past the side. Empty placeholders until
   the videos land. The section holds a pinned screen and the page's scroll slides the row sideways, resting
   on each card (as the launches do on phones). The sides of the card (a chevron, a soft shade on hover), the
   arrow keys, a click on a peeking card and a sideways drag or swipe go to a card too: they scroll the page
   there, so the two never disagree.
   Reduced motion: the row follows the scroll, nothing eases. */
const REST = 0.3; // screens of scroll a card rests for
const MOVE = 0.7; // and the slide on to the next
const EASE = 0.11; // how far the row moves toward the scroll's place each frame (at 60fps)

type Lenis = { scrollTo: (y: number, o?: { duration?: number }) => void };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function Cd9Voices({ label, people }: { label: string; people: string[] }) {
  const root = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const last = people.length - 1;
  // the row's own state, outside React: where it is (cards from the first), and a drag's
  const st = useRef({ pos: 0, drag: null as null | { x: number; id: number; from: number; on: boolean }, dragged: false, kick: () => {} });

  // the page scrolled to where card k rests
  const go = (k: number) => {
    const el = root.current;
    if (!el) return;
    const n = clamp(k, 0, last);
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = top + (n * (REST + MOVE) + (n === 0 ? 0 : REST / 2)) * window.innerHeight;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (lenis && !still) lenis.scrollTo(y, { duration: 0.9 });
    else window.scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    const el = root.current!, r = row.current!, s = st.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, then = 0, cur = 0;
    const frame = (now: number) => {
      raf = 0;
      const box = el.getBoundingClientRect(), H = window.innerHeight;
      const x = Math.max(0, -box.top / H), k = Math.min(last, Math.floor(x / (REST + MOVE)));
      const to = Math.min(last, k + inOut(clamp((x - k * (REST + MOVE) - REST) / MOVE)));
      const dt = Math.min(64, then ? now - then : 16.7);
      then = now;
      if (!s.drag?.on) {
        s.pos = still ? to : s.pos + (to - s.pos) * (1 - Math.pow(1 - EASE, dt / 16.7));
        if (Math.abs(to - s.pos) < 0.0005) s.pos = to;
      }
      r.style.setProperty('--at', s.pos.toFixed(4));
      r.toggleAttribute('data-sliding', Math.abs(s.pos - Math.round(s.pos)) > 0.01);
      const n = Math.round(s.pos);
      if (n !== cur) { cur = n; setAt(n); }
      if (!s.drag?.on && s.pos !== to) raf = requestAnimationFrame(frame);
      else then = 0;
    };
    s.kick = () => { if (!raf && !inRowNow()) raf = requestAnimationFrame(frame); };
    s.kick();
    window.addEventListener('scroll', s.kick, { passive: true });
    window.addEventListener('resize', s.kick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', s.kick);
      window.removeEventListener('resize', s.kick);
    };
  }, [last]);

  const onDown = (e: React.PointerEvent) => {
    st.current.dragged = false;
    if (e.button === 0) st.current.drag = { x: e.clientX, id: e.pointerId, from: st.current.pos, on: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const s = st.current, d = s.drag, r = row.current;
    if (!d || !r) return;
    const dx = e.clientX - d.x;
    if (!d.on && Math.abs(dx) > 6) { d.on = s.dragged = true; r.setPointerCapture(d.id); r.dataset.dragging = ''; }
    if (d.on) { s.pos = clamp(d.from - dx / (r.firstElementChild as HTMLElement).offsetWidth, -0.15, last + 0.15); s.kick(); }
  };
  // let go: past a small pull, on to the next card that way
  const onUp = (e: React.PointerEvent) => {
    const s = st.current, d = s.drag;
    s.drag = null;
    if (!d?.on) return;
    delete row.current!.dataset.dragging;
    const dx = e.clientX - d.x;
    go(e.type !== 'pointercancel' && Math.abs(dx) > 60 ? Math.round(s.pos + (dx < 0 ? 0.35 : -0.35)) : Math.round(d.from));
    s.kick();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); }
  };

  return (
    <section className="cd9-v" ref={root} style={{ '--run': last * (REST + MOVE) + REST } as React.CSSProperties}
      aria-roledescription="carousel" aria-label={label}>
      <div className="cd9-v-pin">
        <div className="cd9-v-row" ref={row} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          onClickCapture={(e) => { if (st.current.dragged) { e.preventDefault(); e.stopPropagation(); st.current.dragged = false; } }}>
          {people.map((name, k) => (
            <figure key={name} className="cd9-v-card" data-on={k === at || undefined} style={{ '--k': k } as React.CSSProperties}
              role="group" aria-roledescription="slide" aria-label={`${name}, ${k + 1} of ${people.length}`}
              onClick={k === at ? undefined : () => go(k)}>
              <p className="cd9-v-note">Video to come</p>
              <figcaption className="cd9-v-name">{name}</figcaption>
            </figure>
          ))}
          {([-1, 1] as const).map((d) => (
            <button key={d} type="button" className="cd9-v-side" data-side={d < 0 ? 'l' : 'r'} disabled={d < 0 ? at === 0 : at === last}
              onClick={() => go(at + d)} onKeyDown={onKey} aria-label={d < 0 ? 'Previous video' : 'Next video'}>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d={d < 0 ? 'M15 4 7 12l8 8' : 'M9 4l8 8-8 8'} fill="none" stroke="currentColor" strokeWidth="1.1" /></svg>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
