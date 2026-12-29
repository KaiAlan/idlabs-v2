import { Children, type CSSProperties, type ReactNode } from 'react';

/* The folds after the clients, on a held screen of their own that lies over the first one's (hg.css .hg-more): one fold gives way to the
   next exactly as the hero does to the clients (2026-12-29, the user). HgIntro, the section before, runs it all: the scroll, one fold to
   a scroll, and the change. Windows too small for the graph, and phones: the folds just follow each other.
   Each child is a fold; what goes one after another inside it is marked data-bit, words with Words. */
export const DECK = '(min-width: 1000px) and (min-height: 620px)'; // own.css's and late.css's too

export default function HgMore({ children }: { children: ReactNode }) {
  return <div className="hg-more" style={{ '--folds': Children.count(children) } as CSSProperties}><div className="hg-more-stage">{children}</div></div>;
}

export const Words = ({ children }: { children: string }) => <>{children.split(' ').flatMap((w, i) => [i ? ' ' : '', <span key={i} className="hg-bit" data-bit="">{w}</span>])}</>;

// is this fold, or what is in it, on the held screen; and is it there now
export const foldOf = (e: Element) => (window.matchMedia(DECK).matches ? e.closest<HTMLElement>('.hg-more-stage > *') : null);
