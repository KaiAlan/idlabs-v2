import type { CSSProperties } from 'react';
import type { Launch } from './data';
import type { Box, Centred } from './centred';
import { Scene, tilesOf } from './SceneTiles';
import { FILM_BOARDS, Small } from './FilmBoards';
import { OWN } from './own';
import { PZ_SCENES } from './own/playerzero';
import { IDEAS } from './Ideas';
import { Clip, Tile } from './tiles';

/* the real tiles in a centred layout (centred.ts), for anything wider than a phone; its own download (LaunchGrids) */
export default function CentredTiles({ l, c }: { l: Launch; c: Centred }) {
  const shared = tilesOf(l, true, c);
  const tiles = { ...shared, ...(c.own && OWN[l.slug]) }; // (a launch's own tiles in place of the shared scenes)
  const picked = {
    scenes: () => PZ_SCENES,
    page: ([src, alt] = ['', '']) => <Tile k={5}><img className="lc-page" src={`/assets/${src}.webp`} alt={alt} loading="lazy" decoding="async" /></Tile>,
    trio: () => (
      <Tile k={4}><div className="lc-trio" role="img" aria-label={`The ${l.brand} launch board, a clip shown on a phone, and the creative director drawing, from above`}>
        {[`cd14-grids/sm/${l.slug}/own/x-board`, 'cd14-grids/sm/ours/idlabs-phone-piano', 'cd12/candid/cd-11'].map((n) => <img key={n} src={`/assets/${n}.webp`} alt="" loading="lazy" decoding="async" />)}
      </div></Tile>
    ),
    photo: ([src, alt] = ['', '']) => <Tile k={5}><img src={`/assets/${src}.webp`} alt={alt} loading="lazy" decoding="async" /></Tile>,
    laptop: () => shared.mac,
    figma: () => <Scene k={5} turn={7}><Small value>{FILM_BOARDS[l.slug]}</Small></Scene>,
    notes: () => <Tile k={5}>{IDEAS.notes(l.slug)[0]}</Tile>,
    column: () => <Tile k={5}>{IDEAS.column(l.slug)[0]}</Tile>,
    room: () => <Tile k={5}><img src={`/assets/cd14-grids/sm/${l.slug}/own/x-room.webp`} alt={`Living room pictures on the ${l.brand} moodboard`} loading="lazy" decoding="async" /></Tile>,
    whole: () => <Tile k={5}><img src={`/assets/cd14-grids/sm/${l.slug}/own/x-board.webp`} alt={`The ${l.brand} launch mapped out on one FigJam board`} loading="lazy" decoding="async" /></Tile>,
  };
  const place = ([x, y, w, h]: Box) => ({ left: `${x / 12.8}%`, top: `${(y / c.h) * 100}%`, width: `${w / 12.8}%`, height: `${(h / c.h) * 100}%` });
  return (
    <>
      {c.shots.map(({ kind, box, wide = 1056, from, at: [fx, fy] = [0.5, 0.5], as, pick, photo }) => (
        <div key={kind + pick} className="lc-box" data-kind={kind} data-as={as} data-pick={pick} data-part={from && ''}
          style={{ ...place(box), '--wide': wide, '--tall': (wide * box[3]) / box[2], '--x': from?.[0], '--y': from?.[1], '--fx': fx, '--fy': fy } as CSSProperties}>{pick ? picked[pick](photo) : tiles[kind]}</div>
      ))}
      <div className="lc-box" style={place(c.video)}><Tile k={11} cap={`The ${l.brand} launch`}><Clip src={`/assets/cd14-grids/${l.slug}/launch`} mp4 /></Tile></div>
      {c.words && <div className="lc-words" style={place(c.words)}>{l.brand}<span>{l.views} views</span></div>}
    </>
  );
}
