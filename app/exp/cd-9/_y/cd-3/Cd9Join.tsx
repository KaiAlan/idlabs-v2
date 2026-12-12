'use client';

import { useEffect, useRef, useState } from 'react';
import { ahaGlitch } from './Cd9Aha';
import './cd9-join.css';

/* /exp/cd-9 (2026-12-12, the user: a "Join" button right above the footer, as an old VHS / TV set's push
   buttons; then, after their picture of a TV/VCR combination, its tape door): the dark flap in the deck's
   face, marked in green. Hinged at its top, its foot goes in under the pointer, with a clack while the set's
   sound is on; let go it stays in, as with a tape going in, and the set glitches over to the role's page,
   where one applies. A plain link underneath: the keyboard, a new tab and no script work as on any other. */
/* Two finishes: the dark moulded plastic, and brushed aluminium, as the silver box sets (2026-12-12, the user:
   a silver one too), its mark lit in a smoked window, its line engraved. ?join=silver, or ?join=both to see
   them together; the dark one otherwise. */
type Finish = 'dark' | 'silver';
const finishes = (): Finish[] => {
  const q = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('join');
  return q === 'both' ? ['dark', 'silver'] : q === 'silver' ? ['silver'] : ['dark'];
};

export default function Cd9Join({ href }: { href: string }) {
  const [shown] = useState(finishes);
  const [inn, setIn] = useState(false);
  const ac = useRef<AudioContext | null>(null);

  useEffect(() => {
    // back from the role (the page kept as it was left): the key up again
    const back = (e: PageTransitionEvent) => { if (e.persisted) setIn(false); };
    window.addEventListener('pageshow', back);
    return () => { window.removeEventListener('pageshow', back); ac.current?.close(); ac.current = null; };
  }, []);

  // the key's clack: a few ms of noise through a band, and a low knock of the panel under it
  const clack = (down: boolean) => {
    if (!document.querySelector('.tv-sound[aria-pressed="true"]')) return;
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

  return (
    <section className="cd9-j" aria-label="Join">
      {shown.map((finish) => (
      <div key={finish} className="cd9-j-deck" data-finish={finish}>
        <div className="cd9-j-well">
          <a className="cd9-j-key" href={href} data-in={inn || undefined} draggable={false}
            onPointerDown={(e) => { if (e.button === 0) clack(true); }}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab or window: the link's own
              e.preventDefault();
              if (inn) return;
              if (e.detail === 0) clack(true); // by the keyboard
              else clack(false);
              setIn(true);
              ahaGlitch(() => window.location.assign(href));
            }}>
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
