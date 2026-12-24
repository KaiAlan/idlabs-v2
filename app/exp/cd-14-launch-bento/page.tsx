import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import LaunchGrids from '../cd-14/_y/grids/LaunchGrids';

/* /exp/cd-14-launch-bento (2026-12-24, the user): the six launches as Bentos, each with its film in the centre and its own
   tiles round it (grids/centred.ts, own/). They were at the top of /exp/cd-14-launch-grids */
export const metadata: Metadata = { title: 'Creative Director, the launch bentos — Identity Labs', robots: NOINDEX };

export default function LaunchBentoPage() {
  return <LaunchGrids bento />;
}
