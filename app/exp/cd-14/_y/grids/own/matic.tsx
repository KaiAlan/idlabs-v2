import { at, beats, draw, kept, own, Page, rnd, Sheet, Wave, type Own } from './kit';

const M = 'matic', DIR = own(M);
// the cleaning map, as a robot vacuum's app draws it: rooms, the lanes driven in each, and where the four kept ideas are
const ROOMS: { at: [x: number, y: number, w: number, h: number]; tint: string; pin?: [x: number, y: number] }[] = [
  { at: [32, 92, 226, 152], tint: '#cfe0d9', pin: [150, 164] }, { at: [266, 92, 310, 196], tint: '#dbe7e1', pin: [438, 178] },
  { at: [32, 252, 226, 172], tint: '#e1e9e3', pin: [118, 346] }, { at: [266, 296, 178, 128], tint: '#cfe0d9', pin: [352, 360] }, { at: [452, 296, 124, 128], tint: '#dbe7e1' },
];
const DOORS = [[120, 240, 52, 16, '#d8e5de'], [254, 150, 16, 50, '#d5e4dd'], [326, 284, 52, 16, '#d5e4dd'], [496, 284, 40, 16, '#dbe7e1']] as const;
const lanes = ([x, y, w, h]: readonly number[]) => {
  const n = Math.floor((w - 28) / 14), gap = (w - 28) / n, a = y + 14, b = y + h - 14;
  return Array.from({ length: n + 1 }, (_, i) => { const lx = (x + 14 + i * gap).toFixed(1); return `${i ? 'L' : 'M'}${lx} ${i % 2 ? b : a}L${lx} ${i % 2 ? a : b}`; }).join('');
};

export const MATIC_OWN: Own = {
  call: <Sheet k={1} name="ow-photo" label="A shot of the film: the dog digs up the plant, and the robot comes to clean up"><img src={`${own(M)}dog.webp`} alt="" /></Sheet>,
  line: (
    <Sheet k={7} name="ma-years" label="Matic’s timeline: five prototypes from 2018 to 2026 in pencil, the real robot over each">
      <img className="ma-pencil" src={`${DIR}line.webp`} alt="" />
      {([['2018', 120], ['2019', 254], ['2020', 387], ['2021', 512], ['2026', 648]] as const).map(([y, x], i) => <img key={y} src={`${DIR}${y}.webp`} alt="" {...at(0.2 + i * 0.25, { left: x - 60 })} />)}
    </Sheet>
  ),
  mac: (
    <Sheet k={6} name="ma-wired" label="The inspiration: WIRED’s review of the Matic robot vacuum, a rare 10 out of 10">
      <header><img src={`${DIR}w-logo.webp`} alt="" /></header><img src={`${DIR}w-title.webp`} alt="" /><img src={`${DIR}w-sub.webp`} alt="" /><img src={`${DIR}w-score.webp`} alt="" /><div style={{ backgroundImage: `url(${DIR}w-pic.webp)` }} />
    </Sheet>
  ),
  jam: (
    <Sheet k={5} name="ma-map" label={`A robot vacuum’s cleaning map of a house, over 400 launch ideas swept and four left as pins: ${kept(M).join(', ')}`}>
      <header>Launch ideas<span>400+ swept, 4 kept</span></header>
      <svg viewBox="0 0 608 624">
        {ROOMS.map(({ at: [x, y, w, h], tint }) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="10" fill={tint} />)}
        {DOORS.map(([x, y, w, h, tint]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} fill={tint} />)}
        {ROOMS.map((r, i) => <path key={i} {...draw(0.2 + i * 0.7, 1.3)} d={lanes(r.at)} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />)}
        {ROOMS.map(({ pin }, i) => pin && <g key={i} {...at(1.2 + i * 0.7)}><circle cx={pin[0]} cy={pin[1]} r="21" fill="#1d5f57" stroke="#fff" strokeWidth="4" /><text x={pin[0]} y={pin[1] + 7.5} textAnchor="middle">{i + 1}</text></g>)}
        <g {...at(3.8)}><rect x="499" y="341" width="30" height="34" rx="7" fill="#fff" stroke="#1a1a1a" strokeWidth="2" /><path d="M505 349H523" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" /></g>
      </svg>
      <ol>{kept(M).map((t, i) => <li key={t} {...at(1.2 + i * 0.7)}><span>{i + 1}</span>{t}</li>)}</ol>
    </Sheet>
  ),
  aha: (
    <Sheet k={3} name="ma-cue" turn={8.8} label="The aha: “Follow me”. Say it, walk off, and the robot follows">
      <Wave className="ma-voice" bars={Array.from({ length: 23 }, (_, i) => 10 + 100 * Math.sin((i / 22) * Math.PI) ** 1.5 * (0.35 + 0.65 * rnd(i)))} />
      <h3 {...at(0.2)}>“Follow me”</h3><p {...at(0.7)}>Say it, walk off, and the robot follows. One take.</p>
    </Sheet>
  ),
  board: (
    <Sheet k={8} name="ma-strip" label="Three pencil storyboard pages with their times: listening, the spill, follow me">
      {beats(M, [6, 7, 8]).map((b, i) => <figure key={b.t} {...at(0.2 + i * 0.25)}><Page slug={M} n={['05', '06', '08'][i]} /><figcaption>{b.title}<span>{b.t}</span></figcaption></figure>)}
    </Sheet>
  ),
};
