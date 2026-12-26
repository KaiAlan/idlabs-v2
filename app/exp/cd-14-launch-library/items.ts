import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { LAUNCHES } from '../cd-14/_y/grids/data';
import { SCENES } from '../cd-14/_y/grids/scenes';

/* every picture and clip we have for the six launches, read from public/ when the page is built. An id is the launch, the kind
   and its place in the list (PZ-S04), what the user picks by */
export type Group = 'figjam' | 'ideas' | 'story' | 'work' | 'refs' | 'film' | 'tiles';
export type Item = { id: string; group: Group; name: string; src: string; /** a clip, its still in `src` */ clip?: string; used?: string };
export type Shelf = { slug: string; brand: string; what: string; code: string; items: Item[] };

// (turbopackIgnore: read at build only; without it all of public/, over 300 MB, is packed into the page's function and Vercel refuses it)
const PUB = join(/* turbopackIgnore: true */ process.cwd(), 'public'), A = '/assets/', G = `${A}cd14-grids/`;
export const CODE: Record<string, string> = { lovable: 'LV', akai: 'AK', matic: 'MA', fishaudio: 'FI', pocketfm: 'PO', playerzero: 'PZ' };
const LETTER: Record<Group, string> = { figjam: 'F', ideas: 'I', story: 'S', work: 'W', refs: 'R', film: 'L', tiles: 'T' };
const has = (src: string) => existsSync(/* turbopackIgnore: true */ join(PUB, src));
const list = (dir: string, test = /\.(webp|jpg|png)$/) => (has(dir) ? readdirSync(/* turbopackIgnore: true */ join(PUB, dir)).filter((f) => test.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).map((f) => dir + f) : []);
const words = (src: string) => { const s = src.split('/').pop()!.replace(/\.\w+$/, '').replace(/^0-/, '').replace(/-/g, ' '); return s[0].toUpperCase() + s.slice(1); };
const time = (src: string) => { const s = Number(src.match(/f-([\d.]+)\.webp$/)![1]); return `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`; };

const BOARD_NAMES: Record<string, string> = { 'Wispr flow': 'Wispr Flow board', Gamma: 'Gamma board', Polyai: 'PolyAI customer board', 'Triple whale': 'Triple Whale board', Cartesia: 'Cartesia board', 'Creative director': 'What a creative director does' };
type Draft = Omit<Item, 'id'>;
const pic = (group: Group, src: string, name = words(src), used?: string): Draft[] => (has(src) ? [{ group, src, name, used }] : []);
// a clip by its path without the extension
const clip = (group: Group, base: string, name = words(base), used?: string): Draft[] => {
  const still = ['.webp', '.jpg'].map((x) => base + x).find(has);
  return still && has(`${base}.mp4`) ? [{ group, src: still, clip: `${base}.mp4`, name, used }] : [];
};
const number = (code: string, drafts: Draft[]): Item[] => {
  const n: Partial<Record<Group, number>> = {};
  return drafts.map((d) => ({ ...d, id: `${code}-${LETTER[d.group]}${String((n[d.group] = (n[d.group] ?? 0) + 1)).padStart(2, '0')}` }));
};

