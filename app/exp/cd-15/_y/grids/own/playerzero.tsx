import { useEffect, useRef, useState } from 'react';
import { at, kept, Page, Pic, rnd, Sheet, type Own } from './kit';

const Z = 'playerzero';
// the graph: ideas scattered evenly, each joined to its nearest; the four kept among them
const KEPT_AT = [[176, 150], [420, 218], [190, 408], [398, 492]];
const DOTS = [...KEPT_AT, ...Array.from({ length: 64 }, (_, i) => { const a = i * 2.39996, r = 262 * Math.sqrt((i + 0.6) / 64); return [304 + r * Math.cos(a) + 14 * rnd(i), 312 + r * Math.sin(a) + 14 * rnd(i + 70)]; })];
const LINKS = DOTS.flatMap((p, i) => DOTS.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).filter(([, j]) => j !== i).sort((a, b) => a[0] - b[0]).slice(0, 3).filter(([, j]) => j > i || i < 4).map(([, j]) => [i, j]));
const FLIP = ['01', '02', '04', '10', '13', '19'];

// (the user: the sketch filling the frame, always switching, the dots at the foot) one swap every 2.6s, so it is not one of the
// scenes that take turns (turns.ts): it goes on for as long as it is on screen
function Viewer() {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let t = 0;
    const io = new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) t = window.setInterval(() => setN((k) => (k + 1) % FLIP.length), 2600); });
    io.observe(el);
    return () => { io.disconnect(); clearInterval(t); };
  }, []);
  return <div ref={ref}>{FLIP.map((p, i) => <Page key={p} slug={Z} n={p} style={{ opacity: i === n ? 1 : 0 }} />)}<ol>{FLIP.map((p, i) => <li key={p} data-now={i === n || undefined} />)}</ol></div>;
}

// the film in six scenes, as on its FigJam board (the board's own pictures and words), laid out for a tile
const SIX = [
  '3:02am. The phone lights a dark room. Open here, before anyone says a word.', 'The laptop under a lamp. The question goes round the channel: who broke prod?',
  'Morning. The war room, the dashboard red on the wall. Everyone guessing.', 'The customer’s phone, where it still doesn’t work. The stakes in one shot.',
  'The fix: the exact line, found. Keep the screen readable and hold it a beat.', 'Friday evening, nothing paging. End on the calm, then the name.',
];
export const PZ_SCENES = (
  <Sheet k={7} name="ze-six" label="The film planned in six scenes, a picture and a line for each, from a phone at 3am to a calm Friday evening">
    {SIX.map((t, i) => <figure key={t} {...at(0.15 + i * 0.15)}><img src={`/assets/cd14-grids/sm/playerzero/own/x-s${i + 1}.webp`} alt="" loading="lazy" decoding="async" /><i>{i + 1}</i><figcaption>{t}</figcaption></figure>)}
  </Sheet>
);

export const ZERO_OWN: Own = {
  aha: (
    <Sheet k={3} name="ze-ball" turn={8.8} label="The aha: engineering is ping-pong. You write, you test, you write, you test">
      <h3 {...at(0.2)}>Engineering is ping-pong</h3><p><span>Write</span><span>Test</span></p><i /><b />
    </Sheet>
  ),
  // (2026-12-26, the user: these three as the creative process, not the product) pictures from scripts/bake-cd14-process.py
  line: <Pic k={7} slug="playerzero" name="jam" label="The people board: seven people a launch about broken software is for, each with a sign" />,
  mac: <Pic k={6} slug="playerzero" name="prints" label="The creative director marking prints on a table" />,
  call: <Pic k={1} slug="playerzero" name="cut" label="The creative director at the screen, moving clips by hand" />,
  jam: (
    <Sheet k={5} name="ze-graph" label={`The launch ideas as a graph, four of them kept: ${kept(Z).join(', ')}`}>
      <svg viewBox="0 0 608 624" preserveAspectRatio="xMidYMid slice">
        {LINKS.map(([i, j]) => <path key={`${i}-${j}`} d={`M${DOTS[i]}L${DOTS[j]}`} stroke={i < 4 ? '#f2702a' : '#d3d6d8'} strokeWidth={i < 4 ? 2 : 1.3} />)}
        {DOTS.slice(4).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3 + 3 * rnd(i + 5)} fill="#9ba1a5" />)}
        {KEPT_AT.map(([x, y], i) => { const t = kept(Z)[i], w = t.length * 9.6 + 24; return <g key={t} {...at(0.4 + i * 0.35)}><circle cx={x} cy={y} r="13" fill="#f2702a" /><rect x={x - w / 2} y={y + 21} width={w} height="32" rx="3" fill="#1c1f21" /><text x={x} y={y + 43} textAnchor="middle">{t}</text></g>; })}
      </svg>
    </Sheet>
  ),
  board: <Sheet k={8} name="ze-view" label="The storyboard in a viewer, a pencil page at a time"><Viewer /></Sheet>,
};
