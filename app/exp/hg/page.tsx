import type { Metadata, Viewport } from 'next';
import { NOINDEX } from '../../../components/seo';
import { preload } from 'react-dom';
import HgIntro from './HgIntro';
import HgClients from './HgClients';
import HgMore from './HgMore';
import HgImpact from './HgImpact';
import HgOwn from './HgOwn';
import HgLearned from './HgLearned';
import HgNotFor from './HgNotFor';
import HgReturn from './HgReturn';
import HgJoin from './HgJoin';
import './hg.css';
import './own.css';
import './late.css';

/* /exp/hg (2026-12-28, the user): the Head of Growth page, started fresh, nothing carried over from the
   creative director pages. White, the wordmark at the top centre, built up a fold at a time (the copy: the client's Notion page).
   Behind /exp's password until it is finished and approved; then it moves to /hg. */

export const metadata: Metadata = { title: 'Head of Growth — Identity Labs', robots: NOINDEX };
export const viewport: Viewport = { themeColor: '#ffffff' };

export default function HeadOfGrowthPage() {
  preload('/experiment/fonts/season-mix-regular.otf', { as: 'font', type: 'font/otf', crossOrigin: '' });
  return (
    <main className="hg">
      {/* the page's, not the first fold's: it stays (2026-12-28, the user) */}
      <header className="hg-nav">
        <a className="wordmark hg-mark" href="/" aria-label="Identity Labs home">
          <span>Identity</span>
          <span className="wm-space"> </span>
          <em>Labs</em>
        </a>
      </header>
      <HgIntro><HgClients /></HgIntro>
      <HgMore>
        <HgImpact />
        <HgOwn />
        <HgLearned />
        <HgNotFor />
        <HgReturn />
        <HgJoin />
      </HgMore>
    </main>
  );
}
