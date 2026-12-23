// /exp/cd-14-launch-grids: a launch's storyboard, as cd-14's: the eighteen pencil sheets of the deck (board/NN.webp, after
// public/assets/cd9/storyboard). What is written on them: app/exp/cd-14/_y/grids/sheets.json, a sheet: [the second its frame
// is from, its seconds in the film, two labels and where their arrows point (0 to 1), the note, the screen's three steps (null: the set's plan)]
// First: SKETCH=<dir> python3 scripts/bake-cd14-grid.py <film.mp4> <slug> board
// Then:  SKETCH=<dir> node scripts/bake-cd14-sheets.mjs <slug>
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';

const slug = process.argv[2], D = JSON.parse(readFileSync(new URL('../app/exp/cd-14/_y/grids/sheets.json', import.meta.url)))[slug], SK = process.env.SKETCH;
const A = new URL('../public/', import.meta.url).pathname, OUT = `${A}assets/cd14-grids/${slug}`;
const uri = (f, t) => `data:${t};base64,${readFileSync(f).toString('base64')}`;
const HAND = uri(`${A}fonts/nothing-you-could-do-latin-400-normal.woff2`, 'font/woff2');
const CSS = `@font-face{font-family:H;src:url(${HAND})}*{margin:0;box-sizing:border-box}`;

// a hand's straight line: a little bowed, run past its ends, gone over twice
let seed = 1; const r = (a = 1) => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647 - 0.5) * 2 * a; };
const ln = (x1, y1, x2, y2, o = 6, w = 1.5) => [0, 1].map((k) => { const l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, e = o + r(o / 2);
  return `<path d="M${x1 - ux * e + r(1.2)} ${y1 - uy * e + r(1.2)}Q${(x1 + x2) / 2 + r(1.8)} ${(y1 + y2) / 2 + r(1.8)} ${x2 + ux * e + r(1.2)} ${y2 + uy * e + r(1.2)}" stroke-width="${k ? w * 0.6 : w}"/>`; }).join('');
const box = (x, y, w, h, o, s) => ln(x, y, x + w, y, o, s) + ln(x + w, y, x + w, y + h, o, s) + ln(x + w, y + h, x, y + h, o, s) + ln(x, y + h, x, y, o, s);
const t = (x, y, s, px = 21, a = 'start') => `<text x="${x}" y="${y}" font-size="${px}" text-anchor="${a}" transform="rotate(${r(1.4)} ${x} ${y})">${s}</text>`;
const arrow = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), h = (d) => `L${x2 - 11 * Math.cos(a + d)} ${y2 - 11 * Math.sin(a + d)}`; return `<path stroke-width="1.5" d="M${x1} ${y1}Q${(x1 + x2) / 2 + 9} ${(y1 + y2) / 2 - 7} ${x2} ${y2}${h(0.45)}M${x2} ${y2}${h(-0.45)}"/>`; };
const dim = (x1, x2, y, s) => ln(x1, y, x2, y, 0, 1.2) + [x1, x2].map((x) => ln(x, y - 9, x, y + 9, 0, 1.2) + ln(x - 6, y + 6, x + 6, y - 6, 0, 1.4)).join('') + t((x1 + x2) / 2, y - 9, s, 24, 'middle');
// the foot's left: the set from above (sofa, the founder, the cameras), or the screen's steps as three small frames
const plan = () => box(70, 500, 250, 190, 5) + box(105, 520, 180, 42, 3, 1.3) + '<circle cx="195" cy="556" r="9" fill="#222"/>' + ln(195, 566, 150, 655, 0, 0.9) + ln(195, 566, 240, 655, 0, 0.9)
  + box(180, 655, 26, 17, 1) + '<path d="M206 660l11-6v20l-11-6"/>' + box(268, 610, 22, 15, 1) + '<path d="M268 614l-10-5v18l10-5"/>' + t(195, 540, D.plan, 17, 'middle') + t(118, 680, 'A cam', 17) + t(262, 648, 'B', 17) + t(70, 722, 'plan', 19);
const steps = (w) => w.map((s, k) => box(66 + k * 98, 540, 78, 48, 3, 1.3) + `<path stroke-width="1" d="M${76 + k * 98} ${556}h${30 + r(12)}M${76 + k * 98} ${568}h${48 + r(8)}"/>` + (k < 2 ? arrow(148 + k * 98, 564, 161 + k * 98, 564) : '') + t(105 + k * 98, 616, s, 17, 'middle')).join('');
const sheet = ([, sec, tags, note, foot], i) => { seed = i * 7919 + 3;
  return `<style>${CSS}body{width:760px;height:760px;background:#f6f6f6;position:relative}img{position:absolute;left:70px;top:92px;width:620px;height:349px;mix-blend-mode:multiply}svg{position:absolute;inset:0;fill:none;stroke:#222;stroke-linecap:round;font-family:H}text{fill:#222;stroke:none}</style>
  <img src="${uri(`${SK}/${String(i + 1).padStart(2, '0')}.png`, 'image/png')}"><svg width="760" height="760">${dim(70, 690, 60, sec)}${box(70, 92, 620, 349, 14, 1.8)}
  ${tags.map(([s, x, y], k) => { const lx = k ? 560 : 150; return t(lx, 474, s, 21, 'middle') + arrow(lx + (x > lx ? 18 : -18), 455, 70 + x * 620, 92 + Math.max(y, 0.68) * 349); }).join('')}
  ${foot ? steps(foot) : plan()}${note.map((s, k) => t(392 + r(4), 540 + k * 34, s, 22)).join('')}<path stroke-width="1.4" d="M392 ${548 + note.length * 34 - 34}q90 6 190 -2"/>${t(690, 736, `fig ${i + 1}.`, 21, 'end')}</svg>`; };

const b = await chromium.launch(), tmp = `${SK}/out`; mkdirSync(tmp, { recursive: true }); mkdirSync(`${OUT}/board`, { recursive: true });
const shot = async (html, w, h, scale, file) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale }), p = await c.newPage(); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: file }); await c.close(); };
await Promise.all([[0, 6], [6, 12], [12, 18]].map(async ([a, z]) => { for (let i = a; i < z; i++) await shot(sheet(D.sheets[i], i), 760, 760, 1, `${tmp}/${String(i + 1).padStart(2, '0')}.png`); }));
await b.close();
execFileSync('python3', ['-c', `import sys,glob,os
from PIL import Image
for f in glob.glob(sys.argv[1]+'/*.png'):
  Image.open(f).convert('RGB').save(sys.argv[2]+'/board/'+os.path.basename(f)[:-4]+'.webp',quality=72)`, tmp, OUT]);
rmSync(tmp, { recursive: true });
