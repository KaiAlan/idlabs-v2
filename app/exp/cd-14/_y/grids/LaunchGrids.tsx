'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { LAUNCHES, type Launch } from './data';
import { SCENES, type Scenes } from './scenes';
import { BOARDS } from './boards';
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
import './launch-grids.css';

/* /exp/cd-14-launch-grids (2026-12-22, the user): cd-14's 2-month board, the grid alone, once for each of our other
   launches, every tile that launch's own: day one and its brief, the call with the founder, the Meta Ads Library,
   the 'aha', the ideas in the room, the FigJam board, the inspiration, the storyboard on a timeline and as sheets, the set, the
   edit and the launch film. */

const A = (l: Launch, f: string) => `/assets/cd14-grids/${l.slug}/${f}`;

/* a muted loop that plays only while on screen */
function Clip({ src, poster, zoom }: { src: string; poster: string; zoom?: number | [number, 'left'] }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" style={zoom ? { scale: String([zoom].flat()[0]), transformOrigin: `${Array.isArray(zoom) ? 'left' : 'center'} top` } : undefined} />;
}

function Tile({ k, arrow, cap, children }: { k: number; arrow?: 'r' | 'l' | 'd'; cap?: ReactNode; children: ReactNode }) {
  return (
    <figure className="lg-tile" data-arrow={arrow} style={{ '--k': k } as CSSProperties}>
      <div className="lg-in">{children}</div>
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  );
}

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
function SceneTiles({ l, s }: { l: Launch; s: Scenes }) {
  return (
    <>
      <Scene k={0} arrow="r" band="Day one: a *brief*, and one big question"><Kickoff brand={l.brand} who={s.founder.name} mark={s.ads.logo} brief={s.brief} /></Scene>
      <Scene k={1} arrow="r" band="You’re on call with the *founder*">
        <Cd9Meet label={`A video call: the creative director and ${s.founder.name}, ${l.brand}’s ${s.founder.role}`}
          people={[{ name: 'Ethan Cole', role: 'CD', initial: 'E', tone: '#b3541e', photo: '/assets/cd12/meet-cd.webp' }, { ...s.founder, tone: '#00796b' }, { name: 'Daniel Hartmann', role: 'Producer', initial: 'D', tone: '#5e35b1', photo: '/assets/cd12/meet-cto.webp' }]} />
      </Scene>
      <Scene k={2} arrow="r" band="You’re in the Meta *Ads Library*"><Cd12Ads lib={s.ads} /></Scene>
      <Tile k={3} arrow="d"><div className="lg-aha"><p>Then it’s back to the drawing board to find {l.brand}’s <b>‘aha’ moments™</b></p></div></Tile>
      <Scene k={7} arrow="d" band="The idea becomes a *timeline*"><Timeline brand={l.brand} line={s.line} shots={s.shots} dir={s.dir} /></Scene>
      {/* (2026-12-23, the user: each laptop in a room of its own, where that launch was filmed) */}
      <Scene k={6} arrow="l" band="You find inspiration in *unexpected* places."><LaptopRoom src={`${s.dir}room.webp`}><Cd9Mac label={s.mac.label} lines={s.mac.lines} story={s.mac.story} /></LaptopRoom></Scene>
      <Scene k={5} arrow="l" band="You’re rejecting *400+* ideas"><Cd14Jam jam={s.jam} /></Scene>
      <Scene k={4} arrow="l" band="Ideas are flying around the *room*"><Wall cols={s.wall} /></Scene>
      <Scene k={8} arrow="r" band="You build the second by second *storyboard*"><Table><Cd9Board label={`The ${l.brand} launch’s storyboard, ${BOARDS[l.slug].length} pencil pages`} shots={BOARDS[l.slug]} dir={`${s.dir}storyboard`}>{null}</Cd9Board></Table></Scene>
      <Tile k={9} arrow="r" cap={<>You’re on set working <b>hands on</b> with the production team</>}><Clip src={`${l.set}.mp4`} poster={l.set.startsWith('/assets/cd/') ? `${l.set}.jpg` : `${l.set}.webp`} zoom={s.zoom?.set} /></Tile>
      <Scene k={10} arrow="r" band="You’re up at *2am* briefing the editing team"><EditCut film={s.edit.film} cues={s.edit.cues} /></Scene>
      <Tile k={11} cap={<>The {l.brand} <b>launch</b></>}><Clip src={A(l, 'launch.mp4')} poster={A(l, 'launch.webp')} zoom={s.zoom?.launch} /></Tile>
    </>
  );
}

function Grid({ l, n }: { l: Launch; n: number }) {
  return (
    <section className="lg-launch" aria-label={`${l.brand}: ${l.what}`}>
      <header className="lg-launch-h">
        <span className="lg-n">{String(n + 1).padStart(2, '0')}</span>
        <h2>{l.brand} <span>{l.what}</span></h2>
        <span className="lg-views">{l.views} views</span>
      </header>
      <div className="lg-grid">
        <span className="lg-tick" data-c="tl" /><span className="lg-tick" data-c="tr" /><span className="lg-tick" data-c="bl" /><span className="lg-tick" data-c="br" />
        <SceneTiles l={l} s={SCENES[l.slug]} />
      </div>
    </section>
  );
}

export default function LaunchGrids() {
  return (
    <main className="lg">
      <h1>This is what the first 2 months as a Creative Director at Identity Labs looks like.</h1>
      <p className="lg-sub">Six of our launches, each one’s two months on a board.</p>
      {LAUNCHES.map((l, n) => <Grid key={l.slug} l={l} n={n} />)}
    </main>
  );
}
