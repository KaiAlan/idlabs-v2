import type { Metadata } from 'next';
import { NOINDEX } from '../../../components/seo';
import Cd5Page from '../cd-13/_y/cd-5/Cd5Page';
import '../cd-13/_y/cd-5/cd5.css';

/* /exp/cd-12-end (2026-12-18, the user): /exp/cd-12's ending alone, to try the pull without scrolling the whole page:
   the set, the page's dark, the last of the videos, then the handle at the foot and the end credits pulled up after
   it (Cd12Pull). The handle's and the button's ways by the tabs at the top (?pull=, ?joinbtn=).
   (2026-12-19, the user: in sync with /exp/cd-13) drawn from /exp/cd-13's code now, not cd-12's: its chrome reel and all. */
export const metadata: Metadata = { title: 'Creative Director, the ending — Identity Labs', robots: NOINDEX };

export default function CreativeDirectorEndPage() {
  return <Cd5Page stack endOnly />;
}
