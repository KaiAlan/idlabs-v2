'use client';

import { useCallback, useRef, useState, type CSSProperties } from 'react';
import { Words } from './HgMore';
import { useArrive } from './useArrive';
import HgFigure from './HgFigure';

/* The client's third fold (2026-12-29): the impact. The figure is the sentence over it: a thousand marks, a million views each, a hundred
   of them turned to revenue. Then what five founders say. The client wants the founders' videos and their Salesforce and Looker graphs
   here: none has come, and none is made up; each goes in its founder's column.
   The words are the client's, but one: their "$30K followers and >5M ARR" has its dollar sign on the wrong number. */
const SAY: [who: string, much: string, what: string][] = [
  ['Mehul', '$4M', 'lift in sales'],
  ['Karan', '$6M', 'in pipeline'],
  ['Kennan', '$4M', 'ARR in 7 days'],
  ['Athena', '>$5M', 'ARR and 30K followers'],
  ['Alex', '$10M', 'ARR'],
];

export default function HgImpact() {
  const section = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  useArrive(section, 0.3, useCallback(() => setOn(true), []));
  return (
    <section className="hgi" ref={section} aria-labelledby="hgi-head">
      <h2 id="hgi-head" className="hgl-head" data-rise=""><Words>We’re the only company in the world with the ability and track record to guarantee 10M views on any launch we do.</Words></h2>
      <p data-rise="" data-bit="" style={{ '--i': 1 } as CSSProperties}>So far, we’ve turned 1B+ views into $100M+ in directly attributable revenue for our clients.</p>
      <div className="hgi-fig" data-rise="" data-bit="" style={{ '--i': 2 } as CSSProperties}><HgFigure kind="views" on={on} delay={600} /></div>
      <ul>
        {SAY.map(([who, much, what], i) => (
          <li key={who} data-rise="" data-bit="" style={{ '--i': i + 3 } as CSSProperties}><span>{who}</span><strong>{much}</strong><span>{what}</span></li>
        ))}
      </ul>
    </section>
  );
}
