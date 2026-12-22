'use client';

import { useEffect, useRef } from 'react';
import useNear from './useNear';

/* A silent looping clip that plays only while it is on screen (and not at all for people who ask
   for reduced motion: they see the poster). Keeps sixteen gallery videos from all decoding at once.
   In the names-at-title-size version (html[data-cd-clients="title"], the tabs) the clips run at 1.2x. */
const rate = () => (document.documentElement.dataset.cdClients === 'title' ? 1.2 : 1);
export default function LoopVideo({ src, poster, label, className }: { src: string; poster: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const near = useNear(ref); // (/exp/cd-14) the poster asked for only near the screen

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    v.playbackRate = v.defaultPlaybackRate = rate();
    // the tabs can switch version while it plays
    const mo = new MutationObserver(() => { v.playbackRate = v.defaultPlaybackRate = rate(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-cd-clients'] });
    // loaded a screen ahead (/exp/cd-13, 2026-12-21, the user: the gallery's clips late after the words), its first frame ready
    /* (2026-12-22, the user: on a fast scroll the deck's on-set card stayed empty) a clip scrolled past before it finished loading
       stops downloading: 23 clips, 15 MB, all started on one fast scroll, held up everything below for seconds. It starts again
       when it comes back near. */
    let cut = false;
    const ahead = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (cut) { cut = false; v.src = src; }
        if (v.preload !== 'auto' || v.networkState === v.NETWORK_EMPTY) { v.preload = 'auto'; v.load(); }
      } else if (v.preload === 'auto' && v.networkState === v.NETWORK_LOADING && v.readyState < v.HAVE_ENOUGH_DATA) {
        cut = true; v.pause(); v.removeAttribute('src'); v.load(); v.preload = 'none';
      }
    }, { rootMargin: '100% 0px' });
    /* (/exp/cd-14, 2026-12-21, the user: the gallery laggy) but played only while on the screen: with the screen ahead counted,
       seven clips at once were decoding, some not yet seen */
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { rootMargin: '0px' });
    ahead.observe(v); io.observe(v);
    return () => { ahead.disconnect(); io.disconnect(); mo.disconnect(); };
  }, [src]);

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={near ? poster : undefined}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
    />
  );
}
