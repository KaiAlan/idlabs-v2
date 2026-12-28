import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Kind, Launch } from './data';
import type { Centred } from './centred';
import { SCENES } from './scenes';
import { BOARDS } from './boards';
import { Aha, Clip, Tile } from './tiles';
import { myTurn, onTurn } from '../cd-3/turn';
import { useTurn } from './turns';
import Kickoff from './Kickoff';
import Timeline from './Timeline';
import Cd9Board from '../cd-3/Cd9Board';
import Cd9Mac, { MAC_TURN } from '../cd-3/Cd9Mac';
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
// seconds a scene's turn lasts (turns.ts): once through, to its finished state
const TURN = { call: 9, wall: 10, jam: 13.2, line: 14.6, board: 11, set: 8, edit: 8 };

export function Scene({ k, band, turn, children }: { k: number; band?: string; turn?: number; children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null), tile = useRef<HTMLElement>(null);
  useTurn(tile, turn);
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    const set = () => {
      el.toggleAttribute('data-now', seen);
      const v = el.querySelector('video');
      if (v && !still) { if (seen && myTurn(el)) v.play().catch(() => { /* refused: the still stays */ }); else v.pause(); }
    };
    const off = onTurn(el, set);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; set(); });
    io.observe(el);
    return () => { off(); io.disconnect(); };
  }, []);
  return (
    <figure ref={tile} data-turn={turn} className="lg-tile lg-scene" style={{ '--k': k } as CSSProperties}>
      <div className="lg-in"><div className="cd cd3 lg-stage"><div className="cd10" data-dealt="" data-laid="" data-notes-beside="">
        <div className="cd10-card" ref={card}>
          {children}
          {band && <p className="cd12-band">{band.split('*').map((w, j) => (j % 2 ? <span key={j}>{w}</span> : w))}</p>}
        </div>
      </div></div></div>
    </figure>
  );
}

// a launch's twelve tiles, by scene. `big`: for the centred layouts (centred.ts), the Ads Library built out and the room's
// pictures one strip
// `c`: its layout, for the strip's first picture and the first ads, where they are not the scene's
export function tilesOf(l: Launch, big = false, { top, ads: lead = [] }: Pick<Centred, 'top' | 'ads'> = {}): Record<Kind, ReactNode> {
  const s = SCENES[l.slug];
  const [cd, producer] = s.team, strip = s.wall[l.slug === 'fishaudio' ? 0 : 1];
  return {
    day1: s.day1 ? <Tile k={0}><img src={s.day1.src} alt={s.day1.alt} loading="lazy" decoding="async" /></Tile>
      : <Scene k={0} band="Day one: the *founder* calls"><Kickoff brand={l.brand} who={s.founder.name} photo={s.founder.photo} mark={s.ads.logo} brief={s.brief} /></Scene>,
    call: <Scene k={1} turn={TURN.call} band="You’re on call with the *founder*">
      <Cd9Meet label={`A video call: the creative director and ${s.founder.name}, ${l.brand}’s ${s.founder.role}`}
        people={[{ name: cd, role: 'CD', initial: cd[0], tone: '#b3541e', photo: `${s.dir}meet-cd.webp` }, { ...s.founder, tone: '#00796b' }, { name: producer, role: 'Producer', initial: producer[0], tone: '#5e35b1', photo: `${s.dir}meet-producer.webp` }]} />
    </Scene>,
    ads: <Scene k={2} band="You’re in the Meta *Ads Library*"><Cd12Ads lib={LIVE || big ? { ...s.ads, ads: [...lead, ...s.ads.ads.slice(lead.length)] } : { ...s.ads, feed: `${s.dir}ads.webp` }} /></Scene>,
    aha: <Aha brand={l.brand} />,
    line: <Scene k={7} turn={TURN.line} band="The idea becomes a *timeline*"><Timeline brand={l.brand} line={s.line} shots={s.shots} dir={s.dir} /></Scene>,
    // (2026-12-23, the user: each laptop in a room of its own, where that launch was filmed)
    mac: <Scene k={6} turn={MAC_TURN} band="You find inspiration in *unexpected* places."><LaptopRoom src={`${s.dir}room-soft.webp`}><Cd9Mac shot="/assets/cd9/mac/figma-sm.webp" label={s.mac.label} lines={s.mac.lines} story={s.mac.story} /></LaptopRoom></Scene>,
    jam: <Scene k={5} turn={TURN.jam} band="You’re rejecting *400+* ideas"><Cd14Jam jam={s.jam} /></Scene>,
    wall: <Scene k={4} turn={big ? undefined : TURN.wall} band="Ideas are flying around the *room*"><Wall cols={big ? [top ? [top, ...strip.slice(1)] : strip] : s.wall} /></Scene>,
    board: <Scene k={8} turn={TURN.board} band="You build the second by second *storyboard*"><Table><Cd9Board label={`The ${l.brand} launch’s storyboard, ${BOARDS[l.slug].length} pencil pages`} shots={BOARDS[l.slug]} dir={`${s.dir}storyboard`}>{null}</Cd9Board></Table></Scene>,
    set: <Tile k={9} turn={TURN.set} cap={<>You’re on set working <b>hands on</b> with the production team</>}><Clip src={l.set} zoom={s.zoom?.set} /></Tile>,
    edit: <Scene k={10} turn={TURN.edit} band="You’re up at *2am* briefing the editing team"><EditCut film={s.edit.film} cues={s.edit.cues} /></Scene>,
    launch: <Tile k={11} cap={<>The {l.brand} <b>launch</b></>}><Clip src={`${s.dir}launch`} zoom={s.zoom?.launch} /></Tile>,
  };
}

export default function SceneTiles({ l }: { l: Launch }) {
  const tiles = tilesOf(l);
  return <>{l.order.map((t) => <Fragment key={t}>{tiles[t]}</Fragment>)}</>;
}
