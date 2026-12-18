'use client';

import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import './cd12-credits.css';
import { TOOLS } from '../../../../../components/flow/ToolsCollage';
import { PAPERS } from '../../../../../components/SectionThree';

/* /exp/cd-12 (2026-12-15, the user): a founders' note right before Join, played as a film's end credits: one
   screen, dark, the note and then the credits rolling up through it on their own, slowly and evenly, faded
   at the top and the foot. (2026-12-17, the user: no loop) once, up to the last card, which then stays in the middle;
   the wheel or a finger takes it back up meanwhile (2026-12-18, the user, again: not forward, the end credits' feel), and it goes on rolling by itself. It rolls only
   while the section is on the screen; scrolled back above it, it starts over next time. Reduced motion: all
   of it laid out still. The words are stand-ins (the user: dummy content for now). */

const LOGO = 120; // px: the fixed wordmark's strip at the screen's top, kept clear (2026-12-17, the user: stronger, from 76)
const END = 0.78; // the last card's rest, its middle as a fraction of the screen's height (2026-12-17, the user: lower than the middle; then lower still, 0.64 to 0.78)
const SPEED = 62; // px a second: a film's credits (2026-12-16, the user: very slightly slower, from 72)

/* (2026-12-17, the user: the footer gone, its links and the rest in the end credits, at the end) the site footer's
   (components/flow/FooterFib.tsx: its columns, offices, address, status and legal links), as credits */
type Link = { label: string; href?: string };
const FOOT: { role: string; links: Link[] }[][] = [
  [
    { role: 'Analytical tools', links: TOOLS.map((t) => ({ label: t.name, href: t.href })) },
    { role: 'Research papers', links: [{ label: 'X Algorithm', href: PAPERS[0]?.href }, { label: 'LinkedIn Algorithm', href: PAPERS[1]?.href }] },
  ],
  [
    { role: 'Join us', links: [{ label: 'About', href: '/about' }, { label: 'Creative director', href: '/careers/creative-director' }, { label: 'Head of growth', href: '/careers/head-of-growth' }, { label: 'Thinker-writer', href: '/careers/thinker-writer' }] },
    { role: 'Socials', links: [{ label: 'X / Twitter', href: 'https://x.com/IdentityLabsInc' }, { label: 'LinkedIn', href: 'https://www.linkedin.com/company/theidentitylabs' }] },
  ],
];
const OFFICES = ['San Francisco', 'London', 'Bangalore'];
const ADDRESS = '50 California Street, San Francisco, 94111';
const LEGAL = [{ label: 'Terms & Conditions', href: '/terms' }, { label: 'Privacy Policy', href: '/privacy' }];

