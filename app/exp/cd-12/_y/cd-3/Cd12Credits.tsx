'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import './cd12-credits.css';

/* /exp/cd-12 (2026-12-15, the user): a founders' note right before Join, played as a film's end credits: one
   screen, dark, the note and then the credits rolling up through it on their own, slowly and evenly, faded
   at the top and the foot, until the last card (the wordmark) comes to rest in the middle; held a moment, then from the start again. It rolls only
   while the section is on the screen; scrolled back above it, it starts over next time. Reduced motion: all
   of it laid out still. The words are stand-ins (the user: dummy content for now). */

const HOLD = 3, FADE = 0.8; // s: the last card held, then the roll fading before it starts over
const SPEED = 62; // px a second: a film's credits (2026-12-16, the user: very slightly slower, from 72)
const WAIT = 1; // s: held at its start once it fills the screen, before it rolls (2026-12-16, the user: start from just the label and the first lines, not partway through)

const Row = ({ role, children }: { role: string; children: ReactNode }) => (
  <div className="cd12-cr-row"><dt>{role}</dt><dd>{children}</dd></div>
);

export default function Cd12Credits() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const roll = el.querySelector<HTMLElement>('.cd12-cr-roll')!;
    const last = el.querySelector<HTMLElement>('.cd12-cr-end')!;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.dataset.still = ''; return; }
    let y = 0, from = 0, to = 0, raf = 0, then = 0, seen = false;
    const size = () => {
      const H = el.clientHeight;
      from = H * 0.645; // the note just begun as it comes in: its label a little past the middle, the first lines under it (the user: not a blank screen, not too much)
      to = H / 2 - (last.offsetTop + last.offsetHeight / 2); // the last card at rest in the middle
    };
    const put = () => { roll.style.transform = `translate3d(-50%, ${y.toFixed(1)}px, 0)`; };
    /* round and round (the user): the last card held a moment, the roll fading out, and in again from the
       start; `rest`: how long it has been held or fading, s */
    let rest = 0, wait = 0;
    const tick = (now: number) => {
      const dt = then ? Math.min(0.1, (now - then) / 1000) : 0;
      then = now;
      if (wait < WAIT) wait += dt;
      else if (y > to) y = Math.max(to, y - SPEED * dt);
      else {
        rest += dt;
        if (rest >= HOLD + FADE) { rest = 0; wait = 0; y = from; roll.style.opacity = ''; }
        else if (rest >= HOLD) roll.style.opacity = (1 - (rest - HOLD) / FADE).toFixed(3);
      }
      put();
      raf = seen ? requestAnimationFrame(tick) : 0;
      if (!raf) then = 0;
    };
    size();
    y = from;
    put();
    const io = new IntersectionObserver(([e]) => {
      // it rolls once the section fills the screen, and keeps rolling while half of it shows
      seen = e.intersectionRatio >= (raf ? 0.5 : 0.97);
      // gone back above it: from the start, next time
      if (!e.isIntersecting && e.boundingClientRect.top > 0) { y = from; rest = 0; wait = 0; roll.style.opacity = ''; put(); }
      if (seen && !raf) raf = requestAnimationFrame(tick);
    }, { threshold: [0, 0.5, 0.97] });
    io.observe(el);
    let alive = true;
    document.fonts.ready.then(() => { if (alive) { const was = y === from; size(); if (was) { y = from; put(); } } });
    window.addEventListener('resize', size);
    return () => { alive = false; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', size); };
  }, []);

  return (
    <section className="cd12-cr" ref={root} aria-label="A note from the founders">
      <div className="cd12-cr-roll">
        <p className="cd12-cr-label">A note from the founders</p>
        <div className="cd12-cr-note">
          <p>We didn&rsquo;t start Identity Labs to make ads.</p>
          <p>We started it because the best products we knew were launching to silence, and the worst ones were launching to millions. The difference was never the product. It was the story, and the person who found it.</p>
          <p>That person is a creative director. Not a title on a slide: the one who sits with a founder until the product makes sense, throws away four hundred ideas without flinching, and stays up until the cut is right.</p>
          <p>Every launch on this page started with someone like that. The next one starts with you.</p>
        </div>
        <p className="cd12-cr-sign">[Founder] &amp; [Founder]</p>
        <p className="cd12-cr-sub">Co-founders, Identity Labs</p>

        <dl className="cd12-cr-list">
          <Row role="Written by">[Founder name]<br />[Founder name]</Row>
          <Row role="For">The next Creative Director</Row>
        </dl>
        <dl className="cd12-cr-list">
          <Row role="Launches">Wispr Flow<br />Matic<br />PlayerZero<br />Fish Audio<br />Pocket FM<br />PolyAI<br />Cartesia<br />Gamma</Row>
        </dl>
        <dl className="cd12-cr-list">
          <Row role="Ideas rejected">400+ a launch</Row>
          <Row role="Storyboards">Every frame, by hand</Row>
          <Row role="Briefings">Mostly at 2am</Row>
          <Row role="Views">Billions</Row>
        </dl>
        <dl className="cd12-cr-list">
          <Row role="Starring">You</Row>
        </dl>

        <div className="cd12-cr-end">
          <p className="cd12-cr-mark">Identity <i>Labs</i></p>
          <p className="cd12-cr-sub">© 2026</p>
        </div>
      </div>
    </section>
  );
}
