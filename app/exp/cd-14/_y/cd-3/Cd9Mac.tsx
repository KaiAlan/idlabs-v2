'use client';

// @refresh reset (in development: start over on an edit, or an open tab keeps the old motion on the new markup)

import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { myTurn, onTurn, tileOf } from './turn';
import './cd9-mac.css';

/* /exp/cd-9 (2026-12-12, the user: a MacBook in place of the thumbnail-and-tweet pair, their Figma on its
   screen, a Slack message popping out of the notch; then: playing by itself on a loop, not by the scroll,
   with the real MrBeast video and a board after theirs). The story beside it (STORY, Cd3Page), played out:
   six ideas on the wall, five crossed out and the sixth close; at 2:14 AM Ruchir sends a video on Slack;
   it opens; it's pasted on the board, joined to the sixth idea, and the launch comes out of the two: the
   six people, a Porsche behind them.
   The screen is the user's own screenshot (public/assets/cd9/mac/figma.webp, 2380x1548, its clock set to
   the story's hour). The board is a big canvas under it (cards and all in board units, one of them one of
   the screenshot's pixels at zoom 1), moved by a camera; the panels are cut from the same picture and laid
   back over it, so the board slides under them.
   Each piece comes in at its second (data-at, gone again at data-to). The clock runs only while the laptop
   is on the screen and the tab is showing. Reduced motion: the whole board, still. */

type Rect = [number, number, number, number];
// what the camera frames, from each second on (board units)
const WALL: Rect = [0, -120, 1860, 1440], FINAL: Rect = [2900, 80, 1400, 1170];
const FINAL_SHORT: Rect = [2900, 110, 1400, 950];
const SHOTS: [number, Rect][] = [
  // (cd-12, 2026-12-15, the user: the first three ideas crossed from the start, the loop 5s shorter; their
  // close-ups gone)
  [0, WALL], [3, [10, 700, 1230, 620]],
  // (2026-12-18: the sixth idea and the two joined framed from just above their top, the top row's feet out of the frame, for the notes' room)
  [6, [1230, 690, 840, 640]], [16.6, [2000, 560, 800, 740]], [20, [1230, 690, 1600, 640]], [21.6, FINAL], [31, [0, -120, 4320, 1450]],
];
/* (2026-12-18, the user: the story's words as handwritten notes on the screen, arrows to what they're about; the
   pacing let out for them) two beats held longer so each note can be read: the Slack message 2s more (from 11,
   before the link's click), and the idea and the video joined 3s more (from 21, before the camera goes to the
   launch). The seconds below are as they were; `warp` puts them on the longer clock (the notes are on it already) */
const warp = (s: number) => s + (s >= 11 ? 2 : 0) + (s >= 21 ? 3 : 0);
const SPEED = 2.1; // how fast the seconds here run: the loop is about 17 real ones (2026-12-12, the user: faster; 2026-12-22: slightly faster again, from 1.7)
const END = warp(34.5); // seconds round, the last half going to white
const STILL = warp(33); // the moment shown for reduced motion
// seconds of a tile's turn (grids/turns.ts): the end of the loop, then once through to just before it
export const MAC_TURN = (END - 1.2) / SPEED;

// the pointer, in the screenshot's pixels
const POINTER: [number, number, number][] = [
  [0, 1500, 1180], [2.6, 760, 900], [3.7, 560, 720], [4.9, 1330, 740],
  [6.6, 1690, 1290], [10.4, 1290, 205], [12.4, 1480, 1080], [16.2, 1120, 900], [18.4, 1770, 1190], [21.6, 1640, 1240], [24, 1780, 1330],
];
const CLICKS = [11.4, 15.9];

/* where each of the story's notes stands (its box's left, top and width, in the screenshot's pixels) and what its
   arrow points at: a place on the screen (`screen`) or on the board (`board`, carried by the camera). Each note has
   the screen's room to itself (2026-12-18, the user: not laid over the board): while it shows, the board is fitted
   into what is left (FITS), a little smaller. In the order of the lines: the clock (2:14 AM); the message out of
   the notch; the video's views; the lineup idea once the two are joined. The last line is the launch card's own words
   (2026-12-18, the user: in place of its "Find six people…"), no note */
