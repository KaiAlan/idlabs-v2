import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Launch } from './data';
import { SCENES } from './scenes';
import { BOARDS } from './boards';
import { Aha, Clip, Tile } from './tiles';
import Kickoff from './Kickoff';
import Timeline from './Timeline';
import Cd9Board from '../cd-3/Cd9Board';
import Cd9Mac from '../cd-3/Cd9Mac';
import Cd9Meet from '../cd-3/Cd9Meet';
import { EditCut, Room as LaptopRoom, Table, Wall } from '../cd-3/Cd10Stack';
import Cd12Ads from '../cd-3/Cd12Ads';
import Cd14Jam from '../cd-3/Cd14Jam';
import '../cd/cd.css';
import '../cd-3/cd3.css';
import '../cd-3/cd12-ideas.css';
import './launch-scenes.css';

/* the twelve tiles with cd-14's scenes in them, for anything wider than a phone; their own download (LaunchGrids) */

// ?live: the Ads Library built out of its some 700 elements, to bake its picture from (scripts/bake-cd14-grids-stills.mjs)
const LIVE = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('live');

/* (2026-12-23, the user: these shots exactly cd-14's, with the launch's content) one of cd-14's cards, the scene itself
   (Cd10Stack's card as it is on the laid board), drawn at the card's own size, 1056 x 594, and scaled into the tile as the
   board scales it. It plays only while on screen (data-now, as the deck's; its film too). `band`: the line along its foot,
   the *starred* words in ink (Cd10Stack TEXTS) */
function Scene({ k, arrow, band, children }: { k: number; arrow?: 'r' | 'l' | 'd'; band?: string; children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => {
      el.toggleAttribute('data-now', e.isIntersecting);
      const v = el.querySelector('video');
      if (v && !still) { if (e.isIntersecting) v.play().catch(() => { /* refused: the still stays */ }); else v.pause(); }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <figure className="lg-tile lg-scene" data-arrow={arrow} style={{ '--k': k } as CSSProperties}>
      <div className="lg-in"><div className="cd cd3 lg-stage"><div className="cd10" data-dealt="" data-laid="" data-notes-beside="">
        <div className="cd10-card" ref={card}>
          {children}
          {band && <p className="cd12-band">{band.split('*').map((w, j) => (j % 2 ? <span key={j}>{w}</span> : w))}</p>}
        </div>
      </div></div></div>
    </figure>
  );
}

// row by row: 1 left to right, 2 right to left (the snake), 3 left to right
export default function SceneTiles({ l }: { l: Launch }) {
  const s = SCENES[l.slug];
  const [cd, producer] = s.team;
  return (
    <>
      {s.day1 ? <Tile k={0} arrow="r"><img src={s.day1.src} alt={s.day1.alt} loading="lazy" decoding="async" /></Tile>
        : <Scene k={0} arrow="r" band="Day one: the *founder* calls"><Kickoff brand={l.brand} who={s.founder.name} photo={s.founder.photo} mark={s.ads.logo} brief={s.brief} /></Scene>}
      <Scene k={1} arrow="r" band="You’re on call with the *founder*">
        <Cd9Meet label={`A video call: the creative director and ${s.founder.name}, ${l.brand}’s ${s.founder.role}`}
          people={[{ name: cd, role: 'CD', initial: cd[0], tone: '#b3541e', photo: `${s.dir}meet-cd.webp` }, { ...s.founder, tone: '#00796b' }, { name: producer, role: 'Producer', initial: producer[0], tone: '#5e35b1', photo: `${s.dir}meet-producer.webp` }]} />
      </Scene>
      <Scene k={2} arrow="r" band="You’re in the Meta *Ads Library*"><Cd12Ads lib={LIVE ? s.ads : { ...s.ads, feed: `${s.dir}ads.webp` }} /></Scene>
      <Aha brand={l.brand} />
      <Scene k={7} arrow="d" band="The idea becomes a *timeline*"><Timeline brand={l.brand} line={s.line} shots={s.shots} dir={s.dir} /></Scene>
      {/* (2026-12-23, the user: each laptop in a room of its own, where that launch was filmed) */}
      <Scene k={6} arrow="l" band="You find inspiration in *unexpected* places."><LaptopRoom src={`${s.dir}room.webp`}><Cd9Mac label={s.mac.label} lines={s.mac.lines} story={s.mac.story} /></LaptopRoom></Scene>
      <Scene k={5} arrow="l" band="You’re rejecting *400+* ideas"><Cd14Jam jam={s.jam} /></Scene>
      <Scene k={4} arrow="l" band="Ideas are flying around the *room*"><Wall cols={s.wall} /></Scene>
      <Scene k={8} arrow="r" band="You build the second by second *storyboard*"><Table><Cd9Board label={`The ${l.brand} launch’s storyboard, ${BOARDS[l.slug].length} pencil pages`} shots={BOARDS[l.slug]} dir={`${s.dir}storyboard`}>{null}</Cd9Board></Table></Scene>
      <Tile k={9} arrow="r" cap={<>You’re on set working <b>hands on</b> with the production team</>}><Clip src={l.set} zoom={s.zoom?.set} /></Tile>
      <Scene k={10} arrow="r" band="You’re up at *2am* briefing the editing team"><EditCut film={s.edit.film} cues={s.edit.cues} /></Scene>
      <Tile k={11} cap={<>The {l.brand} <b>launch</b></>}><Clip src={`${s.dir}launch`} zoom={s.zoom?.launch} /></Tile>
    </>
  );
}
