'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import './cd12-open.css';

/* /exp/cd-12 (2026-12-15, the user): the page opens on the film, the whole screen: Steve Jobs unveiling the
   first MacBook Air. The set's switching on plays over it (Cd5Page, Cd5Tv); as the picture comes up
   (html[data-tv-up]) it starts, muted, and loops. Its line, a caption on it. With a mouse it sits a little
   bigger than the screen and drifts toward the pointer (cd-11's film's, Cd11Watch). It is the first block
   of the page's stage (Cd3Stage), the clients coming in over the next scroll; it stops while it is gone.
   The file itself is local only (public/assets/cd5/local, git-ignored: Apple's footage, not ours to ship):
   where it is missing, the still. Reduced motion: the still, no film, no drift.
   Its sound (2026-12-15, the user): heard when the page's sound is on (Cd5Sound's button) and the browser lets
   it, after the visitor's first click or key; till then it plays muted. While it is heard, 'cd11-watch' (true)
   so the set's own sound makes way (Cd5Sound), and back (false) when it stops or goes quiet. */

export default function Cd12Open({ src, still, line, label }: { src: string; still: string; line: ReactNode; label: string }) {
  const sec = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = sec.current!, f = box.current!, v = film.current!, html = document.documentElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let raf = 0, mx = 0, my = 0, sx = 0, sy = 0, up = html.hasAttribute('data-tv-up'), near = true, heard = false;
    const soundOn = () => !!document.querySelector('.tv-sound-btn[aria-pressed="true"]') && !html.hasAttribute('data-tv-off');
    const active = () => (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? false;
    // playing while the picture is up and the block is there (Cd3Stage hides it once it has gone)
    const want = () => {
      const on = up && near && el.style.visibility !== 'hidden' && !document.hidden;
      v.muted = !(soundOn() && active());
      v.volume = Math.min(1, Math.max(0, parseFloat(el.style.opacity || '1'))); // (fading with the film as the clients come)
      if (on && v.paused) v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
      else if (!on && !v.paused) v.pause();
      const now = on && !v.muted;
      if (now !== heard) { heard = now; window.dispatchEvent(new CustomEvent('cd11-watch', { detail: now })); }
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
    mo.observe(html, { attributes: true, attributeFilter: ['data-tv-up', 'data-tv-off'] });
    // the sound's button flipped
    const btn = new MutationObserver(want);
    const watchBtn = () => { const b = document.querySelector('.tv-sound-btn'); if (b) btn.observe(b, { attributes: true, attributeFilter: ['aria-pressed'] }); return !!b; };
    if (!watchBtn()) window.setTimeout(watchBtn, 1500);
    // the first click or key: the browser lets it be heard from then (after the page's own handlers)
    const touched = () => window.setTimeout(want, 0);
    for (const g of ['pointerdown', 'keydown', 'touchend']) window.addEventListener(g, touched, { passive: true });
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (near) raf = requestAnimationFrame(frame);
      want();
    });
    io.observe(el);
    if (fine) window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', want);
    return () => { btn.disconnect(); for (const g of ['pointerdown', 'keydown', 'touchend']) window.removeEventListener(g, touched); if (heard) window.dispatchEvent(new CustomEvent('cd11-watch', { detail: false })); mo.disconnect(); io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', want); };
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