// from: where on the words the arrow leaves (r: their right side; r1: the end of their first line; else the side facing
// what it points at); bow: how far its curve bows, of its length, and to which side (default 0.2)
// ring: words of the note circled by hand in red, drawn in after the words, the arrow leaving from the circle (/exp/cd-13, 2026-12-19, the user)
type Note = { at: [number, number, number]; align?: 'r' | 'c'; screen?: [number, number]; board?: [number, number]; from?: 'r' | 'r1'; bow?: number; ring?: string };
// a pen's loop round words, in a 100 x 40 box over them, its end running on past its start
const RING = 'M86 7C66 -1 22 0 7 11C-4 20 10 37 48 38C84 39 102 28 97 15C93 6 74 1 50 3';
function Ringed({ text, ring }: { text: string; ring?: string }) {
  const at = ring ? text.indexOf(ring) : -1;
  if (at < 0) return <>{text}</>;
  return <>{text.slice(0, at)}<mark className="cd9-m-ring">{ring}<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d={RING} pathLength={1} /></svg></mark>{text.slice(at + ring!.length)}</>;
}
const NOTES: Note[] = [
  // (/exp/cd-13, 2026-12-19, the user's marks on a screenshot: each note in the place drawn for it) the hour: lower, narrower, under the tabs; it was [590, 150, 1200]
  { at: [760, 185, 840], align: 'c', screen: [2212, 74], from: 'r1', bow: -0.22, ring: '2am workshopping' }, // (2026-12-18, the user: more toward the screen's middle; the arrow from the first line's end, arcing up to under the clock)
  // (the message: in a column to the right of the lineup idea, under the notch, its arrow up from its top; it was [130, 370, 1780], across the top)
  { at: [1370, 520, 560], screen: [1510, 276], bow: 0.08 }, // (short, nearly straight, up to the message under its thumbnail)
  // (the views: lower, under the video's window, across its middle; it was [760, 1176, 900])
  { at: [550, 1250, 1060], align: 'c', screen: [690, 1102] },
  { at: [610, 240, 880], align: 'c', board: [1545, 706] }, // (/exp/cd-13, 2026-12-19, the user: two lines, in the place drawn for it, over the gap between the cards; it was [470, 250, 1460], one line across)
];
/* the room the board is fitted into, from each second on (the screen's top and foot of it, in the screenshot's
   pixels; across, always 130 to 1930): under the note at the top; under the message's note, under the notch; over
   the views' note at the foot (the video's window over the board then); under the note again; and back to all of it.
   Outside it the board is covered over (.cd9-m-room), so the note stands on clear canvas */
/* the other way (2026-12-18, the user: ?notes=beside, the deck's tabs): the words beside the laptop, out of its
   screen, in white, a red arrow from each into the screen to what it is about; the screen left as it was (no room
   cleared, the board framed as ever, the launch card without the last line). What each arrow points at, as NOTES:
   the clock; the message's side; the video's views; the wire joining the two, over the cards; the launch's film */
const BESIDE: Pick<Note, 'screen' | 'board'>[] = [
  // (/exp/cd-14, 2026-12-21, the user: the Slack note no circle, its arrow on to the notification: to the thumbnail's right edge; it was [1694, 150], circled)
  // (/exp/cd-14, 2026-12-21, the user: the 2am circle not on the clock) on "2:14 AM" (it was [2150, 40], over "Sat 12 Dec"), and smaller, the time's size: RING_SIZE
  { screen: [2306, 34] }, { screen: [1662, 150] }, { screen: [720, 1086] }, { board: [2420, 508] }, { board: [4232, 600] },
];
// each beside note's circle, as a share of the usual size (the clock's is only round the time)
const RING_SIZE = [0.6, 1, 1, 1, 1];
const FITS: [number, number, number][] = [[0, 380, 1440], [8.7, 560, 1440], [13.7, 130, 1166], [21.8, 430, 1440], [26.4, 185, 1415]];

const at = (x: number, y: number, w: number, h: number) => ({ '--x': x, '--y': y, '--w': w, '--h': h }) as CSSProperties;

function Idea({ n, title, x, y, on, cut, note, children }: { n: number; title: string; x: number; y: number; on: number; cut?: number; note: ReactNode; children: ReactNode }) {
  return (
    <div className="cd9-m-card cd9-m-in" data-at={on} style={at(x, y, 590, 590)}>
      <p className="cd9-m-head"><span>{n}</span>{title}</p>
      <div className="cd9-m-media">
        {children}
        {cut && <svg className="cd9-m-x" viewBox="0 0 160 90"><path data-at={cut} pathLength={1} d="M22 9C52 28 98 58 139 83" /><path data-at={cut + 0.25} pathLength={1} d="M137 7C102 31 62 57 20 84" /></svg>}
      </div>
      <p className="cd9-m-note">{note}</p>
      {cut ? <p className="cd9-m-pill cd9-m-in" data-at={cut + 0.4}>Cut</p> : <p className="cd9-m-pill is-close cd9-m-in" data-at={7}>Close</p>}
    </div>
  );
}

/* eslint-disable @next/next/no-img-element */
const Pic = ({ src }: { src: string }) => <img src={src.startsWith('/') ? src : `/assets/cd9/mac/${src}.webp`} alt="" loading="lazy" draggable={false} />;

/* the story on the board (/exp/cd-14-launch-grids tells each launch's own; the Wispr Flow one here): six ideas, five cut;
   what came on Slack at 2:14 AM, the link opened and pasted; and the two made into the launch */
