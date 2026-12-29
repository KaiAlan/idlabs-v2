import type { Metadata, Viewport } from 'next';
import { NOINDEX } from '../../../components/seo';
import { preload } from 'react-dom';
import Folder from './Folder';
import { PAGES } from './pages';
import '../hg/hg.css';
import './hg4.css';

/* /exp/hg-4 (2026-12-29, the user's two pictures of a see-through blue folder): that folder and nothing else, live, meant for the fourth
   fold of the Head of Growth page. The words on it are the client's (the opening sentence's numbers, the fourth fold's heading). */

export const metadata: Metadata = { title: 'Head of Growth, folder — Identity Labs', robots: NOINDEX };
export const viewport: Viewport = { themeColor: '#040302' };

export default function HeadOfGrowthFolderPage() {
  preload('/experiment/fonts/season-mix-regular.otf', { as: 'font', type: 'font/otf', crossOrigin: '' });
  for (const name of ['films', 'pics']) preload(`/assets/hg-4/${name}.webp`, { as: 'fetch', crossOrigin: 'anonymous' });
  return (
    <main className="hg4">
      <h1>Head of Growth at Identity Labs: founder level ownership to run launches end-to-end</h1>
      <Folder />
      {/* the pages' words, for those who cannot see them drawn */}
      <div className="hg4-read">{PAGES.map((p) => <section key={p.title}><h2>{p.title}</h2>{p.text.map(([, t]) => <p key={t}>{t}</p>)}</section>)}</div>
    </main>
  );
}
