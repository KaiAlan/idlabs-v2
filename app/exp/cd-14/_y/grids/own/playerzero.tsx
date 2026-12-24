import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { at, beats, draw, kept, Page, rnd, Sheet, type Own } from './kit';

const Z = 'playerzero';
const BENCH = [['Accuracy', 65.8, 73.8, 92.6], ['Recall', 72.6, 80.4, 87.1], ['Precision', 35, 43.4, 79.5]] as const; // Codex, Claude Code, Sim-1
const HITS = [[70, 250], [250, 96], [420, 262], [640, 110], [800, 268], [1010, 120]] as const;
const RALLY = `M${HITS.map((p, i) => (i ? `Q${(p[0] + HITS[i - 1][0]) / 2} ${Math.min(p[1], HITS[i - 1][1]) - 34} ${p[0]} ${p[1]}` : `${p[0]} ${p[1]}`)).join('')}`;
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

export const ZERO_OWN: Own = {
  aha: (
    <Sheet k={3} name="ze-ball" turn={8.8} label="The aha: engineering is ping-pong. You write, you test, you write, you test">
      <h3 {...at(0.2)}>Engineering is ping-pong</h3><p><span>Write</span><span>Test</span></p><i /><b />
    </Sheet>
  ),
  line: (
    <Sheet k={7} name="ze-table" label="The film’s beats as a rally over the table, from write to test and back">
      <svg viewBox="0 0 1120 368" preserveAspectRatio="xMidYMid slice">
        <rect x="24" y="24" width="1072" height="320" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="4" /><path d="M24 184H1096" stroke="#fff" strokeOpacity="0.3" strokeWidth="2" /><path d="M560 8V360" stroke="#fff" strokeWidth="5" />
        <text className="ze-half" x="292" y="222" textAnchor="middle">WRITE</text><text className="ze-half" x="828" y="222" textAnchor="middle">TEST</text>
        <path {...draw(0.3, 2.4)} d={RALLY} fill="none" stroke="#f58a4b" strokeWidth="3" />
        {beats(Z, [1, 2, 3, 9, 12, 18]).map((b, i) => { const [x, y] = HITS[i], low = i % 2 === 0, end = i === 5, tx = end ? x : x + 18, ty = end ? y + 42 : low ? y + 34 : y + 6; return <g key={b.t} {...at(0.4 + i * 0.38)}><circle cx={x} cy={y} r="9" fill="#f2702a" /><text x={tx} y={ty} textAnchor={end ? 'middle' : 'start'}>{b.title}</text><text className="dim" x={tx} y={ty + 23} textAnchor={end ? 'middle' : 'start'}>{b.t}</text></g>; })}
      </svg>
    </Sheet>
  ),
  // (two facts of the film, drawn: 1:41 and 2:13)
  mac: (
    <Sheet k={6} name="ze-qa" label="From the film: PlayerZero does in minutes what a 100-person QA team does in weeks">
      <svg viewBox="0 0 384 62"><rect width="384" height="22" rx="11" fill="#3a3f42" /><rect {...at(0.3)} width="40" height="22" rx="11" fill="#f2702a" /><text x="0" y="56">Minutes</text><text x="384" y="56" textAnchor="end">Weeks</text></svg>
      <h3>PlayerZero does <em>in&nbsp;minutes</em> what a 100&#8209;person QA team does in&nbsp;weeks.</h3>
    </Sheet>
  ),
  call: (
    <Sheet k={1} name="ze-bench" label="The film’s benchmark. Accuracy: Codex 65.8%, Claude Code 73.8%, Sim-1 92.6%. Recall: 72.6%, 80.4%, 87.1%. Precision: 35.0%, 43.4%, 79.5%">
      <svg viewBox="0 0 448 368">
        {BENCH.map(([what, ...v], i) => (
          <g key={what} transform={`translate(${30 + i * 134} 0)`}>
            {v.map((n, j) => <rect key={j} className="ze-bar" x={j * 41} y={270 - n * 2} width="36" height={n * 2} rx="4" fill={j === 2 ? '#f2702a' : j ? '#8d9296' : '#c3c8cb'} style={{ '--d': 0.2 + i * 0.25 + j * 0.12 } as CSSProperties} />)}
            <text x="118" y={258 - v[2] * 2} textAnchor="end">{v[2]}%</text><text x="0" y="298">{what}</text>
          </g>
        ))}
        {([['Codex', '#c3c8cb', 30], ['Claude Code', '#8d9296', 128], ['Sim-1', '#f2702a', 278]] as const).map(([t, c, x]) => <g key={t}><circle cx={x + 6} cy="339" r="6" fill={c} /><text className="dim" x={x + 19} y="345">{t}</text></g>)}
      </svg>
    </Sheet>
  ),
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
