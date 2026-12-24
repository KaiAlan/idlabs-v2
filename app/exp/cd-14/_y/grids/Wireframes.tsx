import type { CSSProperties } from 'react';
import './wireframes.css';

/* (2026-12-24, the user) four other layouts for a launch's board, as grey cards: the launch video in the exact centre, the
   other eleven shots round it. To pick from; the picked one gets the real tiles and this file goes. */

type Box = [x: number, y: number, w: number, h: number];
type Layout = { name: string; note: string; h: number; video: Box; shots: Box[]; /** where the launch's name and views go, if inside */ words?: Box };

// clockwise from the top left, in the order of the story
const SHOTS = ['Day one', 'Founder call', 'Ads Library', 'Ideas in the room', '400+ ideas', 'Inspiration', '‘Aha’', 'Timeline', 'Storyboard', 'On set', '2am edit'];

// on a canvas 1280 wide and `h` high
const LAYOUTS: Layout[] = [
  {
    name: 'Ring', note: 'Every shot the same size, one even frame round the video', h: 740,
    video: [324, 189, 632, 362],
    shots: [[0, 0, 308, 173], [324, 0, 308, 173], [648, 0, 308, 173], [972, 0, 308, 173], [972, 189, 308, 173], [972, 378, 308, 173], [972, 567, 308, 173], [648, 567, 308, 173], [324, 567, 308, 173], [0, 567, 308, 173], [0, 378, 308, 173]],
    words: [0, 189, 308, 173],
  },
  {
    name: 'Bento', note: 'Wide, square and tall shots, packed tight', h: 760,
    video: [320, 200, 640, 360],
    shots: [[0, 0, 464, 184], [480, 0, 224, 184], [720, 0, 560, 184], [976, 200, 144, 232], [1136, 200, 144, 232], [976, 448, 304, 312], [720, 576, 240, 184], [320, 576, 384, 184], [160, 392, 144, 368], [0, 392, 144, 368], [0, 200, 304, 176]],
  },
  {
    name: 'Loose', note: 'Pinned up like a real moodboard, nothing lines up', h: 800,
    video: [330, 226, 620, 348],
    shots: [[44, 24, 270, 152], [352, 62, 230, 130], [622, 0, 190, 190], [850, 50, 280, 158], [984, 244, 296, 166], [1010, 446, 176, 220], [742, 612, 236, 133], [486, 604, 220, 196], [196, 616, 252, 142], [0, 430, 296, 166], [84, 212, 212, 184]],
  },
  {
    name: 'Columns', note: 'Tall columns either side, the video alone in the middle', h: 760,
    video: [352, 218, 576, 324],
    shots: [[0, 0, 152, 280], [168, 60, 168, 340], [944, 60, 168, 340], [1128, 0, 152, 280], [1128, 296, 152, 170], [1128, 482, 152, 278], [944, 416, 168, 284], [352, 558, 576, 142], [168, 416, 168, 284], [0, 482, 152, 278], [0, 296, 152, 170]],
    words: [352, 60, 576, 142],
  },
];

const at = ([x, y, w, h]: Box, H: number) => ({ left: `${x / 12.8}%`, top: `${(y / H) * 100}%`, width: `${w / 12.8}%`, height: `${(h / H) * 100}%` }) as CSSProperties;

export default function Wireframes() {
  return LAYOUTS.map(({ name, note, h, video, shots, words }, n) => (
    <section key={name} className="lg-launch" aria-label={`Layout ${n + 1}: ${name}`}>
      <header className="lg-launch-h">
        <span className="lg-n">{'ABCD'[n]}</span>
        <h2>{name} <span>{note}</span></h2>
      </header>
      <div className="lw" style={{ aspectRatio: `1280 / ${h}` }}>
        {shots.map((b, k) => <div key={k} className="lw-card" style={at(b, h)}><span>{k + 1}</span>{SHOTS[k]}</div>)}
        <div className="lw-card lw-video" style={at(video, h)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>Launch video</div>
        {words && <div className="lw-words" style={at(words, h)}>Lovable<span>20M+ views</span></div>}
      </div>
    </section>
  ));
}
