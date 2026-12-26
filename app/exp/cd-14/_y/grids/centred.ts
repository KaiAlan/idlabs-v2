import type { AdLibrary } from '../cd-3/Cd12Ads';
import type { Kind } from './data';

/* (2026-12-24, the user) two of our launches in two of the wireframes' layouts (Wireframes.tsx B and D), with their real shots.
   Boxes are x, y, w, h on a canvas 1280 wide and `h` high. Clockwise from the top left.
   (the user: crop the shots properly) nothing is cut through: a scene is laid out again for its box's shape (centred.css),
   `wide` of its own pixels across; one that is a fixed picture (the edit, the FigJam board) shows a whole part of itself,
   `wide` across from the point `from`. A photo or a clip fills its box round `at`, 0 (left, top) to 1 */
export type Box = [x: number, y: number, w: number, h: number];
export type Shot = { kind: Kind; box: Box; wide?: number; from?: [x: number, y: number]; at?: [x: number, y: number]; /** how it is laid out, where a scene has more than one way (centred.css) */ as?: 'tall'; /** (2026-12-26) picked by the user from /exp/cd-14-launch-library to stand here instead: the launch's board in Figma (FilmBoards.tsx), its ideas on stickies (Ideas.tsx), the first column of its ideas, its first whole board, the living room part of it (library/), the shared scene's laptop out of its room, a `photo`, a pencil `page` (a photo, all of it), its board over two of our pictures, or PlayerZero's six scenes (own/playerzero.tsx) */ pick?: 'scenes' | 'photo' | 'page' | 'trio' | 'laptop' | 'figma' | 'notes' | 'column' | 'whole' | 'room'; photo?: [file: string, alt: string]; /** what a phone shows for it, if not its kind: phones keep the shared stills */ phone?: Kind[] };
export type Centred = { name: string; slug: string; h: number; video: Box; words?: Box; shots: Shot[]; /** with the launch's own tiles (own/<slug>.tsx) in place of the shared scenes */ own?: true; /** the first picture of its strip of three, in place of the scene's */ top?: string; /** the ads its Ads Library opens on, in place of the scene's first ones */ ads?: AdLibrary['ads']; /** in its header, instead of the launch's `what` */ note?: string };

