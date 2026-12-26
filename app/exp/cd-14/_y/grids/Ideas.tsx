import type { ReactNode } from 'react';
import { SCENES } from './scenes';
import './ideas.css';

/* a launch's ideas in four formats (cards, columns, notes, list), each with the px it is drawn at, for /exp/cd-14-launch-library
   and the Bentos (centred.ts `pick`); scaled to its box by its --wide and --tall */
type Idea = { text: string; keep?: boolean };
// a launch's sections, by name, the kept idea first
const sectionsOf = (slug: string) => {
  const { sections, notes } = SCENES[slug].jam;
  return sections.map((s) => ({ title: s.title, ideas: notes.filter((n) => n.x >= s.x - 8 && n.x < s.x + s.w && n.y >= s.y - 8 && n.y < s.y + s.h).map((n): Idea => ({ text: n.text, keep: !!n.keep })).sort((a, b) => Number(!!b.keep) - Number(!!a.keep)) }));
};
const mix = (slug: string, n: number, max: number): Idea[] => {
  const all = sectionsOf(slug).flatMap((s) => s.ideas), kept = all.filter((x) => x.keep), rest = all.filter((x) => !x.keep && x.text.length <= max);
  const cut = Array.from({ length: n - 2 }, (_, i) => rest[Math.floor(((i + 0.5) * rest.length) / (n - 2))]);
  return [...cut.slice(0, 1), kept[0], ...cut.slice(1, -1), kept[1] ?? kept[0], ...cut.slice(-1)];
};
const Column = ({ s }: { s: { title: string; ideas: Idea[] } }) => <div><h4>{s.title}</h4><ul>{s.ideas.slice(0, 5).map((x) => <li key={x.text} data-keep={x.keep || undefined}>{x.text}</li>)}</ul></div>;
export const IDEAS: Record<string, (slug: string) => [node: ReactNode, wide: number, tall: number]> = {
  cards: (slug) => [<ul className="lf lf-cards">{mix(slug, 6, 24).map((x) => <li key={x.text} data-keep={x.keep || undefined}>{x.text}</li>)}</ul>, 288, 736],
  columns: (slug) => [<div className="lf lf-cols">{sectionsOf(slug).slice(1, 4).map((s) => <Column key={s.title} s={s} />)}</div>, 700, 624],
  column: (slug) => [<div className="lf lf-cols" data-one=""><Column s={sectionsOf(slug)[1]} /></div>, 320, 516], // the first of them, for a tall tile
  notes: (slug) => [<ul className="lf lf-notes">{mix(slug, 12, 26).map((x) => <li key={x.text} data-keep={x.keep || undefined}>{x.text}</li>)}</ul>, 760, 580],
  list: (slug) => [<ol className="lf lf-list">{mix(slug, 9, 30).map((x) => <li key={x.text} data-keep={x.keep || undefined}>{x.text}</li>)}</ol>, 608, 720],
};
