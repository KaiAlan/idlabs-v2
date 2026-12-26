import type { Item } from './items';

/* the built pieces by name (live.tsx draws them), `src` being which: idea:format, own:kind or scene:kind. In a Bento now: every
   own tile, and the scenes that stand where a launch has none of its own */
const FORMATS = [['idea:cards', 'Ideas on index cards'], ['idea:columns', 'Ideas in columns'], ['idea:notes', 'Ideas on sticky notes'], ['idea:list', 'Ideas as a numbered list']];
const OWN: Record<string, [kind: string, name: string][]> = {
  lovable: [['line', 'Film timeline'], ['jam', 'Ideas, kept and rejected'], ['board', 'Storyboard in four steps'], ['call', 'Chart'], ['mac', 'The post that started it'], ['aha', 'The prompt'], ['day1', '$100 card']],
  akai: [['call', 'Drawn, then shot'], ['board', 'Eight pencil pages'], ['jam', 'Camera angle sketch'], ['mac', 'Set props and colours'], ['ads', 'Rehearsal'], ['line', '$140M line'], ['aha', '$190K']],
  matic: [['line', 'Five prototypes'], ['board', 'Three pencil pages'], ['jam', 'Ideas as a cleaning map'], ['mac', 'WIRED review'], ['call', 'The dog'], ['aha', '“Follow me”']],
  fishaudio: [['jam', 'Ideas as a receipt'], ['board', 'Four pencil pages'], ['line', 'Beats on the voice track'], ['aha', 'The pizza call'], ['mac', 'Real time line']],
  pocketfm: [['line', 'Screenplay'], ['call', 'Fast reel of sketches'], ['board', 'Storyboard as an episode'], ['jam', 'Four lines, four faces'], ['mac', 'The boardroom'], ['aha', '10 minutes line']],
  playerzero: [['jam', 'Ideas as a graph'], ['board', 'Page by page viewer'], ['aha', 'Ping-pong'], ['line', 'People with signs'], ['mac', 'Marking prints'], ['call', 'Editing at the screen']],
};
const BOARD: Record<string, string> = { lovable: 'Figma file, shots and versions', akai: 'FigJam, running order', matic: 'FigJam, look and light', fishaudio: 'FigJam, script marked up', pocketfm: 'FigJam, pages in review', playerzero: 'FigJam, the whole project' };
const SCENES: [kind: string, name: string][] = [['jam', 'FigJam session, 400+ ideas'], ['board', 'Storyboard on the green table'], ['line', 'Storyboard on a timeline'], ['mac', 'FigJam on the laptop, 2am'], ['wall', 'Wall of pictures'], ['call', 'Video call'], ['ads', 'Ads Library'], ['edit', 'Edit timeline']];

// (centred.ts `pick`) the own tiles that gave up their place, and the scenes that took one
const OUT = new Set(['lovable:day1', 'lovable:call', 'lovable:mac', 'akai:call', 'matic:call', 'matic:mac', 'matic:aha', 'matic:jam', 'fishaudio:mac', 'fishaudio:aha', 'fishaudio:wall', 'playerzero:line', 'playerzero:aha', 'pocketfm:line', 'pocketfm:aha', 'pocketfm:mac']);
const PICKED = new Set(['lovable:jam', 'playerzero:jam', 'pocketfm:jam', 'fishaudio:mac']);

export function liveItems(slug: string, code: string): Item[] {
  const own = OWN[slug] ?? [];
  if (!own.length) return [{ id: `${code}-F90`, group: 'figjam', name: 'Wispr Flow’s FigJam session, from cd-14', src: 'scene:wispr' }];
  const mine = own.map(([k]) => k);
  const id = (letter: string, i: number) => `${code}-${letter}${String(i + 1).padStart(2, '0')}`;
  return [
    ...FORMATS.map(([src, name], i): Item => ({ id: id('I', i), group: 'ideas', name, src, used: ((slug === 'akai' || slug === 'playerzero') && src === 'idea:notes') || (slug === 'matic' && src === 'idea:columns') ? 'In now' : undefined })),
    ...[...own.map(([k, name]) => ({ src: `own:${k}`, name, used: OUT.has(`${slug}:${k}`) ? undefined : 'In now' })), ...SCENES.map(([k, name]) => ({ src: `scene:${k}`, name: k === 'jam' ? BOARD[slug] : name, used: PICKED.has(`${slug}:${k}`) || (k !== 'jam' && !mine.includes(k) && !OUT.has(`${slug}:${k}`)) ? 'In now' : undefined }))].map((t, i): Item => ({ id: id('T', i), group: t.src === 'scene:jam' || t.src === 'scene:mac' ? 'figjam' : 'tiles', ...t }) /* (the user: the boards as cd-14's, for every launch) among the FigJam boards; their ids stay */),
  ];
}