export const CENTRED: Centred[] = [
  // (the user: this for every launch, a Bento of its own) each launch's own five tiles, the boxes arranged differently in each
  {
    name: 'Bento, its own tiles', slug: 'lovable', own: true, h: 760, video: [320, 200, 640, 360], top: '/assets/cd14-grids/sm/lovable/own/x-board.webp', // (2026-12-26, the user: its idea map; the founder was in the grid too many times)
    shots: [
      { kind: 'line', box: [0, 0, 304, 376], wide: 608 },
      { kind: 'set', box: [320, 0, 304, 184] },
      { kind: 'call', box: [640, 0, 448, 184], wide: 1056, pick: 'figma', phone: ['call', 'mac'] }, // (2026-12-26, the user: the Figma file for the chart and the post)
      { kind: 'aha', box: [1104, 0, 176, 184], wide: 352 },
      { kind: 'jam', box: [976, 200, 304, 360], wide: 608 },
      { kind: 'day1', box: [1120, 576, 160, 184], pick: 'photo', photo: ['cd14-grids/sm/lovable/own/x-dinner', 'The Lovable team at dinner round one table'] }, // (2026-12-26, the user: for the $100 card)
      { kind: 'edit', box: [800, 576, 304, 184], wide: 520, from: [264, 233] },
      { kind: 'board', box: [320, 576, 464, 184], wide: 928 },
      { kind: 'wall', box: [160, 392, 144, 368], wide: 300 },
      { kind: 'ads', box: [0, 392, 144, 368], wide: 338, as: 'tall' },
    ],
  },
  {
    name: 'Bento, its own tiles', slug: 'akai', own: true, h: 760, video: [320, 200, 640, 360],
    shots: [
      { kind: 'ads', box: [0, 0, 416, 184], wide: 832 },
      { kind: 'line', box: [432, 0, 304, 184], wide: 608 },
      { kind: 'call', box: [752, 0, 256, 184], wide: 760, pick: 'notes' }, // (2026-12-26, the user: these two for the set drawn, then shot)
      { kind: 'call', box: [1024, 0, 256, 184], pick: 'whole', phone: [] },
      { kind: 'wall', box: [976, 200, 144, 360], wide: 300 },
      { kind: 'day1', box: [1136, 200, 144, 360], at: [0.2, 0.5] },
      { kind: 'edit', box: [1008, 576, 272, 184], wide: 465, from: [264, 233] },
      { kind: 'set', box: [752, 576, 240, 184], at: [0.45, 0.5] },
      { kind: 'mac', box: [432, 576, 304, 184], wide: 608 },
      { kind: 'jam', box: [0, 576, 416, 184], wide: 832 },
      { kind: 'board', box: [160, 200, 144, 360], wide: 288 },
      { kind: 'aha', box: [0, 200, 144, 360], wide: 288 },
    ],
  },
  {
    name: 'Bento, its own tiles', slug: 'matic', own: true, h: 760, video: [320, 200, 640, 360],
    shots: [
      { kind: 'edit', box: [0, 0, 464, 184], wide: 792, from: [264, 233] },
      { kind: 'call', box: [480, 0, 224, 184], pick: 'room' }, // (2026-12-26, the user: for the dog)
      { kind: 'ads', box: [720, 0, 560, 184], wide: 1200 },
      { kind: 'wall', box: [976, 200, 144, 232], wide: 300 },
      { kind: 'mac', box: [1136, 200, 144, 232], wide: 320, pick: 'column' }, // (the user: for WIRED's review)
      { kind: 'jam', box: [976, 448, 304, 312], pick: 'photo', photo: ['cd12/candid/cd-14', 'The creative director talking through the FigJam board, over a laptop'], at: [0.5, 0.05] }, // (2026-12-26, the user: for the ideas as a cleaning map)
      { kind: 'set', box: [720, 576, 240, 184], at: [0.45, 0.5] },
      { kind: 'line', box: [320, 576, 384, 184], wide: 768 },
      { kind: 'board', box: [0, 392, 304, 368], wide: 608, phone: ['board', 'aha'] }, // (the user: one tile of the sketches and “Follow me”, keeping the sketches)
      { kind: 'day1', box: [0, 200, 304, 176] },
    ],
  },
  {
    name: 'Bento, its own tiles', slug: 'fishaudio', own: true, h: 760, video: [320, 200, 640, 360],
    shots: [
      { kind: 'call', box: [0, 0, 304, 184], wide: 800 },
      { kind: 'line', box: [320, 0, 560, 184], wide: 1120 },
      { kind: 'set', box: [896, 0, 384, 184] },
      { kind: 'jam', box: [976, 200, 144, 360], wide: 288 },
      { kind: 'day1', box: [1136, 200, 144, 360], at: [0.68, 0.5] },
      { kind: 'mac', box: [992, 576, 288, 184], pick: 'laptop' }, // (2026-12-26, the user: for the “in real time” line)
      { kind: 'board', box: [800, 576, 176, 184], wide: 352 },
      { kind: 'edit', box: [576, 576, 208, 184], wide: 355, from: [264, 233] },
      { kind: 'ads', box: [0, 576, 560, 184], wide: 1200 },
      { kind: 'wall', box: [0, 200, 304, 360], pick: 'trio', phone: ['aha', 'wall'] }, // (2026-12-26, the user: the strip and the pizza call as one, the strip's pictures, none from the film)
    ],
  },
  {
    name: 'Bento, its own tiles', slug: 'pocketfm', own: true, h: 760, video: [320, 200, 640, 360],
    shots: [
      { kind: 'line', box: [0, 0, 304, 376], pick: 'page', photo: ['cd14-grids/pocketfm/storyboard/09', 'A pencil storyboard page: twelve times the posters this year, stacked beside a person'] }, // (2026-12-26, the user: for the screenplay)
      { kind: 'aha', box: [320, 0, 480, 184], pick: 'figma', phone: ['aha', 'edit'] }, // (2026-12-26, the user: the FigJam board for the 10 minutes line and the timeline's close-up)
      { kind: 'edit', box: [816, 0, 288, 184], wide: 930, from: [63, 0], phone: ['mac'] }, // (the user: the whole edit, for the boardroom)
      { kind: 'set', box: [1120, 0, 160, 184] },
      { kind: 'board', box: [976, 200, 144, 360], wide: 288 },
      { kind: 'wall', box: [1136, 200, 144, 360], wide: 300 },
      { kind: 'day1', box: [1104, 576, 176, 184], at: [0.3, 0.5] },
      { kind: 'call', box: [896, 576, 192, 184], wide: 384 },
      { kind: 'ads', box: [320, 576, 560, 184], wide: 1200 },
      { kind: 'jam', box: [0, 392, 304, 368], wide: 608 },
    ],
  },
  {
    name: 'Bento, its own tiles', slug: 'playerzero', own: true, h: 760, video: [320, 200, 640, 360],
    // (2026-12-26, the user: the ball and the table are in the grid already)
    ads: [
      { src: 'f-56', text: 'One graph. Code, tickets, logs.', head: 'Context graph', when: '27 Mar 2026', len: '0:18' },
      { src: 'f-77', text: 'The root cause, in minutes.', head: 'The fix', when: '28 Mar 2026', len: '0:14' },
    ],
    shots: [
      { kind: 'line', box: [0, 0, 560, 184], wide: 1120, pick: 'scenes' }, // (2026-12-26, the user: the board's six scenes for its people with signs)
      { kind: 'mac', box: [576, 0, 224, 184], wide: 448 },
      { kind: 'call', box: [1056, 0, 224, 184], wide: 448 },
      { kind: 'day1', box: [976, 200, 304, 176], pick: 'figma', wide: 1026, from: [0, 0] }, // (the user: for the day-one meeting)
      { kind: 'aha', box: [816, 0, 224, 184], wide: 760, pick: 'notes' }, // (the user: for the ping-pong line)
      { kind: 'wall', box: [1136, 392, 144, 368], wide: 300 },
      { kind: 'ads', box: [976, 392, 144, 368], wide: 338, as: 'tall' },
      { kind: 'set', box: [736, 576, 224, 184] },
      { kind: 'edit', box: [320, 576, 400, 184], wide: 683, from: [264, 233] },
      { kind: 'jam', box: [0, 448, 304, 312], wide: 608 },
      { kind: 'board', box: [0, 200, 304, 232], wide: 608 },
    ],
  },
  {
    name: 'Bento', note: 'Launch, Bento with the shared shots', slug: 'matic', h: 760, video: [320, 200, 640, 360],
    shots: [
      { kind: 'edit', box: [0, 0, 464, 184], wide: 792, from: [264, 233] },
      { kind: 'call', box: [480, 0, 224, 184], wide: 800 },
      { kind: 'ads', box: [720, 0, 560, 184], wide: 1200 },
      { kind: 'wall', box: [976, 200, 144, 232], wide: 300 },
      { kind: 'jam', box: [1136, 200, 144, 232], wide: 262, from: [158, 107] },
      { kind: 'mac', box: [976, 448, 304, 312], wide: 800 },
      { kind: 'set', box: [720, 576, 240, 184], at: [0.45, 0.5] },
      { kind: 'line', box: [320, 576, 384, 184], wide: 1056 },
      { kind: 'board', box: [160, 392, 144, 368], wide: 290 },
      { kind: 'aha', box: [0, 392, 144, 368] },
      { kind: 'day1', box: [0, 200, 304, 176] },
    ],
  },
  {
    name: 'Columns', note: 'Launch, Columns with the shared shots', slug: 'lovable', h: 760, video: [352, 218, 576, 324], words: [352, 60, 576, 142],
    shots: [
      { kind: 'line', box: [0, 0, 152, 280], wide: 300, as: 'tall' },
      { kind: 'call', box: [168, 60, 168, 340], wide: 480, as: 'tall' },
      { kind: 'ads', box: [944, 60, 168, 340], wide: 230, as: 'tall' },
      { kind: 'wall', box: [1128, 0, 152, 280], wide: 300 },
      { kind: 'mac', box: [1128, 296, 152, 170], wide: 800 },
      { kind: 'jam', box: [1128, 482, 152, 278], wide: 262, from: [158, 79] },
      { kind: 'aha', box: [944, 416, 168, 284] },
      { kind: 'edit', box: [352, 558, 576, 142], wide: 792, from: [264, 241] },
      { kind: 'board', box: [168, 416, 168, 284], wide: 320 },
      { kind: 'set', box: [0, 482, 152, 278], at: [0.36, 0.5] },
      { kind: 'day1', box: [0, 296, 152, 170], at: [0.84, 0.5] },
    ],
  },
];
