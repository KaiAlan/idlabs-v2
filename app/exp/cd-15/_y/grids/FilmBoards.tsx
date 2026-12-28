import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import { BOARDS } from './boards';
import { SCENES } from './scenes';
import './film-boards.css';

/* (2026-12-26, the user: black and white only, professional, not only sticky notes; then: "not looking original or figma made",
   look at real ones and do them) each launch's board as a team leaves it in Figma. After real boards (Figma's own mood board
   and storyboard examples in FigJam, Milanote's film boards): grey tabs on sections, frame names over frames, pasted pictures of
   mixed sizes, some over others, handwriting, signed stickies, elbow arrows, comments, the work running off the screen. Each at
   its own zoom and stage:
     Lovable     a Figma design file: a column a shot, its versions stacked under it
     Akai        FigJam: the running order wired up, two ways to open it
     Matic       FigJam: references for the look
     Fish Audio  FigJam, dark: the script marked up, frames wired to its lines
     Pocket FM   FigJam, zoomed in: pencil pages being reviewed
     PlayerZero  FigJam, zoomed out: the whole project
   Pictures: that launch's own pencil pages, black and white frames and stills. The people, comments and versions are made up, as
   on cd-14. Drawn at a scene's own 1056 x 594; builds up once on its turn, finished the rest of the time. In
   /exp/cd-14-launch-library, and Lovable's in its Bento (centred.ts `board`). Canvas px: 1019 x 567. */
const A = '/assets/cd14-grids/', C = `${A}library/chrome/`;
// in a Bento's tile: the small copies of the pictures
export const Small = createContext(false);
const two = (n: number) => String(n).padStart(2, '0');
const clock = (s: number) => `${Math.floor(s / 60)}:${two(Math.floor(s % 60))}`;
type Box = { x: number; y: number; w?: number; h?: number; r?: number; d?: number };
const at = ({ x, y, w, h, r, d = 0 }: Box): CSSProperties => ({ left: x, top: y, width: w, height: h, rotate: r ? `${r}deg` : undefined, '--d': `${d}s` }) as CSSProperties;

