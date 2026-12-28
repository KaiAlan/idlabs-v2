'use client';

import dynamic from 'next/dynamic';
import { startTransition, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { LAUNCHES, type Kind, type Launch } from './data';
import { Aha, Clip, Tile } from './tiles';
import { CENTRED, type Centred } from './centred';
import './centred.css';
import './launch-grids.css';

/* one launch's Bento (as /exp/cd-14-launch-bento), in the row the two years are here (../cd-3/Cd15Row): its film in the centre,
   its own tiles round it. Built when the row says it is near ('cd15-near'), and kept. On a phone each scene is its picture */
const CentredTiles = dynamic(() => import('./CentredTiles'), { ssr: false });
export const BENTOS = CENTRED.filter((c) => c.own);

const PHONE = '(max-width: 760px)';
const onPhone = (f: () => void) => { const m = window.matchMedia(PHONE); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };
const STILLS: Partial<Record<Kind, [k: number, alt: string]>> = {
  day1: [0, 'Day one with the founder'], call: [1, 'On a video call with the founder'], ads: [2, 'In the Meta Ads Library'],
  wall: [4, 'Ideas flying around the room'], jam: [5, 'Rejecting 400+ ideas on a FigJam board'], mac: [6, 'Finding inspiration in unexpected places'],
  line: [7, 'The idea becomes a timeline'], board: [8, 'The second by second storyboard'], edit: [10, 'Up at 2am briefing the editing team'],
};
// a phone's: the first six, the film across, two more (the screen's height holds no more)
const phoneOrder = (c: Centred): Kind[] => { const k = c.shots.flatMap((s) => s.phone ?? [s.kind]); return [...k.slice(0, 6), 'launch', ...k.slice(6, 8)]; };
function PhoneTiles({ l, order }: { l: Launch; order: Kind[] }) {
  const dir = `/assets/cd14-grids/sm/${l.slug}/m/`;
  return order.map((t) => {
    const still = STILLS[t];
    if (still) return <Tile key={t} k={still[0]}><img src={`${dir}${still[0]}.webp`} alt={still[1]} width={480} height={270} loading="lazy" decoding="async" /></Tile>;
    if (t === 'aha') return <Aha key={t} brand={l.brand} />;
    if (t === 'set') return <Tile key={t} k={9} cap="You’re on set working hands on with the production team"><Clip src={`${dir}onset`} /></Tile>;
    return <Tile key={t} k={11} cap={`The ${l.brand} launch`}><Clip src={`${dir}launch`} /></Tile>;
  });
}

export default function LaunchBoard({ c }: { c: Centred }) {
  const phone = useSyncExternalStore(onPhone, () => window.matchMedia(PHONE).matches, () => false);
  const ref = useRef<HTMLLIElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current, on = () => startTransition(() => setNear(true));
    el?.addEventListener('cd15-near', on, { once: true });
    return () => el?.removeEventListener('cd15-near', on);
  }, []);
  const l = LAUNCHES.find((x) => x.slug === c.slug)!;
  return (
    <li className="cd15-item" ref={ref} data-h={c.h} aria-label={`${l.brand}: ${l.what}, ${l.views} views`}>
      <header className="lg-launch-h"><h2>{l.brand}</h2><span className="lg-views">{l.views} views</span></header>
      <div className="lc" style={{ '--h': c.h } as CSSProperties}>
        {near && (phone ? <PhoneTiles l={l} order={phoneOrder(c)} /> : <CentredTiles l={l} c={c} />)}
      </div>
    </li>
  );
}
