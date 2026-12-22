import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import LaunchGrids from '../cd-14/_y/grids/LaunchGrids';

/* /exp/cd-14-launch-grids (2026-12-22, the user): cd-14's 2-month board, the grid alone, for six of our other launches,
   each from its own film (Lovable, Deel's Akai, Matic, Fish Audio, Pocket FM, PlayerZero) */
export const metadata: Metadata = { title: 'Creative Director, the launch grids — Identity Labs', robots: NOINDEX };

export default function LaunchGridsPage() {
  return <LaunchGrids />;
}