// a picture: 'p3' a pencil page, 'f3' a frame of the film, else a still
const Pic = ({ slug, pic, name, bare, sel, pos, children, ...b }: Box & { slug: string; pic: string; name?: string; bare?: boolean; sel?: string; pos?: string; children?: ReactNode }) => {
  const small = useContext(Small), n = Number(pic.slice(1)), src = n ? `${A}${small ? 'sm/' : ''}${slug}/${pic[0] === 'p' ? 'storyboard' : 'line'}/${two(n)}.webp` : `${C}${slug}-${pic}.webp`;
  return <div className="fj-pic" data-bare={bare || undefined} data-sel={sel ? '' : undefined} style={at(b)}>{name && <span className="fj-name">{name}</span>}<img src={src} alt="" loading="lazy" decoding="async" style={pos ? { objectPosition: pos } : undefined} />{sel && <><i /><i /><i /><i /><b>{sel}</b></>}{children}</div>;
};
const Sec = ({ name, children, tone, ...b }: Box & { name: string; tone?: string; children?: ReactNode }) => <div className="fj-sec" style={{ ...at(b), background: tone }}><span>{name}</span>{children}</div>;
const Note = ({ children, by, tone = 0, s = 92, ...b }: Box & { children: ReactNode; by: string; tone?: 0 | 1 | 2 | 3; s?: number }) => <div className="fj-note" data-tone={tone} style={{ ...at({ ...b, w: s, h: s }), fontSize: s / 8 }}><p>{children}</p><small>{by}</small></div>;
const T = ({ children, size = 11, hand, dim, strike, ...b }: Box & { children: ReactNode; size?: number; hand?: boolean; dim?: boolean; strike?: boolean }) => <p className="fj-t" data-hand={hand || undefined} data-dim={dim || undefined} data-strike={strike || undefined} style={{ ...at(b), fontSize: size }}>{children}</p>;
// arrows: elbows through their points, the corners rounded as FigJam's
const elbow = (pts: number[][]) => pts.map(([x, y], i) => {
  if (!i) return `M${x} ${y}`; const n = pts[i + 1]; if (!n) return `L${x} ${y}`;
  const p = pts[i - 1], k = (a: number[], q: number) => { const L = Math.hypot(a[0] - x, a[1] - y), m = Math.min(7, L / 2); return a[q] === [x, y][q] ? [x, y][q] : [x, y][q] + ((a[q] - [x, y][q]) / L) * m; };
  return `L${k(p, 0)} ${k(p, 1)}Q${x} ${y} ${k(n, 0)} ${k(n, 1)}`;
}).join('');
const Ink = ({ arrows = [], pen = [], id }: { id: string; arrows?: (number[][] | { dash: number[][] })[]; pen?: [string, number?][] }) => (
  <svg className="fj-ink" viewBox="0 0 1019 567"><defs><marker id={`fj-${id}`} viewBox="0 0 8 8" refX="6.4" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1 6.5 4 1 7" /></marker></defs>
    {arrows.map((a, i) => <path key={i} className="fj-arrow" data-dash={'dash' in a || undefined} style={at({ x: 0, y: 0, d: 0.6 + i * 0.15 })} d={elbow('dash' in a ? a.dash : a)} markerEnd={`url(#fj-${id})`} />)}
    {pen.map(([p, w], i) => <path key={`p${i}`} className="fj-pen" pathLength="1" style={{ ...at({ x: 0, y: 0, d: 2.4 + i * 0.35 }), strokeWidth: w }} d={p} />)}</svg>
);
const Pin = ({ who, ...b }: Box & { who: string }) => <span className="fj-pin" style={at(b)}>{who}</span>;
const Thread = ({ says, ...b }: Box & { says: [string, string, string][] }) => <div className="fj-thread" style={at(b)}>{says.map(([who, when, what]) => <div key={what}><i>{who[0]}</i><p>{who} <em>{when}</em><br />{what}</p></div>)}<footer>Reply</footer></div>;
const Cursor = ({ who, ...b }: Box & { who: string }) => <span className="fj-cursor" style={at(b)}><svg viewBox="0 0 16 16"><path d="M2 1.5v12l3.4-3.3 2.4 5 2-.9-2.3-4.9H12z" /></svg><b>{who}</b></span>;

const Mac = ({ label, dark, children }: { label: string; dark?: boolean; children: ReactNode }) => <div className="fj" data-dark={dark || undefined} role="img" aria-label={label}><img className="fj-menu" src={`${C}menubar.webp`} alt="" /><img className="fj-dock" src={`${C}dock.webp`} alt="" /><div className="fj-win">{children}</div></div>;
// FigJam's own controls: the file top left, who is here top right, the toolbar at the foot
const Jam = ({ file, zoom, label, dark, who = 'CLSN', children }: { file: string; zoom: string; label: string; dark?: boolean; who?: string; children: ReactNode }) => (
  <Mac label={label} dark={dark}>
    <div className="fj-canvas">{children}</div>
    <div className="fj-top fj-file"><svg viewBox="0 0 16 16"><path d="M5 2h3v4H5a2 2 0 0 1 0-4zM8 2h3a2 2 0 0 1 0 4H8zM5 6h3v4H5a2 2 0 0 1 0-4zM8 8a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM5 10h3v2a2 2 0 1 1-3-2z" /></svg>{file}<svg viewBox="0 0 16 16"><path d="m5 7 3 3 3-3" /></svg></div>
    <div className="fj-top fj-here">{[...who].map((w) => <i key={w}>{w}</i>)}<b>Share</b><span>{zoom}</span></div>
    <div className="fj-bar">
      <span className="fj-move"><svg viewBox="0 0 16 16"><path d="M4 2.5v10l3-3 2 4 1.4-.6-1.8-4H13z" /></svg><svg viewBox="0 0 16 16"><path d="M4.500 9V5a1 1 0 0 1 2 0V3a1 1 0 0 1 2 0v1a1 1 0 0 1 2 0v1.500a1 1 0 0 1 2 0V10c0 3-2 4-4 4s-3-1-5-4c0-1 1-1.500 1-1z" /></svg></span>
      <span className="fj-marker"><i /></span><span className="fj-pad"><i /><i /><i /></span>
      <svg className="fj-shapes" viewBox="0 0 44 36"><circle cx="11" cy="11" r="8" /><path d="M25 3h16v16H25zM3 34l8-11 8 11zM27 34v-6a3 3 0 0 1 3-3h8m-3-3 3 3-3 3" /></svg>
      <hr />{['M3 4V3h10v1M8 3v10M6.500 13h3', 'M2.500 4.500h11v9h-11zM2.500 4.500v-2h5v2', 'M2.500 3h11v10h-11zM2.500 6.300h11M2.500 9.600h11M6 3v10', 'M6 9c0-2-1.500-3-1.500-4.500a3.500 3.500 0 0 1 7 0C11.500 6 10 7 10 9h3v3H3V9zM3 14h10'].map((p) => <svg key={p} className="fj-tool" viewBox="0 0 16 16"><path d={p} /></svg>)}<hr /><svg className="fj-tool" viewBox="0 0 16 16"><path d="M8 3v10M3 8h10" /></svg>
    </div>
  </Mac>
);
// a fixed hash, so a mess is the same mess every time
const j = (i: number, k: number) => ((Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) - 0.5) * 2;

