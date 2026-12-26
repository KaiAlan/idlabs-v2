'use client';

import dynamic from 'next/dynamic';
import { startTransition, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { LAUNCHES, type Kind, type Launch } from './data';
import { Aha, Clip, Tile } from './tiles';
import Wireframes from './Wireframes';
import { CENTRED, type Centred } from './centred';
import './centred.css';
import './launch-grids.css';

/* /exp/cd-14-launch-grids (2026-12-22, the user): cd-14's 2-month board, the grid alone, once for each of our other
   launches, every tile that launch's own: day one and the founder’s call coming in, the call with the founder, the Meta Ads Library,
   the 'aha', the ideas in the room, the FigJam board, the inspiration, the storyboard on a timeline and as sheets, the set, the
   edit and the launch film. */

// a launch's place, held while its tiles aren't there
const EMPTY = Array.from({ length: 12 }, (_, k) => <figure key={k} className="lg-tile" />);
const CentredTiles = dynamic(() => import('./CentredTiles'), { ssr: false });
const SceneTiles = dynamic(() => import('./SceneTiles'), { ssr: false, loading: () => <>{EMPTY}</> });

/* (2026-12-23, the user: very light on a phone) there a tile is some 160px wide, too small to read what moves in a scene: each
   scene is its picture (scripts/bake-cd14-grids-stills.mjs), only the set and the launch film move, and cd-14's scenes
   aren't downloaded. As launch-grids.css's phone width */
const PHONE = '(max-width: 760px)';
const onPhone = (f: () => void) => { const m = window.matchMedia(PHONE); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };
const STILLS: Partial<Record<Kind, [k: number, alt: string]>> = {
  day1: [0, 'Day one with the founder'], call: [1, 'On a video call with the founder'], ads: [2, 'In the Meta Ads Library'],
  wall: [4, 'Ideas flying around the room'], jam: [5, 'Rejecting 400+ ideas on a FigJam board'], mac: [6, 'Finding inspiration in unexpected places'],
  line: [7, 'The idea becomes a timeline'], board: [8, 'The second by second storyboard'], edit: [10, 'Up at 2am briefing the editing team'],
};
function PhoneTiles({ l, order = l.order }: { l: Launch; order?: Kind[] }) {
  const dir = `/assets/cd14-grids/sm/${l.slug}/m/`;
  return order.map((t) => {
    const still = STILLS[t];
    if (still) return <Tile key={t} k={still[0]}><img src={`${dir}${still[0]}.webp`} alt={still[1]} width={480} height={270} loading="lazy" decoding="async" /></Tile>;
    if (t === 'aha') return <Aha key={t} brand={l.brand} />;
    if (t === 'set') return <Tile key={t} k={9} cap="You’re on set working hands on with the production team"><Clip src={`${dir}onset`} /></Tile>;
    return <Tile key={t} k={11} cap={`The ${l.brand} launch`}><Clip src={`${dir}launch`} /></Tile>;
  });
}

function useNear() {
  /* built when it comes within a screen and a half, and kept (2026-12-24: it was dropped and rebuilt as it went by, a hitch each
     time); in a transition, so the browser scrolls on between the pieces. Off screen nothing in it runs (turns.ts), and half a
     screen away its tiles are skipped (data-far, launch-grids.css). Not content-visibility on the board itself: it clips, and
     clips on big blocks have blanked these long pages in desktop Chrome */
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); startTransition(() => setNear(true)); } }, { rootMargin: '150% 0px' });
    io.observe(el);
    const far = new IntersectionObserver(([e]) => el.toggleAttribute('data-far', !e.isIntersecting), { rootMargin: '50% 0px' });
    far.observe(el);
    return () => { io.disconnect(); far.disconnect(); };
  }, []);
  return [ref, near] as const;
}

function Grid({ l, n, phone }: { l: Launch; n: number; phone: boolean }) {
  const [ref, near] = useNear();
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

/* (2026-12-24, the user) a copy of a launch's board with its film in the centre and the other shots round it, in a wireframe's
   layout (centred.ts); the six boards below stay as they are */
// a phone's twelve: the shots' own, the film seventh
const phoneOrder = (c: Centred): Kind[] => { const k = c.shots.flatMap((s) => s.phone ?? [s.kind]); return [...k.slice(0, 6), 'launch', ...k.slice(6)]; };
function CentredGrid({ c, phone }: { c: Centred; phone: boolean }) {
  const [ref, near] = useNear();
  const l = LAUNCHES.find((x) => x.slug === c.slug)!;
  return (
    <section className="lg-launch" aria-label={`${l.brand}: ${l.what}, the ${c.name} layout`}>
      <header className="lg-launch-h" data-inside={c.words ? '' : undefined}>
        <h2>{l.brand} <span>{c.note ?? l.what}</span></h2>
        <span className="lg-views">{l.views} views</span>
      </header>
      <div className="lc" ref={ref} style={{ '--h': c.h } as CSSProperties}>
        {phone ? near && <PhoneTiles l={l} order={phoneOrder(c)} /> : near && <CentredTiles l={l} c={c} />}
      </div>
    </section>
  );
}

/* bento: the six Bentos alone, on their own page (/exp/cd-14-launch-bento) */
export default function LaunchGrids({ bento = false }: { bento?: boolean }) {
  const phone = useSyncExternalStore(onPhone, () => window.matchMedia(PHONE).matches, () => false);
  return (
    <main className="lg">
      <h1>This is what the first 2 months as a Creative Director at Identity Labs looks like.</h1>
      <p className="lg-sub">Six of our launches, each one’s two months on a board.</p>
      {CENTRED.filter((c) => !!c.own === bento).map((c) => <CentredGrid key={c.slug + c.name} c={c} phone={phone} />)}
      {!bento && <><Wireframes />{LAUNCHES.map((l, n) => <Grid key={l.slug} l={l} n={n} phone={phone} />)}</>}
    </main>
  );
}
