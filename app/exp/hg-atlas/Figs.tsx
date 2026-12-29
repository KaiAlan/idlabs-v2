import type { CSSProperties, ReactNode } from 'react';
import { USA, WORLD, place } from './dots';
import { STATES } from './states';

/* The figures of /exp/hg-atlas. Every one is drawn from a number in the client's copy, to scale, or from plain fact (where a city is, what
   time it is there): no data here that nobody gave us. The detail of the page is here, in the drawing; the words beside them are only the copy. Drawn at about the size they are shown, so 10 is 10px. Colours: atlas.css. */

const at = (i: number) => ({ '--i': i }) as CSSProperties;
const T = ({ x, y, children, end, mid, tone }: { x: number; y: number; children: ReactNode; end?: boolean; mid?: boolean; tone?: string }) => (
  <text x={x} y={y} textAnchor={end ? 'end' : mid ? 'middle' : undefined} className={tone}>{children}</text>
);
/* a plate: a ruled frame, its ticks every 10 and longer every 50, a cross in each corner */
const Plate = ({ w, h, label, children, grid = 0 }: { w: number; h: number; label: string; children: ReactNode; grid?: number }) => {
  const ticks = (n: number, f: (v: number, l: number) => string) => Array.from({ length: Math.floor(n / 10) + 1 }, (_, i) => f(i * 10, i % 5 ? 3 : 7)).join('');
  return (
    <svg viewBox={`-14 -14 ${w + 28} ${h + 28}`} role="img" aria-label={label} focusable="false">
      {grid > 0 && <path className="grid" d={Array.from({ length: Math.ceil(w / grid) - 1 }, (_, i) => `M${(i + 1) * grid} 0V${h}`).join('') + Array.from({ length: Math.ceil(h / grid) - 1 }, (_, i) => `M0 ${(i + 1) * grid}H${w}`).join('')} />}
      <path className="frame" d={`M0 0H${w}V${h}H0Z${ticks(w, (v, l) => `M${v} 0v${-l}M${v} ${h}v${l}`)}${ticks(h, (v, l) => `M0 ${v}h${-l}M${w} ${v}h${l}`)}`} />
      {children}
    </svg>
  );
};
// n marks in rows of `cols`, one path: each mark a point drawn by its round ends
const marks = (n: number, cols: number, gap: number, from = 0) => {
  let d = '';
  for (let i = from; i < from + n; i++) d += `M${+((i % cols + 0.5) * gap).toFixed(2)} ${+((Math.floor(i / cols) + 0.5) * gap).toFixed(2)}h0`;
  return d;
};
// 10M views, a mark for every thousand
export function Views() {
  const N = 100, G = 4.8, bands: string[] = ['', '', '', '', ''];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const far = Math.max(Math.abs(x - 49.5), Math.abs(y - 49.5)) * 0.35 + Math.hypot(x - 49.5, y - 49.5) * 0.65;
    const rough = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, k = far + (rough - Math.floor(rough) - 0.5) * 13; // the edge of each colour is loose
    bands[k < 7 ? 0 : k < 18 ? 1 : k < 30 ? 2 : k < 42 ? 3 : 4] += `M${+((x + 0.5) * G).toFixed(1)} ${+((y + 0.5) * G).toFixed(1)}h0`;
  }
  return (
    <Plate w={480} h={480} label="Ten thousand marks, one for every thousand of ten million views">
      <g className="marks" strokeWidth={3.2}>{bands.map((d, i) => <path key={i} d={d} data-band={i} style={at(i)} />)}</g>
    </Plate>
  );
}
const EARNED: [name: string, m: number, what: string, sign: string][] = [
  ['Alex', 10, 'ARR', '$10M'], ['Karan', 6, 'in pipeline', '$6M'], ['Athena', 5, 'ARR', '>$5M'], ['Mehul', 4, 'lift in sales', '$4M'], ['Kennan', 4, 'ARR in 7 days', '$4M'],
];
export function Earned() { // a mark for every $50,000
  return (
    <Plate w={560} h={250} label="What founders say it came to, a mark for every fifty thousand dollars: Alex 10 million, Karan 6, Athena more than 5, Mehul 4, Kennan 4">
      <path className="grid" d={Array.from({ length: 5 }, (_, i) => `M${70 + (i + 1) * 65} 0V250`).join('')} /><path className="fine" d="M70 0V250" />
      {EARNED.map(([name, m, what, sign], i) => (
        <g key={name}><T x={58} y={33 + i * 47} end>{name}</T>
          <g className="marks" strokeWidth={5.4} transform={`translate(76 ${15 + i * 47})`}><path className={i ? 'warm' : 'hot'} style={at(i)} d={Array.from({ length: m * 10 }, (_, k) => `M${f1(Math.floor(k / 4) * 13 + 4)} ${(k % 4) * 8 + 4}h0M${f1(Math.floor(k / 4) * 13 + 10.5)} ${(k % 4) * 8 + 4}h0`).join('')} /></g>
          <T x={84 + m * 32.5} y={33 + i * 47}>{sign} <tspan className="soft">{what}</tspan></T></g>
      ))}
    </Plate>
  );
}

