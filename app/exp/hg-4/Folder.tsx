'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { DROPS, FRAG_OPEN, FRAG_SHEET, FRAG_SHUT, LAYERS, LEAF, STEEL, VERT, VERT_SHEET } from './shader';
import { PAGES } from './pages';
import { PIC } from './pics';

/* The folder (2026-12-29): one canvas, one shader (shader.ts), no library. It turns towards the pointer, the light goes with it, the papers
   come out a little and the water leans to it; left alone it sways, slowly. It draws only while it is on the screen.
   A click, or one scroll (2026-12-29, the user): the folder goes to the right, only sideways, both clips are drawn off it and lie beside it, and
   the cover falls open to the left like a book's. The X-ray lies on top, an engine's drawing in the middle; each further click or scroll slides the top page over onto the cover, and
   the next one's pictures come out from behind it. A click on the left half, or a scroll back, goes back; after the last page a click shuts it.
   Reduced motion: one still picture. No WebGL: the same picture, as a file (folder.webp, from this very page). */

const FRAME = { x: 528, y: 675, w: 850, h: 1120, open: 1800 }; // what has to fit: the folder and some air; and open, with a clip on either side
const FAR = 2600, FURTHER = 4800, TURN = 0.3, NOD = 0.2;                  // the eye's distance; the furthest it turns, in radians
const MOST = 2.6e6;                                       // pixels to draw, at most

// the plastic from top to bottom, in five places across it: the middle, the first and second fold of the spine, and the two strips on the right
const STOPS = [200, 230, 280, 330, 360, 450, 560, 700, 850, 950, 1050, 1100, 1140, 1155];
const RAMPS = [
  '6fb0ba 5f98a4 2b5663 1a4350 113744 0c2a35 07232e 061d28 051c24 051e25 022f3c 034d5d 1f8997 80c8d0',
  'bbdfdb 97cacb 8ec2c4 86b6b8 90b6b6 aec5c3 bbc2bb babdb5 889d9b 8da7a2 a0bbb7 b5d3cc c5d8d1 dee4e1',
  'a6d1d0 6cacb5 3f7b86 316773 366775 3b616a 526f74 627b7f 3b5a5f 2a4f58 3c666c 527f84 80a8a8 abc7c4',
  '9cc8cc 7ab0b8 8fb6ba 95b4b4 97afad a5b5b3 98a9a6 92abae 82a3a8 6e9ba1 64a7b0 68c1c7 8ae2e6 a2e8ea',
  'afd9dd 60aab4 57a0a9 5895a0 639da8 669ea3 70a0a5 8ab8bb 8bb3b5 83b5b8 9bd0d7 93cdd1 8ad8dc a2e8ea',
].map((r) => r.split(' ').map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))));

function rampPixels() {
  const H = 256, px = new Uint8Array(5 * H * 4);
  for (let j = 0; j < H; j++) {
    const y = 190 + ((j + 0.5) / H) * 970;
    let k = 0;
    while (k < STOPS.length - 2 && y > STOPS[k + 1]) k++;
    const t = Math.min(1, Math.max(0, (y - STOPS[k]) / (STOPS[k + 1] - STOPS[k])));
    RAMPS.forEach((r, i) => { for (let c = 0; c < 3; c++) px[(j * 5 + i) * 4 + c] = r[k][c] + (r[k + 1][c] - r[k][c]) * t; px[(j * 5 + i) * 4 + 3] = 255; });
  }
  return px;
}

