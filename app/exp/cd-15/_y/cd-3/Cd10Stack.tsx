'use client';

// @refresh reset (in development: start over on an edit, or an open tab keeps the old motion on the new markup)

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { startStatic } from './cd9-static';
import useNear from '../cd/useNear';
import { useOption } from '../cd/OptionTabs';
import Cd14Deco, { Cd14DecoScreen } from './Cd14Deco';
import Cd14Mission from './Cd14Mission';
import Cd10Months from './Cd10Months';
import Cd15Row from './Cd15Row';
/* (2026-12-18, the user: the two years' words as lines on the curve, coming one by one with the scroll, in place of
   the launches: the founders' faces with the second, the products' logos with the third) a line on the curve; the
   last, at the turn. m: its height on the curve (a log scale, as the launches' views were) */
export type YearPoint = { text: string; m: number; faces?: string[]; logos?: [string, string][] };
import { inRowNow, rowSpan } from './turn';
import './cd10-stack.css';

/* /exp/cd-12 (2026-12-15, the user): cd-11 with cd-10's growth ending (the other three kept in the code, unused:
   `end` is always 'growth' here), but no stand-in boards after the first: from it, the two years' line climbs the
   curve instead, cd-9's wandering line (Cd9Timeline) with its launches on its bends, labelled in the same micro
   type, a hairline down from each to the months, the turning point at the top in orange. Drawn as the stack's
   boards used to climb: by the scroll. */
/* /exp/cd-15 (2026-12-26, the user): 'launches', the only one shown here: the board stays its size and slides away to the left, and six
   of our launches' Bentos come after it in a row (Cd15Row), sideways by the scroll, the two years' words over them. The other
   endings, and their tabs, are /exp/cd-14's */
type End = 'ring' | 'boards' | 'growth' | 'reel' | 'launches';
/* /exp/cd-14 (2026-12-22, the user: the earlier ways of the two months and the two years, cd-10 to cd-12, back as variants
   by the tabs): cd-10's four endings (Cd10End's, ?end=): Ring, the cards round "the first 2 months…" then the two years
   as cd-9's graph (Cd9Timeline, `timeline`); Boards, the board small into the first of six; Growth, cd-12's line up the
   curve (the default, as it was); Reel, all the boards down one column. The tabs from the first card dealt until what
   follows has gone by */
const ENDS: [End, string][] = [['growth', 'Growth'], ['ring', 'Ring'], ['boards', 'Boards'], ['reel', 'Reel']];
/* (/exp/cd-14, 2026-12-22, the client: drawing details in the black round the 2 months' board, as on the Departure Mono
   site; the user: options first) Cd14Deco's looks, ?deco= */
type Deco = 'none' | 'mission' | 'schematic' | 'measure' | 'registry';
const DECOS: [Deco, string][] = [['none', 'None'], ['mission', 'Mission'], ['schematic', 'Schematic'], ['measure', 'Measure'], ['registry', 'Registry']];
const endHere = (r: DOMRect, vh: number) => !!document.querySelector('.cd10[data-dealt]') && r.bottom > -vh * 0.6;
/* /exp/cd-12 (2026-12-15, the user: the board a little chaotic): each of the twelve boards nudged off the grid
   (across and down, in its own width and height) and turned a little (deg) once dealt */
const JIT: [number, number, number][] = [
  [0, 0, -0.8], [0, 0, 0.5], [0, 0, 0.9], [0, 0, -0.6],
  [0, 0, 0.6], [0, 0, -0.9], [0, 0, 0.4], [0, 0, -0.7],
  [0, 0, 0.8], [0, 0, -0.5], [0, 0, 0.9], [0, 0, -0.8],
];
/* (2026-12-17, the user: the grid must tell the work from start to end; the extra stills meant nothing; then, too many
   black text cards) only the deck's twelve boards, 4 by 3 (3 by 4 on phones), in the deck's order; each card's own line
   in a dark band along its picture's foot once it is down; a few arrows from step to step */
const CELLS = 12;
/* (2026-12-17, the user: the story still didn't connect; then three rows, no step badges) one launch, Wispr Flow, in the
   order the work happens: the boards by their deck index, step by step. Along the top row, down, back along the
   middle, down, along the foot (a snake), an arrow between every two */
const STEPS: [number, string][] = [
  [0, 'Meeting the founder'], [5, 'The brief'], [9, 'Research'], [1, 'Back to the drawing board'],
  [4, 'Ideas'], [3, 'The cut'], [6, 'The spark'], [2, 'The moodboard'],
  [7, 'Storyboard'], [8, 'The shoot'], [10, 'The edit'], [11, 'Launch'],
];
const stepOf = (n: number) => STEPS.findIndex(([b]) => b === n);
// the cards' lines, as the deck has them (Cd3Page), *ink* words in ink
const TEXTS = [
  'You’re rejecting *400+* ideas',
  'Ideas are flying around the *room*',
  'You’re on call with the *founder*',
  'You find inspiration in *unexpected* places.',
  'You build the second by second *storyboard*',
  'You’re on set working *hands on* with the production team',
  'You’re in the Meta *Ads Library*',
  'You’re up at *2am* briefing the editing team',
];
// the arrows: from one cell to the next in the same row, where a step leads on to the next
/* (2026-12-17, the user) the creative director's candid shots: two behind each card, in its own scene, that peek
   out left and right while the card is hovered */
// (2026-12-17, the user) none on the Meet call's card (the third): it has its faces already
// (2026-12-18, the user) cd-03 (him leaning on the camera on its tripod) off: the on-set card's cd-14 (at a laptop) instead
// (2026-12-18, the user) none on the Meta Ads Library card (the seventh), nor the laptop's, 'unexpected places' (the fourth)
// (2026-12-18, the user: the ideas card's shots more meaningful) an idea being pitched: cd-01 at the wall of pinned pictures, talking it through; cd-07 pointing at the screen's references with a colleague
// (/exp/cd-13, 2026-12-19, the user: no side shots; the card alone, centred and big) none on any card; they were [[6, 10], [1, 7], null, null, [2, 18], [13, 14], null, [15, 16]]
const PEEKS: ([string, string] | null)[] = ([null, null, null, null, null, null, null, null] as ([number, number] | null)[]).map(
  (p) => p && [`/assets/cd12/candid/cd-${String(p[0]).padStart(2, '0')}.webp`, `/assets/cd12/candid/cd-${String(p[1]).padStart(2, '0')}.webp`],
);
/* each card its own way out: the left shot's and the right's height off the middle (of the card's height), tilt
   (deg) and size (of the card's height) */
const PEEK_AT: [number, number, number, number, number, number][] = [
  [-0.16, -6, 0.2, 5, 0.5, 0.44], [0.18, 4, -0.14, -7, 0.44, 0.52], [-0.05, -3, 0.12, 8, 0.54, 0.42], [0.2, -8, -0.18, 3, 0.42, 0.5],
  [-0.2, 5, 0.06, -4, 0.48, 0.46], [0.08, -5, -0.2, 6, 0.52, 0.44], [-0.12, 7, 0.18, -3, 0.44, 0.5], [0.16, -4, -0.08, 5, 0.5, 0.46],
];
type Peek = 'behind' | 'apart' | 'shown' | 'side' | 'sideall';
// (2026-12-18, the user) a third, 'None' (no hover): the shots already out, apart, whenever the card rests in front
// (2026-12-19, the user) Side all the primary: first, and the default
const PEEK_WAYS: [Peek, string][] = [['sideall', 'Side all'], ['apart', 'Apart'], ['behind', 'Behind'], ['shown', 'None'], ['side', 'Side mix']];
/* (2026-12-18, the user) side all: every card with a shot beside it, so the deck never moves between the two; the
   cards without shots in the other ways given one here only: the founder's call, him explaining at a laptop; the
   2am idea, the desk from above, a phone on it; the Ads Library, on the phone at the screens */
// (2026-12-19, the user) the on-set card's first shot cd-13 (him behind the camera on its tripod), shown alone in Side; the call's cd-19 (laughing at the screen with a colleague)
const SIDE_FILL: Record<number, string> = {}; // (/exp/cd-13: none; they were { 2: 'cd-19', 3: 'cd-11', 6: 'cd-16' })
/* (2026-12-18, the user) side: the card a little smaller and to the left, one candid shot standing beside it on the
   right, as tall as the card (cd10-stack.css): of the card's size, and how far left (of its width) */