export function Words() {
  return (
    <Plate w={400} h={262} label="Four thousand marks, one a word">
      <g className="marks" strokeWidth={2.9}><path className="sky" d={marks(3920, 80, 5)} /><path className="hot" d={marks(80, 80, 5, 3920)} /></g>
    </Plate>
  );
}
export function Rates() {
  return (
    <Plate w={400} h={262} label="200 marks, and three times as many">
      <T x={20} y={34}>Zero error rate</T><T x={20} y={150} tone="hot">Zero edit rate</T>
      <g className="marks" strokeWidth={5}><path className="ink-line" d={marks(200, 20, 6)} transform="translate(20 46)" /><path className="hot" d={marks(600, 60, 6)} transform="translate(20 162)" style={at(3)} /></g>
    </Plate>
  );
}
// (loose: for what is not measured) a number that is always the same for the same i: for what is loose, and nothing that is measured
const loose = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const f1 = (v: number) => +v.toFixed(1);
// n marks on rings about a point, evenly, from r out
const rings = (n: number, cx: number, cy: number, r: number, gap: number) => {
  const out: [number, number][] = [];
  for (let left = n; left > 0; r += gap) { const fit = Math.min(left, Math.floor((2 * Math.PI * r) / gap)); for (let i = 0; i < fit; i++) { const t = (i / fit) * 2 * Math.PI; out.push([f1(cx + r * Math.sin(t)), f1(cy - r * Math.cos(t))]); } left -= fit; }
  return out;
};
const dots = (p: [number, number][]) => p.map(([x, y]) => `M${x} ${y}h0`).join('');

// the opening: from one point, out
export function Launch() {
  const N = 150, W = 1240, H = 330, ends = Array.from({ length: N }, (_, i) => { const v = (i / (N - 1)) * 2 - 1; return [f1(W - 20 - 330 * v * v - 150 * loose(i)), f1(H / 2 + v * (H / 2 - 14)), Math.abs(v)] as const; });
  const tone = (v: number) => (v < 0.16 ? 0 : v < 0.38 ? 1 : v < 0.62 ? 2 : v < 0.82 ? 3 : 4);
  const spray = ['', '', '', '', ''];
  ends.forEach(([x, y, v], i) => { for (let k = 0; k < 7; k++) spray[tone(v)] += `M${f1(x - k * (13 + 9 * loose(i * 7 + k)))} ${f1(y + (loose(i * 13 + k) - 0.5) * 5 * k * 0.4)}h0`; });
  return (
    <Plate w={W} h={H} label="Fine lines leaving one point and spreading to many">
      <path className="grid" d={[1, 2, 3, 4, 5].map((i) => `M${40 + i * 200} 0V${H}`).join('')} />
      <svg width={W} height={H}><g className="rings faint">{[60, 130, 210, 300, 400].map((r) => <circle key={r} cx={40} cy={H / 2} r={r} />)}</g></svg>
      <path className="ray thin" pathLength={1} d={ends.map(([x, y]) => `M40 ${H / 2}C${f1(x * 0.42)} ${H / 2} ${f1(x * 0.5)} ${y} ${x} ${y}`).join('')} />
      <g className="marks" strokeWidth={4.6}>{spray.map((d, i) => <path key={i} d={d} data-band={i} style={at(4 + i)} />)}</g>
      <circle className="hot" cx={40} cy={H / 2} r={9} /><path className="cross" d={`M14 ${H / 2}h12M54 ${H / 2}h12M40 ${H / 2 - 26}v12M40 ${H / 2 + 14}v12`} />
    </Plate>
  );
}