// what else each launch has outside its own folder
const MORE: Record<string, () => Draft[]> = {
  lovable: () => [...clip('film', `${A}cd/lovable-200m`, 'The $200M opening'), ...pic('refs', `${A}launches/hd/lovable-fundraise.webp`, 'The team at dinner', 'In Lovable')],
  akai: () => [
    ...pic('story', `${A}careers/cd/akai-hook.webp`, 'Script page, the hook'), ...pic('story', `${A}careers/cd/akai-explainer.webp`, 'Script page, the explainer'),
    ...clip('work', `${A}cd/akai-bts`, 'On the real set'), ...pic('work', `${G}sm/akai/own/rehearse.webp`, 'Rehearsing the camera move', 'In Akai'),
    ...['lamps', 'plants', 'books', 'rug'].flatMap((n) => pic('refs', `${G}akai/w-${n}.webp`, `Prop: ${n}`, 'In Akai')),
    ...pic('refs', `${A}careers/cd/akai-app.webp`, 'The product'), ...pic('refs', `${A}careers/cd/akai-workflow.webp`, 'The product, recording'),
  ],
  matic: () => [
    ...clip('work', `${A}cd/matic-bts`, 'On the real set'), ...clip('work', `${A}cd/matic-lab`, 'The founder in the workshop'), ...clip('work', `${A}cd/matic-spill`, 'Testing a spill in the workshop'),
    ...clip('film', `${A}cd/matic-studio`, 'The plinths'), ...clip('film', `${A}cd/matic-zoom`, 'The eyes, close up'),
    ...list(`${A}launches/frames/`, /^matic-robots-(launch|design)/).flatMap((s) => pic('film', s, s.includes('documentary') ? `Documentary frame ${s.match(/(\d)\./)![1]}` : `Another frame ${s.match(/(\d)\./)![1]}`)),
  ],
  fishaudio: () => [
    ...clip('work', `${A}cd/fishaudio-rig`, 'On the real set'), ...clip('film', `${A}cd/fishaudio-set-wide`, 'The room, wide'), ...clip('film', `${A}cd/fishaudio-set`, 'The room, empty'),
    ...list(`${A}launches/frames/`, /^fish-audio/).flatMap((s, i) => pic('film', s, `Another frame ${i + 1}`)),
  ],
  pocketfm: () => [...clip('film', `${A}cd/pocketfm-phone`, 'On the phone'), ...clip('film', `${A}cd/pocketfm-pitch`, 'The pitch'), ...list(`${A}launches/frames/`, /^pocket-fm/).flatMap((s, i) => pic('film', s, `Another frame ${i + 1}`))],
  playerzero: () => [
    ...clip('film', `${A}cd/playerzero-grey`, 'The table, grey'), ...clip('film', `${A}cd/playerzero-rally`, 'The rally'), ...clip('film', `${A}cd/playerzero-red`, 'The table turns red'),
    ...clip('work', `${A}cd/idlabs-edit-grade`, 'The film in the grade'), ...list(`${A}launches/frames/`, /^playerzero/).flatMap((s, i) => pic('film', s, `Another frame ${i + 1}`)),
  ],
};

