import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Cd5Page from '../cd-14/_y/cd-5/Cd5Page';
import '../cd-14/_y/cd-5/cd5.css';

/* /exp/cd-14-dark-outlines (2026-12-22, the user: /exp/cd-14 kept clean): cd-14's dark part alone, the deck to the end,
   drawn from cd-14's own code, with the drawing details round the dark screens (Cd14Deco) and their looks on the tabs
   at the foot all the way down (Details: ?deco=; the endings' too, ?end=) */
export const metadata: Metadata = { title: 'Creative Director, the dark part with outlines — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorDarkOutlinesPage() {
  return <Cd5Page stack darkOnly />;
}
