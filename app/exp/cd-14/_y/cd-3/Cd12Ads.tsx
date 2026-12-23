import type { CSSProperties } from 'react';
import './cd12-ads.css';

/* /exp/cd-12 (2026-12-15, the user): "You're in the Meta Ads Library" as the Ads Library itself, in place of
   the wall of forty frames: its header, the search for one client's ads, and their cards in a grid (status,
   library ID, the date it started, the platforms, the advertiser, the film, its link), drifting up while the
   card shows. One client, as the line says (every ad a client has ever run): Matic, from our own frames of
   their launch and their design documentary. The words on the ads are only the films' names. */

/* eslint-disable @next/next/no-img-element */
const LF = '/assets/launches/';
export type Ad = { src: string; text: string; head: string; when: string; len: string; off?: boolean };
/** one client's library (/exp/cd-14-launch-grids gives each launch its own; Matic's without) */
export type AdLibrary = { brand: string; site: string; results: string; initial: string; logo?: string; dir: string; ads: Ad[]; /** the feed as one picture, looped, for a small tile */ feed?: string };
const ADS: Ad[] = [
  { src: 'frames/matic-robots-launch-1', text: 'Meet Matic.', head: 'The launch film', when: '4 Nov 2026', len: '1:42' },
  { src: 'frames/matic-robots-design-documentary-1', text: 'Designing Matic, part 1.', head: 'The design documentary', when: '28 Oct 2026', len: '0:58' },
  { src: 'frames/matic-robots-launch-3', text: 'Meet Matic. Cut for 30 seconds.', head: 'The launch film', when: '4 Nov 2026', len: '0:30' },
  { src: 'frames/matic-robots-design-documentary-3', text: 'Designing Matic, part 3.', head: 'The design documentary', when: '21 Oct 2026', len: '1:05', off: true },
  { src: 'matic-robots-launch', text: 'Meet Matic. Cut for 15 seconds.', head: 'The launch film', when: '2 Nov 2026', len: '0:15' },
  { src: 'frames/matic-robots-design-documentary-2', text: 'Designing Matic, part 2.', head: 'The design documentary', when: '24 Oct 2026', len: '0:47', off: true },
  { src: 'frames/matic-robots-launch-2', text: 'Meet Matic. Cut for 6 seconds.', head: 'The launch film', when: '1 Nov 2026', len: '0:06' },
  { src: 'frames/matic-robots-design-documentary-4', text: 'Designing Matic, part 4.', head: 'The design documentary', when: '18 Oct 2026', len: '1:12', off: true },
  { src: 'matic-robots-design-documentary', text: 'Designing Matic. The full film.', head: 'The design documentary', when: '14 Oct 2026', len: '6:20', off: true },
  { src: 'frames/matic-robots-launch-4', text: 'Meet Matic. The vertical cut.', head: 'The launch film', when: '30 Oct 2026', len: '0:30' },
  { src: 'frames/matic-robots-design-documentary-1', text: 'Designing Matic. Behind the build.', head: 'The design documentary', when: '10 Oct 2026', len: '0:40', off: true },
  { src: 'frames/matic-robots-launch-3', text: 'Meet Matic. Cut for Reels.', head: 'The launch film', when: '29 Oct 2026', len: '0:20' },
];

const MATIC: AdLibrary = { brand: 'Matic', site: 'MATICROBOTS.COM', results: '~140 results', initial: 'm', dir: LF, ads: ADS };

const Fb = () => <svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="#0866ff" /><path d="M9 16v-5.6h1.9l.3-2.2H9V6.9c0-.6.2-1.1 1.1-1.1h1.2V3.9a15 15 0 0 0-1.7-.1C7.9 3.8 6.8 4.8 6.8 6.7v1.5H5v2.2h1.8V16z" fill="#fff" /></svg>;
const Ig = () => <svg viewBox="0 0 16 16"><rect width="16" height="16" rx="4.5" fill="#d6249f" /><rect x="3.4" y="3.4" width="9.2" height="9.2" rx="2.8" fill="none" stroke="#fff" strokeWidth="1.3" /><circle cx="8" cy="8" r="2.2" fill="none" stroke="#fff" strokeWidth="1.3" /><circle cx="11.2" cy="4.8" r="0.7" fill="#fff" /></svg>;

