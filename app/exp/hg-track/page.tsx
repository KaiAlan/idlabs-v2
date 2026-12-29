import type { Metadata, Viewport } from 'next';
import { NOINDEX } from '../../../components/seo';
import { preload } from 'react-dom';
import HgIntro from '../hg/HgIntro';
import Track from './Track';
import '../hg/hg.css';
import './track.css';

/* /exp/hg-track (2026-12-29, the user: not the grains; an athletics track in the background): a test on two folds of the Head of
   Growth page, the first and the last. One track seen from above, as long as the page: the text sits in its infield, the lanes run round
   it, and one runner's line goes from the start, down the left, to the finish, where a greyhound is. The sentence is /exp/hg's own
   (HgIntro), untouched; folds 2 to 7 are left out. */

export const metadata: Metadata = { title: 'Head of Growth, track — Identity Labs', robots: NOINDEX };
export const viewport: Viewport = { themeColor: '#ffffff' };

export default function HeadOfGrowthTrackPage() {
  preload('/experiment/fonts/season-mix-regular.otf', { as: 'font', type: 'font/otf', crossOrigin: '' });
  return (
    <main className="hg hg-run">
      <Track />
      <header className="hg-nav">
        <a className="wordmark hg-mark" href="/" aria-label="Identity Labs home">
          <span>Identity</span>
          <span className="wm-space"> </span>
          <em>Labs</em>
        </a>
      </header>
      <HgIntro />
      <section className="hg-end" aria-labelledby="hg-end-line">
        <h2 id="hg-end-line">Unleash the dog in you</h2>
        {/* the client's copy: "it opens to some page where they can reach out". Until there is one, the role itself */}
        <a className="hg-end-go" href="/careers/head-of-growth">Join us</a>
      </section>
    </main>
  );
}