/* Lovable: a design file. A column a shot; under its pencil page, the frame and what else was tried */
const COLS: [number, string[]][] = [[1, ['f1', 'room']], [2, ['f2', 'f1']], [3, ['f3']], [4, ['f4', 'ref', 'f16']], [5, ['f5', 'f6']], [7, ['f8', 'f7']], [9, ['f9', 'f10', 'f11']]];
const Design = () => (
  <Mac label="The Lovable launch in a Figma design file: a column for each shot, its pencil page and the versions of its frame stacked under it">
    <div className="fj-canvas" data-design="">
      <T x={176} y={34} size={15}>Launch film</T><T x={176} y={54} size={8} dim>One column a shot. Newest at the top, never delete.</T>
      {COLS.map(([n, under], c) => { const x = 176 + c * 124, [t, title] = BOARDS.lovable[n - 1]; let y = 210; return (
        <div key={n}><Pic slug="lovable" pic={`p${n}`} bare name={`${two(n)} ${title}`} x={x} y={92} w={112} h={96} pos="top" d={0.1 + c * 0.2} />
          {under.map((u, i) => { const top = y; y += 84 + (i ? 0 : 4); return <Pic key={u} slug="lovable" pic={u} bare name={i ? `${two(n)} v${under.length - i}` : `${two(n)} v${under.length}, ${clock(t)}`} sel={c === 3 && !i ? '1920 × 1080' : undefined} x={x} y={top} w={112} h={63} d={0.3 + c * 0.2 + i * 0.2} />; })}
        </div>); })}
      <T x={176} y={436} size={12}>Cutdowns</T><T x={240} y={440} size={8} dim>9:16, crop still wrong</T>
      {[1, 4, 16].map((n, i) => <Pic key={n} slug="lovable" pic={`f${n}`} bare name={`0:15 / ${i + 1}`} x={176 + i * 76} y={474} w={62} h={110} d={1.8 + i * 0.15} />)}
      {[13, 14, 15].map((n, i) => <Pic key={n} slug="lovable" pic={`p${n}`} bare name={`unused / ${BOARDS.lovable[n - 1][1]}`} x={548 + i * 124} y={474} w={112} h={112} d={2 + i * 0.15} />)}
      <Pin who="N" x={530} y={196} d={2.6} /><Pin who="S" x={786} y={360} d={2.8} /><Cursor who="Leo" x={648} y={318} d={0.8} />
    </div>
    <aside className="fj-left"><h4>Lovable Agent, launch</h4><small>Drafts</small><h5>Pages</h5>{['Script', 'Storyboard', 'References', 'Cutdowns', 'Old'].map((p) => <p key={p} data-on={p === 'Storyboard' || undefined}>{p}</p>)}<h5>Layers</h5>{['04 v3, 0:09', '04 v2', '04 v1', '04 B cam', '05 v2, 0:14', '05 v1', '05 The target', '03 v1, 0:06', '03 Title card', '02 v2, 0:03', '02 v1', '02 The second number', '01 v2, 0:00', '01 v1', '01 The number'].map((l, i) => <p key={l} data-layer="" data-on={!i || undefined}>{l}</p>)}</aside>
    <aside className="fj-right"><div className="fj-here">{['L', 'N', 'S'].map((w) => <i key={w}>{w}</i>)}<b>Share</b></div><h5>Frame</h5><p className="fj-two"><span>X 4210</span><span>Y 1180</span><span>W 1920</span><span>H 1080</span></p><h5>Layout</h5><p className="fj-two"><span>Clip</span><span>16:9</span></p><h5>Fill</h5><p className="fj-two"><span>B cam_v3</span><span>100%</span></p><h5>Export</h5><p className="fj-two"><span>2x</span><span>PNG</span></p></aside>
  </Mac>
);

