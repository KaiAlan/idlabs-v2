import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Cd5Page from './_y/cd-5/Cd5Page';
import './_y/cd-5/cd5.css';

/* /exp/cd-9 (2026-12-09): /exp/cd-5 exactly as it was on the evening of 2026-12-08, with the team's first
   office walkthrough as Scene 1 (the user: "like it was yesterday, nothing changed"). _y/ is a frozen copy
   of app/exp/cd, cd-3 and cd-5 at 870f89a plus that evening's wiring of the frames (uncommitted then), so
   later work on cd-5 doesn't reach it; since then, the caption on the film as cd-5's and a glitch over the
   cut's two AI quirks (below). The frames: 698 at 1440 wide, 48MB, public/assets/cd9/office-seq (a copy of
   the first cut's, kept local for cd-5 until then). */

/* The tape glitching over the cut's two AI quirks (2026-12-09, the user: not cut out, a glitch the jump
   seems to happen through): the doorway (386-410: the door's edge sweeping out in uneven steps, frames
   paced long-short) and the armchair at the front (414-421: two of it, a faint one higher fading out,
   so it seems to drop). [frame, strength]: building from 394, torn through the doorway, the static at
   its thickest over the chair, clear by 426 (ScrubVideo's glitch). */
const GLITCH: [number, number][] = [[394, 0], [400, 0.45], [404, 0.7], [410, 0.7], [413, 1], [421, 1], [423, 0.5], [426, 0]];

export const metadata: Metadata = { title: 'Creative Director, on tape, as on 8 Dec — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorTapeDec8Page() {
  return <Cd5Page office={{ dir: '/assets/cd9/office-seq', count: 698, poster: '/assets/cd9/office-seq/poster.jpg', glitch: GLITCH }} />;
}
