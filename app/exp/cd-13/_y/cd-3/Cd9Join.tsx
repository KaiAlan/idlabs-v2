'use client';

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { ahaGlitch } from './Cd9Aha';
import { Aside } from './Cd10Notes';
import './cd9-join.css';

/* /exp/cd-9 (2026-12-12, the user: a "Join" button right above the footer, as an old VHS / TV set's push
   buttons; then, after their picture of a TV/VCR combination, its tape door): the dark flap in the deck's
   face, marked in green. Hinged at its top, its foot goes in under the pointer, with a clack while the set's
   sound is on; let go it stays in, as with a tape going in, and the set glitches over to the role's page,
   where one applies. A plain link underneath: the keyboard, a new tab and no script work as on any other. */
/* Two finishes: the dark moulded plastic, and brushed aluminium, as the silver box sets (2026-12-12, the user:
   a silver one too), its mark lit in a smoked window, its line engraved. ?join=silver, or ?join=both to see
   them together; the dark one otherwise. */
/* drawn (/exp/cd-10, 2026-12-13, the user: the key looked out of place on the dark page, and a line circled by
   hand didn't look clickable): a solid light button in the cards' shape, the deck's two faces on it and an arrow
   drawn by hand, a scribble pointing at it. Under the pointer the arrow goes on and the set splits its edges
   red and blue. */
type Finish = 'dark' | 'silver';
const finishes = (): Finish[] => {
  const q = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('join');
  return q === 'both' ? ['dark', 'silver'] : q === 'silver' ? ['silver'] : ['dark'];
};

export default function Cd9Join({ href, drawn = false }: { href: string; drawn?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [shown] = useState(finishes);
  const [inn, setIn] = useState(false);
  const ac = useRef<AudioContext | null>(null);

  useEffect(() => {
    // back from the role (the page kept as it was left): the key up again
    const back = (e: PageTransitionEvent) => { if (e.persisted) setIn(false); };
    window.addEventListener('pageshow', back);
    return () => { window.removeEventListener('pageshow', back); ac.current?.close(); ac.current = null; };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!drawn || !el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.in = ''; io.disconnect(); } }, { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, [drawn]);

  // the key's clack: a few ms of noise through a band, and a low knock of the panel under it
  const clack = (down: boolean) => {
    if (!document.querySelector('.tv-sound-btn[aria-pressed="true"]')) return;
    const c = (ac.current ??= new AudioContext()), t = c.currentTime;
    const len = Math.round(c.sampleRate * 0.03), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.16));
    const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    n.buffer = buf; f.type = 'bandpass'; f.frequency.value = down ? 1900 : 2900; f.Q.value = 0.8; g.gain.value = down ? 0.35 : 0.2;
    n.connect(f).connect(g).connect(c.destination); n.start(t);
    if (!down) return;
    const o = c.createOscillator(), k = c.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.06);
    k.gain.setValueAtTime(0.22, t); k.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(k).connect(c.destination); o.start(t); o.stop(t + 0.09);
  };

  const press = {
    href, draggable: false,
    onPointerDown: (e: ReactPointerEvent) => { if (e.button === 0) clack(true); },
    onClick: (e: ReactMouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab or window: the link's own
      e.preventDefault();
      if (inn) return;
      if (e.detail === 0) clack(true); // by the keyboard
      else clack(false);
      setIn(true);
      ahaGlitch(() => window.location.assign(href));
    },
  };

  if (drawn) return (
    <section className="cd9-j cd9-jd" aria-label="Join" ref={root}>
      <a className="cd9-jd-link" {...press}>
        <Aside side="l">your turn</Aside>
        <span className="cd9-jd-face">
          <span>Join as a <em>Creative Director</em></span>
          <svg viewBox="0 0 44 22" aria-hidden="true"><path d="M2 12.5C13 9.6 27 9.4 41 11.4" /><path d="M32.5 4C35 7 38 9.6 41 11.4C37.6 13.2 34.6 15.6 32 18.8" /></svg>
        </span>
      </a>
    </section>
  );

  return (
    <section className="cd9-j" aria-label="Join">
      {shown.map((finish) => (
      <div key={finish} className="cd9-j-deck" data-finish={finish}>
        <div className="cd9-j-well">
          <a className="cd9-j-key" data-in={inn || undefined} {...press}>
            <span className="cd9-j-cap">
              <span className="cd9-j-mark">Join</span>
              <span className="cd9-j-sub">Creative Director</span>
            </span>
          </a>
        </div>
      </div>
      ))}
    </section>
  );
}