// where the clients are (their head offices), each by name, and the lab
export const CITIES: { at: [lon: number, lat: number]; who: string[]; label: [number, number, boolean?] }[] = [
  { at: [-122.3, 37.6], who: ['OpenAI', 'Cursor', 'Wispr Flow', 'Deel', 'Gamma', 'Matic', 'Andreessen Horowitz', 'Sequoia', 'Lightspeed', 'Kleiner Perkins'], label: [-8, 38, true] },
  { at: [-97.2, 26], who: ['SpaceX'], label: [2, 26] },
  { at: [18.1, 59.3], who: ['Lovable'], label: [12, -8] },
  { at: [77.6, 13], who: ['Pocket FM'], label: [-8, 24, true] },
  { at: [103.8, 1.4], who: ['Airwallex'], label: [12, 18] },
];
export function Atlas() {
  const [lx, ly] = place(-0.1, 51.5);
  return (
    <Plate w={1000} h={446} label="A dotted map of the world, with lines from London to our clients">
      <path className="grid" d={[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map((l) => `M${place(l, 0)[0]} 0V446`).join('') + [60, 40, 20, 0, -20, -40].map((l) => `M0 ${place(0, l)[1]}H1000`).join('')} />
      <path className="land" d={WORLD} />
      <svg width={1000} height={446}><g className="rings faint">{[60, 130, 210, 300].map((r) => <circle key={r} cx={lx} cy={ly} r={r} />)}</g></svg>
      {CITIES.map((c, i) => { // a line for every company there
        const [x, y] = place(...c.at), n = c.who.length;
        return <path key={i} className="ray" pathLength={1} style={at(i)} d={c.who.map((_, k) => { const b = 26 + (k - (n - 1) / 2) * 9 + (n > 1 ? 14 : 0); return `M${lx} ${ly}Q${f1((lx + x) / 2)} ${f1((ly + y) / 2 - b)} ${x} ${y}`; }).join('')} />;
      })}
      {CITIES.map((c, i) => {
        const [x, y] = place(...c.at), [dx, dy, end] = c.label;
        return (
          <g key={i} className="city" style={at(i)}>
            <circle className="halo" cx={x} cy={y} r={7 + Math.sqrt(c.who.length) * 2.4} /><circle cx={x} cy={y} r={2.6 + Math.sqrt(c.who.length) * 1.3} />
            {c.who.map((w, k) => <T key={w} x={x + dx} y={y + dy + k * 15} end={end}>{w}</T>)}
          </g>
        );
      })}
      <g className="home"><circle cx={lx} cy={ly} r={5} /><path className="cross" d={`M${lx - 16} ${ly}h8M${lx + 8} ${ly}h8M${lx} ${ly - 16}v8M${lx} ${ly + 8}v8`} /></g>
    </Plate>
  );
}

const W = 620, H = 580; // the six parts, all one size

// 1: six months of building, then a thousand customers in thirty days, a column a day
function Goal() {
  const cols = Array.from({ length: 30 }, (_, d) => (d < 10 ? 34 : 33)), x = (d: number) => 40 + d * 18.6, base = 470, g = 12.6;
  return (
    <Plate w={W} h={H} label="Six months, then thirty days, and in them a thousand customers, a mark each">
      <path className="grid" d={[10, 20, 30].map((v) => `M30 ${base - v * g}H590`).join('')} />
      <g className="marks" strokeWidth={8}>
        {[0, 1, 2].map((w) => <path key={w} className="sky" style={at(w * 2)} d={cols.map((n, d) => (Math.floor(d / 10) === w ? Array.from({ length: n }, (_, k) => (d === 29 && k === 32 ? '' : `M${f1(x(d))} ${f1(base - 8 - k * g)}h0`)).join('') : '')).join('')} />)}
        <path className="hot" style={at(8)} d={`M${f1(x(29))} ${f1(base - 8 - 32 * g)}h0`} />
      </g>
      <path className="ringed" d={`M${f1(x(29) - 10)} ${f1(base - 18 - 32 * g)}h20v20h-20z`} /><T x={594} y={f1(base - 26 - 33 * g)} end tone="hot">1,000</T>
      <path className="fine" d={'M30 470H590' + cols.map((_, d) => `M${f1(x(d))} 470v${(d + 1) % 10 ? 5 : 11}`).join('')} />
      {[10, 20, 30].map((d) => <T key={d} x={x(d - 1)} y={498} mid>{d}</T>)}
      {/* the months before it, to the days' scale */}
      <rect className="ink" x={30} y={530} width={480} height={12} /><path className="notch" d={[1, 2, 3, 4, 5].map((m) => `M${30 + m * 80} 530v12`).join('')} /><rect className="grow hot" x={510} y={530} width={80} height={12} style={at(3)} />
      <T x={30} y={564}>6 months</T><T x={590} y={564} end tone="hot">30 days</T>
    </Plate>
  );
}
// 2: what goes into the launch, by when; what comes out of it
function Plan() {
  const lx = 372, ly = 290, day = (d: number) => lx + d * 15.6;
  const makers: [number, number][] = Array.from({ length: 150 }, (_, i) => [day(-14) - (i % 3) * 7 + 7, f1(76 + Math.floor(i / 3) * 4.35)]);
  const assets: [number, number][] = Array.from({ length: 200 }, (_, i) => [day(-14) - (i % 4) * 7 + 7, f1(322 + Math.floor(i / 4) * 3.9)]);
  const out = Array.from({ length: 1000 }, (_, i) => { const r = 34 + Math.sqrt(i / 1000) * 196, t = i * 2.399963; return [r, t] as const; }).map(([r, t]) => [f1(lx + 20 + Math.abs(Math.cos(t)) * r), f1(ly + Math.sin(t) * r * 1.08)] as [number, number]);
  return (
    <Plate w={W} h={H} label="The storyboard three weeks before the launch, 150 creators and 200 assets two weeks before; lines from every one meet at the launch, and a thousand customers leave it">
      <path className="grid" d={Array.from({ length: 22 }, (_, i) => `M${f1(day(-i))} 0V530`).join('')} />
      <path className="ray thin" pathLength={1} d={[...makers, ...assets].map(([x, y]) => `M${x} ${y}Q${f1((x + lx) / 2 + 30)} ${y} ${lx} ${ly}`).join('')} />
      {/* the storyboard */}
      <path className="tiles" d={Array.from({ length: 12 }, (_, i) => `M${day(-21) - 2 + (i % 2) * 32} ${76 + Math.floor(i / 2) * 74}h27v${46}h-27zm4 34h19m-19 5h12m-8 -33l10 12l5 -6l6 9`).join('')} />
      <g className="marks" strokeWidth={4.4}><path className="warm" d={dots(makers)} style={at(1)} /><path className="sky" d={dots(assets)} style={at(2)} /><path className="hot" d={dots(out.slice(0, 260))} style={at(7)} /><path className="warm" d={dots(out.slice(260, 620))} style={at(8)} /><path className="sand" d={dots(out.slice(620))} style={at(9)} /></g>
      <path className="hot-line" d={`M${lx} 0V530`} /><circle className="hot" cx={lx} cy={ly} r={9} />
      <T x={day(-14) - 8} y={60} mid>150</T><T x={day(-14) - 8} y={532} mid>200</T><T x={600} y={60} end tone="hot">1,000</T>
      <path className="fine" d={`M0 546H${W}${Array.from({ length: 22 }, (_, i) => `M${f1(day(-i))} 546v${i % 7 ? -4 : -10}`).join('')}`} />
      {[3, 2, 1].map((w) => <T key={w} x={day(-w * 7)} y={566} mid>{w}w</T>)}<T x={lx} y={566} mid tone="hot">Launch</T>
    </Plate>
  );
}
// 3: a thousand billboards across the country
function Boards() {
  return (
    <Plate w={W} h={H} label="A map of the United States with a thousand dots on it, one a billboard">
      <g transform="translate(22 122) scale(.597)">
        <path className="grid" d={Array.from({ length: 12 }, (_, i) => `M${(i * 5 + 1) * 16.94} -200V765`).join('') + Array.from({ length: 9 }, (_, i) => `M-30 ${(i * 5 - 5.5) * 21.5}H995`).join('')} />
        <path className="states" d={STATES} /><path className="usa" d={USA} />
      </g>
    </Plate>
  );
}
// 4: the price in dollars, a mark each; then two months' sales, a mark for every $10,000, and the customers who posted
function Price() {
  return (
    <Plate w={W} h={H} label="29 marks beside 999, a dollar each. Under them four million dollars, then three, and 300 customers">
      <g className="marks" strokeWidth={6.6}>
        <path className="ink-line" d={marks(29, 5, 10)} transform="translate(30 270)" /><path className="hot" d={marks(999, 37, 10)} transform="translate(220 60)" style={at(2)} />
      </g>
      <T x={30} y={262}>$29</T><T x={220} y={48} tone="hot">$999</T>
      <path className="fine" d="M30 338H590M100 300H196M190 296l7 4l-7 4" /><path className="rule" d={`M0 366H${W}`} />
      <g className="marks" strokeWidth={5}>
        <path className="sky" d={marks(300, 20, 8)} transform="translate(30 414)" /><path className="warm" d={marks(400, 20, 8)} transform="translate(240 400)" style={at(3)} /><path className="sand" d={marks(300, 20, 8)} transform="translate(430 440)" style={at(4)} />
      </g>
      <path className="ray thin" pathLength={1} d={Array.from({ length: 15 }, (_, i) => `M190 ${418 + i * 8}C214 ${418 + i * 8} 214 ${404 + i * 11} 240 ${404 + i * 11}`).join('')} />
      <T x={30} y={402}>300</T><T x={240} y={390}>$4M</T><T x={430} y={430}>$3M</T>
    </Plate>
  );
}
// 5: you; your teams; a hundred assets; 500 creators, then a thousand
function Team() {
  const cx = 310, cy = 290, teams: [string, number][] = [['Creative', -45], ['Assets', 45], ['Ads', 135], ['Tech', 225]];
  const p = (deg: number, r: number) => [f1(cx + r * Math.sin((deg * Math.PI) / 180)), f1(cy - r * Math.cos((deg * Math.PI) / 180))];
  const made = rings(100, cx, cy, 128, 8), own = rings(500, cx, cy, 156, 7.6), all = rings(1000, cx, cy, 200, 7.6);
  return (
    <Plate w={W} h={H} label="You in the middle, your four teams round you, then a hundred assets, 500 employee creators and a thousand external ones, a mark each">
      <g className="rings faint"><circle cx={cx} cy={cy} r={40} /><circle cx={cx} cy={cy} r={82} /></g>
      <path className="ray thin" pathLength={1} d={made.map(([x, y], i) => { const [tx, ty] = p(teams[Math.floor(((i / made.length) * 360) / 90) % 4 === 0 ? 1 : Math.floor(((i / made.length) * 360) / 90) % 4 === 1 ? 2 : Math.floor(((i / made.length) * 360) / 90) % 4 === 2 ? 3 : 0][1], 82); return `M${tx} ${ty}L${x} ${y}`; }).join('')} />
      <path className="fine" d={teams.map(([, a]) => `M${cx} ${cy}L${p(a, 82).join(' ')}`).join('')} />
      <g className="marks" strokeWidth={4.6}><path className="ink-line" d={dots(made)} style={at(2)} /><path className="warm" d={dots(own)} style={at(4)} /><path className="sky" d={dots(all)} style={at(6)} /></g>
      {teams.map(([n, a]) => { const [x, y] = p(a, 82), up = y < cy; return <g key={n} className="named"><circle className="plate" cx={x} cy={y} r={8} /><circle className="ink" cx={x} cy={y} r={3} /><T x={x} y={y + (up ? -14 : 22)} mid>{n}</T></g>; })}
      <circle className="hot" cx={cx} cy={cy} r={15} />
      <path className="fine" d={`M${p(-58, 174).join(' ')}L70 60H24M${p(58, 232).join(' ')}L550 100H596`} />
      <T x={24} y={50}>500</T><T x={596} y={90} end>1,000+</T>
    </Plate>
  );
}
// 6: four to one; the ads that became forty; the thirty; the three calls
function Freedom() {
  const call = (row: number, peak: number) => Array.from({ length: 110 }, (_, i) => { const near = Math.exp(-(((i - peak) / 3.2) ** 2)), h = 2 + loose(i + row * 200) * 7 + near * 17; return [i, h, near > 0.25] as const; });
  const calls = [call(0, 31), call(1, 78), call(2, 52)];
  return (
    <Plate w={W} h={H} label="400 marks beside 100; thirty assets; forty more; and the waves of three call recordings, each with one loud moment">
      <g className="marks" strokeWidth={7.4}><path className="hot" d={marks(400, 40, 11)} transform="translate(30 44)" /><path className="ink-line" d={marks(100, 10, 11)} transform="translate(480 44)" style={at(2)} /></g>
      <T x={30} y={32} tone="hot">“We almost shut down”</T><T x={590} y={32} end>Funding</T><T x={255} y={180} mid tone="hot">4</T><T x={535} y={180} mid>1</T>
      <path className="rule" d={`M0 200H${W}M0 392H${W}M310 200V392`} />
      <path className="tiles" d={Array.from({ length: 30 }, (_, i) => `M${30 + (i % 6) * 42} ${238 + Math.floor(i / 6) * 28}h34v21h-34zm0 15l10 -7l8 5l7 -8l9 7`).join('')} />
      <path className="tiles full" d={Array.from({ length: 40 }, (_, i) => `M${336 + (i % 8) * 32.4} ${238 + Math.floor(i / 8) * 28}h26v21h-26z`).join('')} />
      <T x={30} y={226}>30</T><T x={336} y={226}>40</T>
      {calls.map((c, r) => <g key={r} className="wave"><path d={c.filter((b) => !b[2]).map(([i, h]) => `M${30 + i * 5.13} ${f1(428 + r * 56 - h)}v${f1(h * 2)}`).join('')} /><path className="loud" d={c.filter((b) => b[2]).map(([i, h]) => `M${30 + i * 5.13} ${f1(428 + r * 56 - h)}v${f1(h * 2)}`).join('')} /></g>)}
    </Plate>
  );
}
export const STEP_FIGS = [Goal, Plan, Boards, Price, Team, Freedom];

// thirty per cent of it, in marks
export function Third() {
  const all = Array.from({ length: 12 }, (_, r) => { const n = 20 + r * 5; return Array.from({ length: n }, (_, i) => [((i + 0.5) / n), 38 + r * 7] as const); }).flat();
  const put = (l: (readonly [number, number])[]) => l.map(([t, r]) => `M${f1(200 + r * Math.sin(t * 2 * Math.PI))} ${f1(131 - r * Math.cos(t * 2 * Math.PI))}h0`).join('');
  return (
    <Plate w={400} h={262} label="A ring of marks, thirty per cent of them in red">
      <g className="marks" strokeWidth={4.6}><path className="sand" d={put(all.filter(([t]) => t >= 0.3))} /><path className="hot" d={put(all.filter(([t]) => t < 0.3))} style={at(3)} /></g>
      <T x={326} y={70} tone="hot">30%</T>
    </Plate>
  );
}

// the day in four cities, winter time, in London's hours: nine to six, wherever you are
export function Hours() { // three marks for every quarter of an hour
  const x = (h: number) => 134 + h * 35, rows: [string, number][] = [['SF', 8], ['London', 0], ['Stockholm', -1], ['Bengaluru', -5.5]];
  const quarters = (from: number, to: number) => Array.from({ length: (to - from) * 4 }, (_, k) => [0, 1, 2].map((r) => `M${f1(x((from + k / 4) % 24) + 4.4)} ${r * 8.75 + 4.4}h0`).join('')).join('');
  return (
    <Plate w={1000} h={278} label="Nine to six in San Francisco, London, Stockholm and Bengaluru, laid along one day: together all but an hour and a half of it">
      <rect className="gap" x={x(2)} y={0} width={x(3.5) - x(2)} height={244} />
      <path className="grid" d={Array.from({ length: 25 }, (_, h) => `M${x(h)} 0V244`).join('')} /><path className="fine" d={`M${x(0)} 244H${x(24)}${Array.from({ length: 25 }, (_, h) => `M${x(h)} 244v${h % 6 ? 4 : 9}`).join('')}`} />
      {Array.from({ length: 13 }, (_, i) => <T key={i} x={x(i * 2)} y={266} mid tone="tiny hour">{String(i * 2).padStart(2, '0')}:00</T>)}
      {rows.map(([n, off], i) => <g key={n}><T x={14} y={33 + i * 56}>{n}</T><g className="marks" strokeWidth={6.6} transform={`translate(0 ${16 + i * 56})`}><path className={['hot', 'ink-line', 'sky', 'warm'][i]} d={quarters(9 + off, 18 + off)} style={at(i * 2)} /></g></g>)}
    </Plate>
  );
}
export function Years() {
  return (
    <Plate w={1000} h={176} label="Twenty-four months in this role beside the two hundred and forty they are worth">
      <g className="marks" strokeWidth={10} transform="translate(20 30)"><path className="hot" d={marks(24, 60, 16)} /></g><T x={416} y={42}>2 years</T>
      <g className="marks" strokeWidth={10} transform="translate(20 90)"><path className="sand" d={marks(240, 60, 16)} /></g><T x={20} y={76}>20 years</T>
    </Plate>
  );
}

/* Muybridge's greyhound, as he set it out: one stride, twelve drawings (scripts/bake-hg-track-dog.py) */
export function Stride() {
  return <ol className="at-dogs" aria-label="A greyhound's stride in twelve drawings">{Array.from({ length: 12 }, (_, i) => <li key={i}><i style={{ ...at(i), backgroundPosition: `${(i % 3) * 50}% ${(Math.floor(i / 3) * 100) / 3}%` }} /></li>)}</ol>;
}
