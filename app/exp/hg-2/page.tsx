import type { Metadata, Viewport } from 'next';
import { NOINDEX } from '../../../components/seo';
import { preload } from 'react-dom';
import HgIntro from '../hg/HgIntro';
import HgClients from '../hg/HgClients';
import '../hg/hg.css';
import './hg2.css';

/* /exp/hg-2 (2026-12-28, the user): /exp/hg with the hero big, its lines close, after a reference of theirs; our own font,
   the client's copy and nothing else. The pictures open with their phrase, as there.
   The clients (the user, after venice.inc): a screen of their own that simply scrolls up, set from the left, near the top. hg2.css only restyles; the rest is /exp/hg's own. */

export const metadata: Metadata = { title: 'Head of Growth — Identity Labs', robots: NOINDEX };
export const viewport: Viewport = { themeColor: '#ffffff' };

export default function HeadOfGrowthPage() {
  preload('/experiment/fonts/season-mix-regular.otf', { as: 'font', type: 'font/otf', crossOrigin: '' });
  return (
    <main className="hg hg-big">
      <header className="hg-nav">
        <a className="wordmark hg-mark" href="/" aria-label="Identity Labs home">
          <span>Identity</span>
          <span className="wm-space"> </span>
          <em>Labs</em>
        </a>
      </header>
      <HgIntro big />
      <HgClients four />
    </main>
  );
}