/* Akai: the running order */
const Order = () => { const s = SCENES.akai.shots, cap = (n: number) => <>{s[n - 1][1]}<br /><em>{clock(s[n - 1][0])}</em></>; return (
  <Jam file="Akai film, running order" zoom="54%" label="The Akai launch’s running order in FigJam: frames wired in sequence, two ways to open the film, and what was cut">
    <T hand x={60} y={56} size={24}>which way in?</T>
    <Sec name="Open A: leave the mistake in" x={40} y={112} w={372} h={158}><Pic slug="akai" pic="f1" x={16} y={34} w={150} h={84} d={0.2} /><Pic slug="akai" pic="f2" x={204} y={30} w={150} h={84} d={0.4} /><T x={16} y={126} size={9}>{cap(1)}</T><T x={204} y={122} size={9}>{cap(2)}</T></Sec>
    <Sec name="Open B: clean take" x={40} y={300} w={372} h={150}><Pic slug="akai" pic="f4" x={14} y={30} w={150} h={84} d={0.6} /><Pic slug="akai" pic="f3" x={196} y={38} w={150} h={84} d={0.8} /><T x={14} y={121} size={9}>{cap(4)}</T></Sec>
    <Pic slug="akai" pic="f5" x={496} y={204} w={176} h={99} d={1} /><T x={496} y={310} size={9}>{cap(5)}</T>
    <Pic slug="akai" pic="f6" x={742} y={92} w={150} h={84} d={1.2} /><T x={742} y={183} size={9}>{cap(6)}</T>
    <Pic slug="akai" pic="f13" x={748} y={240} w={150} h={84} d={1.4} /><T x={748} y={331} size={9}>{cap(13)}</T>
    <Pic slug="akai" pic="f11" x={738} y={388} w={150} h={84} d={1.6} /><T x={738} y={479} size={9}>{cap(11)}</T>
    <Pic slug="akai" pic="f17" x={958} y={246} w={150} h={84} d={1.8} /><Pic slug="akai" pic="f16" x={954} y={96} w={150} h={84} d={1.9} />
    <Pic slug="akai" pic="p15" x={560} y={392} w={118} h={118} r={-2} d={2} />
    <Note x={438} y={66} s={88} by="Nina" tone={1} d={1.2}>keep it. it’s the only honest bit</Note><Note x={336} y={424} s={78} by="Sam" d={1.4}>safe. boring?</Note><Note x={906} y={398} s={84} by="Leo" tone={3} d={1.6}>one number per scene, max</Note>
    <T hand x={530} y={128} size={17}>say the name ONCE</T><T hand x={452} y={446} size={15} r={-3}>draw this<br />properly</T>
    <Ink id="ak" arrows={[[[210, 188], [242, 188]], [[414, 190], [452, 190], [452, 240], [492, 240]], { dash: [[414, 374], [452, 374], [452, 272], [492, 272]] }, [[674, 254], [708, 254], [708, 134], [738, 134]], [[674, 254], [708, 254], [708, 282], [744, 282]], [[674, 254], [708, 254], [708, 430], [734, 430]], [[902, 282], [954, 282]], [[894, 134], [950, 134]]]} pen={[['M58 330C96 352 160 392 208 414M206 326C160 356 100 392 56 418', 2.4], ['M530 154C566 151 626 153 676 150', 2.2]]} />
    <Pin who="C" x={634} y={190} d={2.6} /><Cursor who="Nina" x={334} y={236} d={0.8} />
  </Jam>
); };

