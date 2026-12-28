import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Kind } from '../data';
import { myTurn, onTurn } from '../../cd-3/turn';
import { Tile } from '../tiles';
import { SCENES } from '../scenes';
import './own.css';

/* (2026-12-24, the user: the same shots in every launch look the same; then: professional, not childish) each launch's own five
   tiles, for the Bento copies (centred.ts). Every one a different kind of document out of that launch's story, no kind used
   twice across the six. Real frames, real pencil pages (scripts/bake-cd14-own.sh), the ideas and shots of scenes/<slug>.ts.
   Set straight, thin lines, no tape or stickies; no bold; no CSS filters (they blank long pages in Chrome).
   A tile is drawn at twice its box (--wide x --tall px) and scaled to it. It comes in once, when seen: `In`, `Draw` */
export type Own = Partial<Record<Kind, ReactNode>>;

/** `turn`: something in it goes on moving, in turns of so many seconds (turns.ts) */
export function Sheet({ k, name, label, turn, children, style }: { k: number; name: string; label: string; turn?: number; children: ReactNode; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let seen = false;
    const set = () => el.toggleAttribute('data-live', seen && !!turn && myTurn(el));
    const off = onTurn(el, set);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) el.dataset.on = ''; set(); }, { threshold: 0.3 });
    io.observe(el);
    return () => { off(); io.disconnect(); };
  }, [turn]);
  return <Tile k={k} turn={turn}><div ref={ref} className={`ow ${name}`} role="img" aria-label={label} style={style}>{children}</div></Tile>;
}

/** one picture filling the tile (scripts/bake-cd14-process.py); `at`: what stays in view when it is cropped, 0 (left, top) to 1 */
export function Pic({ k, slug, name, label, at: [x, y] = [0.5, 0.5] }: { k: number; slug: string; name: string; label: string; at?: [number, number] }) {
  return <Sheet k={k} name="ow-photo" label={label}><img src={`${own(slug)}x-${name}.webp`} alt="" loading="lazy" decoding="async" style={{ objectPosition: `${x * 100}% ${y * 100}%` }} /></Sheet>;
}

// seconds after the tile is seen
export const at = (d: number, style?: CSSProperties) => ({ 'data-in': '', style: { ...style, '--d': d } as CSSProperties });
export const draw = (d: number, s = 1.2) => ({ 'data-draw': '', pathLength: 1, style: { '--d': d, '--s': s } as CSSProperties });

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`;
export const own = (slug: string) => `/assets/cd14-grids/sm/${slug}/own/`;
export const beats = (slug: string, pick: number[]) => pick.map((n) => { const [s, title, note] = SCENES[slug].shots[n - 1]; return { t: clock(Number(s)), title, note }; });
const ideas = (slug: string) => SCENES[slug].jam.notes;
// `n` rejected ideas short enough for a line, spread over the whole board
export const cuts = (slug: string, n: number, max: number) => { const all = ideas(slug).filter((x) => !x.keep && !/[“”]/.test(x.text) && x.text.length <= max); return Array.from({ length: n }, (_, i) => all[Math.floor((i * all.length) / n)].text); };
export const kept = (slug: string) => SCENES[slug].jam.kept;
export const Page = ({ slug, n, ...p }: { slug: string; n: string; style?: CSSProperties }) => <img src={`${own(slug)}p${n}.webp`} alt="" loading="lazy" decoding="async" {...p} />;
// a voice: its bars in three groups, each moving as one (a layer a bar was most of the board's cost)
export function Wave({ className, bars }: { className: string; bars: number[] }) {
  const n = bars.length, h = Math.max(...bars);
  return (
    <div className={`ow-wave ${className}`} style={{ aspectRatio: `${n * 10} / ${h}` }}>
      {[0, 1, 2].map((g) => (
        <svg key={g} viewBox={`0 0 ${n * 10} ${h}`} preserveAspectRatio="none">
          <path d={bars.map((b, i) => ((i * 2) % 3 === g ? `M${i * 10 + 5} ${(h - b) / 2 + 2.5}V${(h + b) / 2 - 2.5}` : '')).join('')} />
        </svg>
      ))}
    </div>
  );
}
// the same "random" every time
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* a showreel of the pencil pages: hard cuts, each a page or a close-up of it, pushing in a little; the last one is where it rests */
export type Cut = [page: string, ms: number, zoom?: number, x?: number, y?: number];
export function Reel({ slug, cuts: list }: { slug: string; cuts: Cut[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(list.length - 1);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let t = 0;
    const show = (i: number) => { setN(i); t = window.setTimeout(() => show((i + 1) % list.length), list[i][1]); };
    const set = () => { clearTimeout(t); if (myTurn(el)) show(0); else setN(list.length - 1); };
    const off = onTurn(el, set);
    return () => { off(); clearTimeout(t); };
  }, [list]);
  return (
    <div ref={ref} className="ow-reel">
      {list.map(([p, ms, z = 1, x = 50, y = 50], i) => <div key={i} data-now={i === n || undefined} style={{ '--ms': `${ms}ms` } as CSSProperties}><Page slug={slug} n={p} style={{ scale: String(z), transformOrigin: `${x}% ${y}%` }} /></div>)}
    </div>
  );
}
export const reelTime = (list: Cut[]) => (list.reduce((a, c) => a + c[1], 0) - 150) / 1000;
