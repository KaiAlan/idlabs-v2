import type { AdLibrary } from '../../cd-3/Cd12Ads';
import type { Shot } from '../../cd-3/Cd9Board';
import type { MacStory } from '../../cd-3/Cd9Mac';
import type { Jam, Plan } from '../../cd-3/cd14-jam-data';
import type { Brief } from '../Kickoff';
import type { Line } from '../Timeline';
import sheets from '../sheets.json';

/* what goes in cd-14's own scenes for a launch. As on cd-14, the people on the boards, the cut ideas and the ads' cuts,
   dates and counts are made up; the kept ideas, the inspiration and the storyboard are from the launch's film. */
export type Scenes = {
  /** the first tile, day one: the kickoff on the phone */
  brief: Brief;
  /** (2026-12-23, the user) a picture for the first tile instead of the kickoff on the phone */
  day1?: { src: string; alt: string };
  /** the tile after the inspiration: the storyboard on a timeline */
  line: Line;
  /** clips whose film has its subtitles burned in: how far they are zoomed, from the top (left, if given), to push the subtitles out of the tile */
  zoom?: Partial<Record<'set' | 'launch', number | [number, 'left']>>;
  jam: Jam;
  ads: AdLibrary;
  mac: { story: MacStory; lines: [number, number, string][]; label: string };
  edit: { film: { name: string; dir: string; to: number; webm?: boolean }; cues: [string, number][] };
  founder: { name: string; role: string; initial: string; photo: string };
  /** (2026-12-23, the user) our two on the call, made up: the creative director and the producer; their pictures are meet-cd and meet-producer in dir. Not cd-14's own two (the user) */
  team: [cd: string, producer: string];
  wall: string[][];
  shots: Shot[];
  dir: string;
};

const OURS = '/assets/cd14-grids/sm/ours/';
// (2026-12-23) sm: the small copies, at twice the size they are drawn here (scripts/bake-cd14-grids-small.py); the full-size files are in cd14-grids/<slug>/
export const dirOf = (slug: string) => `/assets/cd14-grids/sm/${slug}/`;

type Ideas = Plan['ideas'];
/* cd-14's six sections, a launch's titles and ideas in them: 20, 12, 20, 16, 24 and 16 notes */
export const planOf = (...s: [title: string, ideas: Ideas][]): Plan[] => ([
  [20, 50, 300, 240, '#fff4d6'], [340, 50, 320, 160, '#fde3dc'], [680, 50, 300, 240, '#e6f6ee'],
  [20, 310, 230, 270, '#dff0fd'], [270, 395, 460, 185, '#f1e9fe'], [750, 310, 230, 270, '#fff1e0'],
] as const).map(([x, y, w, h, tint], i) => ({ title: s[i][0], ideas: s[i][1], x, y, w, h, tint }));

/* the storyboard's lines, each at its sheet's own second (sheets.json: '0:14 - 0:18') */
export const shotsOf = (slug: keyof typeof sheets, lines: [title: string, note: string][]): Shot[] => lines.map(([t, n], i) => {
  const [m, s] = String(sheets[slug].sheets[i][1]).split(' ')[0].split(':');
  return [Number(m) * 60 + Number(s), t, n];
});

/* the room's wall: the film's frames between our own pictures */
export const wallOf = (f: (t: number) => string, [a, b, c, d, e, g]: [number, number, number, number, number, number], ours: [string, string, string, string, string, string]): string[][] => {
  const o = ours.map((n) => `${OURS}idlabs-${n}.webp`);
  return [[o[0], f(a), o[1]], [f(b), o[2], f(c)], [o[3], f(d), o[4]], [f(e), o[5], f(g)]];
};

/* the 2am cut: every launch's is the film's 0:02 to 0:08, cued on the timeline at the same three places */
export const editOf = (dir: string): Scenes['edit'] => ({ film: { name: 'edit-cut', dir, to: 5.35, webm: true }, cues: [['0:02', 0.492], ['0:07', 0.776], ['0:10', 0.947]] });
