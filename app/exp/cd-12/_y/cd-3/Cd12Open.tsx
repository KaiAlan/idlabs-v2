'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import './cd12-open.css';

/* /exp/cd-12 (2026-12-15, the user): the page opens on the film, the whole screen: Steve Jobs unveiling the
   first MacBook Air. The set's switching on plays over it (Cd5Page, Cd5Tv); as the picture comes up
   (html[data-tv-up]) it starts, muted, and loops. Its line, a caption on it. With a mouse it sits a little
   bigger than the screen and drifts toward the pointer (cd-11's film's, Cd11Watch). It is the first block
   of the page's stage (Cd3Stage), the clients coming in over the next scroll; it stops while it is gone.
   The file itself is local only (public/assets/cd5/local, git-ignored: Apple's footage, not ours to ship):
   where it is missing, the still. Reduced motion: the still, no film, no drift. */

export default function Cd12Open({ src, still, line, label }: { src: string; still: string; line: ReactNode; label: string }) {
  const sec = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = sec.current!, f = box.current!, v = film.current!, html = document.documentElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let raf = 0, mx = 0, my = 0, sx = 0, sy = 0, up = html.hasAttribute('data-tv-up'), near = true;
    // playing while the picture is up and the block is there (Cd3Stage hides it once it has gone)
    const want = () => {
      const on = up && near && el.style.visibility !== 'hidden' && !document.hidden;
      if (on && v.paused) v.play().catch(() => {});
      else if (!on && !v.paused) v.pause();
    };
    const move = (e: PointerEvent) => { mx = (e.clientX / window.innerWidth) * 2 - 1; my = (e.clientY / window.innerHeight) * 2 - 1; };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      want();
      if (fine && (Math.abs(mx - sx) > 0.0005 || Math.abs(my - sy) > 0.0005)) {
        sx += (mx - sx) * 0.08; sy += (my - sy) * 0.08;
        f.style.setProperty('--mx', sx.toFixed(4)); f.style.setProperty('--my', sy.toFixed(4));
      }
    };
    const mo = new MutationObserver(() => { up = html.hasAttribute('data-tv-up'); want(); });
    mo.observe(html, { attributes: true, attributeFilter: ['data-tv-up'] });
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (near) raf = requestAnimationFrame(frame);
      want();
    });
    io.observe(el);
    if (fine) window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', want);
    return () => { mo.disconnect(); io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', want); };
  }, []);

  return (
    <section ref={sec} className="cd3-grid cd12-open" aria-label={label}>
      <div ref={box} className="cd12-open-film" aria-hidden="true">
        <div className="cd12-open-in">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={still} alt="" width={1280} height={720} draggable={false} />
          <video ref={film} src={src} muted loop playsInline preload="auto" disablePictureInPicture
            onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        </div>
      </div>
      <div className="cd12-open-cap">{line}</div>
    </section>
  );
}
