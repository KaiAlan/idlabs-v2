import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { myTurn, onTurn } from '../cd-3/turn';
import { useTurn } from './turns';

/* a muted loop that plays only while on screen (and, in a tile that takes turns, on its turn). `src` without its extension: the webm, the mp4 for browsers that can't play it, the webp still */
export function Clip({ src, zoom, mp4 }: { src: string; zoom?: number | [number, 'left']; /** there is only the mp4 (the full-size clips) */ mp4?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let seen = false;
    const set = () => { if (seen && myTurn(v)) v.play().catch(() => {}); else v.pause(); };
    const off = onTurn(v, set);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; set(); });
    io.observe(v);
    return () => { off(); io.disconnect(); };
  }, []);
  return (
    <video ref={ref} poster={`${src}.webp`} muted loop playsInline preload="none" style={zoom ? { scale: String([zoom].flat()[0]), transformOrigin: `${Array.isArray(zoom) ? 'left' : 'center'} top` } : undefined}>
      {!mp4 && <source src={`${src}.webm`} type="video/webm" />}<source src={`${src}.mp4`} type="video/mp4" />
    </video>
  );
}

/* `k`: which of the twelve scenes it is, not its place (that is the launch's order, laid out by launch-grids.css) */
export function Tile({ k, cap, turn, children }: { k: number; cap?: ReactNode; /** it takes turns (turns.ts), of so many seconds */ turn?: number; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useTurn(ref, turn);
  return (
    <figure ref={ref} data-turn={turn} className="lg-tile" style={{ '--k': k } as CSSProperties}>
      <div className="lg-in">{children}</div>
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  );
}

export const Aha = ({ brand }: { brand: string }) => (
  <Tile k={3}><div className="lg-aha"><p>Then it’s back to the drawing board to find {brand}’s <b>‘aha’ moments™</b></p></div></Tile>
);
