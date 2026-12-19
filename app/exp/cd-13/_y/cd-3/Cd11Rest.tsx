'use client';

import { useEffect } from 'react';

/* /exp/cd-11 (2026-12-14): the boil (cd.css cd-boil, an SVG filter swapped every 120ms) only on what is on
   screen. Left running, or a sideways clip on a big block, desktop Chrome gives up painting the page further
   down: blank stretches, pieces cut off at a line (the user, on cd-5, cd-9 and here). Not seen in headless
   Chrome, so a change that brings it back won't show there. [data-rest]: cd11-watch.css. */
export default function Cd11Rest() {
  useEffect(() => {
    const io = new IntersectionObserver((list) => list.forEach((e) => e.target.toggleAttribute('data-rest', !e.isIntersecting)), { rootMargin: '10% 0px' });
    document.querySelectorAll('.cd3 :is(.cd3-hl, .cd3-ink, .cd3-pic)').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