/* Matic: the look */
const Look = () => (
  <Jam file="Matic, look and light" zoom="71%" label="The Matic launch’s reference board in FigJam: stills in loose sections, greys picked from them, notes by hand">
    <Sec name="Home, not a showroom" x={28} y={62} w={420} h={322}><Pic slug="matic" pic="f9" x={14} y={36} w={236} h={133} d={0.1} /><Pic slug="matic" pic="f8" x={256} y={30} w={150} h={96} d={0.25} /><Pic slug="matic" pic="f16" x={238} y={134} w={168} h={94} d={0.4} /><Pic slug="matic" pic="f12" x={20} y={176} w={104} h={130} d={0.55} /><Pic slug="matic" pic="f5" x={130} y={186} w={142} h={80} d={0.7} /><T hand x={284} y={240} size={15}>mess is good.<br />toys stay in</T></Sec>
    <Sec name="Robot height" x={474} y={42} w={318} h={256}><Pic slug="matic" pic="f11" x={12} y={34} w={196} h={110} d={0.6} /><Pic slug="matic" pic="f6" x={176} y={92} w={130} h={92} d={0.75} /><Pic slug="matic" pic="f15" x={18} y={152} w={150} h={88} d={0.9} /><T hand x={184} y={200} size={14}>camera never<br />above 20 cm</T></Sec>
    <Sec name="Greys" x={820} y={70} w={168} h={150}>{['1C1C1C', '4A4A4A', '8C8C8C', 'C9C9C9', 'F2F2F2'].map((g, i) => <div key={g} className="fj-swatch" style={{ ...at({ x: 12 + i * 29, y: 32, w: 29, h: 88, d: 1 }), background: `#${g}`, color: i < 3 ? '#fff' : '#111' }}>{g}</div>)}<T x={12} y={126} size={8} dim>from the kitchen, 4pm</T></Sec>
    <Sec name="No" x={820} y={250} w={230} h={210}><Pic slug="matic" pic="f1" x={14} y={34} w={168} h={94} d={1.2} /><Pic slug="matic" pic="f18" x={44} y={112} w={150} h={84} d={1.35} /></Sec>
    <Pic slug="matic" pic="f7" x={476} y={326} w={210} h={134} sel="210 × 134" d={1.1} /><Pic slug="matic" pic="p6" x={650} y={352} w={136} h={136} r={2} d={1.5} /><Pic slug="matic" pic="f14" x={300} y={410} w={150} h={98} d={1.6} /><Pic slug="matic" pic="room" x={44} y={414} w={236} h={150} d={1.7} />
    <Note x={456} y={440} s={84} by="Charlie" tone={2} d={1.3}>real milk or we don’t shoot it</Note><Note x={236} y={458} s={76} by="Leo" d={1.5}>dog is unscripted, keep rolling</Note>
    <Ink id="ma" arrows={[[[636, 300], [636, 322]]]} pen={[['M836 288C880 318 950 352 1002 376M1000 286C944 322 886 350 838 378', 2.6], ['M282 292C312 289 350 291 384 288', 2]]} />
    <Pin who="N" x={226} y={86} d={2.4} /><Cursor who="Sam" x={690} y={462} d={0.7} /><Cursor who="Charlie" x={952} y={210} d={1.1} />
  </Jam>
);

