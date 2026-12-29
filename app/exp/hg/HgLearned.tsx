'use client';

import { useCallback, useRef, useState, type CSSProperties } from 'react';
import { Words } from './HgMore';
import { useArrive } from './useArrive';
import HgFigure, { type Kind } from './HgFigure';

/* The client's fifth fold (2026-12-29): what three heads of growth have learned, as a lab sets out its findings (the user): three
   small figures, each drawn from its own quote (HgFigure), in the rows of the client's Notion page: beside each who found it and the
   words, exactly the client's. */

const HEAD = 'Counter-intuitive things our heads of growth have learned from running launches';
const SAID: [name: string, kind: Kind, words: string][] = [
  ['Vijay', 'words', '“Once a user dictates 4,000 words on Wispr flow, they’re retained for life. All their marketing decisions are downstream of this”'],
  ['Adam', 'rates', '“Wispr Flow is 200% more accurate because unlike other speech-to-text tools it focuses more on zero edit rate as opposed to zero error rate”'],
  ['Sophia', 'processes', '“Akai’s whole GTM strategy was shaped by a $100K refund guarantee if Akai is not able to automate 30% of all F&A processes”'],
];
const nth = (i: number) => ({ '--i': i }) as CSSProperties;

export default function HgLearned() {
  const section = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  useArrive(section, 0.3, useCallback(() => setOn(true), []));
  return (
    <section className="hgl" ref={section} aria-labelledby="hgl-head">
      <h2 id="hgl-head" className="hgl-head" data-rise=""><Words>{HEAD}</Words></h2>
      <ul>
        {SAID.map(([name, kind, words], i) => (
          <li key={name} data-rise="" data-bit="" style={nth(i + 1)}>
            <HgFigure kind={kind} on={on} delay={500 + i * 350} />
            <figure>
              <figcaption>{name}</figcaption>
              <blockquote>{words}</blockquote>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