// a smooth line through the points: `n` of them in all, spent on the bends (the straight ends take one piece each)
function through(from: number[], bend: number[][], to: number[], n: number) {
  const fine: number[][] = [], pts = [from, ...bend, to];
  for (let i = 1; i < pts.length - 2; i++) {
    const [a, b, c, d] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]], g = (p: number[], q: number[]) => Math.sqrt(Math.hypot(q[0] - p[0], q[1] - p[1]));
    const t1 = g(a, b), t2 = t1 + g(b, c), t3 = t2 + g(c, d); // centripetal, so that it never loops or bulges
    for (let k = 0; k < 40; k++) {
      const t = t1 + ((t2 - t1) * k) / 40, mix = (p: number[], q: number[], u: number, v: number) => [0, 1].map((e) => (p[e] * (v - t) + q[e] * (t - u)) / (v - u));
      const p1 = mix(a, b, 0, t1), p2 = mix(b, c, t1, t2), p3 = mix(c, d, t2, t3);
      fine.push(mix(mix(p1, p2, 0, t2), mix(p2, p3, t1, t3), t1, t2));
    }
  }
  fine.push(bend[bend.length - 1]);
  const s = [0];
  for (let i = 1; i < fine.length; i++) s.push(s[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const out = [...from];
  for (let i = 0, k = 0; i < n - 2; i++) {
    const at = (s[s.length - 1] * i) / (n - 3);
    while (k < fine.length - 2 && s[k + 1] < at) k++;
    const t = (at - s[k]) / (s[k + 1] - s[k] || 1);
    out.push(fine[k][0] + (fine[k + 1][0] - fine[k][0]) * t, fine[k][1] + (fine[k + 1][1] - fine[k][1]) * t);
  }
  return new Float32Array([...out, ...to]);
}
const arc = (x: number, y: number, r: number, from: number, to: number, n = 17) =>
  Array.from({ length: n }, (_, i) => { const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
const clipLine = () => new Float32Array([[297.5, 242], ...arc(282.5, 334, 15, 0, 180, 23), ...arc(281.8, 194, 14.3, 180, 352, 23), [296.6, 212]].flat());
const wireLine = () => through([856, 588], [[797, 602.5], [783, 605.6], [772, 605.4], [763, 600], [753, 593.6], [744.5, 597], [739.6, 606], [739.4, 619], [743.5, 631], [751, 638], [760.5, 634], [768, 627.4], [778, 625], [792, 626.6]], [856, 638], 64);
// for every point round a wire, the way to the nearest point of it: worked out once, here, rather than for every pixel of every frame
function wireMap(line: Float32Array, [x0, y0, w, h]: number[]) {
  const K = 2, W = w * K, H = h * K, out = new Float32Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = x0 + (i + 0.5) / K, y = y0 + (j + 0.5) / K; let best = 1e9, bx = 0, by = 0;
    for (let k = 0; k < line.length - 2; k += 2) {
      const gx = line[k + 2] - line[k], gy = line[k + 3] - line[k + 1], wx = x - line[k], wy = y - line[k + 1];
      const t = Math.min(1, Math.max(0, (wx * gx + wy * gy) / (gx * gx + gy * gy))), qx = wx - gx * t, qy = wy - gy * t, d = qx * qx + qy * qy;
      if (d < best) { best = d; bx = qx; by = qy; }
    }
    out.set([bx, by, Math.sqrt(best), 0], (j * W + i) * 4);
  }
  return { W, H, out };
}
// even noise, a value at each whole point; the shader goes smoothly between them
function noisePixels() {
  const px = new Uint8Array(65536), part1 = (v: number) => v - Math.floor(v);
  for (let i = 0; i < 65536; i++) { let a = part1((i & 255) * 0.1031), b = part1((i >> 8) * 0.1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; px[i] = part1((a + b) * c) * 255; }
  return px;
}

// the water (2026-12-29, the user: taken off, then wanted back): x, y, radius
const WATER = [
  [336, 690, 42], [356, 738, 40], [382, 776, 41], [414, 779, 40],
  [499, 856, 53], [632, 834, 61], [553, 957, 49], [581, 960, 48], [566, 902, 57],
  [652, 671, 23], [646, 726, 25], [675, 729, 25],
  [775, 660, 30], [745, 709, 20],
  [368, 639, 33], [747, 787, 18], [743, 864, 13], [783, 894, 14.5], [294, 879, 18],
];

const part = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
// the least jerk there can be between two rests, the path a hand takes (Flash and Hogan, 1985): for what only fades or grows
const glide = (t: number) => t * t * t * (10 + t * (6 * t - 15));
// everything that is a thing moves on a spring of its own (2026-12-29, the user: more real, a little bounce): quick away, slow in, a few parts in a hundred too
// far and back (damping .7 to .85; Apple's "small bounce" is .15, which is .85 here), and it can be turned round at any moment without a jump. What it goes to moves
// off softly too, so that it does not start with a snap
type Thing = { x: number; v: number; to: number };
const thing = (): Thing => ({ x: 0, v: 0, to: 0 });
function pull(s: Thing, to: number, speed: number, damp: number, dt: number) {
  const n = Math.max(1, Math.ceil(dt * 300)), h = dt / n;
  for (let i = 0; i < n; i++) { s.to += (to - s.to) * (1 - Math.exp(-h * 24)); s.v += (speed * speed * (s.to - s.x) - 2 * damp * speed * s.v) * h; s.x += s.v * h; }
}
// the cover is not on a spring but falls: it is thrown over, lands, comes up a little from the table and lies still
function fall(s: Thing, open: boolean, dt: number) {
  const n = Math.max(1, Math.ceil(dt * 300)), h = dt / n, to = open ? 1.07 : -0.07;
  for (let i = 0; i < n; i++) {
    s.to += (to - s.to) * (1 - Math.exp(-h * 11)); s.v += (22 * (s.to - s.x) - 7.2 * s.v) * h; s.x += s.v * h;
    if (s.x > 1 || s.x < 0) { s.x = s.x > 1 ? 1 : 0; s.v = Math.abs(s.v) < 0.14 ? 0 : -0.42 * s.v; }
  }
}
// a spring that never overshoots, solved exactly, so it is the same at any frame rate; its speed is kept when what it follows changes
type Spring = { x: number; v: number };
function follow(s: Spring, to: number, speed: number, dt: number) {
  const y = s.x - to, j = s.v + speed * y, e = Math.exp(-speed * dt);
  s.x = to + (y + j * dt) * e; s.v = (s.v - speed * j * dt) * e;
}
// the cover from its crease out, LEAF points 50 apart: turned by `open` (0 to 1), its free edge a little behind the way it is going (`rate`, -1 to 1),
// as plastic bends
function leaf(open: number, rate: number, out: Float32Array) {
  const turn = open * Math.PI * 0.985, drag = 0.62 * Math.sin(Math.PI * open) * rate;
  let x = 216, z = 0;
  for (let i = 0; i < LEAF; i++) {
    const face = (u: number) => turn - drag * (u / (LEAF - 1)) ** 1.6;
    if (i) { const a = face(i - 0.5); x += 50 * Math.cos(a); z += 50 * Math.sin(a); }
    out.set([x, z, face(i)], i * 3);
  }
}

// the pile, the top sheet first: the X-ray, three pages, the engine's drawing (the user: in the middle somewhere), three pages. KINDS: films 0 and 1, pages from 2
// on; a picture is 16 and its number. HOME, on the right: middle, half its size, turn. No two lie quite the same
const KINDS = [0, 2, 3, 4, 1, 5, 6, 7], LAST = KINDS.length;
const HOME = [[545, 731, 310.6, 394, 0.0077], [551, 692, 322, 452, 0.016], [548, 690, 319, 449, -0.004], [552, 694, 321, 446, 0.009], [549, 693, 313, 431.6, -0.006], [547, 689, 320, 451, -0.007], [551, 692, 322, 448, 0.005], [549, 691, 320, 450, 0.001]];
const AWAY = [[-104, 712, 0.012], [-114, 694, -0.009], [-107, 689, 0.006], [-117, 696, -0.004], [-110, 692, 0.011], [-109, 691, 0.004], [-113, 693, -0.006]]; // and on the cover
const pageOf = (i: number) => (KINDS[i] >= 2 ? PAGES[KINDS[i] - 2] : null);
// the pictures' places, from the middle of their page: on a wide screen down its right side and one at the top; on a tall one along its foot. How much shows, and the turn
const SPOT = { wide: [[0, -262, 0.66, 0.055], [0, 176, 0.62, -0.05], [0, -48, 0.5, 0.02], [90, 0, 0.42, -0.03]], tall: [[-165, 0, 0.93, -0.05], [150, 0, 0.8, 0.05], [0, 0, 0.42, 0.015], [40, 0, 0.3, 0]] };

const PW = 644, PH = 904; // a page's own measure, 2 pixels to one
// one page's words, white on black (2026-12-29, the user's pictures: a coffee list, a tree of terms, a typed interview, a furniture booklet): a typed sheet. One
// size of Plex Mono and nothing else, the title in capitals of that same size, all of it on the grid its letters make; the order is in the indents, the brackets
// and the thin lines, and most of the page is left white
function setPage(k: number, font: Fonts, tall: boolean) {
  const c = document.createElement('canvas'); c.width = PW * 2; c.height = PH * 2;
  const g = c.getContext('2d', { willReadFrequently: true })!; g.scale(2, 2); g.fillStyle = '#000'; g.fillRect(0, 0, PW, PH); g.fillStyle = '#fff';
  const page = PAGES[k], left = tall ? 48 : 62, wide = PW - left - (tall ? 26 : 46), foot = PH - (tall ? 40 : 62), first = tall ? 140 : 146;
  const wrap = (t: string, n: number, start = 0) => { const out: string[] = []; let line = '', room = n - start; for (const x of t.split(' ')) { if (line && line.length + 1 + x.length > room) { out.push(line); line = x; room = n; } else line = line ? `${line} ${x}` : x; } return [...out, line]; };
  // the title in lines as even as they can be
  const even = (t: string, n: number) => { const lines = wrap(t, n).length; let best = wrap(t, n); for (let m = n - 1; m > 12; m--) { const w = wrap(t, m); if (w.length > lines) break; best = w; } return best; };
  const set = (size: number, put: boolean) => {
    const u = size * 0.6, step = size * 1.44, cols = Math.floor(wide / u); g.font = `400 ${size}px ${font.mono}`;
    let y = first;                                                       // the line being written, its foot
    const write = (t: string, col: number, at = y) => { if (put) g.fillText(t, left + col * u, at); };
    const rule = (x0: number, y0: number, x1: number, y1: number) => { if (put) g.fillRect(left + x0 * u - 0.5, y0 - 0.5, Math.max(1, (x1 - x0) * u + 1), Math.max(1, y1 - y0 + 1)); };
    const lines = (all: string[], col: number, start = 0) => all.forEach((t, i) => { write(t, col + (i ? 0 : start)); y += step; });
    const mid = (at: number) => at - size * 0.31;                       // half way up a small letter: where a line meets a word
    lines(even(page.title.toUpperCase(), tall ? cols : 42), 0);
    const said1 = page.text.filter((_, i) => tall || i !== page.card), [intro, items] = [said1.filter((t) => t[0] === 'p'), said1.filter((t) => t[0] === 'li')];
    if (page.set === 'talk') {
      // a row of dashes under the title, and the words far in, low on the page, each paragraph's first line further still
      const col = tall ? 6 : 20, start = tall ? 8 : 12, all = intro.map((t) => wrap(t[1], cols - col, start)), high = all.reduce((n, a) => n + a.length + 1, -1) * step;
      y += step * 0.1; if (put) for (let i = 0; i < cols; i++) g.fillRect(left + i * u, mid(y), u * 0.55, 1);
      y = page.card === undefined || tall ? Math.max(y + step * 2, foot - high + step) : y + step * 1.6; all.forEach((a) => { lines(a, col, start); y += step; }); y -= step;
    } else if (page.set === 'list') {
      y += step; const a = tall ? 2 : 6, b = tall ? 4 : 12; intro.forEach((t) => lines(wrap(t[1], cols - a), a)); y += step;
      items.forEach((t) => { write('[ ]', b); lines(wrap(t[1], cols - b - 4), b + 4); y += step * 0.75; }); y -= step * 0.75;
    } else if (page.set === 'tree') {
      // what it starts from on the left, a line down, and a branch to each; on a phone it starts above
      y += step * (tall ? 1 : 2); const root = tall ? 0 : 19, down = tall ? 1 : 21, to = down + 3, top = y;
      const said = intro.flatMap((t) => wrap(t[1], tall ? cols : root)); lines(said, 0); const under = y; if (!tall) y = top; else y += step * 0.5;
      let end = y; items.forEach((t, i) => { end = mid(y); rule(down, end, to - 0.6, end); if (!i && !tall) rule(said[0].length + 0.8, end, down, end); lines(wrap(t[1], cols - to), to); y += step * 0.75; });
      rule(down, tall ? under - step * 0.4 : mid(top), down, end); y = Math.max(y - step * 0.75, under);
    } else {
      y += step * 2; const a = tall ? 0 : 8, b = a + (tall ? 4 : 6);
      items.forEach((t, i) => { write(String(i + 1).padStart(2, '0'), a); lines(wrap(t[1], cols - b), b); y += step * 0.75; }); y -= step * 0.75;
    }
    return y - step;
  };
  let size = tall ? 20.5 : 14.6; while (size > 10 && set(size, false) > foot + 1) size -= 0.2;
  set(size, true);
  return c;
}

// what is printed on the cover, in the page's own faces. Red: the words; green: the name
type Fonts = Record<'season' | 'mono' | 'mark', string>;
function print(font: Fonts) {
  const K = 3, c = document.createElement('canvas');
  c.width = 680 * K; c.height = 760 * K;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'lighter';
  const at = (x: number, y: number, k = 1) => g.setTransform(K * k, 0, 0, K * k, (x - 216) * K, (y - 380) * K);
  const put = (t: string, x: number, y: number, face: string, gap: number) => { at(x, y); g.font = face; g.letterSpacing = `${gap}px`; g.fillText(t, 0, 0); };
  g.fillStyle = '#f00';
  put('HEAD OF GROWTH', 278, 470, `400 21px ${font.season}`, 1.9);
  put('FOUNDER LEVEL OWNERSHIP', 279, 491, `400 10px ${font.mono}`, 1.15);
  put('TO RUN LAUNCHES END-TO-END', 279, 507, `400 10px ${font.mono}`, 1.15);
  put('10M+ VIEWS', 279, 1086, `400 13px ${font.mono}`, 0.9);
  put('$5M+ IN SALES', 279, 1106, `400 13px ${font.mono}`, 0.9);
  // the wordmark, spaced exactly as globals.css .wordmark: set at its own 24px and scaled up, so that it keeps that size's cut of the letters
  const E = 24, k = 66 / E, parts: [string, string, number][] = [['Identity', '', -0.08], [' ', '', -0.178], ['Labs', 'italic ', -0.08]];
  const set = ([, slope, gap]: [string, string, number]) => { g.font = `${slope}400 ${E}px ${font.mark}`; g.letterSpacing = `${gap * E}px`; };
  const wide = parts.map((q) => { set(q); return g.measureText(q[0]).width; });
  let x = 826 - (wide[0] + wide[1] + wide[2]) * k;
  g.fillStyle = '#0f0';
  parts.forEach((q, i) => { set(q); at(x, 1108, k); g.fillText(q[0], 0, 0); x += wide[i] * k; });
  return c;
}

// while the folder is made ready: a terminal starting up (2026-12-29, the user's picture): what is being made, typed out as the count reaches it, and a bar
const PARTS = ['FOLDER_01', 'COVER_02', 'CLIPS_03'].map((name) => `> Loading module: ${name}`), SPIN = '<^>v';
const Loading = () => (
  <span className="hg4-load" aria-hidden="true">
    <span>IdentityLabs: Head of Growth...</span>
    <span className="hg4-parts">{PARTS.map((t) => <span key={t} />)}</span>
    <span className="hg4-bar"><i /></span>
    <span>Opening the folder.. [<span className="hg4-spin">&lt;</span>] <span className="hg4-count">0</span>%</span>
    <span className="hg4-hand"><svg viewBox="0 0 12 18"><path d="M1 1v13.200l3.300-3 2.200 5.300 2.300-1-2.200-5.100H11z" /></svg><b>_</b></span>
  </span>
);

export default function Folder() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0); // 0 shut; 1 to LAST: which sheet is on top
  const go = useRef<(way: number) => void>(() => {}), click = useRef<(e: MouseEvent) => void>(() => {});

  useEffect(() => {
    const cv = ref.current!, box = cv.parentElement!;
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) { box.dataset.flat = ''; return; }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let gone = false, raf = 0, seen = true, ready = false, last = 0, clock = 0, cut = 1, slow = 0;
    type Ready = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
    let shutOne: Ready | null = null, openOne: Ready | null = null, sheetOne: Ready | null = null; // the two programs (shader.ts): the second is made ready while the first is already seen
    const want = { x: 0, y: 0, over: 0 }, now = { x: 0, y: 0, over: 0 };
    const aim = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 } }, tip = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 } }, on = { x: 0, v: 0 };

    const drops = new Float32Array(DROPS * 3), lean = WATER.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    const strip = new Float32Array(LEAF * 3);
    let at = 0, since = 9, aside = -16, scale = 1, sharp = 1, idle = 1, canOpen = false, calmFor = 0, isTall = false, words: (() => void) | null = null; // at: the step; since: seconds since it was opened or shut; aside: where the folder stands, from the middle
    const stand = thing(), up = thing(), over = thing(), off = thing(), late = thing(), cover = thing(); // the folder's place; the paper clip, off the edge and away; the binder clip, out and round; the cover
    const slide = AWAY.map(thing), out = KINDS.map((_, i) => (pageOf(i)?.pics ?? []).map(thing)), sent = AWAY.map(() => false), shown = KINDS.map(() => 0);
    const lie = new Float32Array(LAYERS * 4), kind = new Float32Array(LAYERS * 4);

    // the count goes by the clock: as long as it took here the last time, quick at first and never quite still, so that it always shows that something is
    // being done (the user); when all is ready it runs what is left
    const parts = [...box.querySelectorAll<HTMLElement>('.hg4-parts > span')], bar = box.querySelector<HTMLElement>('.hg4-bar i')!, spin = box.querySelector<HTMLElement>('.hg4-spin')!, figure = box.querySelector<HTMLElement>('.hg4-count')!, KEY = 'hg4-load';
    // never shorter than this (the user), so that its lines can be read; the last half second of it is the run up to 100
    const LEAST = 2500;
    let count = 0, counting = 0, done = false, spent = 0, before = 0, left = 0, full = () => {}, usual = 2400;
    try { usual = Math.min(9000, Math.max(LEAST - 500, Number(localStorage.getItem(KEY)) || 2400)); } catch { /* no storage: the usual guess */ }
    const counted = new Promise<void>((ok) => { full = ok; }), began = performance.now();
    const tick = (t: number) => {
      // its own clock: where the browser was held up it goes on from the figure last seen, and never leaps
      const dt = before ? Math.min(34, t - before) : 0; before = t; spent += dt;
      if (!done) count = 99 * (1 - Math.exp((-1.75 * spent) / usual));
      else { left += dt / Math.min(620, 160 + (100 - count) * 9); count += (100 - count) * Math.min(1, left ** 1.5); if (left >= 1) count = 100; }
      const n = Math.floor(count + 1e-6);
      figure.textContent = String(n);
      bar.style.transform = `scaleX(${count / 100})`;
      spin.textContent = SPIN[Math.floor(spent / 180) % 4];
      // a third of the count each: typed in its first part, closed when the next begins
      parts.forEach((el, i) => { const at = count - i * 32, t = PARTS[i]; const now1 = at <= 0 ? '' : at >= 32 ? `${t}... <` : t.slice(0, Math.ceil((at / 11) * t.length)); if (el.textContent !== now1) el.textContent = now1; });
      if (n < 100) counting = requestAnimationFrame(tick); else window.setTimeout(full, 90);
    };
    counting = requestAnimationFrame(tick);

    const build = async () => {
      const wait = (ms = 0) => new Promise((ok) => setTimeout(ok, ms)), dead = () => gone || gl.isContextLost();
      const start = (frag: string, vert = VERT) => {
        const p = gl.createProgram()!, add = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; };
        add(gl.VERTEX_SHADER, vert); const f = add(gl.FRAGMENT_SHADER, frag); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return { p, f };
      };
      const soon = gl.getExtension('KHR_parallel_shader_compile');         // the page stays free while the graphics card gets ready
      const names = 'uSize uMid uScale uEye uTurn uLight uOver uIn uDrop uLeaf uLift uPins uTip uFar uWhen uLie uKind'.split(' '), units = 'uRamp uPrint uFilm uText uPics uNoise uClip uWire uSheets'.split(' ');
      const finish = async ({ p, f }: ReturnType<typeof start>): Promise<Ready | null> => {
        while (soon && !dead() && !gl.getProgramParameter(p, soon.COMPLETION_STATUS_KHR)) await wait(16);
        if (dead()) return null;
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) { console.error('hg-4 folder:', gl.getShaderInfoLog(f) || gl.getProgramInfoLog(p)); box.dataset.flat = ''; } return null; }
        gl.useProgram(p); units.forEach((n, i) => gl.uniform1i(gl.getUniformLocation(p, n), i));
        return { p, u: Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) };
      };
      const one = start(FRAG_SHUT);

      // while those are being made: everything they read. A little at a time, so that the bar keeps moving
      const get = (name: string) => fetch(`/assets/hg-4/${name}.webp`).then((a) => (a.ok ? a.blob() : Promise.reject())).then((b) => createImageBitmap(b)).catch(() => null);
      const films = get('films'), roll = get('pics');
      const tex = (unit: number, min: number, wrap: number = gl.CLAMP_TO_EDGE, A: number = gl.TEXTURE_2D) => {
        gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(A, gl.createTexture());
        gl.texParameteri(A, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(A, gl.TEXTURE_WRAP_T, wrap); gl.texParameteri(A, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(A, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      };
      const MIP = gl.LINEAR_MIPMAP_LINEAR, A = gl.TEXTURE_2D_ARRAY;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      tex(0, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 5, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, rampPixels());
      tex(5, gl.LINEAR, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, noisePixels());
      for (const [unit, line, at1] of [[6, clipLine(), STEEL.clip], [7, wireLine(), STEEL.wire]] as const) {
        await wait(); if (dead()) return;
        const { W, H, out: px } = wireMap(line, at1); tex(unit, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.FLOAT, px);
      }
      const css = getComputedStyle(box), font: Fonts = { season: css.getPropertyValue('--f-season'), mono: css.getPropertyValue('--mono'), mark: css.getPropertyValue('--wordmark') };
      await Promise.all([`400 21px ${font.season}`, `400 13px ${font.mono}`, `400 24px ${font.mark}`, `italic 400 24px ${font.mark}`].map((x) => document.fonts.load(x, 'Identity Labs').catch(() => [])));
      if (dead()) return;
      tex(1, MIP); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, print(font)); gl.generateMipmap(gl.TEXTURE_2D);
      const fine = gl.getExtension('EXT_texture_filter_anisotropic');
      if (fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      // a pile of pictures of one size, from one tall picture; without the file they are blank
      const pile = (unit: number, w: number, h: number, n: number, inside: number, as: number, from: ImageBitmap | null) => {
        tex(unit, MIP, gl.CLAMP_TO_EDGE, A); gl.texStorage3D(A, Math.floor(Math.log2(Math.max(w, h))) + 1, inside, w, h, n);
        if (from) { gl.texSubImage3D(A, 0, 0, 0, 0, w, h, n, as, gl.UNSIGNED_BYTE, from); gl.generateMipmap(A); from.close(); }
      };
      isTall = box.clientWidth / box.clientHeight <= 1.2;

      shutOne = await finish(one); if (!shutOne) return; // the other only now: made side by side, each holds the other up
      ready = true; size();
      // how long one picture takes on this machine, from a few small ones it never shows: so many pixels can it move smoothly
      const through = async () => {
        const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
        for (const from = performance.now(); mark && performance.now() - from < 5000 && !dead() && gl.clientWaitSync(mark, 0, 0) === gl.TIMEOUT_EXPIRED;) await wait(2);
        gl.deleteSync(mark);
      };
      const small = gl.createFramebuffer(), W = 720, H = 450, sheet = gl.createTexture();
      gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H);
      const all = [stand, up, over, off, late, cover];
      const time = async (open: number) => {
        // each picture is taken with the folder posed, and it is put back at once
        const TIMES = 6, one1 = () => {
          const was = all.map((s) => s.x); all.forEach((s) => { s.x = 1; }); cover.x = open;
          gl.bindFramebuffer(gl.FRAMEBUFFER, small); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sheet, 0); draw(W, H, small); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          all.forEach((s, i) => { s.x = was[i]; });
        };
        one1(); await through(); const from = performance.now(); for (let i = 0; i < TIMES; i++) one1(); await through();
        return ((performance.now() - from) / TIMES) * (box.clientWidth * box.clientHeight * Math.min(window.devicePixelRatio || 1, 2) ** 2) / (W * H);
      };
      const share = (ms: number) => Math.max(0.6, Math.min(1, Math.sqrt(10.5 / ms))); // of 16.7ms to a frame, what leaves the browser its own
      // the inside, while the outside is already there to be seen: one thing to a frame, so that nothing halts
      const fill = async () => {
        const next = () => new Promise((ok) => requestAnimationFrame(() => ok(0)));
        const PICS = Object.keys(PIC).length, a = await films, b = await roll; if (dead()) return;
        pile(2, 1240, 1574, 2, gl.R8, gl.RED, a); await next();
        pile(4, 640, 480, PICS, gl.RGBA8, gl.RGBA, null);
        for (let i = 0; b && i < PICS; i++) {
          const one1 = await createImageBitmap(b, 0, i * 480, 640, 480, { premultiplyAlpha: 'premultiply' }); await next(); if (dead()) return;
          gl.activeTexture(gl.TEXTURE4); gl.texSubImage3D(A, 0, 0, 0, i, 640, 480, 1, gl.RGBA, gl.UNSIGNED_BYTE, one1); one1.close();
        }
        gl.activeTexture(gl.TEXTURE4); gl.generateMipmap(A); b?.close();
        pile(3, PW * 2, PH * 2, PAGES.length, gl.R8, gl.RED, null);
        const put = (i: number) => { gl.activeTexture(gl.TEXTURE3); gl.texSubImage3D(A, 0, 0, 0, i, PW * 2, PH * 2, 1, gl.RED, gl.UNSIGNED_BYTE, setPage(i, font, isTall)); };
        for (let i = 0; i < PAGES.length; i++) { await next(); if (dead()) return; put(i); }
        gl.activeTexture(gl.TEXTURE3); gl.generateMipmap(A);
        // set again if the window goes from wide to tall
        words = () => { isTall = box.clientWidth / box.clientHeight <= 1.2; PAGES.forEach((_, i) => put(i)); gl.generateMipmap(A); };
        if (isTall !== box.clientWidth / box.clientHeight <= 1.2) words();
      };
      const opening = Promise.all([finish(start(FRAG_SHEET, VERT_SHEET)).then(async (made) => [made, made && (await finish(start(FRAG_OPEN)))] as const), fill()]).then(async ([[sheets, made]]) => {
        if (!sheets || !made || dead()) return;
        sheetOne = sheets;
        openOne = made;
        if (!still.matches && !dead()) {
          const half = await time(0.62), lying = await time(1);
          cut = share(half); idle = Math.max(cut, share(lying)); box.dataset.pace = `${half.toFixed(1)}ms ${cut.toFixed(2)}, ${lying.toFixed(1)}ms ${idle.toFixed(2)}`;
        }
        canOpen = !gone; size(); wake();
      });
      await through();
      await Promise.race([opening, wait(350)]); // if it is nearly there, so much the better
      if (gone) return;
      const took = performance.now() - began;
      try { localStorage.setItem(KEY, String(Math.round(took))); } catch { /* no storage */ }
      if (took < LEAST - 500) { await wait(LEAST - 500 - took); if (dead()) return; }
      done = true;
      await counted;
      if (gone) return;
      box.dataset.ready = ''; clock = 0; wake();
    };

    const size = () => {
      const w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      const d = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MOST / (w * h))) * Math.min(1, cut * sharp);
      const W = Math.round(w * d), H = Math.round(h * d);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      if (words && isTall !== w / h <= 1.2) words();
      if (ready && !raf) draw();
    };

    // the layer the sheets are drawn on: as large as the picture; one for the canvas, one for the measuring
    const layers = new Map<string, { w: number; h: number; tex: WebGLTexture; to: WebGLFramebuffer }>();
    const layer = (name: string, w: number, h: number) => {
      let l = layers.get(name);
      if (l && l.w === w && l.h === h) { gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, l.tex); return l; }
      if (l) { gl.deleteTexture(l.tex); gl.deleteFramebuffer(l.to); }
      l = { w, h, tex: gl.createTexture()!, to: gl.createFramebuffer()! }; layers.set(name, l);
      gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, l.to); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, l.tex, 0);
      return l;
    };

    const draw = (w = cv.width, h = cv.height, onto: WebGLFramebuffer | null = null) => {
      const quiet = still.matches, lifted = cover.x > 0 && openOne, { p: program, u } = lifted ? openOne! : shutOne!;
      gl.useProgram(program);
      const came = quiet ? 1 : glide(part(clock, 0, 3) ** 0.8); // out of the dark, and the last of the way into place
      const move = part(stand.x, 0, 1), calm = 1 - 0.72 * move;
      const sway = (quiet ? 0 : 1 - now.over * 0.7) * calm;
      const ry = now.x * TURN * calm - 0.16 * (1 - came) + sway * 0.06 * Math.sin(clock * 0.45), rx = -now.y * NOD * calm + sway * 0.035 * Math.sin(clock * 0.33 + 1.9) - sway * 0.033;
      const [cy, sy, cx, sx] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx)];
      // the inverse of the turn, by columns: from the screen into the folder
      const m = [cy, sy * sx, -sy * cx, 0, cx, sx, sy, -cy * sx, cy * cx];
      // open, both halves are in the middle of the screen; on a tall one there is room for the pages only, and the cover goes off to the left.
      const wide = cv.width / cv.height > 1.2, shut = Math.min(w / FRAME.w, h / FRAME.h), full = wide ? Math.min(w / FRAME.open, h / FRAME.h) : Math.min(w / 690, h / 1400);
      const s = (shut + (full - shut) * glide(move)) * (0.955 + 0.045 * came), far = FAR + (FURTHER - FAR) * glide(move);
      aside = -16 + (wide ? 312 : -6) * stand.x; scale = (s * cv.clientWidth) / w;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.uSize, w, h); gl.uniform2f(u.uMid, w / 2 + aside * s, h / 2); gl.uniform1f(u.uScale, s);
      gl.uniformMatrix3fv(u.uTurn, false, m); gl.uniform3f(u.uEye, m[6] * far, m[7] * far, m[8] * far); gl.uniform1f(u.uFar, far);
      gl.uniform2f(u.uLight, now.x, now.y); gl.uniform1f(u.uOver, now.over);
      gl.uniform1f(u.uIn, came);
      // the paper clip: along the edge, off its corner, and over to its place; the binder clip: straight off to the side
      if (wide) gl.uniform4f(u.uPins, -34 * up.x - 822 * over.x, -58 * up.x + 224 * over.x, 184 * off.x, 418 * late.x);
      else gl.uniform4f(u.uPins, 30 * over.x, -164 * up.x - 74 * over.x, 52 * off.x - 92 * late.x, -528 * late.x);
      gl.uniform3f(u.uTip, 0.10 * up.x - 0.34 * over.x, 0.16 * late.x, over.x < 0.2 ? 1 : 0);
      leaf(cover.x, Math.max(-1, Math.min(1, cover.v / 2.1)), strip);
      gl.uniform3fv(u.uLeaf, strip); gl.uniform1f(u.uLift, glide(part(cover.x, 0, 0.2)));
      // the sheets, the top one first: those that have gone over or are on their way, the last first; then the pile; under each, its pictures
      const all = KINDS.map((_, i) => i), gone1 = all.filter((i) => i < LAST - 1 && slide[i].x > 0.02).reverse();
      let n = 0;
      const put = (cx: number, cy: number, turn: number, depth: number, hw: number, hh: number, what: number, high: number) => { if (n >= LAYERS) return; lie.set([cx, cy, turn, depth], n * 4); kind.set([hw, hh, what, high], n * 4); n++; };
      const pile1 = all.filter((x) => !gone1.includes(x));
      if (lifted) for (const i of [...gone1, ...pile1]) {
        const [x, y, hw, hh, a] = HOME[i], [X, Y, A] = AWAY[Math.min(i, LAST - 2)], t = i < LAST - 1 ? slide[i].x : 0, m = Math.sin(Math.PI * part(t, 0, 1)); // m: off the table, on its way
        const px = x + (X - x) * t, py = y + (Y - y) * t, pa = a + (A - a) * t - 0.022 * m, z = -14 - 1.2 * i + (54 + 2.4 * i) * part(t, 0, 0.5) + 46 * m, page = pageOf(i);
        const from = (dx: number, dy: number) => [px + dx * Math.cos(pa) - dy * Math.sin(pa), py + dy * Math.cos(pa) + dx * Math.sin(pa)] as const;
        // what lies on it, each a little nearer than the last; only on the sheets that can be seen: the top two of either side
        if (page && (gone1.indexOf(i) === 0 || gone1.indexOf(i) === 1 || pile1.indexOf(i) === 0 || pile1.indexOf(i) === 1)) {
          const on = wide ? page.on : page.tall;
          on.forEach(([name, ox, oy, turn1, size = 1], k) => { const [what, w1, h1] = PIC[name]; put(...from(ox - PW / 2, oy - PH / 2), pa + (turn1 * Math.PI) / 180, z + 1.5 + (on.length - k) * 2.2, (w1 / 2) * size, (h1 / 2) * size, 16 + what, 0); });
        }
        put(px, py, pa, z, hw, hh, KINDS[i], m);
        page?.pics.forEach((name, k) => {
          const o = out[i][k].x; if (o < 0.01) return;
          const [what, w1, h1] = PIC[name], big = Math.min(1, 330 / w1) * (wide ? 1 : 1.05), W = (w1 / 2) * big, H = (h1 / 2) * big, [sx, sy, show, turn] = SPOT[wide ? 'wide' : 'tall'][k];
          // tucked right in behind the page, and out as far as it shows
          const side = wide && k < 3, dx = side ? hw - W - 8 + (2 * W * show + 8) * o : sx, dy = side ? sy : wide ? -(hh - H - 8 + (2 * H * show + 8) * o) : hh - H - 8 + (2 * H * show + 8) * o;
          put(...from(dx, dy), pa + turn * o, z - 0.4 - k * 0.1, W, H, 16 + what, 0);
        });
      }
      if (lifted && sheetOne) {
        // the sheets on their own layer, from the lowest up
        const turnRound = (a: Float32Array) => { const b = new Float32Array(LAYERS * 4); for (let i = 0; i < n; i++) b.set(a.subarray((n - 1 - i) * 4, (n - i) * 4), i * 4); return b; };
        const v = sheetOne.u, l = layer(onto ? 'small' : 'main', w, h);
        gl.uniform1i(u.uWhen, cover.x > 0.9 && gone1.length > 0 ? 0 : 1);
        gl.useProgram(sheetOne.p); gl.bindFramebuffer(gl.FRAMEBUFFER, l.to);
        // what is drawn on cannot be read at the same time
        gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, null);
        gl.uniform2f(v.uSize, w, h); gl.uniform2f(v.uMid, w / 2 + aside * s, h / 2); gl.uniform1f(v.uScale, s); gl.uniform1f(v.uFar, far);
        gl.uniformMatrix3fv(v.uTurn, false, m); gl.uniform3f(v.uEye, m[6] * far, m[7] * far, m[8] * far); gl.uniform2f(v.uLight, now.x, now.y); gl.uniform1f(v.uOver, now.over);
        gl.uniform3fv(v.uLeaf, strip); gl.uniform1f(v.uLift, glide(part(cover.x, 0, 0.2))); gl.uniform4fv(v.uLie, turnRound(lie)); gl.uniform4fv(v.uKind, turnRound(kind));
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.disableVertexAttribArray(0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.enableVertexAttribArray(0); gl.disable(gl.BLEND);
        gl.bindFramebuffer(gl.FRAMEBUFFER, onto); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.useProgram(program);
      }
      WATER.forEach(([x, y, d], i) => {
        const a = quiet ? 0 : 1, big = (d / 40) * 2.2;
        drops[i * 3] = x + lean[i].x + a * big * Math.sin(clock * 0.6 + i * 2.1);
        drops[i * 3 + 1] = y + lean[i].y + a * big * Math.cos(clock * 0.5 + i * 1.7);
        drops[i * 3 + 2] = d * (1 + a * 0.018 * Math.sin(clock * 0.8 + i));
      });
      gl.uniform3fv(u.uDrop, drops);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // one moment of all that moves by itself; says whether anything still does
    const step1 = (dt: number) => {
      const opened = at > 0, pages = Math.max(0, at - 1), home = slide.every((s) => s.x < 0.03);
      if (!opened && !home) since = 0;                      // the pages go back first, then it shuts
      const t = since, go1 = (a: number, b: number) => (opened ? t > a : t < b || !home) ? 1 : 0;
      pull(stand, go1(0, 0.22), 6.6, 0.76, dt);
      pull(up, go1(0.02, 0.86), 12, 0.8, dt); pull(over, go1(0.16, 0.42), 6.4, 0.8, dt);
      pull(off, go1(0.08, 0.5), 7.6, 0.72, dt); pull(late, go1(0.2, 0.36), 6.6, 0.74, dt);
      if (canOpen) fall(cover, go1(0.46, 0) === 1, dt); // the second program may still be on its way: the clips go, the cover waits
      // the pages, one after the other, each when the one before it has landed; quicker when the folder is being shut
      const quick = !opened && !home, near = quick ? 0.16 : 0.04;
      for (let i = 0; i < LAST - 1; i++) if (!sent[i] && i < pages && cover.x > 0.97 && (!i || slide[i - 1].x > 1 - near)) sent[i] = true;
      for (let i = LAST - 2; i >= 0; i--) if (sent[i] && i >= pages && (i === LAST - 2 || slide[i + 1].x < near)) sent[i] = false;
      slide.forEach((s, i) => pull(s, sent[i] ? 1 : 0, quick ? 19 : 8.4, quick ? 1 : 0.8, dt));
      out.forEach((row, i) => {
        shown[i] = at === i + 1 && (!i || slide[i - 1].x > 0.55) && cover.x > 0.97 ? shown[i] + dt : 0;
        row.forEach((s, k) => { const o = shown[i] > 0.02 + k * 0.1; pull(s, o ? 1 : 0, o ? 8.6 : 15, o ? 0.62 : 1, dt); });
      });
      return [stand, up, over, off, late, cover, ...slide, ...out.flat()].some((s) => Math.abs(s.v) > 0.012);
    };
    // no motion wanted: everything at once where it belongs
    const place = () => {
      since = 9; for (const s of [stand, up, over, off, late, cover]) { s.x = s.to = at ? 1 : 0; s.v = 0; }
      slide.forEach((s, i) => { sent[i] = i < at - 1; s.x = s.to = sent[i] ? 1 : 0; s.v = 0; });
      out.forEach((row, i) => { shown[i] = at === i + 1 ? 9 : 0; row.forEach((s) => { s.x = s.to = shown[i] ? 1 : 0; s.v = 0; }); });
    };

    const frame = (time: number) => {
      raf = 0;
      if (!ready || !seen || document.hidden) return;
      const gap = last ? (time - last) / 1000 : 0.016, dt = Math.min(gap, 0.04);
      last = time; clock += dt;
      since += dt;
      const busy = step1(dt); calmFor = busy ? 0 : calmFor + dt;
      // on the move it draws as many pixels as this machine can keep up with; lying still, there is time for more, and the words are sharp
      const fine = calmFor > 0.12 ? idle / cut : 1;
      if (Math.abs(fine - sharp) > 0.03) { sharp = fine; size(); }
      // a slow machine gets fewer pixels, once or twice, rather than a slow folder
      if (clock > 3.2 && cut > 0.55 && !busy) { slow = gap > 0.024 && gap < 0.2 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 24) { if (sharp > 1) idle = cut; else { cut *= 0.78; idle = cut; } slow = 0; sharp = 1; size(); } }
      // the pointer, then what follows it, then the folder: two springs in a row, so that a jump of the hand has soft corners too
      for (const k of ['x', 'y'] as const) { follow(aim[k], want[k], 11, dt); follow(tip[k], aim[k].x, 7.5, dt); now[k] = tip[k].x; }
      follow(on, want.over, 5.5, dt); now.over = on.x;
      // the water is heavy: it leans the way the folder tips, and to the pointer when that is near
      const px = FRAME.x + want.x * 440, py = FRAME.y + want.y * 540;
      lean.forEach((l, i) => {
        const [x, y, d] = WATER[i], dx = px - x, dy = py - y, near = want.over * Math.exp(-(dx * dx + dy * dy) / 16000), k = 30 / (0.5 + d / 40);
        const tx = now.x * 7 + dx * near * 0.17, ty = now.y * 7 + dy * near * 0.17;
        l.vx += ((tx - l.x) * k - l.vx * 4.6) * dt; l.vy += ((ty - l.y) * k - l.vy * 4.6) * dt; l.x += l.vx * dt; l.y += l.vy * dt;
      });
      draw();
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!ready || raf || box.dataset.ready === undefined) return;
      if (still.matches) { draw(); return; }
      last = 0; raf = requestAnimationFrame(frame);
    };

    go.current = (way) => {
      const to = Math.max(0, Math.min(LAST, way === 0 ? 0 : at + way));
      if (!ready || box.dataset.ready === undefined || to === at) return;
      if (!to !== !at) since = 0;
      at = to; setStep(to);
      if (still.matches) place();
      wake();
    };
    // the left half goes back, the right half on; after the last page it shuts
    click.current = (e) => {
      const b = box.getBoundingClientRect(), x = (e.clientX - b.left - b.width / 2) / scale - aside + FRAME.x;
      go.current(at && e.detail && x < (b.width / b.height > 1.2 ? 216 : 330) ? -1 : at === LAST ? 0 : 1);
    };
    // one scroll, however small, is one step: what a trackpad still sends after the hand has stopped does not count, unless it is pushed again
    let sentAt = 0, heardAt = 0, force = 0;
    const wheel = (e: WheelEvent) => {
      const d = Math.abs(e.deltaY), now1 = performance.now(), fresh = now1 - heardAt > 130, again = d > force * 1.6 + 6; heardAt = now1; force = fresh ? d : Math.max(d, force * 0.93);
      if (e.ctrlKey || d <= 2 || now1 - sentAt < 420 || !(fresh || again)) return;
      sentAt = now1; go.current(e.deltaY > 0 ? 1 : -1);
    };
    const key = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) go.current(1); if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) go.current(-1); if (e.key === 'Escape') go.current(0);
    };
    let from = [0, 0];
    const down = (e: TouchEvent) => { from = [e.touches[0].clientX, e.touches[0].clientY]; };
    const swipe = (e: TouchEvent) => { const x = from[0] - e.changedTouches[0].clientX, y = from[1] - e.changedTouches[0].clientY, d = Math.abs(x) > Math.abs(y) ? x : y; if (Math.abs(d) > 36) { e.preventDefault(); go.current(d > 0 ? 1 : -1); } };

    const move = (e: PointerEvent) => {
      const b = box.getBoundingClientRect(), s = scale;
      const x = ((e.clientX - b.left - b.width / 2) / s - aside) / (440 + Math.max(0, aside)), y = (e.clientY - b.top - b.height / 2) / s / 540;
      const c = (v: number) => Math.max(-1, Math.min(1, v));
      want.x = c(x); want.y = c(y); want.over = Math.abs(x) < 1 && Math.abs(y) < 1 ? 1 : 0;
    };
    const rest = () => { want.x = want.y = want.over = 0; };
    const lift = (e: PointerEvent) => { if (e.pointerType !== 'mouse') rest(); };
    const lost = (e: Event) => { e.preventDefault(); ready = false; cancelAnimationFrame(raf); raf = 0; };
    const back = () => { void build(); };
    const eye = new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen) wake(); });
    const fit = new ResizeObserver(size);
    eye.observe(box); fit.observe(box);
    box.addEventListener('pointermove', move); box.addEventListener('pointerdown', move); box.addEventListener('pointerleave', rest);
    box.addEventListener('pointerup', lift); box.addEventListener('pointercancel', rest);
    cv.addEventListener('webglcontextlost', lost); cv.addEventListener('webglcontextrestored', back);
    window.addEventListener('wheel', wheel, { passive: true }); window.addEventListener('keydown', key);
    box.addEventListener('touchstart', down, { passive: true }); box.addEventListener('touchend', swipe);
    document.addEventListener('visibilitychange', wake); still.addEventListener('change', wake);
    // the loader first: some graphics drivers hold up the whole screen while they make a shader ready
    const start = window.setTimeout(() => void build(), 40);
    return () => {
      gone = true; clearTimeout(start); cancelAnimationFrame(counting); cancelAnimationFrame(raf); eye.disconnect(); fit.disconnect();
      box.removeEventListener('pointermove', move); box.removeEventListener('pointerdown', move); box.removeEventListener('pointerleave', rest);
      box.removeEventListener('pointerup', lift); box.removeEventListener('pointercancel', rest);
      cv.removeEventListener('webglcontextlost', lost); cv.removeEventListener('webglcontextrestored', back);
      window.removeEventListener('wheel', wheel); window.removeEventListener('keydown', key);
      box.removeEventListener('touchstart', down); box.removeEventListener('touchend', swipe);
      document.removeEventListener('visibilitychange', wake); still.removeEventListener('change', wake);
    };
  }, []);

  return (
    <button type="button" className="hg4-folder" aria-expanded={step > 0} aria-label={step === 0 ? 'Open the folder' : step < LAST ? 'Next page' : 'Close the folder'} onClick={(e) => click.current(e)}>
      <canvas ref={ref} aria-hidden="true" />
      <Loading />
    </button>
  );
}
