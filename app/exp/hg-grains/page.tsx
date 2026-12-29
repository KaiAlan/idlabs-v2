import type { Metadata, Viewport } from 'next';
import { NOINDEX } from '../../../components/seo';
import { preload } from 'react-dom';
import HgIntro from '../hg/HgIntro';
import Grains from './Grains';
import '../hg/hg.css';
import './grains.css';

/* /exp/hg-grains (2026-12-29, the user): a test of the Resonance theme on two folds of the Head of Growth page, the first and the
   last. Grains, as sand on a vibrating plate: every phrase of the opening shakes them into more of a pattern, and at the end they
   run together into a greyhound that runs while "Join us" is under the pointer. The sentence is /exp/hg's own (HgIntro),
   untouched; folds 2 to 7 are left out. */

export const metadata: Metadata = { title: 'Head of Growth, grains — Identity Labs', robots: NOINDEX };
export const viewport: Viewport = { themeColor: '#ffffff' };

export default function HeadOfGrowthGrainsPage() {
  preload('/experiment/fonts/season-mix-regular.otf', { as: 'font', type: 'font/otf', crossOrigin: '' });
  return (
    <main className="hg hg-sand">
      <Grains />
      <header className="hg-nav">
        <a className="wordmark hg-mark" href="/" aria-label="Identity Labs home">
          <span>Identity</span>
          <span className="wm-space"> </span>
          <em>Labs</em>
        </a>
      </header>
      <HgIntro />
      <section className="hg-join" aria-labelledby="hg-join-line">
        <div className="hg-dog" aria-hidden="true" />
        <h2 id="hg-join-line">Unleash the dog in you</h2>
        {/* the client's copy: "it opens to some page where they can reach out". Until there is one, the role itself */}
        <a className="hg-join-go" href="/careers/head-of-growth">Join us</a>
      </section>
    </main>
  );
}
