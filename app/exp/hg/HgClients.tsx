'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

/* The second fold (2026-12-28, the user): cd-15's clients, a fold of its own on the same held screen
   (HgIntro brings it in: data-here, once it has come), in the sentence's column and size. The line small, the companies by name; hovering one
   turns it into its logo, its edges alive, the others blurred. Touch has no hover: the logos take turns by themselves, and a tap
   shows one. */

type Client = { name: string; src: string; ratio: number; boost?: number; phone: number };
const C = (f: string) => `/assets/clients/${f}.svg`;
// (their order on the page: MID, or FOUR on /exp/hg-2); on phones (`phone`, their order there) seven
const CLIENTS: Client[] = [
  { name: 'SpaceX', src: C('spacex'), ratio: 400 / 50, phone: 0 },
  { name: 'OpenAI', src: C('openai'), ratio: 269.6592 / 72.5157, phone: 3 },
  { name: 'Lightspeed', src: C('lightspeed'), ratio: 600.04 / 121.64, boost: 1.2, phone: 4 },
  { name: 'Cursor', src: C('cursor'), ratio: 2193 / 545, boost: 1.06, phone: 1 },
  { name: 'Wispr Flow', src: C('wispr'), ratio: 446 / 125, phone: 7 },
  { name: 'Sequoia', src: C('sequoia'), ratio: 180 / 24.043, phone: 10 },
  { name: 'Kleiner Perkins', src: C('kleinerperkins'), ratio: 117.33 / 23.62, boost: 1.15, phone: 12 },
  { name: 'Deel', src: '/assets/deel.svg', ratio: 59.2933 / 20.2546, phone: 2 },
  { name: 'Airwallex', src: C('airwallex'), ratio: 102.088 / 13.952, phone: 11 },
  { name: 'Gamma', src: '/assets/gamma.svg', ratio: 78.8959 / 13.6753, phone: 8 },
  { name: 'Andreessen Horowitz', src: C('a16z'), ratio: 733.88 / 260.74, boost: 1.3, phone: 5 },
  { name: 'Lovable', src: C('lovable'), ratio: 911 / 155, phone: 6 },
  { name: 'Pocket FM', src: C('pocketfm'), ratio: 340 / 53, phone: 9 },
  { name: 'Matic', src: C('matic'), ratio: 181 / 52, boost: 0.9, phone: 13 },
];
// a logo's height, in em of the names' size, so each covers about as much as a name does
const fit = (ratio: number, boost = 1) => (Math.sqrt(7200 / ratio) * boost) / 48;
// /exp/hg-2: four rows of one width
const FOUR = 'SpaceX, OpenAI, Lightspeed, Cursor, Andreessen Horowitz, Sequoia, Deel, Kleiner Perkins, Gamma, Wispr Flow, Lovable, Airwallex, Pocket FM, Matic'
  .split(', ').map((n) => CLIENTS.find((c) => c.name === n)!);
// /exp/hg: cd-15's order, in its centred rows
const MID = 'SpaceX, OpenAI, Andreessen Horowitz, Sequoia, Lightspeed, Cursor, Kleiner Perkins, Deel, Lovable, Airwallex, Gamma, Pocket FM, Wispr Flow, Matic'
  .split(', ').map((n) => CLIENTS.find((c) => c.name === n)!);
const SEEDS = [1, 7, 13, 21];

export default function HgClients({ four = false }: { four?: boolean }) {
  const section = useRef<HTMLElement>(null);
  const [on, setOn] = useState<number | null>(null);
  const [quiet, setQuiet] = useState(false); // shown by itself: nothing blurs
  const leave = useRef(0), touched = useRef(0);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let n = 0;
    if (!window.matchMedia('(hover: none)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // in the page's own scroll (/exp/hg-2), not on HgIntro's screen: here while it is on the screen
    const io = el.closest('.hg-stage') ? null : new IntersectionObserver(([e]) => el.toggleAttribute('data-here', e.isIntersecting), { threshold: 0.4 });
    io?.observe(el);
    const turn = window.setInterval(() => {
      if (document.hidden || !el.hasAttribute('data-here') || performance.now() - touched.current < 4000) return;
      setQuiet(true);
      setOn((n++ * 5) % CLIENTS.length); // about the list, not along it
    }, 1900);
    return () => { io?.disconnect(); window.clearInterval(turn); window.clearTimeout(leave.current); };
  }, []);

  const pick = (target: EventTarget) => {
    window.clearTimeout(leave.current);
    const li = (target as HTMLElement).closest<HTMLElement>('li[data-i]');
    if (li) { setQuiet(false); setOn(Number(li.dataset.i)); } // over a gap: the last one stays
  };

  return (
    <section className="hg-clients" ref={section} aria-labelledby="hg-clients-line">
      <svg className="hg-boil" width="0" height="0" aria-hidden="true" focusable="false">
        {SEEDS.map((seed, k) => (
          <filter key={seed} id={`hg-boil-${k}`} x="-10%" y="-20%" width="120%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
      </svg>
      <h2 id="hg-clients-line">We only work with category-defining companies</h2>
      <ul data-active={(on !== null && !quiet) || undefined}
        onPointerMove={(e) => { if (e.pointerType === 'mouse') pick(e.target); }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') leave.current = window.setTimeout(() => setOn(null), 140); }}
        onClick={(e) => { touched.current = performance.now(); pick(e.target); }}>
        {(four ? FOUR : MID).map((c, i) => {
          const h = fit(c.ratio, c.boost);
          return (
            <li key={c.name} data-i={i} data-on={on === i || undefined} style={{ '--p': c.phone } as CSSProperties}>
              <span className="hg-name">{c.name}</span>
              <span className="hg-logo" aria-hidden="true" style={{ width: `${(c.ratio * h).toFixed(3)}em`, height: `${h.toFixed(3)}em` }}>
                <span style={{ '--src': `url('${c.src}')` } as CSSProperties} />
              </span>
              <span className="hg-comma" aria-hidden="true">{i < CLIENTS.length - 1 ? ',' : '.'}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
