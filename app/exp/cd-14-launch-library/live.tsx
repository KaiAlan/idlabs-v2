import type { CSSProperties, ReactNode } from 'react';
import { LAUNCHES, type Kind } from '../cd-14/_y/grids/data';
import { CENTRED } from '../cd-14/_y/grids/centred';
import { Scene, tilesOf } from '../cd-14/_y/grids/SceneTiles';
import Cd14Jam from '../cd-14/_y/cd-3/Cd14Jam';
import { WISPR_JAM } from '../cd-14/_y/cd-3/cd14-jam-data';
import { FILM_BOARDS } from '../cd-14/_y/grids/FilmBoards';
import { IDEAS } from '../cd-14/_y/grids/Ideas';
import { OWN } from '../cd-14/_y/grids/own';

/* the pieces that are built, not pictures: each launch's own tiles, cd-14's scenes with its content, and its launch ideas in
   four formats. Their own download (Library) */
const box = (node: ReactNode, wide: number, tall: number) => (
  <div className="lc-box" style={{ '--r': wide / tall, '--wide': wide, '--tall': tall } as CSSProperties}>{node}</div>
);

// own tiles no longer in their Bento, at the size they had there
const OUT: Record<string, [number, number]> = { 'lovable:day1': [320, 368], 'lovable:call': [416, 368], 'lovable:mac': [448, 368], 'akai:call': [1056, 368], 'matic:call': [448, 368], 'matic:mac': [288, 464], 'matic:aha': [288, 736], 'fishaudio:mac': [576, 368], 'matic:jam': [608, 624], 'fishaudio:aha': [288, 720], 'playerzero:line': [1120, 368], 'playerzero:aha': [608, 352], 'pocketfm:line': [608, 752], 'pocketfm:aha': [512, 368], 'pocketfm:mac': [576, 368] };
export default function Live({ slug, what }: { slug: string; what: string }) {
  const [kind, key] = what.split(':');
  if (kind === 'idea') { const [node, wide, tall] = IDEAS[key](slug); return <>{box(node, wide, tall)}</>; }
  if (key === 'wispr') return <div className="lb-scene"><Scene k={5} turn={13.2}><Cd14Jam jam={WISPR_JAM} /></Scene></div>;
  if (what === 'scene:jam') return <div className="lb-scene"><Scene k={5} turn={7}>{FILM_BOARDS[slug]}</Scene></div>;
  const l = LAUNCHES.find((x) => x.slug === slug)!, k = key as Kind;
  if (kind === 'scene') return <div className="lb-scene">{tilesOf(l)[k]}</div>; // (as on the launch grids, 16 : 9)
  const was = OUT[`${slug}:${k}`];
  if (was) return <>{box(OWN[slug][k], ...was)}</>;
  const s = CENTRED.find((c) => c.own && c.slug === slug)!.shots.find((x) => x.kind === k)!;
  const wide = s.wide ?? s.box[2] * 2;
  return <>{box(OWN[slug][k], wide, (wide * s.box[3]) / s.box[2])}</>;
}
