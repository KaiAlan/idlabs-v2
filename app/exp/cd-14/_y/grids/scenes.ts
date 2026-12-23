import { AKAI } from './scenes/akai';
import { FISHAUDIO } from './scenes/fishaudio';
import { LOVABLE } from './scenes/lovable';
import { MATIC } from './scenes/matic';
import { PLAYERZERO } from './scenes/playerzero';
import { POCKETFM } from './scenes/pocketfm';
import type { Scenes } from './scenes/types';

/* /exp/cd-14-launch-grids (2026-12-23, the user: "exactly like we have made in cd-14", first Lovable's, then everyone's):
   cd-14's own scenes with each launch's content. The pictures: scripts/bake-cd14-grid.py and bake-cd14-sheets.mjs. */
export const SCENES: Record<string, Scenes> = { lovable: LOVABLE, akai: AKAI, matic: MATIC, fishaudio: FISHAUDIO, pocketfm: POCKETFM, playerzero: PLAYERZERO };
export type { Scenes };
