'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';

/* The launch films at the end of the sentence (after Gregory Lallé's piece, x.com/greglalle/status/2120818902158761997):
   a small stack in the line, one film after another. Move onto it, or tap it, and it grows into a deck over the text; drag a
   film either way, or click, for the next. Leaving it, tapping outside, Escape or scrolling on puts it back.
   The deck is always laid out at its large size and scaled down into the line, so it stays sharp and only transforms move. */

const D = '/assets/cd14-grids/sm/';
const FILMS: [slug: string, name: string][] = [['lovable', 'Lovable'], ['akai', 'Akai'], ['matic', 'Matic'], ['fishaudio', 'Fish Audio'], ['playerzero', 'PlayerZero'], ['pocketfm', 'Pocket FM']];
const N = FILMS.length;
const REST = ['rotate(1deg)', 'translate(1.5%, -4%) rotate(-6deg)', 'translate(1%, -2%) rotate(5deg)'];
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type Props = { on: boolean; open: boolean; setOpen: (v: boolean) => void };

export default function HgDeck({ on, open, setOpen }: Props) {
  const slot = useRef<HTMLSpanElement>(null);
  const deck = useRef<HTMLButtonElement>(null);
  const cards = useRef<(HTMLSpanElement | null)[]>([]);
  const drag = useRef<{ id: number; x: number; t: number; dx: number; opened: boolean } | null>(null);
  const [top, setTop] = useState(0);
  const [place, setPlace] = useState({ k: 0.15, x: 0, y: 0 });

  // the scale that fits the line, and the nudge that keeps the large deck on the screen
  const fit = useCallback(() => {
    const s = slot.current, d = deck.current;
    if (!s || !d || !s.offsetWidth) return;
    const r = s.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight;
    const vw = document.documentElement.clientWidth, vh = window.innerHeight, edge = vw < 700 ? 16 : 40, foot = edge + 44;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const clamp = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)));
    setPlace({ k: r.width / w, x: clamp(cx, edge + w / 2, vw - edge - w / 2) - cx, y: clamp(cy, edge + h / 2, vh - foot - h / 2) - cy });
  }, []);

  useEffect(() => {
    if (!on) { setOpen(false); return; }
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [on, fit, setOpen]);

  // send the top film off to one side; the one under it is then the top
  const next = useCallback((dir: 1 | -1 = 1, from = 0) => {
    setTop((t) => {
      const el = cards.current[t];
      if (el && !still()) {
        el.getAnimations().forEach((a) => a.id === 'fly' && a.cancel());
        el.animate([
          { transform: `translateX(${from}px) rotate(${1 + from / 40}deg)`, opacity: 1, zIndex: 20 },
          { transform: `translateX(${dir * 78}%) rotate(${dir * 9}deg)`, opacity: 0, zIndex: 20 },
        ], { duration: open ? 620 : 900, easing: 'cubic-bezier(.35, .1, .25, 1)', id: 'fly' });
      }
      return (t + 1) % N;
    });
  }, [open]);

  // small, it goes round by itself
  useEffect(() => {
    if (!on || open || still()) return;
    const t = setInterval(() => { if (!document.hidden) next(1); }, 3600);
    return () => clearInterval(t);
  }, [on, open, next]);

  // only the top film plays
  useEffect(() => {
    cards.current.forEach((c, i) => {
      const v = c?.querySelector('video');
      if (!v) return;
      if (on && i === top && (open || !still())) v.play().catch(() => {});
      else v.pause();
    });
  }, [on, open, top]);

  // large: tapping anywhere else, or scrolling on, puts it back
  useEffect(() => {
    if (!open) return;
    const from = window.scrollY;
    const away = () => { if (Math.abs(window.scrollY - from) > 40) setOpen(false); };
    const out = (e: globalThis.PointerEvent) => { if (!deck.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', out);
    window.addEventListener('scroll', away, { passive: true });
    return () => { document.removeEventListener('pointerdown', out); window.removeEventListener('scroll', away); };
  }, [open, setOpen]);

  const grow = () => { fit(); setOpen(true); };
  const pull = (dx: number | null) => {
    const el = cards.current[top];
    if (!el) return;
    el.style.transition = dx === null ? '' : 'none';
    el.style.transform = dx === null ? REST[0] : `translateX(${dx}px) rotate(${1 + dx / 40}deg)`;
  };

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, t: e.timeStamp, dx: 0, opened: open };
    if (open) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (d && d.id === e.pointerId && d.opened) { d.dx = e.clientX - d.x; pull(d.dx); return; }
    // a real move onto it, not the page scrolling it under a resting cursor
    if (!d && !open && on && e.pointerType === 'mouse' && (e.movementX || e.movementY)) grow();
  };
  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId) return;
    if (!d.opened) { grow(); return; }
    const speed = Math.abs(d.dx) / Math.max(1, e.timeStamp - d.t);
    const far = Math.abs(d.dx) > e.currentTarget.offsetWidth * 0.18 || (Math.abs(d.dx) > 24 && speed > 0.4);
    pull(null);
    if (far || Math.abs(d.dx) < 6) next(d.dx < 0 ? -1 : 1, d.dx);
    if (e.pointerType === 'mouse') {
      const r = e.currentTarget.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) setOpen(false);
    }
  };
  const onCancel = () => { if (drag.current?.opened) pull(null); drag.current = null; };
  const onLeave = (e: PointerEvent) => { if (e.pointerType === 'mouse' && !drag.current) setOpen(false); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (open) next(1); else grow(); }
    else if (open && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); next(e.key === 'ArrowRight' ? 1 : -1); }
  };

  return (
    <span className="hg-slot hg-films" data-slot="3" data-on={on || undefined}><span className="hg-room" ref={slot}>
      <button type="button" className="hg-deck" ref={deck} data-open={open || undefined} disabled={!on}
        aria-label={open ? `${FILMS[top][1]} launch film. Next film` : 'Look through our launch films'}
        style={{ '--k': place.k, '--x': `${place.x}px`, '--y': `${place.y}px` } as CSSProperties}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel} onPointerLeave={onLeave}
        onKeyDown={onKey} onBlur={() => setOpen(false)}>
        {FILMS.map(([slug, name], i) => {
          const at = (i - top + N) % N;
          return (
            <span key={slug} className="hg-card" ref={(el) => { cards.current[i] = el; }}
              style={{ transform: REST[Math.min(at, 2)], zIndex: N - at, opacity: at < 3 ? 1 : 0, backgroundImage: `url(${D}${slug}/launch.webp)` }}>
              <video src={`${D}${slug}/launch.mp4`} poster={`${D}${slug}/launch.webp`} muted loop playsInline preload="none" aria-label={name} />
            </span>
          );
        })}
        <span className="hg-pill" aria-hidden="true">{FILMS[top][1]}</span>
      </button>
    </span></span>
  );
}
