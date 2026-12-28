'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import './cd11-watch.css';

/* /exp/cd-11 (2026-12-14, the user): a film of its own after the clients, its line above it, coming up in
   the page's scroll as Scene 1 does (small, growing to the page's margins as it reaches the middle: --z),
   but never driven by the scroll nor holding it: an ordinary video, played by a click.
   It is YouTube's own player, not a copy of the film: nothing is asked of YouTube but the still until the
   click. With a mouse the film sits a little bigger than its frame and drifts toward the pointer, as Scene 1's
   does (ScrubVideo's --mx/--my); for that the pointer has to stay the page's (over the player it would be
   YouTube's), so the player's controls are off and the page has its own: a click anywhere on it plays and
   pauses, and a bar to seek. On touch, and with reduced motion, the player as it comes, no drift.
   'cd11-watch' on window as it starts and stops, so the set's sound makes way (Cd5Sound). */

const YT = 'https://www.youtube-nocookie.com';
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function Cd11Watch({ id, title, line, still }: { id: string; title: string; line: ReactNode; still: string }) {
  const sec = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLIFrameElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const [src, setSrc] = useState(''); // the player's address, once asked for
  const [own, setOwn] = useState(false); // the page's controls, not the player's
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [length, setLength] = useState(0);
  const asked = useRef(0); // when a seek was last asked: the player's old time is ignored just after

  const tell = (func: string, args: unknown[] = []) =>
    player.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), YT);

  const start = () => {
    const mine = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setOwn(mine);
    const q = new URLSearchParams({ autoplay: '1', rel: '0', playsinline: '1', enablejsapi: '1', origin: window.location.origin, ...(mine ? { controls: '0', disablekb: '1', fs: '0', iv_load_policy: '3' } : {}), ...(at > 1 ? { start: String(Math.floor(at)) } : {}) });
    setSrc(`${YT}/embed/${id}?${q}`);
  };
  const toggle = () => { if (!src) start(); else tell(playing ? 'pauseVideo' : 'playVideo'); };

  // what the player says: its state and its time
  useEffect(() => {
    if (!src) return;
    const on = (e: MessageEvent) => {
      if (e.origin !== YT || e.source !== player.current?.contentWindow || typeof e.data !== 'string') return;
      let info: { playerState?: number; currentTime?: number; duration?: number } | undefined;
      try { info = JSON.parse(e.data).info; } catch { return; }
      if (!info || typeof info !== 'object') return;
      if (info.playerState === 0) { // over: back to the still
        setSrc(''); setPlaying(false); setAt(0);
        main.current?.focus({ preventScroll: true });
        return;
      }
      if (info.playerState === 1) setPlaying(true);
      if (info.playerState === 2 || info.playerState === 5) setPlaying(false);
      if (info.duration) setLength(info.duration);
      if (info.currentTime !== undefined && performance.now() - asked.current > 600) setAt(info.currentTime);
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [src]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('cd11-watch', { detail: playing }));
    if (!playing) return;
    // with the page's controls, no captions: the frame cuts into them, and there is no button to turn them off
    if (own) player.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'unloadModule', args: ['captions'] }), YT);
    // scrolled away from: paused
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) player.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), YT); }, { threshold: 0.15 });
    io.observe(box.current!);
    return () => { io.disconnect(); window.dispatchEvent(new CustomEvent('cd11-watch', { detail: false })); };
  }, [playing, own]);

  // growing as it comes up, and the pointer's drift, eased
  useEffect(() => {
    const el = sec.current!, f = box.current!;
    if (!document.documentElement.classList.contains('cd-js')) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let raf = 0, mx = 0, my = 0, sx = 0, sy = 0, z = '', near = false;
    const move = (e: PointerEvent) => { mx = (e.clientX / window.innerWidth) * 2 - 1; my = (e.clientY / window.innerHeight) * 2 - 1; };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const H = window.innerHeight;
      // 0 with the section's top 0.75 of the screen down, 1 as it reaches the screen's
      const v = ease(clamp(1 - el.getBoundingClientRect().top / (H * 0.75))).toFixed(4);
      if (v !== z) { z = v; f.style.setProperty('--z', v); }
      if (fine && (Math.abs(mx - sx) > 0.0005 || Math.abs(my - sy) > 0.0005)) {
        sx += (mx - sx) * 0.08; sy += (my - sy) * 0.08;
        f.style.setProperty('--mx', sx.toFixed(4)); f.style.setProperty('--my', sy.toFixed(4));
      }
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === near) return;
      near = e.isIntersecting;
      if (near) raf = requestAnimationFrame(frame);
      else { cancelAnimationFrame(raf); setSrc(''); setPlaying(false); } // well past: the player put away (Cd11Rest); a click goes on from there
    }, { rootMargin: '50% 0px' });
    io.observe(el);
    if (fine) window.addEventListener('pointermove', move, { passive: true });
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); };
  }, []);

  const bare = !!src && !own; // the player as it comes
  return (
    <section ref={sec} className="cd11-watch" aria-label={title}>
      {line}
      <div ref={box} className="cd11-film" data-playing={playing ? '' : undefined} data-bare={bare ? '' : undefined}>
        <div className="cd11-film-in">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={still} alt="" width={1280} height={720} loading="lazy" draggable={false} />
          {src && (
            <iframe
              ref={player} src={src} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin" tabIndex={bare ? 0 : -1}
              onLoad={() => player.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id, channel: 'widget' }), YT)}
            />
          )}
        </div>
        {!bare && (
          <button ref={main} type="button" className="cd11-play" onClick={toggle} aria-label={`${playing ? 'Pause' : 'Play'}: ${title}`}>
            {(!src || (!playing && at > 0)) && (
              <span aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M7.5 4.6v14.8L19.6 12z" fill="currentColor" /></svg></span>
            )}
          </button>
        )}
        {src && own && length > 0 && (
          <div className="cd11-bar">
            <input
              type="range" min={0} max={length} step={0.1} value={at} aria-label="Seek" aria-valuetext={`${clock(at)} of ${clock(length)}`}
              style={{ '--at': `${(at / length) * 100}%` } as React.CSSProperties}
              onChange={(e) => { const t = Number(e.target.value); asked.current = performance.now(); setAt(t); tell('seekTo', [t, true]); }}
            />
            <span>{clock(at)} / {clock(length)}</span>
          </div>
        )}
      </div>
    </section>
  );
}
