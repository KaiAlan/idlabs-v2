/* The track from beside it (2026-12-29, after the user's photo of a staggered start): eight lanes sweeping round in perspective, a white
   box with its number behind each start, broken lines across. Drawn, not the photo: the bend is worked out on the ground and
   projected once, on the server, into one still picture. Run anticlockwise as all tracks are, so on this side of the bend the runners go
   away from us, and the outer lanes start further on. */

const W = 1440, H = 900, LANES = 8;
// the ground: x across, d away from us. The bend's middle, its inside line, a lane
const CX = -0.13, CD = 2.2, R = 0.86, LANE = 0.054;
const HORIZON = -300, TALL = 1400, WIDE = 1130;
const put = (x: number, d: number) => [W / 2 + WIDE * x / d, HORIZON + TALL / d] as const;
// a point on the bend: r out from its middle, a in degrees (0 the right side, -90 the point nearest us)
const on = (r: number, a: number) => { const t = a * Math.PI / 180; return put(CX + r * Math.cos(t), CD + r * Math.sin(t)); };
const say = ([x, y]: readonly [number, number]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const line = (r0: number, a0: number, r1: number, a1: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${say(on(r0 + (r1 - r0) * i / n, a0 + (a1 - a0) * i / n))}`).join('');
const FAR = 150, NEAR = -200; // well past where they have faded out (track2.css)
const lane = (i: number) => line(R + i * LANE, NEAR, R + i * LANE, FAR, 90);
const OUT = R + LANES * LANE;
const start = (i: number) => -42 + i * 9; // each lane's start

export default function Stand() {
  const surface = `${lane(0)}L${line(OUT, FAR, OUT, NEAR, 90).slice(1)}Z`;
  const boxes = Array.from({ length: LANES }, (_, i) => {
    const r = R + (i + 0.5) * LANE, a = start(i) - 4.2, t = a * Math.PI / 180, d = CD + r * Math.sin(t);
    const [x, y] = on(r, a);
    return { n: i + 1, x, y, s: 82 / d };
  }).reverse(); // the furthest first
  return (
    <svg className="hgt-stand" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMaxYMax slice" focusable="false">
      <path className="hgt-clay" d={surface} />
      <g className="hgt-paint">
        {Array.from({ length: LANES + 1 }, (_, i) => <path key={i} d={lane(i)} />)}
        {/* the starts, square across their own lanes */}
        {Array.from({ length: LANES }, (_, i) => <path key={i} d={line(R + i * LANE, start(i), R + (i + 1) * LANE, start(i), 4)} />)}
        {/* the broken lines, slanting over all eight */}
        {[[-72, -22], [-24, 40], [-13, 51]].map(([a, b]) => <path key={a} className="hgt-broken" d={line(R, a, OUT, b, 40)} />)}
      </g>
      {boxes.map(({ n, x, y, s }) => (
        <g key={n} className="hgt-box" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`}>
          <path className="hgt-shade" d="M-.5 0L.5 0L1.25 -.3L.62 -.42Z" />
          <path className="hgt-side" d="M-.5 0L-.32 -1.02L-.5 -1.1L-.76 -.18Z" />
          <path className="hgt-face" d="M-.5 0L.5 0L.32 -1.02L-.32 -1.02Z" />
          <path className="hgt-top" d="M-.32 -1.02L.32 -1.02L.16 -1.1L-.5 -1.1Z" />
          <text y="-.26" textAnchor="middle" fontSize=".66">{n}</text>
        </g>
      ))}
    </svg>
  );
}
