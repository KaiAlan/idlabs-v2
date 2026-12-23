'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { LAUNCHES, type Launch } from './data';
import { Aha, Clip, Tile } from './tiles';
import './launch-grids.css';

/* /exp/cd-14-launch-grids (2026-12-22, the user): cd-14's 2-month board, the grid alone, once for each of our other
   launches, every tile that launch's own: day one and the founder’s call coming in, the call with the founder, the Meta Ads Library,
   the 'aha', the ideas in the room, the FigJam board, the inspiration, the storyboard on a timeline and as sheets, the set, the
   edit and the launch film. */

// a launch's place, held while its tiles aren't there
const EMPTY = Array.from({ length: 12 }, (_, k) => <figure key={k} className="lg-tile" style={{ '--k': k } as CSSProperties} />);
const SceneTiles = dynamic(() => import('./SceneTiles'), { ssr: false, loading: () => <>{EMPTY}</> });

/* (2026-12-23, the user: very light on a phone) there a tile is some 160px wide, too small to read what moves in a scene: each
   scene is its picture (scripts/bake-cd14-grids-stills.mjs), only the set and the launch film move, and cd-14's scenes
   aren't downloaded. As launch-grids.css's phone width */
const PHONE = '(max-width: 760px)';
const onPhone = (f: () => void) => { const m = window.matchMedia(PHONE); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };
const STILLS: [k: number, alt: string][] = [
  [0, 'Day one with the founder'], [1, 'On a video call with the founder'], [2, 'In the Meta Ads Library'], [4, 'Ideas flying around the room'],
  [5, 'Rejecting 400+ ideas on a FigJam board'], [6, 'Finding inspiration in unexpected places'], [7, 'The idea becomes a timeline'],
  [8, 'The second by second storyboard'], [10, 'Up at 2am briefing the editing team'],
];
function PhoneTiles({ l }: { l: Launch }) {
  const dir = `/assets/cd14-grids/sm/${l.slug}/m/`;
  return (
    <>
      {STILLS.map(([k, alt]) => <Tile key={k} k={k}><img src={`${dir}${k}.webp`} alt={alt} width={480} height={270} loading="lazy" decoding="async" /></Tile>)}
      <Aha brand={l.brand} />
      <Tile k={9} cap="You’re on set working hands on with the production team"><Clip src={`${dir}onset`} /></Tile>
      <Tile k={11} cap={`The ${l.brand} launch`}><Clip src={`${dir}launch`} /></Tile>
    </>
  );
}

function Grid({ l, n, phone }: { l: Launch; n: number; phone: boolean }) {
  // (2026-12-23) built when it comes within half a screen, dropped when it is most of a screen away again (all six at once
  // are some 8,000 elements); without it, twelve empty tiles hold its place
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const build = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNear(true); }, { rootMargin: '50% 0px' });
    const drop = new IntersectionObserver(([e]) => { if (!e.isIntersecting) setNear(false); }, { rootMargin: '80% 0px' });
    build.observe(el); drop.observe(el);
    return () => { build.disconnect(); drop.disconnect(); };
  }, []);
  return (
    <section className="lg-launch" aria-label={`${l.brand}: ${l.what}`}>
      <header className="lg-launch-h">
        <span className="lg-n">{String(n + 1).padStart(2, '0')}</span>
        <h2>{l.brand} <span>{l.what}</span></h2>
        <span className="lg-views">{l.views} views</span>
      </header>
      <div className="lg-grid" ref={ref}>
        <span className="lg-tick" data-c="tl" /><span className="lg-tick" data-c="tr" /><span className="lg-tick" data-c="bl" /><span className="lg-tick" data-c="br" />
        {!near ? EMPTY : phone ? <PhoneTiles l={l} /> : <SceneTiles l={l} />}
      </div>
    </section>
  );
}

export default function LaunchGrids() {
  const phone = useSyncExternalStore(onPhone, () => window.matchMedia(PHONE).matches, () => false);
  return (
    <main className="lg">
      <h1>This is what the first 2 months as a Creative Director at Identity Labs looks like.</h1>
      <p className="lg-sub">Six of our launches, each one’s two months on a board.</p>
      {LAUNCHES.map((l, n) => <Grid key={l.slug} l={l} n={n} phone={phone} />)}
    </main>
  );
}