/* Fish Audio: the script, marked up; [who, line, struck, frame] */
const SAYS: [string, string, boolean?][] = [['', 'An empty room. A laptop, already open.'], ['RISSA', 'Clones a voice from five seconds of audio.', true], ['RISSA', 'Hi. This is me talking.'], ['', 'She stops. The voice carries on.'], ['CLONE', 'This isn’t.'], ['', 'They swap places. No cut.'], ['SHIJIA', 'Our latency is industry leading.', true], ['SHIJIA', 'Sure, let’s order some pizza.'], ['', 'He dials. Real shop, real call.'], ['CLONE', 'Four pizzas. Can I spell the name?'], ['', 'Card: ONE HOUR LATER.'], ['', 'The pizza. Pull back, show the crew.']];
const Marked = () => (
  <Jam dark file="Fish Audio, script v7" zoom="83%" label="The Fish Audio launch’s script in FigJam, marked up: two lines struck out, frames wired to the lines they cover">
    <Sec name="Script v7" x={300} y={46} w={330} h={472}>{SAYS.map(([who, line, cut], i) => <div key={line} className="fj-line" data-who={who || undefined} data-cut={cut || undefined} style={at({ x: 24, y: 38 + i * 35.5, w: 284, d: 0.1 + i * 0.08 })}>{who && <b>{who}</b>}<span>{line}</span></div>)}</Sec>
    <Pic slug="fishaudio" pic="f1" x={56} y={64} w={174} h={98} d={0.4} /><Pic slug="fishaudio" pic="f4" x={34} y={188} w={174} h={98} d={0.7} /><Pic slug="fishaudio" pic="f5" x={86} y={262} w={150} h={84} d={0.8} /><Pic slug="fishaudio" pic="p5" x={48} y={376} w={132} h={132} r={-2} d={1.2} />
    <Pic slug="fishaudio" pic="f8" x={708} y={206} w={190} h={107} d={0.9} /><Pic slug="fishaudio" pic="f10" x={842} y={278} w={150} h={84} d={1} /><Pic slug="fishaudio" pic="f17" x={716} y={388} w={136} h={77} d={1.2} /><Pic slug="fishaudio" pic="f18" x={866} y={404} w={176} h={99} d={1.3} /><Pic slug="fishaudio" pic="f2" x={700} y={64} w={150} h={84} d={0.6} /><Pic slug="fishaudio" pic="f3" x={856} y={76} w={132} h={74} d={0.65} />
    <T hand x={198} y={424} size={16} r={-3}>they cross<br />HERE</T><T hand x={704} y={158} size={15}>nobody says “latency”</T><Note x={204} y={470} s={78} by="Sam" tone={1} d={1.6}>pizza has to actually arrive</Note><Note x={214} y={122} s={74} by="Nina" tone={3} d={1.4}>5 sec of nothing. brave</Note>
    <Ink id="fi" arrows={[[[322, 96], [264, 96], [264, 104], [234, 104]], [[322, 204], [252, 204], [252, 232], [212, 232]], [[322, 276], [268, 276], [268, 304], [240, 304]], [[612, 348], [656, 348], [656, 260], [704, 260]], [[612, 454], [664, 454], [664, 428], [712, 428]], [[612, 490], [858, 490], [858, 454], [864, 454]], [[612, 170], [668, 170], [668, 108], [696, 108]]]} />
    <Pin who="L" x={616} y={284} d={2.2} /><Cursor who="Leo" x={556} y={236} d={0.7} /><Cursor who="Charlie" x={930} y={206} d={1.2} />
  </Jam>
);

