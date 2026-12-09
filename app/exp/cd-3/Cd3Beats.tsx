'use client';

import { useEffect } from 'react';
import { DRIFT, block, clamp, clear, clearPart, wave } from './Cd3Stage';

/* /exp/cd-5's process lines (.cd3-c5): the page scrolls as ever, and each line, rising into the middle
   of the screen, holds there a moment (sticky, cd3.css) and goes on up (2026-12-03, the user). As it
   comes up its words rise in one after another and it sharpens; as it goes on up they lift out and
   fade (Cd3Stage's wave and block, a lighter blur than the top's). Drawn from where the line's box
   actually is. Not for reduced motion. */
const IN0 = 0.62, IN1 = 0.04; // screens below the middle: the line starts coming in, and is in
const OUT0 = 0.04, OUT1 = 0.5; // screens above it: starts going, and is gone
const BLUR = 3; // px at most
/* A line the next scene rises over (.cd3-under, /exp/cd-5's "Our Creative Process"; 2026-12-09, the user):
   held, it goes as the film comes up under it, not as its own box ends, and goes the way the clients'
   note does (Cd3Stage: the words lifting out one after another, the block blurring up to 10px and
   drifting up). From the film's top at UNDER0 of the screen's height to UNDER1. */
const UNDER0 = 0.72, UNDER1 = 0.5, NOTE_BLUR = 10;
/* and it eases into the middle: over the last SETTLE screens of its way up it slows to rest, where the
   sticky box alone moved it at the scroll's full speed and stopped it dead, which looked like a rush at
   the end (the bulge magnifies the middle; 2026-12-09, the user). Its distance from the middle goes as
   2u^2 - u^3 of the box's (u = that distance / SETTLE): the scroll's speed as it starts, none at the end. */
const SETTLE = 0.25;

export default function Cd3Beats() {
  useEffect(() => {
    if (!document.documentElement.classList.contains('cd-js')) return;
    const items = [...document.querySelectorAll<HTMLElement>('.cd3-c5 :is(.cd3-step, .cd3-beat)')].map((el) => {
      const box = el.querySelector<HTMLElement>('.cd3-in')!;
      const film = el.classList.contains('cd3-under') ? el.nextElementSibling?.querySelector<HTMLElement>('.cd-frame') ?? null : null;
      return { el, box, film, parts: [...box.querySelectorAll<HTMLElement>('.cd-w')] };
    });
    let raf = 0;
    const draw = () => {
      raf = 0;
      const H = window.innerHeight;
      for (const { el, box, film, parts } of items) {
        // the box is the screen's height and held at its top while stuck: its top, in screens, is how
        // far its middle is from the screen's
        const r = el.getBoundingClientRect();
        const top = Math.min(Math.max(r.top, 0), r.bottom - H); // where the sticky box sits
        const c = top / H;
        if (c > 1 || c < -1) { if (box.style.opacity !== '0') box.style.opacity = '0'; continue; }
        const e = clamp((IN0 - c) / (IN0 - IN1));
        if (film) {
          const x = Math.max(clamp((UNDER0 - film.getBoundingClientRect().top / H) / (UNDER0 - UNDER1)), clamp((-c - OUT0) / (OUT1 - OUT0)));
          const u = clamp(c / SETTLE), ease = c > 0 && c < SETTLE ? (SETTLE * (2 * u * u - u * u * u) - c) * H : 0;
          block(box, e, x, -DRIFT * x + ease, x > 0 ? NOTE_BLUR : BLUR);
          if (e <= 0 || x >= 1) continue;
          wave(parts, e, x);
          continue;
        }
        const x = clamp((-c - OUT0) / (OUT1 - OUT0));
        block(box, e, x, 0, BLUR);
        if (e <= 0 || x >= 1) continue;
        wave(parts, e, x);
      }
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      for (const { box, parts } of items) { clear(box); box.removeAttribute('data-moving'); parts.forEach(clearPart); }
    };
  }, []);
  return null;
}
