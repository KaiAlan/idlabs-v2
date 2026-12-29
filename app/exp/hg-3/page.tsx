import type { Metadata, Viewport } from 'next';
import { NOINDEX } from '../../../components/seo';
import { preload } from 'react-dom';
import HgIntro from '../hg/HgIntro';
import HgClients from '../hg/HgClients';
import HgMore from '../hg/HgMore';
import HgImpact from '../hg/HgImpact';
import HgOwn from '../hg/HgOwn';
import HgLearned from '../hg/HgLearned';
import HgNotFor from '../hg/HgNotFor';
import HgReturn from '../hg/HgReturn';
import HgJoin from '../hg/HgJoin';
import '../hg/hg.css';
import '../hg/own.css';
import '../hg/late.css';
import './hg3.css';

/* /exp/hg-3 (2026-12-29, the user): /exp/hg with another hero, the compass and the sentence a phrase at a time (HgCompass, hg3.css).
   Everything after it is /exp/hg's own. */

export const metadata: Metadata = { title: 'Head of Growth — Identity Labs', robots: NOINDEX };
export const viewport: Viewport = { themeColor: '#ffffff' };

export default function HeadOfGrowthPage() {
  preload('/experiment/fonts/season-mix-regular.otf', { as: 'font', type: 'font/otf', crossOrigin: '' });
  return (
    <main className="hg">
      <header className="hg-nav">
        <a className="wordmark hg-mark" href="/" aria-label="Identity Labs home">
          <span>Identity</span>
          <span className="wm-space"> </span>
          <em>Labs</em>
        </a>
      </header>
      <HgIntro compass><HgClients /></HgIntro>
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
