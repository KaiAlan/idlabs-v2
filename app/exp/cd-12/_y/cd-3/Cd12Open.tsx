'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { startStatic } from './cd9-static';
import './cd12-open.css';

/* The 'aha' at the film's end (2026-12-15, the user): the film doesn't loop by itself. At its last frame (the
   MacBook Air side on, flat on his hand) the set glitches (Cd5Switch's short glitch, 'cd9-glitch') and at its
   turn the frame is x-rayed as the process's 'aha' (Cd9Aha): black and white and dark, the static over it, a
   vignette round the laptop, and the laptop alone lit: a red and blue split flashing off it, a scan crossing it
   that leaves it in its colour, a sheen down its length, its glow breathing, the whole frame pushing in on it
   (cd12-open.css). Its sound: a hit, a whoosh with the scan, a shine with the sheen (aha-hit.mp3, from the sfx
   library). The caption "We call this the 'aha' moment." It holds HOLD ms, glitches back, and the film plays
   from its start: round and round. 2026-12-15, the user (the first cut was poor, too short): the laptop is a
   cutout of the last frame (a smooth outline read off its edges; cleaned, doubled, sharpened, its colour made the
   aluminium's; local only, as the film), placed by LAP. */
const HOLD = 7000; // (2026-12-15, the user: held longer, 4.6s then 7s)
// the cutout's box in the frame, % of the film's width and height
const LAP = { left: 19.948, top: 51.204, width: 49.896, height: 14.259 };
const HIT = '/assets/cd12/aha-hit.mp3';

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

export default function Cd12Open({ src, still, cut, line, aha, label }: { src: string; still: string; cut: string; line: ReactNode; aha: ReactNode; label: string }) {
  const sec = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const noise = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = sec.current!, f = box.current!, v = film.current!, html = document.documentElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let raf = 0, mx = 0, my = 0, sx = 0, sy = 0, up = html.hasAttribute('data-tv-up'), near = true, heard = false;
    let phase: 'play' | 'aha' = 'play', hold = 0, quiet: (() => void) | null = null;
    const hit = new Audio(HIT); hit.preload = 'auto'; hit.volume = 0.9;
    const soundOn = () => !!document.querySelector('.tv-sound-btn[aria-pressed="true"]') && !html.hasAttribute('data-tv-off');
    const active = () => (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? false;
    // playing while the picture is up and the block is there (Cd3Stage hides it once it has gone)
    const want = () => {
      const on = up && near && el.style.visibility !== 'hidden' && !document.hidden;
      v.muted = !(soundOn() && active());
      v.volume = Math.min(1, Math.max(0, parseFloat(el.style.opacity || '1'))); // (fading with the film as the clients come)
      if (on && v.paused && phase === 'play' && !v.ended) v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
      else if (!on && !v.paused) v.pause();
      const now = on && !v.muted; // (through the 'aha' too, the film stopped on its last frame: the set's bed kept out of the hit's way)
      if (now !== heard) { heard = now; window.dispatchEvent(new CustomEvent('cd11-watch', { detail: now })); }
    };
    // through the set's glitch (at once if it can't play now)
    const glitch = (apply: () => void) => {
      const d = { apply, played: false, short: true };
      window.dispatchEvent(new CustomEvent('cd9-glitch', { detail: d }));
      if (!d.played) apply();
    };
    const enter = () => {
      phase = 'aha';
      // on its very last frame, the one the cutout is of (a slow machine may have stopped a few frames short)
      if (v.duration) v.currentTime = v.duration;
      el.dataset.aha = '';
      quiet = noise.current ? startStatic(noise.current, el) : null;
      if (soundOn() && active() && near) { hit.currentTime = 0; hit.play().catch(() => {}); }
      hold = window.setTimeout(() => glitch(leave), HOLD);
    };
    const leave = () => {
      delete el.dataset.aha; delete el.dataset.jolt;
      quiet?.(); quiet = null;
      phase = 'play';
      v.currentTime = 0;
      want();
    };
    const ended = () => { if (phase === 'play') glitch(enter); };
    v.addEventListener('ended', ended);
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
    return () => { v.removeEventListener('ended', ended); window.clearTimeout(hold); quiet?.(); hit.pause(); btn.disconnect(); for (const g of ['pointerdown', 'keydown', 'touchend']) window.removeEventListener(g, touched); if (heard) window.dispatchEvent(new CustomEvent('cd11-watch', { detail: false })); mo.disconnect(); io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', want); };
  }, []);

  return (
    <section ref={sec} className="cd3-grid cd12-open" aria-label={label}>
      <div ref={box} className="cd12-open-film" aria-hidden="true">
        <div className="cd12-open-in">
          {/* the film's own frame, 16:9, covering the screen: what is placed on it is placed on the film */}
          <div className="cd12-open-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={still} alt="" width={1280} height={720} draggable={false} />
            <video ref={film} src={src} muted playsInline preload="auto" disablePictureInPicture
              onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <i className="cd12-open-vig" />
            <div className="cd12-open-lap" style={{ left: `${LAP.left}%`, top: `${LAP.top}%`, width: `${LAP.width}%`, height: `${LAP.height}%`, '--cut': `url("${cut}")` } as CSSProperties}>
              {/* eslint-disable @next/next/no-img-element */}
              <img className="cd12-lap-r" src={cut} alt="" draggable={false} />
              <img className="cd12-lap-b" src={cut} alt="" draggable={false} />
              <img className="cd12-lap" src={cut} alt="" draggable={false} onError={(e) => { (e.currentTarget.parentElement as HTMLElement).style.display = 'none'; }} />
              {/* eslint-enable @next/next/no-img-element */}
              <i className="cd12-lap-sheen" />
              <i className="cd12-lap-scan" />
            </div>
          </div>
        </div>
        <canvas ref={noise} className="cd12-open-noise" />
      </div>
      <div className="cd12-open-cap">
        <div className="cd12-open-say">{line}</div>
        <div className="cd12-open-aha">{aha}</div>
      </div>
    </section>
  );
}
