'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { LAUNCHES, type Launch } from './data';
import './launch-grids.css';

/* /exp/cd-14-launch-grids (2026-12-22, the user): cd-14's 2-month board, the grid alone, once for each of our other
   launches, every tile from that launch's own film: the call with the founder, the Meta Ads Library, the 'aha' moment,
   the ideas in the room, the FigJam board, the inspiration, the storyboard, the set, the edit and the launch film. */

const A = (l: Launch, f: string) => `/assets/cd14-grids/${l.slug}/${f}`;
const ROOM_TEAM = ['/assets/cd12/candid/cd-03.webp', '/assets/cd12/candid/cd-08.webp', '/assets/cd12/candid/cd-14.webp'];

/* a muted loop that plays only while on screen */
function Clip({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" />;
}

function Tile({ k, arrow, cap, children, tone }: { k: number; arrow?: 'r' | 'l' | 'd'; cap?: ReactNode; children: ReactNode; tone?: 'light' }) {
  return (
    <figure className="lg-tile" data-arrow={arrow} data-tone={tone} style={{ '--k': k } as CSSProperties}>
      <div className="lg-in">{children}</div>
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  );
}

function Call({ l }: { l: Launch }) {
  return (
    <div className="lg-call">
      <img className="lg-call-main" src={A(l, 'founder.webp')} alt="" loading="lazy" />
      <div className="lg-call-side">
        <img src={l.second ? A(l, 'second.webp') : '/assets/cd12/candid/cd-05.webp'} alt="" loading="lazy" />
        <img src="/assets/cd12/candid/cd-10.webp" alt="" loading="lazy" />
      </div>
      <div className="lg-call-bar"><i /><i /><i data-red="" /><i /></div>
    </div>
  );
}

function Ads({ l }: { l: Launch }) {
  return (
    <div className="lg-ads">
      <div className="lg-ads-top"><b>Ad Library</b><span>{l.brand}</span></div>
      <div className="lg-ads-grid">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="lg-ad" style={{ '--i': i } as CSSProperties}>
            <img src={A(l, `ad-${i}.webp`)} alt="" loading="lazy" />
            <i /><i />
          </div>
        ))}
      </div>
    </div>
  );
}

function Room({ l }: { l: Launch }) {
  const pics = [ROOM_TEAM[0], A(l, 'room-0.webp'), ROOM_TEAM[1], A(l, 'room-2.webp'), A(l, 'room-4.webp')];
  return <div className="lg-room">{pics.map((p) => <img key={p} src={p} alt="" loading="lazy" />)}</div>;
}

