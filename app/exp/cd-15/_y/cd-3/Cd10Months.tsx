import type { ReactNode } from 'react';

/* /exp/cd-10's boards (back in /exp/cd-14, 2026-12-22, the user: the old endings as tabs again) (2026-12-14, the user): the two months after the first, each a board of stand-ins, shots
   and graphs to come. Line drawings in the dark's own greys, no figures on them; the graphs climb higher
   from one board to the next, the one thing in colour. n: which board, of how many. */

const W = 160, H = 90;
// the graph: the same hand each time, its end higher every board
const CLIMB = [0, 0.1, 0.07, 0.24, 0.31, 0.5, 0.58, 0.81, 1];
const graph = (n: number, k: number, up: number) => CLIMB.map((c, i) => {
  const wob = i && i < 8 ? Math.sin(i * 2.1 + n * 1.7 + k) * 3 : 0;
  return `${i ? 'L' : 'M'}${14 + i * 16.5},${(76 - c * (16 + up * 44) + wob).toFixed(1)}`;
}).join('');

const KINDS: ((n: number, k: number, up: number) => ReactNode)[] = [
  // a shot: someone in front of the camera
  () => <><circle className="f" cx="80" cy="38" r="13" /><path className="f" d="M50 90c0-21 12-32 30-32s30 11 30 32z" /></>,
  // a graph
  (n, k, up) => <><path className="s" d="M14 14v62h132" /><path className="w" pathLength="1" d={graph(n, k, up)} /></>,
  // a film, to play
  () => <path className="f" d="M70 31v28l24-14z" />,
  // an edit's tracks
  (n, k, up) => <>{[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => {
    const x = 12 + c * 46 + ((r * 13 + n * 7 + k * 5) % 12), w = 22 + ((r * 11 + c * 17 + n * 5) % 20);
    return <rect key={`${r}${c}`} className="f" x={x} y={16 + r * 12.5} width={Math.min(w, 148 - x)} height="8" rx="1" />;
  }))}<path className="s" d={`M${(60 + up * 46).toFixed(1)} 9v72`} /></>,
  // a set: the floor, a box on it, a light
  () => <><path className="s" d="M0 66h160M40 66 24 90M120 66l16 24" /><rect className="f" x="56" y="40" width="48" height="30" rx="2" /><path className="s" d="M128 66V26l-12-8" /></>,
  // bars
  (n, _k, up) => <><path className="s" d="M14 76h132" />{[0, 1, 2, 3, 4, 5, 6].map((i) => { const h = 10 + (i / 6) * (12 + up * 36) + ((i * 5 + n * 3) % 8); return <rect key={i} className="f" x={20 + i * 18} y={76 - h} width="11" height={h} />; })}</>,
  // a wall of frames
  () => <>{[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} className={(r + c) % 3 ? 'f' : 'l'} x={10 + c * 36} y={11 + r * 24} width="32" height="20" rx="1" />))}</>,
  // a page of notes
  (n) => <>{[0, 1, 2, 3, 4].map((i) => <rect key={i} className="f" x="34" y={20 + i * 11} width={[58, 92, 80, 88, 44][(i + n) % 5]} height="3.5" rx="1.75" />)}</>,
];
// which goes where on a board, four by three, no two alike side by side; each board starts further along
const ORDER = [0, 1, 4, 6, 3, 2, 5, 0, 7, 4, 1, 2];

export default function Cd10Months({ n, of }: { n: number; of: number }) {
  return (
    <div className="cd10-tiles">
      {ORDER.map((_, k) => <svg key={k} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">{KINDS[ORDER[(k + n * 5) % ORDER.length]](n, k, n / of)}</svg>)}
    </div>
  );
}
