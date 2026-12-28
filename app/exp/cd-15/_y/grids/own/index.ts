import type { Own } from './kit';
import { LOVABLE_OWN } from './lovable';
import { AKAI_OWN } from './akai';
import { MATIC_OWN } from './matic';
import { FISH_OWN } from './fishaudio';
import { POCKET_OWN } from './pocketfm';
import { ZERO_OWN } from './playerzero';

export const OWN: Record<string, Own> = { lovable: LOVABLE_OWN, akai: AKAI_OWN, matic: MATIC_OWN, fishaudio: FISH_OWN, pocketfm: POCKET_OWN, playerzero: ZERO_OWN };