/* Pocket FM: up close, the pages in review */
const Review = () => (
  <Jam file="Pocket FM, boards for Friday" zoom="140%" label="The Pocket FM launch’s pencil pages up close in FigJam, being reviewed: one ringed, one crossed out, a comment open">
    <Sec name="Act 1, the investor" x={-60} y={34} w={760} h={330}><Pic slug="pocketfm" pic="p2" x={78} y={42} w={256} h={256} d={0.1} /><Pic slug="pocketfm" pic="p3" x={352} y={36} w={176} h={176} d={0.3} /><Pic slug="pocketfm" pic="p8" x={540} y={52} w={256} h={256} d={0.5} /><T x={78} y={306} size={11}>2. He’s always late. One empty chair.</T><T x={352} y={220} size={11}>3. Ostriches?</T></Sec>
    <Pic slug="pocketfm" pic="f2" x={306} y={284} w={164} h={92} d={0.9} /><Pic slug="pocketfm" pic="f11" x={756} y={300} w={214} h={120} d={1.1} />
    <Pic slug="pocketfm" pic="p20" x={40} y={400} w={230} h={230} d={1} /><Pic slug="pocketfm" pic="p14" x={300} y={420} w={200} h={200} r={1.500} d={1.2} />
    <Note x={550} y={390} s={130} by="Clara" tone={1} d={1.4}>whiteboard stays in every shot. nobody mentions it</Note>
    <T hand x={762} y={428} size={19} r={-2}>this wall.<br />exactly this</T>
    <Thread x={752} y={74} w={226} d={1.8} says={[['Nina', '2h', 'Can he walk in before we see the board?'], ['Leo', '1h', 'Yes. Start on the glass, he’s already talking.'], ['Nina', '12m', 'Then we lose the ostriches.']]} />
    <Ink id="po" arrows={[[[754, 448], [686, 448]]]} pen={[['M296 84C340 118 410 190 466 238M462 82C420 130 350 186 300 242', 4], ['M500 118C560 92 690 92 712 150 728 206 640 230 566 222 506 214 470 150 520 112', 3.2]]} />
    <Pin who="N" x={728} y={84} d={1.7} /><Cursor who="Leo" x={486} y={258} d={0.6} />
  </Jam>
);

