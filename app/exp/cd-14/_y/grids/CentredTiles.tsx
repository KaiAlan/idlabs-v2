import type { CSSProperties } from 'react';
import type { Launch } from './data';
import type { Box, Centred } from './centred';
import { tilesOf } from './SceneTiles';
import { OWN } from './own';
import { Clip, Tile } from './tiles';

/* the real tiles in a centred layout (centred.ts), for anything wider than a phone; its own download (LaunchGrids) */
export default function CentredTiles({ l, c }: { l: Launch; c: Centred }) {
  const tiles = { ...tilesOf(l, true), ...(c.own && OWN[l.slug]) }; // (a launch's own tiles in place of the shared scenes)
  const place = ([x, y, w, h]: Box) => ({ left: `${x / 12.8}%`, top: `${(y / c.h) * 100}%`, width: `${w / 12.8}%`, height: `${(h / c.h) * 100}%` });
  return (
    <>
      {c.shots.map(({ kind, box, wide = 1056, from, at: [fx, fy] = [0.5, 0.5], as }) => (
        <div key={kind} className="lc-box" data-kind={kind} data-as={as} data-part={from && ''}
          style={{ ...place(box), '--wide': wide, '--tall': (wide * box[3]) / box[2], '--x': from?.[0], '--y': from?.[1], '--fx': fx, '--fy': fy } as CSSProperties}>{tiles[kind]}</div>
      ))}
      <div className="lc-box" style={place(c.video)}><Tile k={11} cap={`The ${l.brand} launch`}><Clip src={`/assets/cd14-grids/${l.slug}/launch`} mp4 /></Tile></div>
      {c.words && <div className="lc-words" style={place(c.words)}>{l.brand}<span>{l.views} views</span></div>}
    </>
  );
}
