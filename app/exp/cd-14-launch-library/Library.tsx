'use client';

import dynamic from 'next/dynamic';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Group, Item, Shelf } from './items';
import { liveItems } from './live-list';
import '../cd-14/_y/grids/centred.css';
import '../cd-14/_y/grids/launch-grids.css';
import './library.css';

const Live = dynamic(() => import('./live'), { ssr: false });
const GROUPS: [Group, string][] = [['figjam', 'FigJam boards'], ['ideas', 'Ideation'], ['story', 'Storyboards'], ['work', 'Creative director and team'], ['refs', 'References and props'], ['tiles', 'Built tiles'], ['film', 'Launch film']];
const KEY = 'cd14-launch-library';
const isLive = (i: Item) => i.src.includes(':');

// a built piece, there once it is near the screen
function Near({ slug, what }: { slug: string; what: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setNear(true); } }, { rootMargin: '60% 0px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className="lb-live">{near && <Live slug={slug} what={what} />}</div>;
}

const Card = memo(function Card({ item, slug, on, pick, view }: { item: Item; slug: string; on: boolean; pick: (id: string) => void; view: (item: Item, slug: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  return (
    <li className="lb-card" data-on={on || undefined} data-wide={(item.group === 'figjam' && isLive(item)) || undefined} onPointerEnter={() => video.current?.play().catch(() => {})} onPointerLeave={() => video.current?.pause()}>
      <div className="lb-media" data-paper={item.src.includes('/rejects/') || undefined} inert>
        {isLive(item) ? <Near slug={slug} what={item.src} />
          : item.clip ? <video ref={video} src={item.clip} poster={item.src} muted loop playsInline preload="none" />
            : <img src={item.src} alt="" loading="lazy" decoding="async" />}
      </div>
      <button className="lb-pick" aria-pressed={on} aria-label={`${item.id}, ${item.name}`} onClick={() => pick(item.id)}><span aria-hidden="true">{on ? '✓' : ''}</span></button>
      <p><span>{item.id}</span>{item.name}</p>
      <div className="lb-tags">{item.clip && <span>Clip</span>}{item.used && <span data-now="">{item.used}</span>}</div>
      <button className="lb-view" onClick={() => view(item, slug)} aria-label={`View ${item.id} larger`}>View</button>
    </li>
  );
});

export default function Library({ shelves }: { shelves: Shelf[] }) {
  const all = useMemo(() => shelves.map((s) => ({ ...s, items: [...liveItems(s.slug, s.code), ...s.items] })), [shelves]);
  const [picked, setPicked] = useState<string[]>([]);
  const [group, setGroup] = useState<Group | 'all' | 'picked'>('all');
  const [open, setOpen] = useState<{ item: Item; slug: string } | null>(null);
  const [copied, setCopied] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);

  // the picks are kept in this browser
  useEffect(() => { try { setPicked(JSON.parse(localStorage.getItem(KEY) ?? '[]')); } catch { /* none kept */ } }, []);
  const save = useCallback((f: (p: string[]) => string[]) => setPicked((p) => { const n = f(p); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* not kept */ } return n; }), []);
  const pick = useCallback((id: string) => { setCopied(''); save((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])); }, [save]);
  const view = useCallback((item: Item, slug: string) => { setOpen({ item, slug }); dialog.current?.showModal(); }, []);

  const list = all.map((s) => ({ brand: s.brand, items: s.items.filter((i) => picked.includes(i.id)) })).filter((s) => s.items.length)
    .map((s) => `${s.brand}\n${s.items.map((i) => `${i.id} ${i.name}`).join('\n')}`).join('\n\n');
  const copy = async () => { try { await navigator.clipboard.writeText(list); setCopied('Copied'); } catch { setCopied('Copy it from here:'); } };

  return (
    <main className="lg lb">
      <h1>Everything we have for the six launches</h1>
      <p className="lg-sub">Click a picture to pick it. Copy the list at the bottom and send it to me, with where each one goes.</p>
      <nav className="lb-nav" aria-label="Launches and kinds">
        <div>{all.map((s) => <a key={s.slug} href={`#${s.slug}`}>{s.brand === 'Deel' ? 'Deel Akai' : s.brand}</a>)}</div>
        <div>{([['all', 'All'], ...GROUPS, ['picked', `Picked (${picked.length})`]] as [typeof group, string][]).map(([g, name]) => <button key={g} aria-pressed={group === g} onClick={() => setGroup(g)}>{name}</button>)}</div>
      </nav>
      {all.map((s) => (
        <section key={s.slug} id={s.slug} className="lb-shelf">
          <h2>{s.brand} <span>{s.what}</span></h2>
          {GROUPS.map(([g, name]) => {
            const items = s.items.filter((i) => i.group === g && (group === 'all' || group === g || (group === 'picked' && picked.includes(i.id))));
            return items.length > 0 && (
              <div key={g}>
                <h3>{name} <span>{items.length}</span></h3>
                <ul>{items.map((i) => <Card key={i.id} item={i} slug={s.slug} on={picked.includes(i.id)} pick={pick} view={view} />)}</ul>
              </div>
            );
          })}
        </section>
      ))}
      {picked.length > 0 && (
        <div className="lb-bar">
          <p>{picked.length} picked</p>
          {copied.startsWith('Copy it') ? <textarea readOnly value={list} rows={4} aria-label="Your picks" onFocus={(e) => e.target.select()} /> : <p className="lb-ids">{picked.join(', ')}</p>}
          <button onClick={() => { if (window.confirm('Clear all your picks?')) save(() => []); }}>Clear</button>
          <button data-main="" onClick={copy}>{copied === 'Copied' ? 'Copied' : 'Copy list'}</button>
        </div>
      )}
      <dialog ref={dialog} className="lb-dialog" onClose={() => setOpen(null)} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        {open && (
          <div>
            <div className="lb-big">{isLive(open.item) ? <Near slug={open.slug} what={open.item.src} /> : open.item.clip ? <video src={open.item.clip} poster={open.item.src} autoPlay muted loop playsInline controls /> : <img src={open.item.src} alt={open.item.name} />}</div>
            <footer><p><span>{open.item.id}</span>{open.item.name}</p><button onClick={() => pick(open.item.id)}>{picked.includes(open.item.id) ? 'Remove' : 'Pick'}</button><button onClick={() => dialog.current?.close()}>Close</button></footer>
          </div>
        )}
      </dialog>
    </main>
  );
}