function AdCard({ a, k, lib }: { a: Ad; k: number; lib: AdLibrary }) {
  return (
    <article className="cd12-a-ad" style={{ '--k': k } as CSSProperties}>
      <p className={`cd12-a-state${a.off ? ' is-off' : ''}`}><i />{a.off ? 'Inactive' : 'Active'}</p>
      <p className="cd12-a-meta">Library ID: {String(1048213370 + k * 7919 * 13).slice(0, 10)}</p>
      <p className="cd12-a-meta">Started running on {a.when}</p>
      <p className="cd12-a-meta cd12-a-plat">Platforms <Fb /><Ig /></p>
      <p className="cd12-a-details">See ad details</p>
      <div className="cd12-a-who">{lib.logo ? <img src={lib.logo} alt="" /> : <i>{lib.initial}</i>}<p><b>{lib.brand}</b><span>Sponsored</span></p></div>
      <p className="cd12-a-text">{a.text}</p>
      <div className="cd12-a-media"><img src={`${lib.dir}${a.src}.webp`} alt="" loading="lazy" draggable={false} /><span>{a.len}</span></div>
      <div className="cd12-a-cta"><p><span>{lib.site}</span><b>{a.head}</b></p><em>Learn more</em></div>
    </article>
  );
}

export default function Cd12Ads({ lib = MATIC }: { lib?: AdLibrary }) {
  return (
    <div className="cd12-a" role="img" aria-label={`The Meta Ad Library, searched for ${lib.brand}: every ad they have run, in a grid`}>
      <header className="cd12-a-top">
        <svg viewBox="0 0 36 18" className="cd12-a-meta-logo"><path d="M4.6 2.2C2 2.2.5 5.8.5 9.2c0 3.2 1.4 6.4 4.3 6.4 2.3 0 3.9-2.2 5.9-5.7l1.2-2.1C13.7 4.7 15.4 2.2 18 2.2c3.3 0 5.5 4.4 5.5 7.6 0 3.1-1.3 5.8-3.6 5.8-2.6 0-4.4-3.1-6.6-7.3l-.9-1.6C10.3 3.9 8.3 2.2 4.6 2.2z" fill="none" stroke="#0866ff" strokeWidth="2.2" strokeLinejoin="round" /></svg>
        <span className="cd12-a-name">Ad Library</span>
        <nav><span>Ad Library Report</span><span>Ad Library API</span><span>Branded content</span></nav>
      </header>
      <div className="cd12-a-search">
        <span className="cd12-a-pill">United States ▾</span>
        <span className="cd12-a-pill">All ads ▾</span>
        <span className="cd12-a-field"><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.8" fill="none" stroke="#65676b" strokeWidth="1.6" /><path d="m10.6 10.6 3.4 3.4" stroke="#65676b" strokeWidth="1.6" strokeLinecap="round" /></svg>{lib.brand}</span>
      </div>
      <div className="cd12-a-bar">
        <p><b>{lib.results}</b><span>These results include ads that use {lib.brand}&rsquo;s name and run under their Page.</span></p>
        <span className="cd12-a-pill">Filters</span><span className="cd12-a-pill">Sort by ▾</span>
      </div>
      <div className="cd12-a-feed">
        {lib.feed ? <div className="cd12-a-grid is-pic"><img src={lib.feed} alt="" /><img src={lib.feed} alt="" /></div> : (
        <div className="cd12-a-grid">
          {[...lib.ads, ...lib.ads].map((a, k) => <AdCard key={k} a={a} k={k % lib.ads.length} lib={lib} />)}
        </div>
        )}
      </div>
    </div>
  );
}
