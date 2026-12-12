import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Cd5Page from '../cd-9/_y/cd-5/Cd5Page';
import '../cd-9/_y/cd-5/cd5.css';

/* /exp/cd-10 (2026-12-12, the user): /exp/cd-9 with the process's sideways strip as a deck of cards stacking on
   one another (Cd10Stack). Everything else is cd-9's own (its _y), so work there shows here too. */

// the tape glitching over Scene 1's two AI quirks, as /exp/cd-9's (its page.tsx)
const GLITCH: [number, number][] = [[394, 0], [400, 0.45], [404, 0.7], [410, 0.7], [413, 1], [421, 1], [423, 0.5], [426, 0]];

export const metadata: Metadata = { title: 'Creative Director, the process as a deck — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorDeckPage() {
  return <Cd5Page stack office={{ dir: '/assets/cd9/office-seq', count: 698, poster: '/assets/cd9/office-seq/poster.jpg', glitch: GLITCH }} />;
}
