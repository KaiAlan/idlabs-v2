'use client';

import { useCallback, useRef, useState, type CSSProperties } from 'react';
import { Words } from './HgMore';
import { useArrive } from './useArrive';
import HgFigure from './HgFigure';

/* The client's seventh fold (2026-12-29): what the job gives back. The figure is the heading: twenty years, a mark a month, the two of
   this role in orange. The words are the client's, exactly. */
const GIVES = [
  'A decorated portfolio of orchestrating 20+ launches for some of the most exciting companies on earth',
  'Driven tens of millions in directly attributable revenue',
  'Direct relationships with the founders, investors and operators behind each launch',
  'An understanding of the business and growth engine deeper than any role can teach you, short of being the founder.',
  'Learn an undeniable skill: getting 10M views for any product. Any company will be happy to hire you if you can guarantee virality.',
];

export default function HgReturn() {
  const section = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  useArrive(section, 0.3, useCallback(() => setOn(true), []));
  return (
    <section className="hgr" ref={section} aria-labelledby="hgr-head">
      <h2 id="hgr-head" className="hgl-head" data-rise=""><Words>And in return, 2 years in this role will give you what takes most people 20</Words></h2>
      <div className="hgr-fig" data-rise="" data-bit="" style={{ '--i': 1 } as CSSProperties}><HgFigure kind="years" on={on} delay={500} /></div>
      <ul>{GIVES.map((g, i) => <li key={g} data-rise="" data-bit="" style={{ '--i': i + 2 } as CSSProperties}>{g}</li>)}</ul>
    </section>
  );
}