// a link in the roll
const A = ({ l }: { l: Link }) => (
  <a href={l.href ?? '#'} {...(l.href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{l.label}</a>
);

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
    let y = 0, from = 0, to = 0, push = 0, raf = 0, then = 0, seen = false, begun = false;
    const size = () => {
      const H = el.clientHeight;
      from = H * 0.645; // the note just begun as it comes in: its label a little past the middle, the first lines under it
      to = H * END - (last.offsetTop + last.offsetHeight / 2); // (2026-12-17, the user: once, no loop) the last card at rest, a little below the middle
    };
    /* (2026-12-17, the user: the credits seen already from Join's screen) started where the screen shows it: the label
       near the screen's foot (80%), out of the section's faded top (a quarter), never lower than its own start */
    const start = () => {
      const H = el.clientHeight, top = el.getBoundingClientRect().top;
      return Math.max(H * 0.25, Math.min(from, window.innerHeight * 0.8 - top));
    };
    /* (2026-12-17) the faded top kept short (80px) while the section is only partly on screen, under Join, so the roll
       is read there too, and back to its 22% as the section comes to fill the screen */
    const put = () => {
      roll.style.transform = `translate3d(-50%, ${y.toFixed(1)}px, 0)`;
      const H = el.clientHeight, top = el.getBoundingClientRect().top;
      /* (2026-12-17, the user: at the page's end the roll ran under the wordmark at the top) the screen's top LOGO px kept
         clear of the roll wherever the section reaches them, its fade starting under them */
      const clear = Math.max(0, LOGO - top);
      el.style.setProperty('--f0', `${Math.round(clear)}px`);
      el.style.setProperty('--ft', `${Math.round(clear + Math.max(80, H * 0.22 - Math.max(0, top)))}px`);
    };
    const top = () => Math.max(from, y); // (the roll may have begun above its usual start, from Join's screen)
    /* rolling up on its own (2026-12-17, the user: once, to the end, then it stays), and moved by the wheel or a finger
       too (`push`, eased in), up or down, between its start and its end */
    const tick = (now: number) => {
      const dt = then ? Math.min(0.1, (now - then) / 1000) : 0;
      then = now;
      const step = push * Math.min(1, dt * 12);
      push -= step;
      // (2026-12-17, the user: never paused) rolling on while it is moved
      y = Math.min(top(), Math.max(to, y + step - SPEED * dt));
      put();
      raf = seen ? requestAnimationFrame(tick) : 0;
      if (!raf) then = 0;
    };
    /* the wheel and the finger: the roll's while the credits fill the screen and it has somewhere to go; else the
       page's (so the page scrolls back up once the roll is back at its start). Lenis leaves alone an event whose path
       has data-lenis-prevent: set here, before it gets the event at the window */
    const fills = () => { const r = el.getBoundingClientRect(); return r.top <= 2 && r.bottom >= window.innerHeight - 2; };
    const take = (dy: number) => {
      const at = y + push;
      /* (2026-12-18, the user: only back, upward, never forward: more of an end credits' feel; as 2026-12-17's first way)
         the wheel down left to the page. Near its start (within what it rolls in a third of a second) the wheel up goes
         to the page, as the roll moving on keeps it just under */
      if (!fills() || dy >= 0 || at >= top() - SPEED / 3) { el.removeAttribute('data-lenis-prevent'); return false; }
      el.setAttribute('data-lenis-prevent', '');
      push = Math.min(top(), Math.max(to, at - dy)) - y;
      if (!raf) { seen = true; raf = requestAnimationFrame(tick); }
      return true;
    };
    const wheel = (e: WheelEvent) => { if (take(e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY)) e.preventDefault(); };
    let ty = 0;
    const touchStart = (e: TouchEvent) => { ty = e.touches[0].clientY; };
    const touchMove = (e: TouchEvent) => { const t = e.touches[0].clientY; if (take(ty - t)) e.preventDefault(); ty = t; };
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('touchstart', touchStart, { passive: true });
    el.addEventListener('touchmove', touchMove, { passive: false });
    size();
    y = from;
    put();
    const io = new IntersectionObserver(([e]) => {
      // (2026-12-17) it rolls as soon as the section shows, from where the screen shows it
      seen = e.isIntersecting;
      // gone back above it: from the start, next time
      if (!e.isIntersecting && e.boundingClientRect.top > 0) { begun = false; push = 0; y = from; put(); }
      if (seen && !begun) { begun = true; y = start(); put(); }
      if (seen && !raf) raf = requestAnimationFrame(tick);
    }, { threshold: [0] });
    io.observe(el);
    let alive = true;
    document.fonts.ready.then(() => { if (alive) size(); });
    window.addEventListener('resize', size);
    return () => {
      alive = false; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', size);
      el.removeEventListener('wheel', wheel); el.removeEventListener('touchstart', touchStart); el.removeEventListener('touchmove', touchMove);
    };
  }, []);

  const content = (
    <>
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

          {FOOT.map((g, i) => (
            <dl className="cd12-cr-list" key={i}>
              {g.map((c) => <Row key={c.role} role={c.role}>{c.links.map((l, j) => <span key={l.label}>{j > 0 && <br />}<A l={l} /></span>)}</Row>)}
            </dl>
          ))}
          <dl className="cd12-cr-list">
            <Row role="Offices">{OFFICES.map((o, j) => <span key={o}>{j > 0 && <br />}{o}</span>)}</Row>
            <Row role="Address">{/* (2026-12-18, the user) the street, then San Francisco on the second line */}{ADDRESS.split(', ').map((part, i) => i === 1 ? <Fragment key={i}><br />{part}</Fragment> : <Fragment key={i}>{i ? ', ' : ''}{part}</Fragment>)}</Row>
            <Row role="Status"><span className="cd12-cr-dot" aria-hidden="true" />All systems operational</Row>
          </dl>

          <div className="cd12-cr-end">
            <p className="cd12-cr-mark">Identity <i>Labs</i></p>
            <p className="cd12-cr-sub">© 2026</p>
            <p className="cd12-cr-legal">{LEGAL.map((l) => <A key={l.label} l={l} />)}</p>
          </div>
    </>
  );

  return (
    <section className="cd12-cr" ref={root} aria-label="A note from the founders">
      <div className="cd12-cr-roll">
        {content}
      </div>
    </section>
  );
}
