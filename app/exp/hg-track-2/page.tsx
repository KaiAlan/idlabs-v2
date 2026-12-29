import type { Metadata, Viewport } from 'next';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { NOINDEX } from '../../../components/seo';
import { preload } from 'react-dom';
import Stand from './Stand';
import HgIntro from '../hg/HgIntro';
import HgClients from '../hg/HgClients';
import HgOwn from '../hg/HgOwn';
import HgLearned from '../hg/HgLearned';
import HgNotFor from '../hg/HgNotFor';
import '../hg/hg.css';
import '../hg/own.css';
import '../hg/late.css';
import './track2.css';

/* /exp/hg-track-2 (2026-12-29, the user: the track as one generic background, the same behind every fold): /exp/hg as it is, with a
   running track fixed to the screen behind it. Nothing in it moves or answers the scroll; the page goes over it.
   ?look=stand (the default; the user's photo of a staggered start): the track seen from beside it (Stand). ?look=frame: the whole track
   round the screen's edge. (A flat bend was tried first; the user had it taken out.) */

export const metadata: Metadata = { title: 'Head of Growth, track background — Identity Labs', robots: NOINDEX };
export const viewport: Viewport = { themeColor: '#ffffff' };

const LANES = 6, LOOKS = [['stand', 'Track'], ['frame', 'Frame']] as const;
const n = (i: number) => ({ '--i': i }) as CSSProperties;

export default async function HeadOfGrowthTrackBackgroundPage({ searchParams }: { searchParams: Promise<{ look?: string }> }) {
  const look = (await searchParams).look === 'frame' ? 'frame' : 'stand';
  preload('/experiment/fonts/season-mix-regular.otf', { as: 'font', type: 'font/otf', crossOrigin: '' });
  return (
    <main className="hg hg-on-track">
      <div className="hgt" data-look={look} aria-hidden="true">
        {look === 'stand' ? <Stand /> : [...Array(LANES + 1)].map((_, i) => <span key={i} className="hgt-lane" style={n(i)} />)}
      </div>
      <header className="hg-nav">
        <a className="wordmark hg-mark" href="/" aria-label="Identity Labs home">
          <span>Identity</span>
          <span className="wm-space"> </span>
          <em>Labs</em>
        </a>
      </header>
      <HgIntro><HgClients /></HgIntro>
      <HgOwn />
      <HgLearned />
      <HgNotFor />
      {/* only to choose between the two; not part of the page */}
      <nav className="hgt-looks" aria-label="Track">
        {LOOKS.map(([key, name]) => <Link key={key} href={`?look=${key}`} scroll={false} aria-current={look === key || undefined}>{name}</Link>)}
      </nav>
    </main>
  );
}
