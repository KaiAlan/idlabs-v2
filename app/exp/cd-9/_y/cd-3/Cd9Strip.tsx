'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/* /exp/cd-9 (2026-12-12, the user, after igochi.studio/studio): the process from the 'aha' moment's scene
   to the set's, sideways. The section is as tall as the strip is wide (less a screen), and holds a pinned
   screen; scrolling down slides the strip left. Groups of pictures (close together) and short text blocks
   between them (well apart), each centred on the screen's height.
   The strip eases after the scroll (wheel steps glide); the text blocks lag a little behind the pictures
   (depth), and the pictures grow to their size as they come in from the right. A text block's ink words
   fill in as it comes toward the middle (--p, as Cd3Scroll's do going up the page: cd3.css .cd3-ink).
   Reduced motion: the strip follows the scroll, nothing else moves. */
const INK0 = 0.92, INK1 = 0.42; // a text block's left edge, in screen widths: its ink starts, and is full
const EASE = 0.09; // how far the strip moves toward the scroll's place each frame (at 60fps)
const TEXT_LAG = 0.08; // the text's lag behind the pictures, a share of its distance from the middle
const GROW = 0.08; // the pictures' shrink at the right edge, growing to their size by the middle

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export default function Cd9Strip({ label, children }: { label: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const track = el.querySelector<HTMLElement>('.cd9-h-track')!;
    const items = [...el.querySelectorAll<HTMLElement>('.cd9-h-item')].map((node) => ({
      node, text: node.classList.contains('cd9-h-text'), mid: 0,
    }));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let travel = 0, raf = 0, cur = -1, last = 0;
    // the section's height: the strip's travel, plus the pinned screen itself; each piece's middle along
    // the strip, measured at rest
    const size = () => {
      const vw = document.documentElement.clientWidth;
      track.style.transform = 'none';
      for (const it of items) { it.node.style.transform = 'none'; it.mid = it.node.offsetLeft + it.node.offsetWidth / 2; }
      travel = Math.max(0, track.scrollWidth - vw);
      el.style.height = `${travel + window.innerHeight}px`;
      cur = -1;
      kick();
    };
    const target = () => {
      const r = el.getBoundingClientRect();
      return travel > 0 ? clamp(-r.top / travel) * travel : 0;
    };
    const frame = (now: number) => {
      raf = 0;
      const r = el.getBoundingClientRect(), H = window.innerHeight;
      if (r.bottom < -H || r.top > H * 2) { cur = -1; return; }
      const to = target();
      // eased toward the scroll's place, by the time since the last frame (the same at any frame rate)
      const dt = Math.min(64, last ? now - last : 16.7);
      last = now;
      cur = cur < 0 || still ? to : cur + (to - cur) * (1 - Math.pow(1 - EASE, dt / 16.7));
      if (Math.abs(to - cur) < 0.3) cur = to;
      track.style.transform = `translate3d(${(-cur).toFixed(1)}px, 0, 0)`;
      const vw = document.documentElement.clientWidth;
      for (const it of items) {
        const c = (it.mid - cur - vw / 2) / vw; // its middle from the screen's, in screen widths
        if (Math.abs(c) > 1.5) continue;
        if (it.text) {
          // a nearer layer: the text a little slower than the pictures; its ink filling in on its way in
          if (!still) it.node.style.transform = `translate3d(${(-c * vw * TEXT_LAG).toFixed(1)}px, 0, 0)`;
          const x = (it.node.getBoundingClientRect().left) / vw;
          it.node.style.setProperty('--p', clamp((INK0 - x) / (INK0 - INK1)).toFixed(4));
        } else if (!still) {
          // the pictures growing to their size as they come in from the right
          const g = clamp((c - 0.15) / 0.55);
          it.node.style.transform = `scale(${(1 - GROW * g).toFixed(4)})`;
        }
      }
      if (cur !== to) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    size();
    let alive = true;
    document.fonts.ready.then(() => { if (alive) size(); });
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', size);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', size);
    };
  }, []);

  return (
    <section className="cd9-h" ref={root} aria-label={label}>
      <div className="cd9-h-pin">
        <div className="cd9-h-track">{children}</div>
      </div>
    </section>
  );
}