type Media = { pic: string } | { play: string } | { quote: string } | { bars: [string, string, number][] };
export type MacStory = {
  wall: string;
  ideas: { title: string; note: string; media: Media }[]; // six, the last the close one
  close: string; // the blue note on it
  slack: { channel: string; said: string; url: string };
  link: { pic: string; head: string; by: string; url: string; page: string; sub: string; len?: string }; // len: a video's, with its progress; none: a post
  whatIf: string; // the yellow note on it
  sum: [{ pic: string; cap: string }, { pic: string; cap: string }];
  film: string;
  launch: string;
};
const WISPR: MacStory = {
  wall: 'Wispr Flow. Six ideas on the wall',
  ideas: [
    { title: 'Recreate this video', note: 'Recreate this video.', media: { play: 'YouTube reference' } },
    { title: 'Work at the speed of thought', note: 'They take away the “think” before doing anything legendary.', media: { bars: [['140', 'wpm, speaking', 1], ['40', 'wpm, typing', 0.286]] } },
    { title: 'Open challenge to Google, Apple', note: 'This could be the opening line.', media: { quote: 'We did what Apple and Google couldn’t do in 15 years.' } },
    { title: 'The history of expression', note: 'Cavemen, a scroll, a message on Teams. End with: “Say to slay.”', media: { pic: 'idea-expression' } },
    { title: 'Keyboard sounds', note: 'Keyboard clicks, building into chaos. Then a serene, quiet shot.', media: { pic: 'idea-typing' } },
    { title: 'Live uncut demo', note: 'Jubilee-style. One by one they come up and speak in their own way.', media: { pic: 'idea-people' } },
  ],
  close: 'That could work… but it’s still missing something.',
  slack: { channel: '#launch-wispr', said: 'Do check this out on YouTube', url: 'youtu.be/qIsgdOVGA04' },
  link: { pic: 'mrbeast', head: 'Beat This Race, Win This Lamborghini!', by: 'MrBeast · 72M views', url: 'youtube.com/watch?v=qIsgdOVGA04', page: 'Beat This Race, Win This Lamborghini!', sub: 'MrBeast · 72M views · 5 years ago', len: '15:08' },
  whatIf: 'What if we park a Porsche in the middle?',
  sum: [{ pic: 'idea-people', cap: 'The people' }, { pic: 'mrbeast', cap: 'The stakes' }],
  film: 'idea-porsche',
  launch: 'Find six people who think they can beat Wispr Flow. Beat it, and take home a brand new Porsche 911.',
};
// where each idea is on the wall, when it comes and when it is crossed out
const SPOTS: [number, number, number, number?][] = [[20, 100, 0.4, -1], [635, 100, 0.65, -1], [1250, 100, 0.9, -1], [20, 710, 1.15, 4], [635, 710, 1.4, 5.2], [1250, 710, 1.65]];
function IdeaMedia({ m }: { m: Media }) {
  if ('pic' in m) return <Pic src={m.pic} />;
  if ('play' in m) return <div className="cd9-m-dark"><svg viewBox="0 0 60 60" className="cd9-m-play"><circle cx="30" cy="30" r="28" /><path d="m25 20 16 10-16 10z" /></svg><small>{m.play}</small></div>;
  if ('quote' in m) return <div className="cd9-m-dark"><q>{m.quote}</q></div>;
  return <div className="cd9-m-dark cd9-m-wpm">{m.bars.map(([n, what, v]) => <Fragment key={what}><p><b>{n}</b> {what}</p><i style={{ '--v': v } as CSSProperties} /></Fragment>)}</div>;
}

function Slack() {
  return (
    <svg viewBox="0 0 54 54" className="cd9-m-slack">
      <rect x="0" y="14" width="24" height="10" rx="5" fill="#36c5f0" /><path d="M19 0a5 5 0 0 1 5 5v5h-5a5 5 0 0 1 0-10z" fill="#36c5f0" />
      <rect x="30" y="0" width="10" height="24" rx="5" fill="#2eb67d" /><path d="M54 19a5 5 0 0 1-5 5h-5v-5a5 5 0 0 1 10 0z" fill="#2eb67d" />
      <rect x="30" y="30" width="24" height="10" rx="5" fill="#ecb22e" /><path d="M35 54a5 5 0 0 1-5-5v-5h5a5 5 0 0 1 0 10z" fill="#ecb22e" />
      <rect x="14" y="30" width="10" height="24" rx="5" fill="#e01e5a" /><path d="M0 35a5 5 0 0 1 5-5h5v5a5 5 0 0 1-10 0z" fill="#e01e5a" />
    </svg>
  );
}

