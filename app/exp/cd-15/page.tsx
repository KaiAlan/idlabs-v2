import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Cd5Page from './_y/cd-5/Cd5Page';
import { preload } from 'react-dom';

// (2026-12-21, the user) the hero's face first: Season Mix preloaded here, not site-wide (most pages never show it)
const SEASON_MIX = '/experiment/fonts/season-mix-regular.otf';
import './_y/cd-5/cd5.css';

/* /exp/cd-15 (2026-12-26, the user): a copy of /exp/cd-14 with the two years after the Wispr Flow board shown as six of our
   launches' Bentos (/exp/cd-14-launch-bento), scrolled sideways (Cd15Row, Cd10Stack 'launches'). Its _y is its own, the Bentos
   too: a tile changed on one page is not changed on the other. Before that, /exp/cd-14 (2026-12-21, the user): a copy of /exp/cd-13 as it stood that day (its uncommitted work too), with the set's
   bend made lighter (cd5.css .tv-bulge, Cd5Tv; ?bend=old shows cd-13's way). Before that, /exp/cd-13 (2026-12-19, the user): an exact copy of /exp/cd-12, to change on its own. Before that, /exp/cd-12 (2026-12-15): a full copy of /exp/cd-11 to change on its own (its own _y), with cd-10's
   growth ending, the two years' line with its launches up the curve in place of the stand-in boards (Cd10Stack).
   The pictures and films are still the shared ones in public/assets: give a changed one a new name. */

// the tape glitching over Scene 1's two AI quirks, as /exp/cd-9's (its page.tsx)
const GLITCH: [number, number][] = [[394, 0], [400, 0.45], [404, 0.7], [410, 0.7], [413, 1], [421, 1], [423, 0.5], [426, 0]];

export const metadata: Metadata = { title: 'Creative Director, the process as a deck, 5 — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorDeck5Page() {
  preload(SEASON_MIX, { as: 'font', type: 'font/otf', crossOrigin: '' });
  return <Cd5Page stack office={{ dir: '/assets/cd9/office-seq', count: 698, poster: '/assets/cd9/office-seq/poster.jpg', glitch: GLITCH }} />;
}