const SIDE_K = 0.88, SIDE_X = 0.195; // (2026-12-18, the user: the card taller, nearer its usual size)
type NotesWay = 'screen' | 'beside';
const NOTES_WAYS: [NotesWay, string][] = [['screen', 'On screen'], ['beside', 'Beside']];
// the tabs while the deck is pinned and its cards still one on another (not yet dealt)
const decked = (r: DOMRect, vh: number) => r.top <= 1 && r.bottom >= vh - 1 && !!document.querySelector('.cd10-card[data-now]') && !document.querySelector('.cd10[data-laid]');
const ARROWS = Array.from({ length: CELLS - 1 }, (_, k) => k);
const cellsOf = () => ({});
// along the curve (0 to 6, the boards' places): where the line leaves the first board, the launches, the turn
const C_FROM = 0.28, C_TURN = 6;
// between two stops: along, across (share of the way from one's offset to the next's), and a nudge: as a pen's (Cd9Timeline)
const HANDS: [number, number, number][][] = [
  [[0.1, 0.03, 0.05], [0.3, 0.3, 0.02], [0.44, 0.42, -0.06], [0.62, 0.78, 0.03], [0.88, 1, 0.08]],
  [[0.14, 0.1, -0.03], [0.26, 0.4, 0.03], [0.5, 0.52, 0.05], [0.68, 0.6, -0.04], [0.86, 0.94, 0.02]],
  [[0.08, -0.05, 0.02], [0.34, 0.22, -0.05], [0.48, 0.6, 0], [0.72, 0.84, 0.05], [0.9, 1.04, 0]],
];
// a smooth line through the points (Catmull-Rom as cubic Béziers)
const curve = (p: [number, number][]) => p.slice(0, -1).reduce((d, p1, i) => {
  const p0 = p[i - 1] ?? p1, p2 = p[i + 1], p3 = p[i + 2] ?? p2, f = (v: number) => v.toFixed(1);
  return `${d} C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
}, `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`);

/* /exp/cd-10 (2026-12-12, the user, after a recording of poly.app's showcase): cd-9's sideways strip as a deck
   of cards instead. A pinned screen: each section's line at the top, its picture a big card under it. The next
   card slides up over it with the scroll, and the ones before shrink a little and step back, their top
   edges showing behind; the line goes as its card is covered and the next one's rises in word by word as
   its card gets there. The line is short; its story, a sentence of its own, is
   small beneath the card (`under`), if it has one.
   At the end, cd-9's pull back for a deck (Cd9Strip): it draws back to the middle and deals itself out, the
   top card first, into a ring round `words`; then what came before it (`before`), then the words.
   Dark (2026-12-13, the user: as the 'aha' x-ray): as the deck takes the screen the set glitches, once and short (Cd5Switch SHORT,
   'cd9-glitch') and at its turn the whole page is dark (html[data-cd10-dark], cd10-stack.css), the x-ray's
   static over the deck (cd9-static). It stays dark to the page's foot (the user), and is glitched back only
   above the deck.
   `end` (2026-12-14, the user; Cd10End's tabs): the ring, or the boards: dealt into a framed board instead,
   four by three, in the order things happened (`launch`, what it all came to, the last of them), under
   `words`. Then the board and its line get small, down into the first of six places in a bigger frame, and
   five more two months (Cd10Months, stand-ins), all the while behind it, slide out to theirs, under `years`.
   Or the growth: the same, but the boards go up a curve over the two years, the axes drawing themselves: the
   whole stack climbs from place to place and leaves one at each.
   Or the reel: nothing gets small: all twelve boards down one tall column, a line from each to the next, rushing
   up under `years` (held at the top, the boards going into the dark there), smeared by their speed, and slowing
   down onto the last: all of it set off by one scroll (PLAY).
   The pieces are cd-9's own: the rejects are told where they are by the same 'cd9-strip' event, the film is
   played by the scroll while its card is held. Reduced motion: the cards change at once, nothing slides. */

export type Card = { say: ReactNode; under?: ReactNode; node: ReactNode; hold?: number; immerse?: boolean }; // immerse: /exp/cd-13's on-set card (IMM_*)

// screens of scroll: a card rests, and the next slides up; the dealing out, and the board then stays
const HOLD = 0.4, MOVE = 0.75, DEAL = 2.3, STAY = 0.9;
// the boards: the first then stays, gets small and is joined by the rest, and they stay
const REST = 0.45, SMALL = 3.4, STAY2 = 0.35;
// (/exp/cd-15) the row: the last launch then stays; from which launch (0 to 5, in the middle) each of the years' lines is up
/* (2026-12-26, the user: the sideways scroll not smooth, nor natural; after how others build it) what it does: one smoothing, the page's
   own (Lenis), not the deck's chase on top of it; one push of the wheel, as many pixels sideways; set off and brought to rest
   over RAMP screens, not at once; only two layers moved (the first board, the row) and nothing built or set going while it moves
   (cd15-near, grids/turns.ts); left close to a launch (NEAR_STOP of the way), it comes to rest on it */
const RAMP = 0.7, NEAR_STOP = 0.24, STILL = 170;
const ROW_STAY = 0.6, SAY_FROM = [-0.45, 0.5, 2, 3.5];
/* (/exp/cd-13, 2026-12-19, the user) once the board has settled, the next scroll turns it into the creative director's
   candid shots, one for each board, and the scroll after that zooms out as before. Two ways (?candid=, the deck's tabs):
   flip, each board turning over to its shot, one after another along the story's order; slide, the whole grid sliding
   away to the left as the grid of shots slides in after it, one full step, the frame staying. (The user: a quick flip
   in place, not by the scroll, and only a little depth) set off by the scroll, then played by the clock, and back the
   same way. CAND: screens of scroll before the zoom out; CAND_AT: how far into them it is set off; FLIP_MS: one board's
   turn, FLIP_SPREAD: from the first board's to the last's, along the story; SLIDE_MS: the slide; DEPTH: the turn's
   perspective, in boards' widths (more: flatter) */
// (/exp/cd-15, 2026-12-26, the user: the last flip gone) no candid shots here: the board, once settled, goes straight on to the row
const CAND = 0, CAND_AT = 0.06, FLIP_MS = 420, FLIP_SPREAD = 360, SLIDE_MS = 850, DEPTH = 4;
type CandWay = 'flip' | 'slide';
// each board's shot, by the board's index (STEPS): the meeting, the 'aha' card, the shot plan, then the deck's eight
// cards in order, then the launch. (2026-12-19, the user: each cropped to its man, him in the middle) the crop: the
// middle of what is shown, across and down, and how much of the photo's width it shows (the photos are 3:4, the board
// 16:9, so a band ~0.42 of its height at the full width)
/* (/exp/cd-14, 2026-12-21, the user) the twelve shots as the user cropped them, 16:9 already (public/assets/cd12/candid/shot-NN),
   whole, no crop; numbered as they read on the board, left to right a row at a time: by each board's place on the board
   (measured: board 0 top left, 5 and 9 the rest of the top row, …). (cd-13's 3:4 photos and their crops: cd-00…, PHOTO 3 / 4) */
const CANDID: [string, number, number, number][] = [1, 4, 5, 7, 8, 2, 6, 9, 10, 3, 11, 12].map((k) => [`shot-${String(k).padStart(2, '0')}`, 0.5, 0.5, 1]);
const PHOTO = 16 / 9, BOARD = 16 / 9;
// the photo placed in its board for the crop: its width, left and top as shares of the board's
const crop = ([, cx, cy, w]: [string, number, number, number]) => {
  const h = (w * PHOTO) / BOARD; // the share of the photo's height shown
  const x0 = Math.min(1 - w, Math.max(0, cx - w / 2)), y0 = Math.min(1 - h, Math.max(0, cy - h / 2));
  return { width: `${(100 / w).toFixed(3)}%`, left: `${((-x0 / w) * 100).toFixed(3)}%`, top: `${((-y0 / h) * 100).toFixed(3)}%` };
};
const EASE = 0.12; // how far the deck moves toward the scroll's place each frame (at 60fps)
const BACK = 0.055, EDGE = 17, DEEP = 2; // a step back: how much smaller, how much higher (px), and how many show
// the board: the tiles' middles, % of the screen, clockwise from the top left, in the order things happened
const RING = { w: 0.17, at: [[13, 16], [37.5, 18.5], [62.5, 15.5], [87, 18], [88, 50], [89, 82], [69.5, 85], [50, 82], [30.5, 85], [11, 82], [12, 50]] };
const RING_SMALL = { w: 0.32, at: [[27, 13], [73, 13], [73, 25], [73, 37], [73, 65], [73, 77], [73, 89], [27, 89], [27, 77], [27, 65], [27, 31]] };

// the boards after the first, across the two years
const MONTHS = ['Months 5–6', 'Months 9–10', 'Months 14–15', 'Months 18–19', 'Months 23–24'];
// the growth's, one more, each at its place along the months (seven evenly from 1–2 to 23–24)
const MONTHS_UP = ['Months 5–6', 'Months 8–9', 'Months 12–13', 'Months 16–17', 'Months 19–20', 'Months 23–24'];
// the reel's: every two months of the two years
const MONTHS_ALL = Array.from({ length: 11 }, (_, k) => `Months ${k * 2 + 3}–${k * 2 + 4}`);
const LABELS: Record<End, string[]> = { ring: [], boards: MONTHS, growth: MONTHS_UP, reel: MONTHS_ALL, launches: [] };
/* it plays itself (2026-12-14, the user: all of it in one scroll, nothing sticking after it, and back to just where
   it was): a scroll down off the first board sets it going, one up off the last winds it back. ms each way; the
   scroll to set it off; and, in screens, room under it for a flick to run out in while it plays. The screen is held
   for that second or two, then the page put where the board it has come to rests (nothing moves: it is pinned), so
   the next scroll goes straight on. CALM: landed, it waits for the flick to be over, so many ms without one */
const PLAY = 2000, BACKW = 1100, SETOFF = 0.15, RUNWAY = 2, CALM = 120;
const CLIMB = 1.7; // how the growth's curve bends: 1 straight
// the getting small, shares of it: the first board's; then the others', the first one's start, from one to the next, each one's length
const ONE = 0.52, NEXT0 = 0.1, NEXT = 0.44 /* from the first to the last */, EACH = 0.36;

// dark: how far up the screen the deck's top has come, and where it goes back (apart, so resting on the edge doesn't flicker)
const DARK_IN = 0.55, DARK_OUT = 0.3;
/* /exp/cd-13 (2026-12-19, the user): the on-set card (`immerse`) immersive. It settles in front as the others do, its
   film paused; then (the user: "long and smooth, too fast") its rest (`hold`, several screens) is the page's own smooth
   scroll, no stops in it: the card zooms up to fill the screen over its first IMM_IN, stays (pushing in a little,
   IMM_PUSH, as the scroll goes on) and zooms back down to its place over its last IMM_IN, all drawn from the scroll;
   its film starts as it begins to zoom and plays on. It drifts toward the pointer as the hero's and Scene 1's do (5%
   bigger, at most 1.6%). From its end, a gesture brings the next card as ever. */
const IMM_IN = 0.3, IMM_PUSH = 0.06;
const QUIET_DECK = true; // (/exp/cd-13) the dark's static never started over the deck

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// (2026-12-18, the user: the third point more to the left, its words and logos clear of the axis) where each line's dot is, of the way to the turn
const ALONG = [0.214, 0.5, 0.66];
const smooth = (t: number) => t * t * (3 - 2 * t);
const smoother = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
// the row's way (screens of scroll to screens sideways): its speed up from nothing over the first RAMP, down to nothing over the last
const rampUp = (v: number) => { const p = clamp(v / RAMP); return RAMP * (p ** 3 - p ** 4 / 2); };
const rowWay = (u: number, run: number) => { const v = clamp(u, 0, run); return v < RAMP ? rampUp(v) : v > run - RAMP ? run - RAMP - rampUp(run - v) : v - RAMP / 2; };
const rowBack = (x: number, run: number) => { let lo = 0, hi = run; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (rowWay(m, run) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// (/exp/cd-14, 2026-12-21, the user: the gallery laggy) the page's scroll as Lenis holds it: reading window.scrollY makes the browser
// restyle and lay out the page there and then if anything has changed; Lenis's own number costs nothing (window.scrollY without it)
const scrollAt = () => (window as unknown as { __lenis?: { animatedScroll: number } }).__lenis?.animatedScroll ?? window.scrollY;
export default function Cd10Stack({ outlines = false, label, cards, before, words, launch, years, points, timeline, yearsLine, end: endFirst = 'launches' }: { outlines?: boolean; label: string; cards: Card[]; before: ReactNode[]; words: ReactNode; launch: ReactNode; years: ReactNode; points: YearPoint[]; timeline?: ReactNode; yearsLine?: ReactNode; end?: End }) {
  const ending: End = endFirst; void ENDS; void endHere;
  // (2026-12-22, the user: cd-14 kept clean) the details only on /exp/cd-14-dark-outlines (`outlines`)
  const [decoPicked] = useOption<Deco>('deco', DECOS, 'mission');
  const deco: Deco = outlines ? decoPicked : 'none';
  const [body, setBody] = useState<HTMLElement | null>(null);
  useEffect(() => setBody(document.body), []);
  const launches = points.slice(0, -1), turn = points[points.length - 1];
  const root = useRef<HTMLElement>(null);
  // the candid shots: apart, wholly beside the card (the default, 2026-12-17, the user), or tucked behind its edge (?peek=…, the tabs at the bottom)
  const [peek, pickPeek] = useOption<Peek>('peek', PEEK_WAYS, 'sideall');
  // (2026-12-18, the user) the 2am laptop's notes: on its screen, or beside it (Cd9Mac)
  // (2026-12-21, the user: beside the one, the words out of the screen; the tabs gone)
  const notes: NotesWay = 'beside'; void NOTES_WAYS;
  // (before:) useOption<NotesWay>('notes', NOTES_WAYS, 'screen'); // (/exp/cd-13, 2026-12-19, the user: on screen the default again, its notes placed as drawn; it was beside)
  useEffect(() => { root.current?.toggleAttribute('data-notes-beside', notes === 'beside'); }, [notes]);
  useEffect(() => {
    root.current?.toggleAttribute('data-peek-apart', peek !== 'behind' && peek !== 'side' && peek !== 'sideall');
    root.current?.toggleAttribute('data-peek-side', peek === 'side' || peek === 'sideall');
    root.current?.toggleAttribute('data-peek-all', peek === 'sideall');
    window.dispatchEvent(new Event('scroll'));
    root.current?.toggleAttribute('data-peek-shown', peek === 'shown');
    window.dispatchEvent(new Event('scroll'));
  }, [peek]);
  // (/exp/cd-13) the board's candid shots: turned over, or slid in (CAND)
  // (2026-12-21, the user: the flip the way, the slide and its tab gone)
  const cand: CandWay = 'flip';
  const candWay = useRef<CandWay>(cand);
  useEffect(() => { candWay.current = cand; window.dispatchEvent(new Event('scroll')); }, [cand]);
  const hiss = useRef<HTMLCanvasElement>(null);
  const mode = useRef<End>(ending);

  // another ending: the section's height its own, the rest goes on (the dark, the films)
  useEffect(() => {
    mode.current = ending;
    window.dispatchEvent(new Event('cd10-end'));
  }, [ending]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = (s: string) => [...el.querySelectorAll<HTMLElement>(s)];
    const N = cards.length;
    const deck = q('.cd10-card').map((node) => ({
      node, peek: node.previousElementSibling?.classList.contains('cd12-peek') ? node.previousElementSibling as HTMLElement : null, hover: false,
      fill: !!node.previousElementSibling?.hasAttribute('data-fill'), // (a shot for side all only)
      veil: node.querySelector<HTMLElement>('.cd10-veil')!, reject: node.querySelector<HTMLElement>('.cd9-r, .cd12-i'),
      film: node.querySelector<HTMLElement>('.cd9-h-film'), time: node.querySelector<HTMLElement>('.cd3-ph-time span'), reel: node.querySelector('video'), on: false,
    }));
    // a card with a shot beside it: its own, or (side all) the one given it there
    const shot = (c: (typeof deck)[number]) => !!c.peek && (!c.fill || el.hasAttribute('data-peek-all'));
    const arrows = q('.cd12-arw');
    const says = q('.cd10-say'), unders = q('.cd10-under'), firsts = q('.cd10-first'), panels = q('.cd10-panel'), cands = q('.cd13-cand'), covers = q('.cd13-cover');
    const last = el.querySelector<HTMLElement>('.cd10-words')!, after = el.querySelector<HTMLElement>('.cd10-years')!;
    const frame1 = el.querySelector<HTMLElement>('.cd10-frame')!, frame2 = el.querySelector<HTMLElement>('.cd10-frame2')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hold = cards.map((c) => c.hold ?? HOLD);
    // where each card's rest starts, in screens
    const at = hold.map((_, i) => hold.slice(0, i).reduce((a, h) => a + h + MOVE, 0));
    const end = at[N - 1] + hold[N - 1];
    let total = 0, plan: Plan | null = null;
    // (/exp/cd-15) the row's pieces
    const rowEl = el.querySelector<HTMLElement>('.cd15-row')!, items = q('.cd15-item'), rowSays = q('.cd15-say'), saysBox = el.querySelector<HTMLElement>('.cd15-says')!, rule = el.querySelector<HTMLElement>('.cd15-rule')!, boardEl = el.querySelector<HTMLElement>('.cd15-board')!;
    const rowAt = end + DEAL + REST + CAND; // where the row sets off, in screens
    let laid = false, wasPassed = false; // the board drawn, all of it, as it stays; whether it has gone by

    /* /exp/cd-12: the two years' line up the growth's curve, in the plot's own place (x from the middle, y from the
       top, as it stands at the end; the frame loop carries it with the zoom). From the first board's side, a short
       straight lead, then up and down round the curve by each launch's views (a log scale, as Cd9Timeline), to the
       turn at the curve's top, and a short tail to the axis */
    const climb = el.querySelector<SVGGElement>('.cd12-climb g')!, cline = climb.querySelector<SVGPathElement>('.cd12-climb-line')!;
    const drops = [...climb.querySelectorAll<SVGLineElement>('.cd12-climb-drop')], stops = q('.cd12-climb-stop');
    const logs = launches.map((l) => Math.log(l.m)), lo = Math.min(...logs), hi = Math.max(...logs);
    const deep = logs.map((v) => 0.4 + (0.6 * (v - lo)) / (hi - lo || 1));
    let clen = 0, cats: number[] = [], cpts: [number, number][] = [];
    const lay = (way: (u: number) => [number, number], bw: number, step: number, base: number, H: number, small: boolean) => {
      const L = launches.length, amp = small ? H * 0.028 : H * 0.062;
      const u0 = (bw / 2 + (small ? 4 : 10)) / step, lead = u0 + (small ? 0.12 : 0.3);
      const at = (u: number, o: number): [number, number] => { const [x, y] = way(u); return [x, y + o * amp]; };
      const marks = [{ u: lead, o: 0 }, ...launches.map((_, i) => ({ u: lead + (C_TURN - lead) * (ALONG[i] ?? (i + 0.75) / (L + 0.5)), o: (i % 2 ? 1 : -1) * deep[i] })), { u: C_TURN, o: 0 }];
      const pts = [{ u: u0, o: 0 }, { u: (u0 + lead) / 2, o: 0 }, marks[0]];
      for (let i = 0; i < marks.length - 1; i++) {
        const p = marks[i], n = marks[i + 1];
        for (const [f, g, k] of HANDS[i % HANDS.length]) pts.push({ u: p.u + (n.u - p.u) * f, o: p.o + (n.o - p.o) * g + k });
        pts.push(n);
      }
      const tail = C_TURN + (bw * 0.5) / step;
      pts.push({ u: (C_TURN + tail) / 2, o: 0 }, { u: tail, o: 0 });
      // (the tail level, off the turn: not on up the curve)
      const xy = pts.map(({ u, o }) => (u > C_TURN ? [way(u)[0], way(C_TURN)[1]] as [number, number] : at(u, o)));
      cline.setAttribute('d', curve(xy));
      clen = cline.getTotalLength();
      cline.style.strokeDasharray = `${clen} ${clen}`;
      // the stops: the launches, then the turn; and how far along the line each is (the first length past it)
      const where = [...marks.slice(1)];
      let s = 0;
      cpts = where.map(({ u, o }) => at(u, o));
      cats = cpts.map(([x], i) => {
        while (s < clen && cline.getPointAtLength(s).x < x - 0.5) s += 2;
        // (the last launch's to the left of it, off the steep climb after it)
        stops[i].dataset.side = i === where.length - 1 ? 'end' : i === where.length - 2 ? 'below' : 'left'; // (then, the user: the third, 'Launching products…', below the arc, left-aligned) // (2026-12-18, the user: overlapping, too much empty space: every line up and left of its dot, in the open space over the curve)
        const d = drops[i], y = cpts[i][1];
        for (const [k, v] of [['x1', x], ['x2', x], ['y1', y + 7], ['y2', base - 4]] as const) d.setAttribute(k, v.toFixed(1));
        return Math.min(s, clen) / clen;
      });
    };

    /* the boards' places, from the pin's middle top (x from the middle, y from the top), measured when the window
       or the fonts change: the first board at its full size (a), its place among the six (b), and the frame round them */
    type Plan = { tw: number; th: number; gap: number; cols: number; w: number; h: number; top: number; say: number; k: number; pw: number; ph: number; slot: (n: number) => [number, number]; cap: number; capY: number; pc: number; way: ((u: number) => [number, number]) | null; reel: { gap: number; y: number; k: number } | null; fw: number; fh: number; ftop: number; yy: number; row?: Row };
    // the row: how far it goes (px) and over how many screens; each launch's middle from the first board's, and its half width
    type Row = { W: number; go: number; run: number; at: number[]; half: number[] };
    const measure = (): Plan => {
      const H = window.innerHeight, W = document.documentElement.clientWidth, small = W <= 760;
      const card = deck[0].node, ratio = card.offsetWidth / card.offsetHeight, cols = small ? 3 : 4, rows = CELLS / cols;
      const head = Math.max(small ? 64 : 70, H * 0.105), foot = H - Math.max(72, H * 0.1); // clear of the wordmark and the tabs
      // a: the line, the frame under it
      // (/exp/cd-12: wider apart, room for the stray frames between them)
      const gap = small ? 12 : Math.round(W * 0.026), pad = small ? 14 : Math.round(W * 0.03);
      const aTop = head + last.offsetHeight + H * 0.045;
      const tw = Math.min((W * (small ? 0.92 : 0.9) - 2 * pad - (cols - 1) * gap) / cols, ((foot - aTop - 2 * pad - (rows - 1) * gap) / rows) * ratio), th = tw / ratio;
      const w = cols * tw + (cols - 1) * gap + 2 * pad, h = rows * th + (rows - 1) * gap + 2 * pad;
      // (the frame's pad and gaps as shares of it, for the details drawn round it: Cd14Deco)
      for (const [k, v] of [['--dpx', (pad / w) * 100], ['--dpy', (pad / h) * 100], ['--dgx', (gap / w) * 100], ['--dgy', (gap / h) * 100]] as const) el.style.setProperty(k, `${v.toFixed(3)}%`);
      /* (/exp/cd-13, 2026-12-19, the user: the two months' board centred on the screen) the words and the board under them
         moved down together till they sit in the screen's middle (never higher than before, clear of the wordmark) */
      const mid = Math.max(0, (H - (aTop + h - head)) / 2 - head);
      // b: the words, the bigger frame, three by two (two by three on phones), a line over each board
      const pc = small ? 2 : 3, pr = 6 / pc, fs = small ? 8 : Math.min(16, Math.max(11, (11 * W) / 1280)), cap = fs * (small ? 5 : 3.5), pg = small ? 12 : W * 0.026, vg = small ? 6 : H * 0.02, fp = small ? 12 : W * 0.026;
      const bTop = head + after.offsetHeight + H * 0.04;
      const pw = Math.min((W * (small ? 0.94 : 0.9) - 2 * fp - (pc - 1) * pg) / pc, ((foot - bTop - 1.7 * fp - (pr - 1) * vg) / pr - cap) * (w / h)), ph = (pw * h) / w;
      // (a board's insides by its width, 1em a hundredth of it: cd10-stack.css)
      const em = (pwAt: number) => { for (const [k, v] of [['--pp', `${((pad / w) * 100).toFixed(3)}em`], ['--pg', `${((gap / w) * 100).toFixed(3)}em`], ['--cap', `${pwAt.toFixed(1)}px`]]) el.style.setProperty(k, v); el.style.setProperty('--cols', String(cols)); };
      if (mode.current === 'reel') {
        // the last board's place: whole, under the words, its own line of months over it
        const top = bTop + (small ? 30 : H * 0.045), k = Math.min(1, (foot - top) / h);
        em(0);
        el.style.setProperty('--fade', `${bTop.toFixed(1)}px`);
        return { tw, th, gap, cols, w, h, top: aTop + mid, say: head + mid + last.offsetHeight / 2, k: 1, pw: w, ph: h, slot: () => [0, 0], way: null, reel: { gap: H * 0.2, y: top + (h * k) / 2, k }, cap: 1, capY: 0, pc, fw: 0, fh: 0, ftop: bTop, yy: head + after.offsetHeight / 2 };
      }
      if (mode.current === 'growth') {
        // the plot: its foot the months, its right side the height; a board's middle by its place along (u, 0 to 6)
        const fw = W * (small ? 0.9 : 0.92), base = foot - (small ? 14 : H * 0.03), lift = small ? 10 : H * 0.03, cap = small ? 13 : fs * 3.2;
        const bw = Math.min(fw * (small ? 0.175 : 0.13), H * 0.13 * (w / h)), bh = (bw * h) / w;
        const yb = base - lift - bh / 2, in0 = -fw / 2 + fw * 0.012 + bw / 2, step = (fw - 2 * (fw * 0.012 + bw / 2)) / 6, p = small ? 1 : CLIMB;
        // the one before the last clear of the words' foot; the last, past their side, as high as that takes it
        const under = bTop + cap + bh / 2, beside = after.offsetWidth / 2 < in0 + 6 * step - bw / 2 - 12;
        const yt = beside ? Math.max(head + cap + bh / 2, yb - (yb - under) / (5 / 6) ** p) : under;
        const way = (u: number): [number, number] => [in0 + step * u, yb - (yb - yt) * (u / 6) ** p];
        const ftop = yt - bh / 2 - cap - (small ? 0 : H * 0.02);
        lay(way, bw, step, base, H, small);
        em(cap);
        return { tw, th, gap, cols, w, h, top: aTop + mid, say: head + mid + last.offsetHeight / 2, k: bw / w, pw: bw, ph: bh, slot: way, way, reel: null, cap: (fs * 0.84) / parseFloat(getComputedStyle(last).fontSize), capY: cap / 2, pc, fw, fh: base - ftop, ftop, yy: head + after.offsetHeight / 2 };
      }
      if (mode.current === 'launches') {
        const hh = small ? 34 : Math.max(38, H * 0.046), sayH = Math.max(...rowSays.map((n) => n.offsetHeight)), top = head + sayH + H * (small ? 0.012 : 0.02);
        const room = H - Math.max(small ? 58 : 62, H * 0.082) - top - hh, rg = small ? 28 : W * 0.075;
        // a board as big as the room under the words lets it be (a phone's: five rows of tiles, LaunchBoard)
        // (2026-12-26, the user: smaller, the same as the months' grid) as tall as that grid's tiles, in their place, the words where its words were
        const grid = h - 2 * pad, ws = items.map((n) => (small ? Math.min(W * 0.88, (room - 31) / 1.6875) : Math.min(W * 0.84, (grid * 1280) / Number(n.dataset.h))));
        const tall = Math.max(...items.map((n, i) => (small ? ws[i] * 1.6875 + 31 : (ws[i] * Number(n.dataset.h)) / 1280)));
        items.forEach((n, i) => n.style.setProperty('--w', `${ws[i].toFixed(1)}px`));
        rowEl.style.setProperty('--rg', `${rg.toFixed(1)}px`); rowEl.style.setProperty('--rh', `${hh.toFixed(1)}px`);
        rowEl.style.top = `${(small ? top + Math.max(0, (room - tall) / 2) : aTop + mid + pad + (grid - tall) / 2 - hh).toFixed(1)}px`;
        saysBox.style.top = `${(small ? head : head + mid + last.offsetHeight / 2).toFixed(1)}px`; // (wider screens: each line centred on it, cd15-row.css)
        const at: number[] = [], half = ws.map((v) => v / 2);
        ws.forEach((v, i) => at.push(i ? at[i - 1] + half[i - 1] + rg + v / 2 : w / 2 + rg + v / 2));
        em(cap);
        const go = at[at.length - 1];
        return { tw, th, gap, cols, w, h, top: aTop + mid, say: head + mid + last.offsetHeight / 2, k: 1, pw: w, ph: h, slot: () => [0, 0], way: null, reel: null, cap: 1, capY: 0, pc, fw: 0, fh: 0, ftop: bTop, yy: 0, row: { W, go, run: go / H + RAMP, at, half } };
      }
      const fw = pc * pw + (pc - 1) * pg + 2 * fp, fh = pr * (ph + cap) + (pr - 1) * vg + 1.7 * fp;
      const slot = (n: number): [number, number] => [-fw / 2 + fp + (n % pc) * (pw + pg) + pw / 2, bTop + fp * 0.7 + Math.floor(n / pc) * (ph + cap + vg) + cap + ph / 2];
      em(cap);
      return { tw, th, gap, cols, w, h, top: aTop + mid, say: head + mid + last.offsetHeight / 2, k: pw / w, pw, ph, slot, cap: fs / parseFloat(getComputedStyle(last).fontSize), capY: cap / 2, pc, way: null, reel: null, fw, fh, ftop: bTop, yy: head + after.offsetHeight / 2 };
    };
    // the reel: where it is set off, where the first board rests, and the room under it; how far it has played, and which way
    const trig = end + DEAL + SETOFF, rest = end + DEAL + SETOFF / 2, full = trig + RUNWAY;
    let played = 0, going: -1 | 0 | 1 = 0, stirred = 0, seenAt = 0;
// landed, what is left of the flick that set it off is dropped; a new push (harder than that was dying away, or a
    // wheel's notches still turning) lets go at once, as does a pause
    let landed = 0, push = false, lastD = 0;
    const onWheel = (e: WheelEvent) => {
      const t = performance.now(), a = Math.abs(e.deltaY);
      if (landed && (a > lastD * 1.5 + 4 || (a >= 100 && a === lastD && t - landed > 250))) push = true;
      stirred = t; lastD = a;
      if (e.cancelable) e.preventDefault();
    };
    // (the site's smooth scroll, Lenis, goes on toward a place of its own: told of every move, and stopped while it plays)
    type LenisLike = { scrollTo: (t: number, o: object) => void; resize: () => void; stop: () => void; start: () => void };
    const lenis = () => (window as unknown as { __lenis?: LenisLike }).__lenis;
    const put = (v: number) => {
      const y = el.getBoundingClientRect().top + window.scrollY + v * window.innerHeight, l = lenis();
      if (!l) return window.scrollTo(0, y);
      l.resize();
      l.scrollTo(y, { immediate: true, force: true });
    };
    const play = (way: -1 | 0 | 1) => {
      if (way && !going) lenis()?.stop();
      if (!way && going) lenis()?.start();
      going = way; landed = 0; push = false;
      window.removeEventListener('wheel', onWheel);
      if (way) window.addEventListener('wheel', onWheel, { passive: false });
    };
    const run = (v: number) => { total = v; el.style.setProperty('--run', String(v)); };
    const size = () => {
      const boards = mode.current !== 'ring';
      if (mode.current === 'launches') { plan = measure(); run(end + DEAL + REST + CAND + plan.row!.run + ROW_STAY); } else run(mode.current === 'reel' ? (total === trig ? trig : full) : end + DEAL + (boards ? REST + CAND + SMALL + STAY2 : STAY));
      cur = -1; // (where the reel is, by where the page is)
      el.dataset.end = mode.current;
      plan = boards ? measure() : null; laid = false;
      kick();
    };

    /* the dark: asked for by where the deck is, changed at the glitch's turn. The glitch can't play while another
       does, or before the set is up: asked again then; far from the deck there is nothing to show, at once */
    const html = document.documentElement;
    let want = false, dark = false, playing = false, far = true, retry = 0, quiet: (() => void) | null = null;
    const turn = () => {
      playing = false;
      if (dark !== want) {
        dark = want;
        html.toggleAttribute('data-cd10-dark', dark);
        if (!dark) { quiet?.(); quiet = null; }
        kick(); // (its static: the frame loop, while the deck is on the screen)
      }
    };
    const ask = () => {
      window.clearTimeout(retry);
      if (want === dark || playing) return;
      if (far) return turn();
      const d = { apply: () => { turn(); ask(); }, played: false, short: true };
      playing = true;
      // /exp/cd-12 (2026-12-16, the user): through a strong burst of the set's snow (Cd12Calm), not the torn strips
      window.dispatchEvent(new CustomEvent('cd12-snow', { detail: d }));
      if (!d.played) { playing = false; retry = window.setTimeout(ask, 120); }
    };

    let raf = 0, cur = -1, then = 0, was = 0, smear = 0;
    let candT = 0; // (/exp/cd-13) the candid shots' clock, 0 to 1 (CAND)
    // (/exp/cd-13) the immersive card: its index, the zoom now (0 to 1), its tween, the film let go, the pointer
    const IMM = cards.findIndex((c) => c.immerse);
    let imm = 0, filmGo = false;
    let pmx = 0, pmy = 0, smx = 0, smy = 0;
    const fineP = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const onPtr = (e: PointerEvent) => { pmx = (e.clientX / window.innerWidth) * 2 - 1; pmy = (e.clientY / window.innerHeight) * 2 - 1; };
    if (fineP && IMM >= 0) window.addEventListener('pointermove', onPtr, { passive: true });
    const blur = el.querySelector('#cd10-smear feGaussianBlur')!, fade = el.querySelector<HTMLElement>('.cd10-fade')!;
    // a line's words risen in (cd.css [data-reveal]), or put back
    const rise = (n: HTMLElement | null, on: boolean) => n?.toggleAttribute('data-in', on);
    // (only what changed is written: a style write, even of the same value, costs the page a style pass)
    const shown = new WeakMap<HTMLElement, string>();
    const show = (n: HTMLElement, o: number) => {
      const v = o.toFixed(3);
      if (shown.get(n) === v) return;
      shown.set(n, v);
      if (n === frame1 && outlines && root.current?.dataset.deco !== 'mission') html.toggleAttribute('data-cd10-board', o > 0.02 && !frame1.hasAttribute('data-small')); // (Cd14DecoScreen gives way to the board's own)
      n.style.opacity = v; n.style.visibility = o > 0 ? 'visible' : 'hidden';
    };

    /* the launches built ahead of the row, while the deck's last cards are up: one at a time, when the browser has nothing to do */
    let ahead = false, alive = true;
    const idleDo = (fn: () => void) => (typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 300));
    const buildAhead = (k = 0) => {
      if (!alive || k >= items.length) return;
      items[k].dataset.near = ''; items[k].dispatchEvent(new Event('cd15-near'));
      window.setTimeout(() => idleDo(() => {
        items[k].querySelectorAll('img').forEach((n) => { n.loading = 'eager'; });
        buildAhead(k + 1);
      }), 350);
    };
    // the row where the scroll has it: two layers moved, the first board and the row
    const moveRow = (rx: number, W: number) => {
      const row = plan!.row!;
      boardEl.style.transform = rx > 0 ? `translate3d(${(-rx).toFixed(2)}px, 0, 0)` : '';
      rowEl.style.transform = `translate3d(${(W / 2 + row.at[0] - row.half[0] - rx).toFixed(2)}px, 0, 0)`;
      let a = -1;
      row.at.forEach((v, i) => { const prev = i ? row.at[i - 1] : 0; if (rx > prev) a = i - 1 + (rx - prev) / (v - prev); });
      const up = rx > 0 ? SAY_FROM.filter((v) => a >= v).length - 1 : -1;
      show(saysBox, up >= 0 ? 1 : 0);
      rowSays.forEach((n, i) => { if ((i === up) !== n.hasAttribute('data-on')) n.toggleAttribute('data-on', i === up); });
      show(last, 1 - smooth(clamp(rx / (row.at[0] * 0.42))));
      show(rule, smooth(clamp(rx / (row.at[0] * 0.5))));
      ruleLine.style.transform = `scaleX(${(rx / row.go).toFixed(4)})`;
      if ((rx > row.go * 0.985) !== rule.hasAttribute('data-end-on')) rule.toggleAttribute('data-end-on', rx > row.go * 0.985);
    };
    const ruleLine = rule.querySelector<HTMLElement>('i')!;

    const frame = (now: number) => {
      raf = 0;
      if (laid && plan?.row && !still && !going && !gliding && inRowNow()) {
        // (/exp/cd-15: well in the row: nothing measured, nothing else drawn)
        const H = window.innerHeight, W = plan.row.W, c = (scrollAt() - rowSpan.a) / H + rowAt, x = clamp(rowWay(c - rowAt, plan.row.run) * H, 0, plan.row.go);
        if (wasPassed === x > plan.w / 2 + W / 2 + 30) { cur = c; then = 0; moveRow(x, W); return; }
      }
      const r = el.getBoundingClientRect(), H = window.innerHeight, W = document.documentElement.clientWidth;
      if (plan?.row) { rowSpan.a = r.top + scrollAt() + rowAt * H; rowSpan.b = r.bottom + scrollAt() - H; }
      const come = (H - r.top) / H, off = r.bottom <= 0 || r.top >= H;
      far = come < -0.5 || r.bottom < -H / 2;
      const w = come > (want ? DARK_OUT : DARK_IN);
      if (w !== want) { want = w; ask(); } else if (far) ask();
      // (/exp/cd-13: the deck is quiet all through, Cd12Calm: no static drawn under it, a whole window's pixels 30 times a second for 4%)
      if (dark && !still && !QUIET_DECK && off !== !quiet) { quiet?.(); quiet = off ? null : startStatic(hiss.current!, el); }
      if (r.bottom < -H || r.top > H * 2) { cur = -1; return; }
      const to = clamp(-r.top / H, 0, total), dt = Math.min(64, then ? now - then : 16.7);
      const real = Math.min(300, then ? now - then : 16.7); // (the reel by the clock, however slow the frames)
      then = now;
      const fresh = cur < 0;
      // (gliding card to card: the glide is eased already, the deck goes with it, nothing trailing)
      // (/exp/cd-15: in the row, no chase of its own: the page's scroll is smoothed already, a second one on it dragged behind)
      const own = plan?.row ? clamp((to - rowAt + 0.25) / 0.25) : 0;
      cur = cur < 0 || still || gliding || own === 1 ? to : cur + (to - cur) * mix(1 - Math.pow(1 - EASE, dt / 16.7), 1, own);
      if (Math.abs(to - cur) < 0.0005) cur = to;
      const goal = to;
      if (plan?.row && !ahead && cur > at[N - 3]) { ahead = true; buildAhead(); }
      const rowX = plan?.row ? clamp(rowWay(cur - rowAt, plan.row.run) * H, 0, plan.row.go) : 0;
      if (rowX > 0 && laid && wasPassed === rowX > plan!.w / 2 + W / 2 + 30 && !going) {
        // (the deck's own frame left out: nothing in it changes now)
        moveRow(rowX, W);
        if (cur !== to && !raf) raf = requestAnimationFrame(frame); else then = 0;
        return;
      }

      if (mode.current === 'reel') {
        const held = r.bottom >= H - 1; // the screen still pinned
        if (Math.abs(to - seenAt) > 0.002) stirred = now;
        seenAt = to;
        if (fresh || still) {
          // come to from elsewhere: as it stands there
          if (going) play(0);
          played = to >= trig - 0.02 ? 1 : 0;
          if (!played) { if (total !== full) run(full); } else if (held && total !== trig) { run(trig); put(trig); }
        } else if (!going) {
          if (!played && to >= trig && cur >= end + DEAL - 0.02) play(1);
          else if (played && to < total - 0.03) { run(full); play(-1); }
        }
        // a hard flick: kept on the screen
        if (!fresh && !still && held && (going || !played) && to > full - 0.5) put(trig + 0.1);
        if (going) {
          played = clamp(played + (going > 0 ? real / PLAY : -real / BACKW));
          cur = trig; // (the board all dealt, wherever the page has run to)
          if (played === (going > 0 ? 1 : 0)) landed ||= now;
          const calm = landed > 0 && (push || now - stirred > CALM || now - landed > 1000);
          if (calm && going > 0) {
            play(0);
            if (held) { run(trig); put(trig); }
          } else if (calm) {
            play(0); put(rest); cur = rest;
          }
        }
      } else if (going) play(0);

      // which card, and how far the next is over it
      let i = N - 1;
      while (i > 0 && cur < at[i] - MOVE) i--;
      // (i: the card coming in, or at rest)
      const p0 = i === 0 ? 0 : i - 1 + clamp((cur - (at[i] - MOVE)) / MOVE);
      const P = still ? Math.round(p0) : p0;
      let z = clamp((cur - end) / DEAL);
      if (still) z = Math.round(z);
      el.toggleAttribute('data-dealt', z > 0);

      // (/exp/cd-13) the immersive card: its zoom and its push drawn from the (smoothed) scroll in its rest
      if (IMM >= 0 && !still) {
        const ic = deck[IMM], u = z > 0 ? -1 : (cur - at[IMM]) / hold[IMM];
        imm = u <= 0 || u >= 1 ? 0 : smoother(clamp(u / IMM_IN)) * smoother(clamp((1 - u) / IMM_IN));
        const push = IMM_PUSH * smooth(clamp((u - IMM_IN * 0.5) / (1 - IMM_IN)));
        if (imm > 0.02 && !filmGo) { filmGo = true; if (ic.on && ic.reel) ic.reel.play().catch(() => {}); }
        smx += (pmx - smx) * 0.08; smy += (pmy - smy) * 0.08;
        if (ic.reel) ic.reel.style.transform = imm > 0 ? `translate3d(${(smx * 1.6 * imm).toFixed(3)}%, ${(smy * 1.6 * imm).toFixed(3)}%, 0) scale(${(1 + (0.05 + push) * imm).toFixed(4)})` : '';
        // while it is up, every frame the pointer's drift is still catching up
        if (!raf && imm > 0 && fineP && (Math.abs(pmx - smx) > 0.0005 || Math.abs(pmy - smy) > 0.0005)) raf = requestAnimationFrame(frame);
      }

      const cw = deck[0].node.offsetWidth, ch = deck[0].node.offsetHeight, cy = deck[0].node.offsetTop; // the card's middle, as the stylesheet has it (--mid)
      const ring = W <= 760 ? RING_SMALL : RING, b1 = plan;
      // the boards getting small: the first one's way down to its place (m), its middle and its size now
      const row = b1?.row, rx = rowX; // (/exp/cd-15) how far the row has come (px)
      const passed = !!row && rx > b1!.w / 2 + W / 2 + 30; // the first board gone by
      let q2 = row ? 0 : b1?.reel ? played : b1 ? clamp((cur - end - DEAL - REST - CAND) / SMALL) : 0;
      if (still) q2 = Math.round(q2);
      // (/exp/cd-14-dark-outlines: where the deck is, for the Mission look's countdown, process and notes: Cd14Mission)
      if (outlines) (window as unknown as { __cd10m?: object }).__cd10m = { p: P, n: N, cur, end, z, q2, imm, t: now };
      const m = smoother(clamp(q2 / ONE)), K = b1?.reel ? mix(1, b1.reel.k, smooth(clamp(q2 / 0.35))) : b1 ? b1.k ** m : 1; // an even zoom, so many times a step
      const along = b1 && b1.k < 1 ? (1 - K) / (1 - b1.k) : 0; // (its middle by the size, so it goes straight about one point)
      // the reel: how many boards have gone by, a board and its line (tall), and where the one gone to stands
      const tall = b1?.reel ? (b1.h + b1.reel.gap) * K : 0;
      const gone12 = b1?.reel ? MONTHS_ALL.length * smoother(q2) : 0;
      const stand = b1?.reel ? mix(b1.top + b1.h / 2, b1.reel.y, smooth(clamp(q2 / 0.35))) : 0;
      const [bx, by] = b1?.reel ? [0, stand - gone12 * tall] : b1 ? [b1.slot(0)[0] * along, mix(b1.top + b1.h / 2, b1.slot(0)[1], along)] : [0, 0];
      const size = b1 ? (b1.tw / cw) * K : (ring.w * W) / cw;
      const cells = b1 ? cellsOf() : null;
      const cell = (i: number): [number, number] => {
        const r = Math.floor(i / b1!.cols), c = r % 2 ? b1!.cols - 1 - (i % b1!.cols) : i % b1!.cols, rows = CELLS / b1!.cols;
        return [bx + (c - (b1!.cols - 1) / 2) * (b1!.tw + b1!.gap) * K, by + (r - (rows - 1) / 2) * (b1!.th + b1!.gap) * K - cy];
      };
      const slot = (n: number): [number, number] => {
        if (b1 && !b1.reel) { const st = stepOf(n % 12); return st < 0 ? [bx, by - cy] : cell(st); }
        if (b1) {
          const c = n % b1.cols, r = Math.floor(n / b1.cols), rows = 12 / b1.cols, [jx, jy] = b1.reel ? [0, 0] : JIT[n % 12];
          return [bx + ((c - (b1.cols - 1) / 2) * (b1.tw + b1.gap) + jx * b1.tw) * K, by + ((r - (rows - 1) / 2) * (b1.th + b1.gap) + jy * b1.th) * K - cy];
        }
        const [x, y] = ring.at[n % ring.at.length]; return [((x - 50) / 100) * W, (y / 100) * H - cy];
      };
      const draw = smooth(clamp(z / 0.4)); // the deck drawing back to the middle

      // (/exp/cd-13) the candid shots (CAND): how far on (fl), and each board's turn or the grid's slide
      const onBoard = !!b1 && !b1.reel && z >= 1;
      const sliding = candWay.current === 'slide';
      const candGoal = CAND > 0 && onBoard && cur - end - DEAL - REST > CAND_AT ? 1 : 0, candDur = sliding ? SLIDE_MS : FLIP_MS + FLIP_SPREAD;
      if (still || fresh) candT = candGoal;
      else if (candT !== candGoal) candT = candGoal > candT ? Math.min(1, candT + real / candDur) : Math.max(0, candT - real / candDur);
      const fl = candT, candMoving = candT !== candGoal;
      const span = onBoard ? b1!.cols * (b1!.tw + b1!.gap) * K : 0, sdx = sliding ? span * smoother(fl) : 0; // (2026-12-19, the user: left to right)
      const fw = b1 ? b1.w * K : 0, hw = b1 ? (b1.tw * K) / 2 : 0;
      // a board's turn (deg), along the story's order (flip)
      const turnOf = (n: number) => (sliding || fl <= 0 ? 0 : 180 * smooth(clamp((fl * candDur - (FLIP_SPREAD * Math.max(0, stepOf(n % 12))) / (CELLS - 1)) / FLIP_MS)));
      // (slide; 2026-12-19, the user: nothing outside the box) shown while any of it is in the frame, the boards going out
      // past its right edge, the shots coming in past its left; what is outside it covered by the two strips (.cd13-cover)
      // in the page's dark, not clipped (a clip blanks the long page in Chrome)
      // (a hair inside the frame's edge, and gone for good once slid: a board ending right at the edge stayed shown)
      const outO = (x: number) => (sliding && fl > 0 ? (fl < 1 && x - hw < bx + fw / 2 - 2 ? 1 : 0) : 1);
      const inO = (x: number) => (fl >= 1 || x + hw > bx - fw / 2 + 2 ? 1 : 0);
      const covering = onBoard && sliding && fl > 0 && fl < 1;
      covers.forEach((n, i) => {
        if (covering) { const e = W / 2 + bx + (i ? fw / 2 : -fw / 2); n.style.left = i ? `${e.toFixed(1)}px` : '0px'; n.style.width = `${(i ? W - e : e).toFixed(1)}px`; }
        show(n, covering ? 1 : 0);
      });
      // (in the board's own units, after its scale, so the turn's depth is a board's and no more)
      const persp = `perspective(${Math.round(cw * DEPTH)}px)`;

      // the cards dealt so far: the one under them is the top of the deck then, at its full strength
      const gone = clamp((z - 0.14) / 0.065, 0, N - 1);
      const pf = Math.min(N - 1, Math.max(0, Math.floor(P))), hs = (i: number) => (shot(deck[Math.min(N - 1, i)]) ? 1 : 0);
      const sideAmt = el.hasAttribute('data-peek-side') ? mix(hs(pf), hs(pf + 1), smooth(clamp(P - pf))) : 0;
      deck.forEach((c, k) => {
        const d = z > 0 ? Math.min(0, k - (P - gone)) : k - P;
        let x = 0, y = 0, s = 1, veil = 0, o = 1;
        if (d > 0) y = Math.min(d, 1.05) * (H - cy + ch / 2 + 12);
        else {
          const b = Math.min(-d, DEEP + 1);
          s = 1 - BACK * b;
          y = -(ch * (1 - s)) / 2 - EDGE * b; // its top edge EDGE higher a step
          veil = clamp(b * 0.2);
          o = clamp(DEEP + 1 - b);
        }
        // side: the deck smaller and to the left while the card in front has a shot beside it (eased between cards),
        // back to the middle as the deck draws back
        const sd = sideAmt * (1 - draw);
        if (sd) { s *= mix(1, SIDE_K, sd); x -= SIDE_X * cw * sd; }
        if (z > 0) {
          const g = mix(1, 0.5, draw), t = smooth(clamp((z - 0.14 - (N - 1 - k) * 0.065) / 0.22));
          const [tx, ty] = slot(before.length + k);
          x = mix(x, tx, t); y = mix(y * g + (H * 0.5 - cy) * draw, ty, t); s = mix(s * g, size, t);
          veil *= 1 - t;
        }
        // (/exp/cd-13) the immersive card up to the whole screen, its middle to the screen's, its corners square
        if (k === IMM && imm > 0) {
          const fill = Math.max(W / cw, H / ch) * 1.01;
          x = mix(x, 0, imm); y = mix(y, H * 0.5 - cy, imm); s = mix(s, fill, imm);
        }
        if (k === IMM) {
          const zi = imm > 0 && d >= -0.001 ? '30' : String(k + 1);
          if (c.node.style.zIndex !== zi) c.node.style.zIndex = zi;
        }
        const tilt = z > 0 && b1 && !b1.reel ? JIT[(before.length + k) % 12][2] * smooth(clamp((z - 0.14 - (N - 1 - k) * 0.065) / 0.22)) : 0;
        // (/exp/cd-13) turned over to its shot, or slid away with the grid (CAND)
        const ry = onBoard ? turnOf(before.length + k) : 0;
        if (onBoard && sdx) { x += sdx; o *= outO(x); }
        c.node.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})${tilt ? ` rotate(${tilt.toFixed(2)}deg)` : ''}${ry ? ` ${persp} rotateY(${ry.toFixed(2)}deg)` : ''}`;
        if (ry >= 90 || passed) o = 0;
        // gone up into their places, the cards no longer lie on one another: the dealt ones over the deck
        c.node.style.visibility = o > 0 && d <= 1 ? 'visible' : 'hidden';
        c.node.style.opacity = o.toFixed(3);
        if (c.peek && shot(c)) {
          // the shots ride with the card, the front one only (the rest hidden, nothing to draw); out only while it
          // rests there, alone
          // side (2026-12-18, the user: the shots stack and come with their cards, nothing fading in): each shot a
          // twin of its card, carried by the same transform, stepped back and shaded with it, while the deck is a deck
          const sideNow = el.hasAttribute('data-peek-side');
          const front = sideNow ? z === 0 && o > 0 && d <= 1 : z === 0 && Math.abs(d) < 0.6 && o > 0;
          /* (side: its own transform, not its card's: centred a fixed distance to the right of the deck, stepped back and
             made smaller round its own middle, as the cards are round theirs, so the shots stack as the cards do) */
          const tf = sideNow ? `translate(-50%, -50%) translate3d(${(x + (cw * 0.526 + ch * 0.375) * mix(1, SIDE_K, sd)).toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})` : c.node.style.transform;
          if (front && c.peek.style.transform !== tf) c.peek.style.transform = tf;
          if (sideNow) { c.peek.style.opacity = o.toFixed(3); c.peek.style.setProperty('--veil', veil.toFixed(3)); }
          else if (c.peek.style.opacity) { c.peek.style.opacity = ''; c.peek.style.removeProperty('--veil'); }
          const vis = front ? 'visible' : 'hidden';
          if (c.peek.style.visibility !== vis) c.peek.style.visibility = vis;
          const out = sideNow ? front : (c.hover || el.hasAttribute('data-peek-shown')) && z === 0 && Math.abs(d) < 0.04;
          if (out !== c.peek.hasAttribute('data-out')) c.peek.toggleAttribute('data-out', out);
        } else if (c.peek && c.peek.style.visibility !== 'hidden') { c.peek.style.visibility = 'hidden'; c.peek.removeAttribute('data-out'); } // (a side-all shot, in another way)
        c.veil.style.opacity = veil.toFixed(3);
        // the card showing (or coming in), and all of them on the board: what moves in it moves, its film plays
        const on = passed || (b1?.reel && by < -b1.h) ? false : z > 0 ? z > 0.9 || Math.abs(d) < 0.98 : Math.abs(d) < 0.98 && r.top < H;
        if (on !== c.on) {
          c.on = on;
          c.node.toggleAttribute('data-now', on);
          if (c.reel && !still) { if (on && (k !== IMM || filmGo)) c.reel.play().catch(() => { /* refused: the still stays */ }); else c.reel.pause(); }
        }
        // the rejects laid down as their card comes, crossed as it gets there
        c.reject?.dispatchEvent(new CustomEvent('cd9-strip', { detail: { c: Math.max(d, k === 0 ? r.top / H : d), s: 1 } }));
        if (c.film) {
          const f = clamp((cur - at[k]) / hold[k]);
          c.film.style.setProperty('--s', f.toFixed(4));
          const pc = `${String(Math.round(f * 100)).padStart(3, '0')}%`;
          if (c.time && c.time.textContent !== pc) c.time.textContent = pc;
        }
      });
      const up = r.top < H * 0.4; // the first line waits for its screen
      says.forEach((n, k) => {
        const off = Math.abs(k - P), o = clamp(1 - (off - 0.08) / 0.22) * clamp(1 - z / 0.06) * (k === IMM ? 1 - imm : 1); // (cd-13: gone while its card is up)
        show(n, o);
        rise(n.querySelector('[data-reveal]'), o > 0 && up);
      });
      unders.forEach((n) => show(n, clamp(1 - (Math.abs(Number(n.dataset.k) - P) - 0.04) / 0.16) * clamp(1 - z / 0.06)));
      firsts.forEach((n, k) => {
        // (the last of them the launch, the boards' only, after the cards)
        const extra = k === before.length;
        if (extra && !b1) return show(n, 0);
        if (b1 && !b1.reel && stepOf(extra ? 11 : k) < 0) return show(n, 0); // (not on the board)
        const t = 1 - (1 - clamp((z - 0.72 - k * 0.055) / 0.1)) ** 3, [x0, y] = slot(extra ? 11 : k);
        const tilt = b1 && !b1.reel ? JIT[extra ? 11 : k][2] : 0;
        // (/exp/cd-13) turned over to its shot, or slid away with the grid (CAND)
        const ry = onBoard ? turnOf(extra ? 11 : k) : 0, x = x0 + (onBoard ? sdx : 0);
        n.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(size * mix(0.84, 1, t)).toFixed(4)}) rotate(${tilt}deg)${ry ? ` ${persp} rotateY(${ry.toFixed(2)}deg)` : ''}`;
        show(n, ry >= 90 || passed ? 0 : t * outO(x));
      });
      // (/exp/cd-13) the shots: each in its board's place, turned from its back to its face (flip), or in the grid coming
      // in one full step behind (slide); carried by the zoom out after as the boards would have been
      cands.forEach((n, k) => {
        if (!onBoard || fl <= 0 || passed) return show(n, 0);
        const [x0, y] = slot(k), tilt = JIT[k][2];
        let x = x0, ry = 0, o = 1;
        if (sliding) { x = x0 - span + sdx; o = inO(x); }
        else { const a = turnOf(k); ry = a - 180; o = a >= 90 ? 1 : 0; }
        n.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${size.toFixed(4)}) rotate(${tilt}deg)${ry ? ` ${persp} rotateY(${ry.toFixed(2)}deg)` : ''}`;
        show(n, o);
      });
      // the cards' lines in their bands, once all are down; gone as the board gets small (cd10-stack.css)
      el.toggleAttribute('data-laid', !!b1 && !b1.reel && z >= 0.97 && m < 0.12);
      // the arrows in the gaps, from step to step, drawn once all are down; gone as the board gets small
      arrows.forEach((n, i) => {
        if (!b1 || b1.reel || !cells || passed) return show(n, 0);
        // (/exp/cd-13: gone as the grid starts to slide away, CAND)
        const o = clamp((z - 0.9 - i * 0.004) / 0.05) * (1 - clamp(m * 4)) * (sliding ? 1 - smooth(clamp(fl / 0.25)) : 1);
        if (o === 0) return show(n, 0);
        const a = ARROWS[i], [x0, y0] = cell(a), [x1, y1] = cell(a + 1);
        // along the row, either way, or down at its end
        const turn = Math.abs(y1 - y0) > 1 ? 90 : x1 < x0 ? 180 : 0;
        const aw = b1.gap * K * 0.32;
        n.style.width = `${aw.toFixed(1)}px`; n.style.height = `${(aw * 0.6).toFixed(1)}px`; // (its head in proportion)
        n.style.transform = `translate(-50%, -50%) translate3d(${((x0 + x1) / 2).toFixed(1)}px, ${((y0 + y1) / 2).toFixed(1)}px, 0) rotate(${turn}deg)`;
        show(n, o);
        if ((o > 0.5) !== n.hasAttribute('data-on')) n.toggleAttribute('data-on', o > 0.5);
      });
      show(last, clamp((z - 0.86) / 0.05));
      rise(last.querySelector('[data-reveal]'), z >= 0.9);
      if (!b1) last.style.transform = '';
      else if (b1.reel) {
        const box = (n: HTMLElement, x: number, y: number, w: number, h: number) => { n.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px, 0)`; n.style.width = `${w.toFixed(1)}px`; n.style.height = `${h.toFixed(1)}px`; };
        // the line goes up with its board, and gives its place to the words
        last.style.transform = `translate3d(0, ${(b1.say + by - b1.top - b1.h / 2 - H / 2).toFixed(1)}px, 0)`;
        if (q2 > 0) show(last, 1 - smooth(clamp((q2 - 0.06) / 0.1)));
        const pw = b1.w * K, ph = b1.h * K;
        box(frame1, 0, by, pw, ph);
        show(frame1, smooth(clamp((z - 0.5) / 0.2)));
        // the line down the column, behind the boards: out of the first as it rests, then all the way down
        const from = by + ph / 2, down = smooth(clamp((cur - end - DEAL) / (SETOFF / 2)));
        const to = Math.min(H + 10, by + MONTHS_ALL.length * tall), top = Math.max(-10, from);
        box(frame2, 0, (top + top + (to - top) * down) / 2, 1, Math.max(0, (to - top) * down));
        show(frame2, z >= 1 && to > top ? 1 : 0);
        // how fast it goes by, px a frame: smeared up and down by it, sharp as it slows
        const fast = (cur === goal && !going) || still || fresh ? 0 : Math.min(16, Math.round((Math.abs(by - was) / real) * 16.7 * 0.11));
        if (fast !== smear) { smear = fast; blur.setAttribute('stdDeviation', `0 ${fast}`); }
        panels.forEach((n, k) => {
          const y = by + (k + 1) * tall, seen = z >= 1 && y + ph / 2 > 0 && y - ph / 2 - 40 < H;
          show(n, seen ? 1 : 0);
          if (!seen) { n.removeAttribute('data-there'); n.style.filter = ''; return; }
          n.style.width = `${pw.toFixed(1)}px`; n.style.height = `${ph.toFixed(1)}px`; n.style.fontSize = `${(pw / 100).toFixed(3)}px`;
          n.style.transform = `translate(-50%, -50%) translate3d(0, ${y.toFixed(1)}px, 0)`;
          n.style.filter = fast > 1 ? 'url(#cd10-smear)' : '';
          n.style.setProperty('--lit', '1');
          n.toggleAttribute('data-there', y - ph / 2 < H * 0.85);
        });
        after.style.transform = `translate3d(0, ${(b1.yy - H / 2).toFixed(1)}px, 0)`;
        show(after, clamp((q2 - 0.15) / 0.05));
        show(fade, smooth(clamp((q2 - 0.06) / 0.12)));
        rise(after.querySelector('[data-reveal]'), q2 >= 0.17);
      } else {
        // the line, over its board, as small as the others' by the end
        const sy = mix(b1.say, b1.slot(0)[1] - b1.ph / 2 - b1.capY, along);
        last.style.transform = `translate3d(${bx.toFixed(1)}px, ${(sy - H / 2).toFixed(1)}px, 0) scale(${mix(1, b1.cap, along).toFixed(4)})`;
        if (b1.way && W <= 1000) { last.style.opacity = (1 - clamp((m - 0.2) / 0.3)).toFixed(3); frame1.style.setProperty('--far', clamp((m - 0.75) / 0.25).toFixed(3)); }
        // a frame by its middle and its size, so its line stays a hairline
        const box = (n: HTMLElement, x: number, y: number, w: number, h: number) => { n.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px, 0)`; n.style.width = `${w.toFixed(1)}px`; n.style.height = `${h.toFixed(1)}px`; };
        box(frame1, bx, by, b1.w * K, b1.h * K);
        show(frame1, passed ? 0 : smooth(clamp((z - 0.5) / 0.2)));
        if (row) {
          show(rowEl, z >= 1 ? 1 : 0); // (shown before it moves, so its first drawing isn't in its first frames)
          if (z >= 1) moveRow(rx, W); else { boardEl.style.transform = ''; show(saysBox, 0); show(rule, 0); }
          laid = z >= 1 && cur >= rowAt - REST * 0.5; wasPassed = passed;
        }
        // (/exp/cd-14-dark-outlines: the board's own details only while it is full size; small, the screen's again)
        if (outlines) { const sm = K < 0.9; frame1.toggleAttribute('data-small', sm); html.toggleAttribute('data-cd10-board', !sm && +(frame1.style.opacity || 0) > 0.02); }
        // the bigger frame, drawn in from past the screen's edges by the same zoom
        const f = K / b1.k, [sx, sy0] = b1.slot(0);
        box(frame2, bx - sx * f, by + (b1.ftop + b1.fh / 2 - sy0) * f, b1.fw * f, b1.fh * f);
        show(frame2, q2 > 0 ? clamp(m * 3) : 0);
        /* the next two months: all of them behind the first board from the start, the same size, a few of their
           foot edges showing as it rests; then out from behind it, each riding behind the one before it in its row,
           or over it in its column, till its own turn. All in the board's own space, so the one zoom carries them */
        const many = LABELS[mode.current].length;
        const out = Array.from({ length: many }, (_, k) => smoother(clamp((q2 - NEXT0 - (k * NEXT) / (many - 1)) / EACH)));
        const pc = b1.pc, [ux, uy] = b1.slot(pc + 1), peek = smooth(clamp((cur - end - DEAL) / REST)) * (1 - smooth(clamp(q2 / 0.2)));
        panels.forEach((n, k) => {
          const c = (k + 1) % pc, r = Math.floor((k + 1) / pc), e = out[k];
          let x = 0, y = 0;
          if (b1.way) {
            // up the curve with the ones before it, then on
            for (let a = 0; a <= k; a++) x += out[a];
            [x, y] = b1.way(x);
            x = (x - sx) / (ux - sx); y = (y - sy0) / (uy - sy0);
          } else {
          for (let a = 1; a <= c; a++) x += out[a - 1];
          for (let a = 1; a <= r; a++) y += out[a * pc + c - 1];
          }
          const b = Math.min(k + 1, 3), s = (1 - 0.018 * b * peek) * mix(0.97, 1, e), pw = b1.w * K, ph = b1.h * K;
          n.style.width = `${pw.toFixed(1)}px`; n.style.height = `${ph.toFixed(1)}px`; n.style.fontSize = `${(pw / 100).toFixed(3)}px`;
          n.style.transform = `translate(-50%, -50%) translate3d(${(bx + x * (ux - sx) * f).toFixed(1)}px, ${(by + y * (uy - sy0) * f + peek * (b * 8 + (ph * 0.018 * b) / 2 + ph * 0.015)).toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
          n.style.filter = '';
          n.style.setProperty('--lit', mix(0.3, 1, e).toFixed(3));
          n.toggleAttribute('data-there', e > 0.86);
          show(n, z >= 1 && k < many ? 1 : 0);
        });
        // the axes: the months drawn as the furthest board goes along them, the height at the end
        if (b1.way) {
          const go = out.reduce((a, e) => a + e, 0) / many, edge = (b1.pw / 2 + b1.fw * 0.012) / b1.fw;
          frame2.style.setProperty('--ax', (clamp(m * 2) * (2 * edge + (1 - 2 * edge) * go)).toFixed(4));
          frame2.style.setProperty('--ay', smoother(clamp((q2 - 0.6) / 0.32)).toFixed(4));
          frame2.toggleAttribute('data-end-on', q2 > 0.88);
          // /exp/cd-12: the line up the curve, carried by the same zoom, drawn as the boards would have climbed
          const lp = still ? Math.round(go) : go, at = (x: number, y: number) => [bx + (x - sx) * f, by + (y - sy0) * f];
          climb.setAttribute('transform', `translate(${bx.toFixed(1)} ${by.toFixed(1)}) scale(${f.toFixed(4)}) translate(${(-sx).toFixed(1)} ${(-sy0).toFixed(1)})`);
          cline.style.strokeDashoffset = (clen * (1 - lp)).toFixed(1);
          show(climb.ownerSVGElement as unknown as HTMLElement, z >= 1 && lp > 0 ? 1 : 0);
          stops.forEach((n, i) => {
            const [x, y] = at(...cpts[i]), on = z >= 1 && lp > 0 && lp >= cats[i] - 0.002;
            n.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
            n.toggleAttribute('data-on', on);
            drops[i]?.toggleAttribute('data-on', on);
          });
        }
        after.style.transform = `translate3d(0, ${(b1.yy - H / 2).toFixed(1)}px, 0)`;
        show(after, clamp((q2 - 0.36) / 0.05));
        rise(after.querySelector('[data-reveal]'), q2 >= 0.38);
      }
      was = by;
      if ((cur !== to || going || candMoving) && !raf) raf = requestAnimationFrame(frame); // (/exp/cd-13: once a frame, never twice: the immersive zoom asks too)
      else then = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    // a card hovered: its shots peek out (a mouse only; a finger has no hover)
    const hovers = deck.filter((c) => c.peek && !c.fill).map((c) => {
      const on = (e: PointerEvent) => { if (e.pointerType === 'mouse') { c.hover = e.type === 'pointerenter'; kick(); } };
      c.node.addEventListener('pointerenter', on); c.node.addEventListener('pointerleave', on);
      return () => { c.node.removeEventListener('pointerenter', on); c.node.removeEventListener('pointerleave', on); };
    });
    /* (2026-12-18, the user) one card a gesture: a wheel's push or a short swipe glides to the next card, nothing
       left in between; the wheel's leftover momentum dropped (as Cd3Stage's stops). A card rests where it has just
       come in (`arr`); its rest, the stretch of scroll where nothing moves (to `out`), is jumped, never glided: the
       glide is the card's own move and nothing else (gliding across the still part read as snappy, then lag). Past
       the last card the deal scrolls freely; above the first, the page */
    type Glider = { scrollTo: (t: number, o: object) => void };
    // (too snappy, the user) eased in and out, Material's standard curve (0.4, 0, 0.2, 1), about a second
    const bez = (x1: number, y1: number, x2: number, y2: number) => {
      const f = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
      return (x: number) => { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (f(x1, x2, m) < x) lo = m; else hi = m; } return f(y1, y2, (lo + hi) / 2); };
    };
    // (/exp/cd-13, 2026-12-19, the user: each card came slow and laggy) quicker, 0.72s, and a softer start and a long settle (0.45, 0, 0.1, 1); it was 1.1s on (0.4, 0, 0.2, 1)
    const NEAR = 3, GLIDE = 0.72, IDLE = 140, glideEase = bez(0.45, 0, 0.1, 1);
    // (measured on a wheel, a touch, a resize, never on every scroll: a layout read a frame stutters)
    let arr: number[] = [], out: number[] = [];
    const measure0 = () => {
      const t = el.getBoundingClientRect().top + window.scrollY, H = window.innerHeight;
      arr = at.map((v) => Math.round(t + v * H)); out = at.map((v, k) => Math.round(t + (v + hold[k]) * H));
    };
    measure0();
    let gliding = 0, gseq = 0, gate = false, gateAt = 0, wheelAt = 0, wheelD = 0, lastY = window.scrollY, dir = 1, touching = false, idle = 0;
    const lenisG = () => (window as unknown as { __lenis?: Glider }).__lenis;
    const jump = (y: number) => { const l = lenisG(); if (l) l.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); lastY = y; };
    const glide = (to: number, then?: number) => {
      const id = (gliding = ++gseq), from = window.scrollY, l = lenisG();
      const done = () => { if (id !== gliding) return; if (then !== undefined) jump(then); gliding = 0; lastY = window.scrollY; gateAt = performance.now(); };
      gate = true; gateAt = Infinity;
      const duration = still ? 0 : GLIDE * Math.max(0.8, Math.min(1.2, Math.abs(to - from) / window.innerHeight / MOVE));
      window.setTimeout(() => { if (id === gliding) done(); }, duration * 1000 + 400);
      if (l && duration) { l.scrollTo(to, { duration, easing: glideEase, lock: true, force: true, onComplete: done }); return; }
      if (!duration) { window.scrollTo(0, to); done(); return; }
      const t0 = performance.now();
      const tick = (now: number) => {
        if (id !== gliding) return;
        const t = clamp((now - t0) / (duration * 1000));
        window.scrollTo(0, from + (to - from) * glideEase(t));
        if (t < 1) requestAnimationFrame(tick); else done();
      };
      requestAnimationFrame(tick);
    };
    // the card the page is at (-1: above the cards; N: past them, in the deal)
    const which = (y: number) => {
      if (y < arr[0] - NEAR) return -1;
      if (y > out[N - 1] + NEAR) return N;
      let i = 0;
      while (i < N - 1 && y >= arr[i + 1] - NEAR) i++;
      return i;
    };
    // one card on (d 1) or back (-1); false: past the cards' ends, the page's own scroll goes on
    const go = (d: number, dry = false) => {
      const y = scrollAt(), i = which(y);
      if (i < 0 || i >= N) return false;
      // (/exp/cd-13) the immersive card: inside its rest the page's own smooth scroll, no gesture taken
      if (i === IMM && !still && ((d > 0 && y < out[i] - NEAR) || (d < 0 && y > arr[i] + NEAR && y <= out[i] + NEAR))) return false;
      // (back to the immersive card from the next: to its last stop, down at its place, not to its first)
      if (d < 0 && i === IMM + 1 && IMM >= 0 && !still && y <= out[i] + NEAR) { if (!dry) { if (y > arr[i]) jump(arr[i]); glide(out[IMM]); } return true; }
      if (d > 0) {
        if (i === N - 1) { if (!dry && y < out[i] - NEAR) jump(out[i]); return false; }
        if (!dry) { if (y < out[i]) jump(out[i]); glide(arr[i + 1]); }
        return true;
      }
      if (y > out[i] + NEAR) { if (!dry) glide(out[i], arr[i]); return true; } // part way out of it: back
      if (i === 0) { if (!dry && y > arr[0] + NEAR) jump(arr[0]); return false; }
      if (!dry) { if (y > arr[i]) jump(arr[i]); glide(out[i - 1], arr[i - 1]); }
      return true;
    };
    const onCardWheel = (e: WheelEvent) => {
      if (going || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || document.documentElement.hasAttribute('data-cd9-aha')) return; // (not under the 'aha' x-ray, Cd9Aha)
      const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      const now = e.timeStamp, gap = now - wheelAt, a = Math.abs(e.deltaY);
      // a new gesture: after a pause in the wheel, or a push harder than the dying momentum (only once landed)
      const fresh = gap > 160 || (!gliding && a > wheelD * 1.5 + 4);
      wheelAt = now; wheelD = a;
      if (gliding) { eat(); return; }
      if (fresh) measure0();
      const d = Math.sign(e.deltaY);
      if (gate && !fresh) { eat(); return; } // the last glide's leftover momentum: never carried on
      gate = false;
      if (!go(d, true)) { go(d); return; }
      eat(); go(d);
    };
    // left part way between two cards any other way (keys, the scrollbar): finished the way it was going
    const settle = () => {
      if (gliding || touching || going) return;
      const y = scrollAt(), i = which(y);
      if (i < 0 || i >= N || y <= out[i] + NEAR) return; // at a card (its still part): rested
      if (dir > 0 && i < N - 1) glide(arr[i + 1]); else glide(out[i], arr[i]);
    };
    const onCardScroll = () => {
      const y = scrollAt();
      if (y !== lastY) dir = y > lastY ? 1 : -1;
      if (!gliding && performance.now() - wheelAt < 1500) {
        // the page's own scroll carried in over the first card from above, or up over the last from the deal: it rests there
        if (lastY < arr[0] - NEAR && y > arr[0] + NEAR) glide(arr[0]);
        else if (lastY > out[N - 1] + NEAR && y < out[N - 1] - NEAR) glide(out[N - 1], arr[N - 1]);
      }
      lastY = y;
      window.clearTimeout(idle); idle = window.setTimeout(settle, IDLE);
    };
    /* a finger: inside the cards the swipe is the page's own no more (no momentum to carry it past one): a short
       swipe either way, once it has gone 8px, glides one card on at once */
    let ty = 0, swiped = false;
    const onCardTouch = (e: TouchEvent) => {
      touching = e.touches.length > 0;
      if (e.type === 'touchstart') { ty = e.touches[0]?.clientY ?? 0; swiped = false; if (!gliding) measure0(); return; }
      if (!touching) { window.clearTimeout(idle); idle = window.setTimeout(settle, IDLE); }
    };
    const onCardMove = (e: TouchEvent) => {
      if (going || e.touches.length !== 1) return;
      const dy = ty - e.touches[0].clientY;
      if (swiped || gliding) { if (e.cancelable) e.preventDefault(); return; }
      if (!go(Math.sign(dy) || 1, true)) return; // past the cards' ends: the page's own scroll
      if (e.cancelable) e.preventDefault();
      if (Math.abs(dy) < 8) return;
      swiped = true;
      go(Math.sign(dy));
    };
    window.addEventListener('wheel', onCardWheel, { passive: false, capture: true });
    window.addEventListener('scroll', onCardScroll, { passive: true });
    window.addEventListener('touchstart', onCardTouch, { passive: true });
    window.addEventListener('touchmove', onCardMove, { passive: false });
    window.addEventListener('touchend', onCardTouch, { passive: true });
    window.addEventListener('touchcancel', onCardTouch, { passive: true });
    window.addEventListener('resize', measure0);
    /* (/exp/cd-15) the row goes sideways, so a sideways push moves it too, by as much and as smoothly as the wheel; a finger
       holds it and lets it go on to the next launch, or the one before */
    type Smooth = Glider & { targetScroll: number };
    const top0 = () => scrollAt() + el.getBoundingClientRect().top + rowAt * window.innerHeight; // where the row sets off (px)
    const inRow = () => { const b = el.getBoundingClientRect(); return !!plan?.row && cur > rowAt - REST * 0.6 && b.bottom >= window.innerHeight - 1; };
    const stopsOf = () => { const H = window.innerHeight; return [0, ...plan!.row!.at.map((v) => rowBack(v / H, plan!.row!.run) * H)]; };
    const rest0 = (y: number, duration: number) => {
      const l = lenisG();
      if (l) l.scrollTo(y, { duration, easing: (t: number) => 1 - (1 - t) ** 4, force: true }); else window.scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' });
    };
    const onSide = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !inRow()) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const l = lenisG() as Smooth | undefined;
      if (l) l.scrollTo(l.targetScroll + e.deltaX, { lerp: 0.1, force: true }); else window.scrollTo(0, scrollAt() + e.deltaX);
    };
    // the first board's scenes and films held while it moves, on again once it is still (cd-3/turn.ts)
    const holdBoard = (on: boolean) => {
      if (on === boardEl.hasAttribute('data-hold')) return;
      boardEl.toggleAttribute('data-hold', on);
      boardEl.dispatchEvent(new Event('turn'));
      if (!still) deck.forEach((c) => { if (c.reel && c.on) { if (on) c.reel.pause(); else c.reel.play().catch(() => {}); } });
    };
    // come to rest near a launch: on to it
    let halt = 0;
    const onStill = () => {
      (window as unknown as { __cd15moving?: boolean }).__cd15moving = false;
      window.dispatchEvent(new Event('cd15-still'));
      holdBoard(false);
      if (touching || still || !inRow()) return;
      const now = scrollAt() - top0(), stops = stopsOf(), i = stops.reduce((b, v, k) => (Math.abs(v - now) < Math.abs(stops[b] - now) ? k : b), 0), off = Math.abs(stops[i] - now);
      if (i > 0 && off > 2 && off < (stops[i] - stops[i - 1]) * NEAR_STOP) rest0(top0() + stops[i], 0.9);
    };
    const off0 = () => scrollAt() > top0() + (plan!.row!.run + 2) * window.innerHeight;
    const onRow = () => {
      if (!plan?.row || cur < rowAt - 0.02 || off0()) return;
      if (!wasPassed) holdBoard(true);
      (window as unknown as { __cd15moving?: boolean }).__cd15moving = true;
      window.clearTimeout(halt); halt = window.setTimeout(onStill, STILL);
    };
    let sx = 0, sy = 0, sideways: boolean | null = null, from = 0, lastX = 0, lastT = 0, speed = 0;
    const onSwipe = (e: TouchEvent) => {
      const f = e.changedTouches[0], dx = sx - f.clientX, dy = sy - f.clientY;
      if (e.type === 'touchstart') { sx = lastX = f.clientX; sy = f.clientY; sideways = null; from = scrollAt(); lastT = e.timeStamp; speed = 0; return; }
      if (e.type === 'touchmove') {
        if (sideways === null && Math.hypot(dx, dy) > 8) sideways = Math.abs(dx) > Math.abs(dy) && inRow();
        if (!sideways) return;
        if (e.cancelable) e.preventDefault();
        speed = mix(speed, (lastX - f.clientX) / Math.max(1, e.timeStamp - lastT), 0.6); lastX = f.clientX; lastT = e.timeStamp;
        const l = lenisG(); if (l) l.scrollTo(from + dx, { immediate: true, force: true }); else window.scrollTo(0, from + dx);
        return;
      }
      if (!sideways || !plan?.row) return;
      // let go: on the way it was going, if it was moved or flicked enough; else back
      const y0 = top0(), stops = stopsOf(), start = from - y0;
      const k = stops.reduce((b, v, i) => (Math.abs(v - start) < Math.abs(stops[b] - start) ? i : b), 0);
      const step = Math.abs(speed) > 0.25 ? Math.sign(speed) : Math.abs(dx) > window.innerWidth * 0.3 ? Math.sign(dx) : 0;
      rest0(y0 + stops[clamp(k + step, 0, stops.length - 1)], 0.7);
    };
    window.addEventListener('wheel', onSide, { passive: false, capture: true });
    window.addEventListener('scroll', onRow, { passive: true });
    window.addEventListener('touchstart', onSwipe, { passive: true });
    window.addEventListener('touchmove', onSwipe, { passive: false });
    window.addEventListener('touchend', onSwipe, { passive: true });
    const unsnap = () => {
      window.removeEventListener('wheel', onSide, { capture: true });
      window.removeEventListener('scroll', onRow); window.clearTimeout(halt);
      window.removeEventListener('touchstart', onSwipe);
      window.removeEventListener('touchmove', onSwipe);
      window.removeEventListener('touchend', onSwipe);
      window.removeEventListener('resize', measure0);
      gliding = 0; window.clearTimeout(idle);
      window.removeEventListener('wheel', onCardWheel, { capture: true });
      window.removeEventListener('scroll', onCardScroll);
      window.removeEventListener('touchstart', onCardTouch);
      window.removeEventListener('touchmove', onCardMove);
      window.removeEventListener('touchend', onCardTouch);
      window.removeEventListener('touchcancel', onCardTouch);
    };
    // the tabs: back to where the deck starts to be dealt, the transition seen from its start
    const replay = () => requestAnimationFrame(() => { put(end + (still ? DEAL : 0.05)); cur = -1; kick(); });
    size();
    document.fonts.ready.then(() => { if (alive) size(); });
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', size);
    window.addEventListener('cd10-end', size);
    window.addEventListener('cd10-replay', replay);
    return () => { unsnap(); rowSpan.a = Infinity; rowSpan.b = -Infinity; hovers.forEach((off) => off()); alive = false; play(0); want = dark = false; window.clearTimeout(retry); quiet?.(); html.removeAttribute('data-cd10-board'); html.removeAttribute('data-cd10-dark'); cancelAnimationFrame(raf); window.removeEventListener('pointermove', onPtr); window.removeEventListener('scroll', kick); window.removeEventListener('resize', size); window.removeEventListener('cd10-end', size); window.removeEventListener('cd10-replay', replay); };
    // the cards are written in the page, the same for good
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
    <section className="cd10" ref={root} aria-label={label} data-deco={deco}>
      <div className="cd10-pin" data-reveal-own="">
        {/* (/exp/cd-15) the first board, all of it: one layer, for the row's way out */}
        <div className="cd15-board">
        {cards.map((c, k) => (
          <div key={k} className="cd10-part">
            <div className="cd10-say">{c.say}</div>
            {!PEEKS[k] && SIDE_FILL[k] && <div className="cd12-peek" data-fill="" style={{ zIndex: k + 1 } as CSSProperties} aria-hidden="true"><img src={`/assets/cd12/candid/${SIDE_FILL[k]}.webp`} alt="" loading="lazy" draggable={false} /></div>}
            {PEEKS[k] && <div className="cd12-peek" style={{ zIndex: k + 1, '--ly': PEEK_AT[k][0], '--lr': `${PEEK_AT[k][1]}deg`, '--ry': PEEK_AT[k][2], '--rr': `${PEEK_AT[k][3]}deg`, '--ls': PEEK_AT[k][4], '--rs': PEEK_AT[k][5] } as CSSProperties} aria-hidden="true">{PEEKS[k].map((src) => <img key={src} src={src} alt="" loading="lazy" draggable={false} />)}</div>}
            <div className="cd10-card" style={{ zIndex: k + 1 } as CSSProperties}>{c.node}<i className="cd10-veil" />{TEXTS[k] && <p className="cd12-band" aria-hidden="true">{TEXTS[k].split('*').map((w, j) => (j % 2 ? <span key={j}>{w}</span> : w))}</p>}</div>
            {c.under && <div className="cd10-under" data-k={k}>{c.under}</div>}
          </div>
        ))}
        <i className="cd10-frame" aria-hidden="true"><span>Months 1–2</span>{deco !== 'none' && deco !== 'mission' && <Cd14Deco look={deco} />}</i>
        <i className="cd10-frame2" aria-hidden="true"><span>02 Months</span><span>24 Months</span></i>
        {ARROWS.map((a) => <svg key={a} className="cd12-arw" viewBox="0 0 20 12" aria-hidden="true"><path d="M1 6H18.5M14 2.5L18.5 6L14 9.5" pathLength={1} /></svg>)}
        {before.map((b, k) => <div key={k} className="cd10-first" aria-hidden="true">{b}</div>)}
        <div className="cd10-first" aria-hidden="true">{launch}<p className="cd12-band" aria-hidden="true">The Wispr Flow <span>launch</span></p></div>
        {/* (/exp/cd-13) the boards' candid shots, by the board's index (CANDID) */}
        <i className="cd13-cover" aria-hidden="true" /><i className="cd13-cover" aria-hidden="true" />
        {CAND > 0 && CANDID.map((c) => <div key={c[0]} className="cd13-cand" aria-hidden="true"><img src={`/assets/cd12/candid/${c[0]}.webp`} alt="" loading="lazy" draggable={false} style={crop(c)} /></div>)}
        <div className="cd10-words">{words}</div>
        </div>
        <Cd15Row points={points} />
        {/* /exp/cd-12: the two years' line up the curve, its launches on it (no stand-in boards) */}
        <svg className="cd12-climb" aria-hidden="true"><g>
          {Array.from({ length: launches.length + 1 }, (_, i) => <line key={i} className="cd12-climb-drop" />)}
          <path className="cd12-climb-line" />
        </g></svg>
        <ol className="cd12-climb-stops" aria-label="The two years">
          {launches.map((l) => (
            <li key={l.text} className="cd12-climb-stop is-line"><i /><p>{l.text}
              {l.faces && <span className="cd12-faces">{l.faces.map((src) => <img key={src} src={src} alt="" loading="lazy" draggable={false} />)}</span>}
              {l.logos && <span className="cd12-logos">{l.logos.map(([src, name]) => <img key={src} src={src} alt={name} loading="lazy" draggable={false} />)}</span>}
            </p></li>
          ))}
          <li className="cd12-climb-stop is-line is-turn"><i /><p>{turn.text}</p></li>
        </ol>
        {/* (/exp/cd-14, 2026-12-22) the boards and the reel's two months after the first (Cd10Months, stand-ins), as cd-10's */}
        {/* (always there, as the deck finds them once when it mounts, before the tabs read ?end=; hidden for Growth and Ring in cd10-stack.css) */}
        {MONTHS_ALL.map((t, k) => <div key={t} className="cd10-panel" style={{ zIndex: -1 - k }} aria-hidden="true"><p>{LABELS[ending][k] ?? t}</p><Cd10Months n={k + 1} of={LABELS[ending].length || MONTHS_ALL.length} /></div>)}
        <i className="cd10-fade" aria-hidden="true" />
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><filter id="cd10-smear" x="0" y="-10%" width="100%" height="120%"><feGaussianBlur stdDeviation="0 0" /></filter></svg>
        <div className="cd10-years" aria-hidden={ending === 'ring' || undefined}>{years ?? (ending === 'boards' || ending === 'reel' ? yearsLine : null)}</div>
        <canvas className="cd10-hiss" ref={hiss} aria-hidden="true" />
      </div>
      {body && deco !== 'none' && deco !== 'mission' && createPortal(<Cd14DecoScreen look={deco} />, body)}
      {body && deco === 'mission' && createPortal(<Cd14Mission />, body)}
    </section>
    {ending === 'ring' && timeline}
    </>
  );
}

/* The cards' own pictures (2026-12-12, the user: the grey cards didn't look good): each card filled edge to edge
   with a place of its own, from our real footage (public/assets/cd, public/assets/launches). Their films play only
   while their card shows (the frame loop above). */
/* eslint-disable @next/next/no-img-element */
const CD = '/assets/cd/', LF = '/assets/launches/';

// the rejects' desk: a cutting mat under them (cd10-stack.css)
export const Desk = ({ children }: { children: ReactNode }) => <div className="cd10-desk">{children}</div>;
// the laptop in a room: a set of ours, out of focus, the laptop standing on the card's foot
export const Room = ({ children, src = `${CD}fishaudio-set.jpg` }: { children: ReactNode; src?: string }) => <div className="cd10-room"><img src={src} alt="" loading="lazy" />{children}</div>;
// the storyboard's table
// (/exp/cd-14) marks its card .is-table (cd10-stack.css: in place of .cd10-card:has(> .cd10-table), which re-checked the card on every change in it)
export const Table = ({ children }: { children: ReactNode }) => <div className="cd10-table" ref={(n) => { n?.parentElement?.classList.add('is-table'); }}>{children}</div>;

// the ideas in the room: a wall of what came of them, four columns drifting past one another
/* (2026-12-18, the user: the launch films' stills off, their own pictures of the room in their place; the sketch,
   the moodboard, the Blender scene and the two shoots' rigs kept) three a column (cd10-stack.css's shapes by threes) */
const WALL = [
  ['idlabs-table-cards', 'fishaudio-rig', 'idlabs-keyboard'],
  ['idlabs-gimbal-walk', 'idlabs-sketch', 'idlabs-miniature'],
  ['idlabs-phone-piano', 'akai-bts', 'idlabs-sticky-path'],
  ['idlabs-moodboard', 'idlabs-football-pitch', 'idlabs-blender-scene'],
];
// cols: another launch's (whole paths), four columns of three (/exp/cd-14-launch-grids)
export function Wall({ cols = WALL.map((c) => c.map((n) => `${CD}${n}.jpg`)) }: { cols?: string[][] }) {
  return (
    <div className="cd10-wall" role="img" aria-label="A wall of stills from our launches and the rooms they were made in">
      {cols.map((col, c) => <div key={c}><div className="cd10-col">{[...col, ...col].map((n, k) => <img key={k} src={n} alt="" loading="lazy" />)}</div></div>)}
    </div>
  );
}

// a stretch of one of our clips, round and round (seconds: from, to); played and paused with its card
// webm: it has a .webm too (first; the mp4 for browsers that can't play it), and its still is a .webp (/exp/cd-14-launch-grids)
function Reel({ name, from, to, label, dir = CD, webm }: { name: string; from: number; to: number; label?: string; dir?: string; webm?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const near = useNear(ref); // (/exp/cd-14) its poster only near the screen, and nothing of the film till it is played (was preload metadata)
  const back = (v: HTMLVideoElement) => { if (v.currentTime < from - 0.1 || v.currentTime >= to) v.currentTime = from; };
  return (
    <video ref={ref} className="cd10-film" src={webm ? undefined : `${dir}${name}.mp4`} poster={near ? `${dir}${name}.${webm ? 'webp' : 'jpg'}` : undefined} muted loop playsInline preload="none" aria-label={label}
      onPlay={(e) => back(e.currentTarget)} onTimeUpdate={(e) => back(e.currentTarget)}>
      {webm && <><source src={`${dir}${name}.webm`} type="video/webm" /><source src={`${dir}${name}.mp4`} type="video/mp4" /></>}
    </video>
  );
}

// on set: the scene's own film (cd-12, 2026-12-15, the user: scene 3, shot 1; HDR to SDR, no sound), the whole 10s round
export const OnSet = () => <Reel name="scene3-shot1" dir="/assets/cd12/" from={0} to={10.04} label="On the Wispr Flow set: the Porsche on the white stage, the crew and the challengers round it" />;

// the Ads Library: forty frames from the launches, filling in one after another
const FRAMES = [
  ...['cartesia-fundraise-model-launch-2', 'matic-robots-launch-4', 'playerzero-3', 'fish-audio-seed-raise-2', 'wispr-flow-feature-release-2', 'gamma-100m-arr-announcement-3', 'pocket-fm-product-launch-1', 'polyai-product-demo-4',
    'matic-robots-launch-2', 'wispr-flow-feature-release-1', 'fish-audio-seed-raise-4', 'polyai-product-demo-2', 'playerzero-1', 'cartesia-fundraise-model-launch-4', 'matic-robots-design-documentary-1', 'pocket-fm-product-launch-4',
    'polyai-product-demo-3', 'matic-robots-launch-3', 'gamma-100m-arr-announcement-1', 'matic-robots-design-documentary-4', 'wispr-flow-feature-release-4', 'cartesia-fundraise-model-launch-3', 'pocket-fm-product-launch-3', 'matic-robots-launch-1',
    'fish-audio-seed-raise-1', 'matic-robots-design-documentary-2', 'wispr-flow-feature-release-3', 'polyai-product-demo-1', 'matic-robots-design-documentary-3'].map((f) => `frames/${f}`),
  'lovable-agent-launch', 'airwallex-growth-story', 'deel-growth-story', 'lindy', 'superblocks', 'lovable-fundraise', 'triple-whale', 'enterpret', 'freehand', 'anything', 'akai',
];
export function Ads() {
  return (
    <div className="cd10-ads" role="img" aria-label="Forty frames from our launches">
      {FRAMES.map((f, k) => <img key={f} src={`${LF}${f}.webp`} alt="" loading="lazy" style={{ '--k': (k * 17) % 40 } as CSSProperties} />)}
    </div>
  );
}

/* (/exp/cd-13, 2026-12-21, the user: the 2am card back to its version before the night picture) our cut in Resolve, the
   recording itself, three cues flagged on its timeline (as cd-12 before 2026-12-15, d1b3d55) */
const CUES: [string, number][] = [['0:03', 0.41], ['0:08', 0.57], ['0:22', 0.91]]; // where across the card
// film, cues: another launch's cut (/exp/cd-14-launch-grids)
export function EditCut({ film, cues = CUES }: { film?: { name: string; dir: string; to: number; webm?: boolean }; cues?: [string, number][] }) {
  return (
    <div className="cd10-edit" role="img" aria-label={`A launch film being cut, with three cues flagged: ${cues.map(([t]) => t).join(', ').replace(/, ([^,]*)$/, ' and $1')}`}>
      {/* (the stretch on the timeline; the rest goes to the grade and the sound) */}
      {film ? <Reel name={film.name} dir={film.dir} from={0} to={film.to} webm={film.webm} /> : <Reel name="idlabs-edit-cut" from={9.6} to={12.2} />}
      {cues.map(([t, x]) => <span key={t} className="cd10-cue" style={{ '--at': x } as CSSProperties}><b>{t}</b></span>)}
    </div>
  );
}
// the edit (/exp/cd-12, 2026-12-15, the user: their picture of the edit suite at night, our cut on its screen):
// the picture with its screen cut out (public/assets/cd12/edit-room.webp: the hand, the shoulder, the lamp,
// the note and the flower kept in front), and our clip in Resolve behind it, put into the screen's
// perspective (MAP: a 1600 x 1000 box onto the screen's four corners, in the picture's 2048 x 1152 pixels).
// The stage is the picture's size, scaled to the card.
export const MAP = 'matrix3d(0.43820679, 0.047893095, 0, 7.6255539e-05, -0.0010073855, 0.41568035, 0, 2.3633678e-06, 0, 0, 1, 0, 422, 297, 0, 1)';
export function Edit() {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current, card = el?.parentElement;
    if (!el || !card) return;
    // as a cover: the card filled (phones' cards are 4:3), the picture centred
    const fit = () => {
      const w = card.clientWidth, h = card.clientHeight, k = Math.max(w / 2048, h / 1152);
      el.style.setProperty('--s', String(k));
      el.style.left = `${((w - 2048 * k) / 2).toFixed(1)}px`;
      el.style.top = `${((h - 1152 * k) / 2).toFixed(1)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(card);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="cd12-edit" role="img" aria-label="Two of the team in the edit suite at night, one pointing at a launch film being cut on the screen">
      <div className="cd12-edit-stage" ref={stage}>
        {/* (2026-12-16, the user: the still picture as it was, its own screen, not our clip behind a cutout; the
            cutout version: edit-room.webp with <Reel name="idlabs-edit-cut" from={9.6} to={12.2} /> through MAP) */}
        <img src="/assets/cd12/edit-room-still.webp" alt="" loading="lazy" draggable={false} />
      </div>
    </div>
  );
}