export function shelves(): Shelf[] {
  const own = LAUNCHES.map(({ slug, brand, what }): Shelf => {
    const d = `${G}${slug}/`, now = `In ${brand === 'Deel' ? 'Akai' : brand}`;
    const drafts: Draft[] = [
      ...list(`${G}library/${slug}/`).flatMap((s) => pic('figjam', s, words(s), (slug === 'playerzero' && s.includes('/scenes.')) || (['lovable', 'akai', 'fishaudio'].includes(slug) && s.includes('whole-board')) || (slug === 'matic' && s.includes('living-room')) ? now : undefined)),
      ...list(`${d}storyboard/`).flatMap((s, i) => pic('story', s, `Pencil page ${i + 1}`)),
      // (2026-12-26, the user: these traced ones don't look good, only the pencil pages they gave) numbered still, so the other ids stay, then left out
      ...list(`${d}board/`).flatMap((s, i) => pic('story', s, `Drawn over the frame ${i + 1}`)),
      ...list(`${d}line/`).flatMap((s, i) => pic('story', s, `Black and white frame ${i + 1}`)),
      ...pic('work', `${d}day1.webp`, 'Day one meeting', slug === 'lovable' ? undefined : now),
      ...clip('work', `${G}sm/${slug}/onset`, 'On set', now),
      ...pic('work', `${d}meet-cd.webp`, 'Creative director on a call', slug === 'fishaudio' ? now : undefined), ...pic('work', `${d}meet-producer.webp`, 'Producer on a call', slug === 'fishaudio' ? now : undefined),
      ...clip('work', `${d}edit-cut`, 'The cut'),
      ...pic('refs', `${d}ref.webp`, 'The inspiration'), ...pic('refs', `${d}founder.webp`, 'The founder'), ...pic('refs', `${d}room.webp`, 'The room, soft'), ...pic('refs', `${d}mark.webp`, 'The logo'),
      ...clip('film', `${d}launch`, 'The launch clip', now), ...clip('film', `${d}set`, 'The set in the film'),
      ...MORE[slug](),
      ...list(d, /^f-[\d.]+\.webp$/).flatMap((s) => pic('film', s, `Frame at ${time(s)}`)),
    ];
    return { slug, brand, what, code: CODE[slug], items: number(CODE[slug], drafts).filter((x) => !x.src.includes('/board/')) };
  });

  // for any of them: where each of our studio pictures is now, by the strip of three each Bento shows
  const used = (name: string) => LAUNCHES.filter((l) => l.slug !== 'none' && (l.slug === 'fishaudio' ? ['phone-piano'] : SCENES[l.slug].wall[1]).some((s) => s.includes(name))).map((l) => (l.brand === 'Deel' ? 'Akai' : l.brand));
  const badge = (name: string, also: string[] = []) => { const at = [...used(name), ...also]; return at.length ? `In ${at.join(', ')}` : undefined; };
  const CANDID: [file: string, name: string, used?: string][] = [
    ['cd-00', 'Laughing at the desk'], ['shot-01', 'Laughing, wide'], ['cd-01', 'Pitching to the room'], ['shot-08', 'Pitching, wide'], ['cd-02', 'Marking up prints'], ['cd-18', 'Over the table'], ['shot-09', 'Over the table, wide', 'In PlayerZero'],
    ['cd-11', 'Drawing, from above', 'In Fish Audio'], ['shot-06', 'Drawing, from above, wide'], ['cd-06', 'Thinking, pencil in hand'], ['shot-07', 'Thinking, wide'], ['cd-14', 'Talking through the FigJam', 'In Matic'], ['cd-10', 'Explaining at the laptop'],
    ['cd-05', 'Talking it over'], ['shot-04', 'Talking it over, wide'], ['cd-07', 'At the reference wall'], ['shot-02', 'At the reference wall, wide'], ['cd-08', 'By the prints'], ['shot-05', 'By the prints, wide'],
    ['cd-03', 'Behind the film camera'], ['cd-13', 'Looking through the camera'], ['shot-10', 'Looking through the camera, wide'], ['cd-09', 'Framing on a phone'], ['shot-12', 'Framing on a phone, wide'],
    ['cd-15', 'Editing at the screen'], ['shot-11', 'Editing at the screen, wide', 'In PlayerZero'], ['cd-16', 'Watching the monitor'], ['shot-03', 'Watching the monitor, wide'],
  ];
  const STUDIO: [file: string, name: string][] = [['football-pitch', 'Acting out a shot'], ['gimbal-walk', 'Rehearsing with the gimbal'], ['keyboard', 'Working out the sound'], ['miniature', 'Building a scale model'], ['phone-piano', 'Showing a clip on a phone'], ['sticky-path', 'A path of sticky notes'], ['table-cards', 'Printed frames on a table']];
  const any: Draft[] = [
    ...list(`${G}library/any/`).flatMap((s) => pic('figjam', s, BOARD_NAMES[words(s)] ?? words(s))), ...clip('figjam', `${A}cd/idlabs-moodboard`, 'Mind map', badge('moodboard')),
    ...CANDID.flatMap(([f, n, u]) => pic('work', `${A}cd12/candid/${f}.webp`, n, u)),
    ...pic('work', `${G}library/any-photos/drawing-at-night.webp`),
    ...STUDIO.flatMap(([f, n]) => pic('work', `${A}cd/idlabs-${f}.jpg`, n, badge(f, f === 'gimbal-walk' ? ['Akai'] : []))),
    ...pic('work', `${A}cd12/edit-room-still.webp`, 'Late night edit'), ...pic('work', `${A}cd12/edit-room.webp`, 'Edit room, dark'), ...clip('work', `${A}cd12/scene3-shot1`, 'A big studio set'),
    ...clip('work', `${A}cd/idlabs-edit-cut`, 'An edit timeline'), ...clip('work', `${A}cd/idlabs-blender-scene`, 'Planning a set in 3D'), ...clip('work', `${A}cd/idlabs-blender-blockout`, 'Blocking out in 3D'),
    ...clip('story', `${A}cd/idlabs-sketch`, 'Floor plan sketch', badge('sketch')), ...pic('story', `${A}careers/cd/wispr-storyboard.webp`, 'Wispr Flow storyboard on a timeline'),
    ...list(`${A}cd9/storyboard/`).flatMap((s, i) => pic('story', s, `Wispr Flow storyboard ${i + 1}`)),
    ...list(`${A}cd9/props/`).flatMap((s) => pic('refs', s, `Prop: ${words(s).toLowerCase()}`)), ...list(`${A}cd9/rejects/`).flatMap((s) => pic('refs', s, `Rejected idea: ${words(s).toLowerCase()}`)),
  ];
  return [...own, { slug: 'any', brand: 'Any launch', what: 'Our studio, our people, other boards', code: 'ANY', items: number('ANY', any) }];
}
