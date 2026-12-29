'use client';

import { useCallback, useRef, useState, type CSSProperties } from 'react';
import { Words } from './HgMore';
import { useArrive } from './useArrive';
import HgFigure from './HgFigure';

/* The client's eighth fold (2026-12-29), after wabi's end page on their Notion: the line, and a dome coming up from the foot of the screen to
   press. Theirs is glass; this is made of the page's marks. It swells under the pointer.
   The copy: "it opens to some page where they can reach out". Until there is one, the role itself. */
export default function HgJoin() {
  const section = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  useArrive(section, 0.3, useCallback(() => setOn(true), []));
  return (
    <section className="hgj" ref={section} aria-labelledby="hgj-head">
      <h2 id="hgj-head" data-rise=""><Words>Unleash the dog in you</Words></h2>
      <a href="/careers/head-of-growth" data-rise="" data-bit="" style={{ '--i': 1 } as CSSProperties}><HgFigure kind="dome" on={on} delay={200} /><span>Join us</span></a>
    </section>
  );
}