const STICKY = ['#ffd966', '#ffb3c7', '#9ed4ff', '#b8e6a6', '#ffc58a', '#d6c2ff'];
function Jam({ l }: { l: Launch }) {
  // 36 small notes in three sections, crossed out one by one; the four kept ones the film's hooks
  const keep = new Map([[4, 0], [13, 1], [16, 2], [25, 3]]); // (the top rows: the line along the foot covers the rest)
  return (
    <div className="lg-jam">
      <div className="lg-jam-bar"><i /><b>{l.brand} launch: ideas</b><span>400+</span></div>
      <div className="lg-jam-board">
        {[0, 1, 2].map((s) => (
          <div key={s} className="lg-jam-sec">
            {Array.from({ length: 12 }, (_, j) => {
              const n = s * 12 + j, kept = keep.get(n);
              return kept === undefined
                ? <span key={n} className="lg-note" style={{ background: STICKY[(n * 7) % 6], '--d': ((n * 13) % 36) / 36 } as CSSProperties} />
                : <span key={n} className="lg-note lg-kept">{l.kept[kept]}</span>;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function Insp({ l }: { l: Launch }) {
  return (
    <div className="lg-insp">
      <div className="lg-insp-bar"><i /><i /><i /></div>
      <div className="lg-insp-canvas">
        <img src={A(l, 'insp.webp')} alt="" loading="lazy" />
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M4 30 C 30 36, 60 30, 92 8" /></svg>
        <p>{l.insp}</p>
      </div>
    </div>
  );
}

function Sheet({ l }: { l: Launch }) {
  return (
    <div className="lg-sheet">
      <p className="lg-sheet-h">{l.brand}: storyboard, v3</p>
      <div className="lg-sheet-row">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="lg-panel" style={{ '--i': i } as CSSProperties}>
            <img src={A(l, `sketch-${i}.webp`)} alt="" loading="lazy" />
            <i /><i />
          </div>
        ))}
      </div>
      <div className="lg-sheet-line" />
    </div>
  );
}

function Board({ l }: { l: Launch }) {
  return (
    <div className="lg-board">
      {[0, 2, 4].map((i, j) => (
        <div key={i} className="lg-board-card" style={{ '--j': j } as CSSProperties}><img src={A(l, `sketch-${i}.webp`)} alt="" loading="lazy" /></div>
      ))}
      <div className="lg-board-stack">{Array.from({ length: 6 }, (_, i) => <span key={i} style={{ '--i': i } as CSSProperties} />)}</div>
    </div>
  );
}

const TRACKS: [number, number, string][][] = [
  [[0, 0.22, '#7c5cff'], [0.24, 0.5, '#7c5cff'], [0.52, 0.8, '#5c8dff'], [0.82, 1, '#7c5cff']],
  [[0.05, 0.35, '#e46aa6'], [0.4, 0.62, '#e46aa6'], [0.66, 0.96, '#e46aa6']],
  [[0, 0.45, '#3fb68b'], [0.47, 1, '#3fb68b']],
  [[0.1, 0.3, '#d9a441'], [0.55, 0.7, '#d9a441'], [0.78, 0.92, '#d9a441']],
];
function Edit({ l }: { l: Launch }) {
  return (
    <div className="lg-edit">
      <div className="lg-edit-view"><img src={A(l, 'edit.webp')} alt="" loading="lazy" /></div>
      <div className="lg-edit-tl">
        {TRACKS.map((t, r) => (
          <div key={r} className="lg-track">{t.map(([a, b, c], i) => <i key={i} style={{ left: `${a * 100}%`, width: `${(b - a) * 100}%`, background: c }} />)}</div>
        ))}
        {l.cues.map(([t, what], i) => <span key={t} className="lg-cue" style={{ left: `${[22, 52, 84][i]}%` }}><b>{t}</b><em>{what}</em></span>)}
        <span className="lg-head" />
      </div>
    </div>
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
        {/* row 1, left to right */}
        <Tile k={0} arrow="r"><img src="/assets/cd9/office-seq/000.webp" alt="" loading="lazy" /></Tile>
        <Tile k={1} arrow="r" cap={<>You’re on call with <b>the founder</b></>}><Call l={l} /></Tile>
        <Tile k={2} arrow="r" tone="light" cap={<>You’re in the <b>Meta Ads Library</b></>}><Ads l={l} /></Tile>
        <Tile k={3} arrow="d"><div className="lg-aha"><p>Then it’s back to the drawing board to find {l.brand}’s <b>‘aha’ moments™</b></p></div></Tile>
        {/* row 2, read right to left (the snake) */}
        <Tile k={7} arrow="d" tone="light"><Sheet l={l} /></Tile>
        <Tile k={6} arrow="l" cap={<>You find inspiration in <b>unexpected places.</b></>}><Insp l={l} /></Tile>
        <Tile k={5} arrow="l" tone="light" cap={<>You’re rejecting <b>400+ ideas</b></>}><Jam l={l} /></Tile>
        <Tile k={4} arrow="l" cap={<>Ideas are flying <b>around the room</b></>}><Room l={l} /></Tile>
        {/* row 3, left to right */}
        <Tile k={8} arrow="r" cap={<>You build the <b>second by second storyboard</b></>}><Board l={l} /></Tile>
        <Tile k={9} arrow="r" cap={<>You’re on set working hands on with <b>the production team</b></>}><Clip src={`${l.set}.mp4`} poster={l.set.startsWith('/assets/cd/') ? `${l.set}.jpg` : `${l.set}.webp`} /></Tile>
        <Tile k={10} arrow="r" cap={<>You’re up at <b>2am briefing the editing team</b></>}><Edit l={l} /></Tile>
        <Tile k={11} cap={<>The <b>{l.brand} launch</b></>}><Clip src={A(l, 'launch.mp4')} poster={A(l, 'launch.webp')} /></Tile>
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
