import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Library from './Library';
import { shelves } from './items';

/* /exp/cd-14-launch-library (2026-12-26, the user): everything we have for the six launch Bentos, a launch at a time, to look
   through and pick from. The Bentos themselves are /exp/cd-14-launch-bento */
export const metadata: Metadata = { title: 'The launch library — Identity Labs', robots: NOINDEX };

export default function LaunchLibraryPage() {
  return <Library shelves={shelves()} />;
}
