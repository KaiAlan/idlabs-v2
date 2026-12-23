import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/* a muted loop that plays only while on screen. `src` without its extension: the webm, the mp4 for browsers that can't play it, the webp still */
export function Clip({ src, zoom }: { src: string; zoom?: number | [number, 'left'] }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} poster={`${src}.webp`} muted loop playsInline preload="none" style={zoom ? { scale: String([zoom].flat()[0]), transformOrigin: `${Array.isArray(zoom) ? 'left' : 'center'} top` } : undefined}>
      <source src={`${src}.webm`} type="video/webm" /><source src={`${src}.mp4`} type="video/mp4" />
    </video>
  );
}

export function Tile({ k, arrow, cap, children }: { k: number; arrow?: 'r' | 'l' | 'd'; cap?: ReactNode; children: ReactNode }) {
  return (
    <figure className="lg-tile" data-arrow={arrow} style={{ '--k': k } as CSSProperties}>
      <div className="lg-in">{children}</div>
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  );
}

export const Aha = ({ brand }: { brand: string }) => (
  <Tile k={3} arrow="d"><div className="lg-aha"><p>Then it’s back to the drawing board to find {brand}’s <b>‘aha’ moments™</b></p></div></Tile>
);
