import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Cd5Page from './_y/cd-5/Cd5Page';
import './_y/cd-5/cd5.css';

/* /exp/cd-13 (2026-12-19, the user): an exact copy of /exp/cd-12, to change on its own. Before that, /exp/cd-12 (2026-12-15): a full copy of /exp/cd-11 to change on its own (its own _y), with cd-10's
   growth ending, the two years' line with its launches up the curve in place of the stand-in boards (Cd10Stack).
   The pictures and films are still the shared ones in public/assets: give a changed one a new name. */

// the tape glitching over Scene 1's two AI quirks, as /exp/cd-9's (its page.tsx)
const GLITCH: [number, number][] = [[394, 0], [400, 0.45], [404, 0.7], [410, 0.7], [413, 1], [421, 1], [423, 0.5], [426, 0]];

export const metadata: Metadata = { title: 'Creative Director, the process as a deck, 3 — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorDeck3Page() {
  return <Cd5Page stack office={{ dir: '/assets/cd9/office-seq', count: 698, poster: '/assets/cd9/office-seq/poster.jpg', glitch: GLITCH }} />;
}
