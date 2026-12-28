'use client';

import { useEffect, useState, type RefObject } from 'react';

/* /exp/cd-14 (2026-12-21, the user's engineer friend: ~50 pictures fetched at load for sections far below): true once
   the element comes within `margin` of the screen (then stays true), so a video's poster or a background picture is
   asked for only then. The window's height and a half ahead by default: in well before it shows, even on a fast
   scroll. No IntersectionObserver (old browsers): true at once, as before. */
export default function useNear(ref: RefObject<Element | null>, margin = '150% 0px') {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === 'undefined') { setNear(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return near;
}