/* PlayerZero: everything, from far out */
const Whole = () => { const ideas = SCENES.playerzero.jam.notes; return (
  <Jam file="PlayerZero launch" zoom="11%" label="The whole PlayerZero launch on one FigJam board, from far out: ideas, references, script, storyboard, frames, shot list and what was cut">
    <Sec name="Ideas, round 1" x={34} y={54} w={262} h={226}>{ideas.slice(0, 63).map((n, i) => <i key={i} className="fj-bit" data-tone={n.keep ? 3 : i % 5 === 0 ? 2 : i % 3 ? 0 : 1} style={at({ x: 12 + (i % 9) * 27 + j(i, 1) * 2.500, y: 24 + Math.floor(i / 9) * 28 + j(i, 2) * 2.500, w: 23, h: 23, r: j(i, 3) > 0.7 ? 5 : 0, d: i * 0.015 })}>{n.text}</i>)}</Sec>
    <Sec name="Round 2" x={318} y={40} w={150} h={122}>{ideas.slice(64, 80).map((n, i) => <i key={i} className="fj-bit" data-tone={i === 5 || i === 10 ? 3 : i % 2} style={at({ x: 10 + (i % 5) * 27 + j(i, 4) * 3, y: 24 + Math.floor(i / 5) * 24 + j(i, 5) * 3, w: 22, h: 22, d: 0.8 + i * 0.02 })}>{n.text}</i>)}</Sec>
    <Sec name="Refs" x={324} y={186} w={186} h={128}><Pic slug="playerzero" pic="room" x={8} y={22} w={84} h={52} d={1} /><Pic slug="playerzero" pic="ref" x={86} y={30} w={88} h={56} d={1.05} /><Pic slug="playerzero" pic="day1" x={14} y={70} w={66} h={48} d={1.1} /><Pic slug="playerzero" pic="onset" x={96} y={82} w={76} h={42} d={1.15} /></Sec>
    <Sec name="Script" x={532} y={48} w={128} h={204}>{Array.from({ length: 3 }, (_, c) => <div key={c} className="fj-page" style={at({ x: 8 + c * 39, y: 22 + c * 5, w: 35, h: 168 - c * 38, d: 1.2 + c * 0.1 })}>{BOARDS.playerzero.slice(c * 6, c * 6 + 14).map((b) => <p key={b[1]}>{b[1]}. {b[2]}</p>)}</div>)}</Sec>
    <Sec name="Boards v1, dead" x={688} y={40} w={150} h={116}>{[2, 4, 5, 6, 9, 11, 16, 18].map((n, i) => <Pic key={n} slug="playerzero" pic={`p${n}`} bare x={8 + (i % 4) * 34} y={24 + Math.floor(i / 4) * 40} w={31} h={31} d={1.4 + i * 0.03} />)}</Sec>
    <Sec name="Storyboard v3" x={534} y={278} w={330} h={234}>{Array.from({ length: 20 }, (_, i) => <Pic key={i} slug="playerzero" pic={`p${i + 1}`} bare x={10 + (i % 6) * 53} y={24 + Math.floor(i / 6) * 52} w={48} h={48} d={1.7 + i * 0.04} />)}</Sec>
    <Sec name="Frames" x={44} y={306} w={248} h={196}>{Array.from({ length: 18 }, (_, i) => <Pic key={i} slug="playerzero" pic={`f${i + 1}`} bare x={10 + (i % 4) * 58 + (i > 15 ? 6 : 0)} y={24 + Math.floor(i / 4) * 34} w={54} h={30} d={1.6 + i * 0.04} />)}</Sec>
    <Sec name="Shot list" x={890} y={58} w={210} h={196}><table><tbody>{SCENES.playerzero.shots.slice(0, 15).map(([t, a, b], i) => <tr key={a}><td>{i + 1}</td><td>{clock(t)}</td><td>{a}</td><td>{b}</td></tr>)}</tbody></table></Sec>
    <Sec name="Set" x={892} y={288} w={190} h={150}><Pic slug="playerzero" pic="f2" x={10} y={24} w={110} h={62} d={2.4} /><Pic slug="playerzero" pic="p2" x={78} y={62} w={74} h={74} d={2.500} /></Sec>
    <Pic slug="playerzero" pic="f9" x={332} y={350} w={170} h={96} d={1.300} /><T hand x={336} y={456} size={17}>orange room = this</T><T hand x={672} y={166} size={11} r={-3}>too literal</T>
    <T size={26} x={894} y={458}>Locked</T>{[0, 1, 2, 3, 4].map((i) => <Note key={i} by="Sam" s={24} tone={i % 2 ? 1 : 2} x={312 + i * 30 + j(i, 7) * 3} y={484 + j(i, 8) * 4} d={2}>{ideas[84 + i].text}</Note>)}
    <Ink id="pz" arrows={[[[298, 110], [314, 110]], [[470, 100], [528, 100]], [[596, 254], [596, 274]], [[662, 92], [684, 92]], [[866, 340], [888, 340]], { dash: [[764, 158], [764, 274]] }, [[530, 400], [506, 400]], [[328, 400], [296, 400]], [[866, 300], [876, 300], [876, 160], [886, 160]]]} pen={[['M694 66C740 90 790 124 830 150M832 64C790 96 740 124 696 150', 2]]} />
    <Pin who="C" x={640} y={262} d={2.4} /><Pin who="L" x={196} y={296} d={2.5} /><Cursor who="Charlie" x={436} y={126} d={0.5} /><Cursor who="Sam" x={782} y={436} d={0.9} /><Cursor who="Nina" x={196} y={246} d={0.3} />
  </Jam>
); };

export const FILM_BOARDS: Record<string, ReactNode> = { lovable: <Design />, akai: <Order />, matic: <Look />, fishaudio: <Marked />, pocketfm: <Review />, playerzero: <Whole /> };
