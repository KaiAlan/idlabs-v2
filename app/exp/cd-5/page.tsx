import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Cd5Page from './Cd5Page';
import './cd5.css';

/* /exp/cd-5 (2026-12-03): /exp/cd-3 as it stands, played on an old TV — the VHS playback overlay of the
   user's reference (Pinterest, "Recording overlay": PLAY ▶ / SP / VCR TAPE / timecode / VOLUME on a
   rounded CRT) turned to the white theme. The page underneath is cd-3's, untouched; everything here is
   one fixed layer over it (Cd5Tv) and a few rules keyed to html[data-tv] (cd5.css). At load the set
   switches on, and cd-3 comes up with the picture (Cd5Page). */

export const metadata: Metadata = { title: 'Creative Director, on tape — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorTapePage() {
  // Scene 1, the office: the team's final walkthrough (2026-12-09; 1920x1080 60fps, 29.5s), audio dropped,
  // as WebP frames (ScrubVideo blends between them): desktop 1280 wide at 20fps (589 frames, 28MB), phones
  // 960 wide at 15fps (442, 15MB); quality 75.
  return <Cd5Page footer office={{ dir: '/assets/cd5/office-seq/d', count: 589, poster: '/assets/cd5/office-seq/poster.webp', small: { dir: '/assets/cd5/office-seq/m', count: 442 } }} />;
}