export default function Cd9Mac({ label, lines, story = WISPR, shot = '/assets/cd9/mac/figma.webp' }: { label: string; /** the screenshot, if another size of it */ shot?: string; lines?: [number, number, string][]; story?: MacStory }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const worlds = [...el.querySelectorAll<HTMLElement>('.cd9-m-world')];
    const pointer = el.querySelector<HTMLElement>('.cd9-m-pointer')!;
    // data-at / data-to on the old clock (warped); a note's data-t / data-u on the new one
    const parts = [...el.querySelectorAll<HTMLElement | SVGElement>('[data-at], [data-t]')].map((node) => {
      const d = node.dataset;
      return d.t !== undefined ? { node, from: Number(d.t), to: Number(d.u ?? Infinity) } : { node, from: warp(Number(d.at)), to: d.to === undefined ? Infinity : warp(Number(d.to)) };
    });
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const screen = el.querySelector<HTMLElement>('.cd9-m-screen')!, room = el.querySelector<HTMLElement>('.cd9-m-room')!;
    const notes = [...el.querySelectorAll<HTMLElement>('.cd9-m-note-hand')].map((node) => ({ node, from: Number(node.dataset.t), to: Number(node.dataset.u) }));
    const arrows = notes.map((_, k) => [...el.querySelectorAll<SVGPathElement>(`.cd9-m-arrows > path[data-k='${k}']`)]);
    let drawn = '';
    const sides = [...el.querySelectorAll<HTMLElement>('.cd9-m-side')].map((node) => ({ node, from: Number(node.dataset.t), to: Number(node.dataset.u) }));
    const sideArrows = [...el.querySelectorAll<SVGPathElement>('.cd9-m-side-arrows > path.is-arrow')], sideRings = [...el.querySelectorAll<SVGPathElement>('.cd9-m-side-arrows > path.is-ring')], sideHeads = [...el.querySelectorAll<SVGPathElement>('.cd9-m-side-arrows > path.is-head')], sideSvg = el.querySelector<SVGSVGElement>('.cd9-m-side-arrows');
    let sided = '';
    /* (/exp/cd-13, 2026-12-19, the user: the section lagged and the laptop sat stuck) the layout is read once per note
       and again only on a resize or late fonts, no longer every tick: each tick wrote styles and then read the page's
       layout back, a forced layout of the whole long page twenty times a second. What is read is in the screen's own
       units (the screenshot's px, the laptop's unscaled px), so the deck scaling the card leaves it right */
    type NoteBox = { L: number; T: number; R: number; B: number; r1x: number; r1y: number };
    let noteBoxes: (NoteBox | null)[] = [];
    let besideBox: { W: number; H: number; sx: number; sy: number; sw: number; sh: number; nh: number[]; nl: number[] } | null = null;
    const stale = () => { noteBoxes = []; besideBox = null; drawn = ''; sided = ''; };
    const noteBox = (k: number): NoteBox => {
      if (noteBoxes[k]) return noteBoxes[k]!;
      const sr = screen.getBoundingClientRect(), q = 2380 / sr.width, rg = document.createRange();
      // (the words themselves, line by line, not their box)
      rg.selectNodeContents(notes[k].node.firstElementChild!);
      const rs = [...rg.getClientRects()], top = Math.min(...rs.map((x) => x.top));
      const first = rs.filter((x) => x.top - top < 4);
      const box = {
        L: (Math.min(...rs.map((x) => x.left)) - sr.left) * q, T: (top - sr.top) * q,
        R: (Math.max(...rs.map((x) => x.right)) - sr.left) * q, B: (Math.max(...rs.map((x) => x.bottom)) - sr.top) * q,
        r1x: (Math.max(...first.map((x) => x.right)) - sr.left) * q, r1y: (Math.max(...first.map((x) => (x.top + x.bottom) / 2)) - sr.top) * q,
      };
      // (kept only once laid out: not while the laptop has no size)
      if (rs.length && sr.width > 0) noteBoxes[k] = box;
      return box;
    };
    const besideGeom = () => {
      if (besideBox) return besideBox;
      const rr = el.getBoundingClientRect(), u = el.offsetWidth / rr.width, sr = screen.getBoundingClientRect();
      const box = {
        W: el.offsetWidth, H: el.offsetHeight, sx: (sr.left - rr.left) * u, sy: (sr.top - rr.top) * u, sw: sr.width * u, sh: sr.height * u,
        nh: sides.map((s) => s.node.offsetHeight), nl: sides.map((s) => s.node.offsetLeft),
      };
      if (rr.width > 0 && sr.width > 0) besideBox = box;
      return box;
    };
    let wasBeside: boolean | null = null;
    let t = 0;
    const draw = () => {
      for (const { node, from, to } of parts) node.toggleAttribute('data-on', t >= from && t < to);
      const shotNow = SHOTS.findLast(([s]) => t >= warp(s))![1];
      // (beside: the launch card shorter, without the last line: the camera on it as it is)
      const [x, y, w, h] = shotNow === FINAL && el.closest('[data-notes-beside]') ? FINAL_SHORT : shotNow;
      // the rectangle fitted to the canvas clear of the panels (1860 x 1260 round 1030, 800 of the screenshot)
      const beside = !!el.closest('[data-notes-beside]');
      if (beside !== wasBeside) { wasBeside = beside; el.toggleAttribute('data-beside', beside); stale(); }
      const [, f0, f1] = beside ? [0, 185, 1415] : FITS.findLast(([s]) => t >= s)!, cy = (f0 + f1) / 2;
      const z = Math.min(1800 / w, (f1 - f0) / h);
      // (covered over only while a note shows: elsewhere the board runs to the canvas's edges as ever)
      const noting = notes.some((n) => t >= n.from && t < n.to);
      // (to the board's own edges as framed, so nothing of it round the frame shows in the note's room)
      // (faded in and out, never slid: 2026-12-18, the user)
      room.style.setProperty('--f0', String(Math.max(f0, cy - (h * z) / 2))); room.style.setProperty('--f1', String(Math.min(f1, cy + (h * z) / 2)));
      room.toggleAttribute('data-on', noting && !beside);
      for (const world of worlds) world.style.setProperty('--z', z.toFixed(4));
      for (const world of worlds) world.style.setProperty('--tx', (1030 - 83 - (x + w / 2) * z).toFixed(1));
      for (const world of worlds) world.style.setProperty('--ty', (cy - 123 - (y + h / 2) * z).toFixed(1));
      // the note showing: its arrow, from the side of its words nearest what it points at, to that (on the board: where the camera has it)
      const k = notes.findIndex((n) => t >= n.from && t < n.to);
      // (measured once per note and on a resize or late fonts: noteBox)
      if (k >= 0 && !beside) {
        const n = NOTES[k], { L, T, R, B, r1x, r1y } = noteBox(k);
        const [ex, ey] = n.screen ?? [1030 + (n.board![0] - (x + w / 2)) * z, cy + (n.board![1] - (y + h / 2)) * z];
        const pad = 18;
        let sx: number, sy: number;
        if (n.from === 'r1') { sx = r1x + pad; sy = r1y; }
        else if (n.from === 'r') { sx = R + pad; sy = (T + B) / 2; }
        else if (ey > B) { sx = Math.min(R - 30, Math.max(L + 30, ex)); sy = B + pad; }
        else if (ey < T) { sx = Math.min(R - 30, Math.max(L + 30, ex)); sy = T - pad; }
        else if (ex > R) { sx = R + pad; sy = (T + B) / 2; } else { sx = L - pad; sy = (T + B) / 2; }
        // a hand's curve: bowed to one side (by `bow` of its length)
        const mx = (sx + ex) / 2, my = (sy + ey) / 2, dx = ex - sx, dy = ey - sy, b = n.bow ?? 0.2;
        const d = `M${sx.toFixed(0)} ${sy.toFixed(0)}Q${(mx - dy * b).toFixed(0)} ${(my + dx * b).toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}`;
        if (d !== drawn) { drawn = d; arrows[k].forEach((a) => a.setAttribute('d', d)); }
      }
      // beside: the words set level with what they are about, and the arrow from their left side to it (the laptop's own px)
      const j = beside ? sides.findIndex((n) => t >= n.from && t < n.to) : -1;
      if (j >= 0 && sideSvg) {
        const g = besideGeom(), W = g.W, H = g.H, note = sides[j].node, nh = g.nh[j];
        const tg = BESIDE[j], [bx, by] = tg.screen ?? [1030 + (tg.board![0] - (x + w / 2)) * z, cy + (tg.board![1] - (y + h / 2)) * z];
        const ex = g.sx + (bx / 2380) * g.sw, ey = g.sy + (by / 1548) * g.sh;
        const top = Math.max(0, Math.min(H - nh, ey - nh * 0.35));
        if (note.style.top !== `${top.toFixed(0)}px`) note.style.top = `${top.toFixed(0)}px`;
        /* (/exp/cd-13, 2026-12-21, the user: the beside way the one, but its arrows very long and badly drawn) what it is
           about circled by hand in red (a loop a little open, its end past its start), and the arrow short: from the
           words' left toward the loop, a hand's gentle bow, at most a fifth of the screen long, stopping short of it */
        // (/exp/cd-14, 2026-12-21, the user: the circle highlighted more) a little bigger
        const rr = Math.max(16, g.sw * 0.04 * RING_SIZE[j]), rx = rr * 1.35, ry = rr;
        /* (/exp/cd-14, 2026-12-21, the user: an arrow on every note; the last two, the lineup idea and the launch, no circle,
           just an arrow to the laptop) those two point into the laptop, level with their words */
        const frame = j >= 3, bare = frame || j === 1, rg = sideRings[j];
        if (rg && rg.hasAttribute('data-none') !== bare) rg.toggleAttribute('data-none', bare);
        const ring = `M${(ex + rx * 0.95).toFixed(1)} ${(ey - ry * 0.35).toFixed(1)}C${(ex + rx * 0.9).toFixed(1)} ${(ey - ry * 1.15).toFixed(1)} ${(ex - rx * 1.05).toFixed(1)} ${(ey - ry * 1.1).toFixed(1)} ${(ex - rx).toFixed(1)} ${(ey + ry * 0.05).toFixed(1)}C${(ex - rx * 0.95).toFixed(1)} ${(ey + ry * 1.1).toFixed(1)} ${(ex + rx * 1.1).toFixed(1)} ${(ey + ry * 1.05).toFixed(1)} ${(ex + rx * 1.02).toFixed(1)} ${(ey - ry * 0.1).toFixed(1)}C${(ex + rx * 0.98).toFixed(1)} ${(ey - ry * 0.55).toFixed(1)} ${(ex + rx * 0.6).toFixed(1)} ${(ey - ry * 0.95).toFixed(1)} ${(ex + rx * 0.2).toFixed(1)} ${(ey - ry * 1.12).toFixed(1)}`;
        sideRings[j]?.setAttribute('d', ring);
        const sx = g.nl[j] - 12, sy = top + Math.min(nh / 2, 16);
        // (the laptop's edge is right by the words, so the arrow runs into the screen, to the board's frame at its right, level with them)
        const tx = frame ? g.sx + g.sw * 0.8 : ex, ty = frame ? Math.max(g.sy + g.sh * 0.15, Math.min(g.sy + g.sh * 0.85, sy + 10)) : ey;
        let dx = tx - sx, dy = ty - sy;
        const len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
        /* (/exp/cd-14, 2026-12-21, the user: the arrows all the way to their circle; and where the circle is in the screen's
           right part, near the words, the circle alone, no arrow) to the loop's edge, less a small gap */
        const edge = bare ? 4 : 1 / Math.sqrt((ux / rx) ** 2 + (uy / ry) ** 2) + 6, reach = Math.max(24, len - edge);
        dx = ux * reach; dy = uy * reach;
        const fx = sx + dx, fy = sy + dy, bow = 0.14 * Math.sign(dy || 1);
        const d = `M${sx.toFixed(1)} ${sy.toFixed(1)}C${(sx + dx * 0.35 - dy * bow).toFixed(1)} ${(sy + dy * 0.35 + dx * bow).toFixed(1)} ${(sx + dx * 0.75 - dy * bow * 0.6).toFixed(1)} ${(sy + dy * 0.75 + dx * bow * 0.6).toFixed(1)} ${fx.toFixed(1)} ${fy.toFixed(1)}`;
        const vb = `0 0 ${W} ${H}`;
        if (sideSvg.getAttribute('viewBox') !== vb) sideSvg.setAttribute('viewBox', vb);
        if (d !== sided) {
          sided = d; sideArrows[j]?.setAttribute('d', d);
          /* (/exp/cd-14, 2026-12-22, the user: the arrow's draw not smooth, sometimes very fast and snappy) every line had
             0.45s whatever its length, so a long one flew; now the time grows with its length (about 650px a second of
             the laptop's own px, 0.55s to 1.1s), and its head waits for it: --dur on both */
          const dur = `${Math.min(1.1, Math.max(0.55, 0.35 + reach / 650)).toFixed(2)}s`;
          sideArrows[j]?.style.setProperty('--dur', dur); sideHeads[j]?.style.setProperty('--dur', dur);
          // the head: two short strokes back from the tip, along the line's last direction (from its last control point)
          const lx = fx - (sx + dx * 0.75 - dy * bow * 0.6), ly = fy - (sy + dy * 0.75 + dx * bow * 0.6), ll = Math.hypot(lx, ly) || 1;
          const hx = lx / ll, hy = ly / ll, a = 10, c = Math.cos(0.5), sn = Math.sin(0.5);
          const p1 = [fx - a * (hx * c - hy * sn), fy - a * (hy * c + hx * sn)], p2 = [fx - a * (hx * c + hy * sn), fy - a * (hy * c - hx * sn)];
          sideHeads[j]?.setAttribute('d', `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${fx.toFixed(1)} ${fy.toFixed(1)}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`);
        }
      }
      const [, px, py] = POINTER.findLast(([s]) => t >= warp(s))!;
      pointer.style.setProperty('--x', String(px)); pointer.style.setProperty('--y', String(py));
      pointer.toggleAttribute('data-click', CLICKS.some((c) => t >= warp(c) && t < warp(c) + 0.25));
      el.toggleAttribute('data-out', !still && t > END - 0.7);
    };
    if (still) { t = STILL; draw(); return; }

    let last = 0, timer = 0, seen = false;
    const tick = () => {
      const now = performance.now();
      t += SPEED * Math.min(0.25, (now - last) / 1000); // a throttled timer doesn't skip the story on
      last = now;
      if (t >= END) {
        // back to the start behind the white, with nothing easing back
        t = 0;
        el.dataset.cut = '';
        draw();
        void el.offsetWidth;
        delete el.dataset.cut;
        return;
      }
      draw();
    };
    const tile = tileOf(el);
    if (tile) t = STILL;
    const set = () => {
      const run = seen && !document.hidden && myTurn(el);
      // (in a tile: from the finished board, out, then from the start; not its turn, the finished board)
      if (run && !timer && tile) t = END - 0.7;
      if (!run && timer && tile) { t = STILL; draw(); }
      if (run && !timer) { last = performance.now(); timer = window.setInterval(tick, 50); }
      if (!run && timer) { clearInterval(timer); timer = 0; }
    };
    draw();
    const off = onTurn(el, set);
    const io = new IntersectionObserver(([e]) => { seen = e.intersectionRatio >= 0.3; set(); }, { threshold: [0, 0.3, 0.31] });
    io.observe(el);
    document.addEventListener('visibilitychange', set);
    // (the cached layout read again when the laptop's own size changes, not when the deck scales it, or fonts land)
    const ro = new ResizeObserver(stale);
    ro.observe(el);
    let alive = true;
    document.fonts.ready.then(() => { if (alive) stale(); });
    return () => { alive = false; off(); clearInterval(timer); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', set); };
  }, []);

  return (
    <div className="cd9-h-item cd9-m" ref={root} role="img" aria-label={label}>
      <div className="cd9-m-lid">
        <div className="cd9-m-screen" aria-hidden="true">
          <img className="cd9-m-shot" src={shot} alt="" width={2380} height={1548} loading="lazy" draggable={false} />

          <div className="cd9-m-view">
            <div className="cd9-m-world">
              {/* 1. the wall */}
              <p className="cd9-m-title" style={at(20, 8, 1200, 70)}>{story.wall}</p>
              {story.ideas.map((d, k) => <Idea key={d.title} n={k + 1} title={d.title} x={SPOTS[k][0]} y={SPOTS[k][1]} on={SPOTS[k][2]} cut={SPOTS[k][3]} note={d.note}><IdeaMedia m={d.media} /></Idea>)}
              <p className="cd9-m-sticky is-blue cd9-m-in" data-at={7.6} style={at(1796, 1020, 244, 226)}>{story.close}</p>

              {/* 2. the video, pasted */}
              <div className="cd9-m-card is-ref cd9-m-in" data-at={17} style={at(2080, 640, 680, 572)}>
                <p className="cd9-m-head">Ruchir’s link, 2:14 AM</p>
                <div className="cd9-m-media"><Pic src={story.link.pic} /></div>
                <p className="cd9-m-link">{story.link.head}</p>
                <p className="cd9-m-by">{story.link.by}</p>
              </div>
              <p className="cd9-m-sticky cd9-m-in" data-at={18.6} style={at(2530, 1140, 290, 190)}>{story.whatIf}</p>

              {/* 3. the two joined */}
              {/* the two joined: drawn over the canvas kept clear for the notes (the board's copy above it, .is-over) */}
              <div className="cd9-m-final cd9-m-in" data-at={22} style={at(2920, 190, 1360, 1040)}>
                <p className="cd9-m-title">Wait. What if we put them together?</p>
                <div className="cd9-m-sum">
                  <figure className="cd9-m-in" data-at={22.7}><Pic src={story.sum[0].pic} /><figcaption>{story.sum[0].cap}</figcaption></figure>
                  <span className="cd9-m-in" data-at={23.1}>+</span>
                  <figure className="cd9-m-in" data-at={23.3}><Pic src={story.sum[1].pic} /><figcaption>{story.sum[1].cap}</figcaption></figure>
                </div>
                <div className="cd9-m-film cd9-m-in" data-at={24.4}>
                  <Pic src={story.film} />
                </div>
                <p className="cd9-m-launch cd9-m-in" data-at={25.6} data-long={lines?.[4] ? '' : undefined}>{lines?.[4]?.[2] ?? story.launch}</p>
                <i /><i /><i /><i />
              </div>
              {/* (2026-12-18, the user) in the launch card, over it: from the story's last words up to the launch's film */}
              <svg className="cd9-m-wires cd9-m-launch-arrow" viewBox="0 0 4320 1330">
                <path data-at={26.2} pathLength={1} d="M4084 1022C4150 1004 4162 930 4142 870" /><path data-at={26.7} pathLength={1} d="M4118 894L4142 866L4162 893" />
              </svg>
            </div>
          </div>

          {/* the canvas kept clear round the board while a note shows (FITS) */}
          <div className="cd9-m-room"><i /><i /></div>

          {/* (2026-12-18, the user: the line arcing up over the notes' room vanished under it) the wires from the two to
              the launch, on a copy of the board's frame over the room, moved by the same camera */}
          <div className="cd9-m-view is-over">
            <div className="cd9-m-world">
              <svg className="cd9-m-wires" viewBox="0 0 4320 1330">
                {/* (/exp/cd-13, 2026-12-19, the user: too many arrows at once) drawn only once the note's own arrow has been read, as
                    the two are joined (on the new clock, data-t: from 26, before the camera goes to the launch at 26.6); they were at 20.4 (22.4) */}
                <path data-t={26} pathLength={1} d="M1840 860C2060 560 2500 420 2880 520" /><path data-t={26.4} pathLength={1} d="m2850 494 32 27-38 18" />
                <path data-t={26} pathLength={1} d="M2760 860C2830 850 2810 760 2880 740" /><path data-t={26.4} pathLength={1} d="m2848 728 34 11-22 28" />
              </svg>
            </div>
          </div>

          {/* Figma's panels, back over the board */}
          <i className="cd9-m-panel" style={at(102, 142, 318, 78)} />
          <i className="cd9-m-panel" style={at(1970, 142, 391, 1387)} />
          <i className="cd9-m-panel" style={at(770, 1451, 922, 78)} />

          {/* the link, opened */}
          <div className="cd9-m-yt" data-post={story.link.len ? undefined : ''} data-at={11.8} data-to={16.2}>
            <p className="cd9-m-bar"><i /><i /><i /><span>{story.link.url}</span></p>
            <div className="cd9-m-player"><Pic src={story.link.pic} />{story.link.len && <span>{story.link.len}</span>}</div>
            <p className="cd9-m-video">{story.link.page}<span>{story.link.sub}</span></p>
          </div>

          {/* the story's words, each a handwritten note beside what it is about, an arrow to it (2026-12-18, the user:
              as the line's "it's 2am", but on the screen; in place of the subtitles) */}
          {lines && (
            <svg className="cd9-m-arrows" viewBox="0 0 2380 1548" preserveAspectRatio="none" aria-hidden="true">
              <defs><marker id="cd9-m-head" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" markerUnits="strokeWidth" orient="auto"><path d="M2 1.5L10 6L2.4 10.6" /></marker></defs>
              <defs><marker id="cd9-m-head-halo" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="2.9" markerHeight="2.9" markerUnits="strokeWidth" orient="auto"><path d="M2 1.5L10 6L2.4 10.6" /></marker></defs>
              {/* each arrow twice: a white line under the ink, so it shows over the dark menu bar and panels too */}
              {lines.map(([from, to], k) => NOTES[k] && <path key={`h${from}`} className="is-halo" data-k={k} data-t={from} data-u={to} pathLength={1} markerEnd="url(#cd9-m-head-halo)" />)}
              {lines.map(([from, to], k) => NOTES[k] && <path key={from} data-k={k} data-t={from} data-u={to} pathLength={1} markerEnd="url(#cd9-m-head)" />)}
            </svg>
          )}
          {lines?.map(([from, to, text], k) => NOTES[k] && <p key={from} className="cd9-m-note-hand" data-t={from} data-u={to} data-align={NOTES[k].align} style={at(NOTES[k].at[0], NOTES[k].at[1], NOTES[k].at[2], 0)}><span><Ringed text={text} ring={NOTES[k].ring} /></span></p>)}

          <span className="cd9-m-pointer" style={at(1500, 1180, 0, 0)}><svg viewBox="0 0 20 20"><path d="M2 2l6 16 2.5-7L18 8z" /></svg><b>You</b></span>

          {/* the notch, opening into the message */}
          <div className="cd9-m-island" data-at={8.8} data-to={11.8}>
            <div className="cd9-m-msg">
              <Slack />
              <p className="cd9-m-said"><span className="cd9-m-from">Ruchir in {story.slack.channel}<time>2:14 AM</time></span>{story.slack.said}<u>{story.slack.url}</u></p>
              <Pic src={story.link.pic} />
            </div>
          </div>
          <div className="cd9-m-white" />
        </div>
      </div>
      <div className="cd9-m-base" aria-hidden="true" />
      {/* beside (?notes=beside): the story's words out of the screen, to its right, a red arrow from each into it */}
      {lines && (
        <>
          <svg className="cd9-m-side-arrows" aria-hidden="true">
            {/* (/exp/cd-14, 2026-12-22, the user: first the arrow's line drawn, then its head) the head its own stroke, drawn after the line, no longer a marker */}
            {lines.map(([from, to]) => <path key={from} className="is-arrow" data-t={from} data-u={to} pathLength={1} />)}
            {lines.map(([from, to]) => <path key={`h${from}`} className="is-head" data-t={from} data-u={to} pathLength={1} />)}
            {lines.map(([from, to]) => <path key={`r${from}`} className="is-ring" data-t={from} data-u={to} pathLength={1} />)}
          </svg>
          {lines.map(([from, to, text]) => <p key={from} className="cd9-m-side" data-t={from} data-u={to} aria-hidden="true">{text}</p>)}
        </>
      )}
    </div>
  );
}
