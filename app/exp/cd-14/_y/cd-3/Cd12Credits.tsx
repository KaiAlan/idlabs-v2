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

/* (2026-12-18, the user: pulled up from the page's foot, Cd12Pull) `open` given: it rolls while open, from its start each
   time, and not by where the page is; `end`: the last card's rest (higher there, clear of the Join button docked under) */
/* from="foot" (2026-12-18, the user: the credits coming in from the very bottom once let go): rolling in from under the screen */
/* flow (2026-12-18, the user: scrolled up, the credits' text itself going back, as any page's): from then on the credits
   are the page's own: the roll laid out in the page (the section as tall as it), where it was on the screen kept, and
   its rolling the page scrolling itself on slowly, paused while the visitor scrolls, until the last card rests */
export default function Cd12Credits({ open, end: endAt = END, from: start0, flow = false }: { open?: boolean; end?: number; from?: 'foot'; flow?: boolean } = {}) {
  const root = useRef<HTMLElement>(null);
  const opened = useRef<(on: boolean) => void>(() => {});
  const toFlow = useRef<() => void>(() => {});
  const pulled = open !== undefined;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const roll = el.querySelector<HTMLElement>('.cd12-cr-roll')!;
    const last = el.querySelector<HTMLElement>('.cd12-cr-end')!;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.dataset.still = ''; return; }
    let y = 0, from = 0, to = 0, push = 0, raf = 0, then = 0, seen = false, begun = false, ceil = -Infinity;
    const size = () => {
      const H = el.clientHeight;
      from = H * 0.645; // the note just begun as it comes in: its label a little past the middle, the first lines under it
      to = H * endAt - (last.offsetTop + last.offsetHeight / 2); // (2026-12-17, the user: once, no loop) the last card at rest, a little below the middle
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
      // (laid out in the page: never placed by hand again; a late resize or the fonts had pushed it left by half its width)
      if ('flow' in el.dataset) return;
      roll.style.transform = `translate3d(-50%, ${y.toFixed(1)}px, 0)`;
      const H = el.clientHeight, top = el.getBoundingClientRect().top;
      /* (2026-12-17, the user: at the page's end the roll ran under the wordmark at the top) the screen's top LOGO px kept
         clear of the roll wherever the section reaches them, its fade starting under them */
      const clear = Math.max(0, LOGO - top);
      el.style.setProperty('--f0', `${Math.round(clear)}px`);
      el.style.setProperty('--ft', `${Math.round(clear + Math.max(80, H * 0.22 - Math.max(0, top)))}px`);
    };
    /* how far back it goes: its usual start, or where it began if lower. (2026-12-18, the user: scrolled up, the credits
       themselves going back) where it began, kept (ceil); it had been read off where it is, so it never went back */
    const top = () => Math.max(from, ceil);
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
      if ('flow' in el.dataset) { el.removeAttribute('data-lenis-prevent'); return false; }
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
    // pulled up (Cd12Pull): rolling from its start each time it opens, held at its start while away
    opened.current = (on: boolean) => {
      seen = on; push = 0;
      /* from the foot (2026-12-18, the user: a blank screen too long after letting go): just inside the screen's foot,
         gliding up quickly at first (push, eased in by tick) and then rolling on as ever */
      if (on) {
        begun = true;
        const H = el.clientHeight;
        y = ceil = start0 === 'foot' ? H * 0.94 : from;
        if (start0 === 'foot') push = -H * 0.32;
        put();
        if (!raf) raf = requestAnimationFrame(tick);
      }
      else { begun = false; y = from; ceil = -Infinity; put(); }
    };
    let flowRaf = 0, hold = 0;
    const pause = () => { hold = performance.now() + 1500; };
    /* (2026-12-18, the user: scrolling down not allowed there) while the credits fill the screen and still roll on, only
       back: the wheel, a finger or a key going down held (they roll on by themselves); going up as ever */
    const rolling = () => { const r = el.getBoundingClientRect(); return 'flow' in el.dataset && r.top <= 1 && r.bottom > window.innerHeight + 1; };
    const noDown = (e: Event) => { e.preventDefault(); e.stopImmediatePropagation(); };
    // (only a real move up holds the roll: a trackpad's idle or sideways events don't)
    const wheelGate = (e: WheelEvent) => { if (e.deltaY > 0 && rolling()) noDown(e); else if (e.deltaY < -1) pause(); };
    let fingerY = 0;
    const fingerAt = (e: TouchEvent) => { fingerY = e.touches[0]?.clientY ?? 0; pause(); };
    const fingerGate = (e: TouchEvent) => { const t = e.touches[0]?.clientY ?? fingerY; if (t < fingerY && rolling()) noDown(e); fingerY = t; };
    const keyGate = (e: KeyboardEvent) => { if ([' ', 'PageDown', 'ArrowDown', 'End'].includes(e.key) && !e.shiftKey && rolling()) noDown(e); else pause(); };
    toFlow.current = () => {
      if ('flow' in el.dataset) return;
      const H = window.innerHeight, before = roll.getBoundingClientRect().top;
      seen = false; push = 0; cancelAnimationFrame(raf); raf = 0;
      el.dataset.flow = '';
      el.removeAttribute('data-lenis-prevent');
      roll.style.transform = '';
      // room over the roll for where it was (never less than a third of the screen), and under it for the last card's rest
      el.style.paddingTop = `${Math.round(Math.max(before, H * 0.3))}px`;
      el.style.paddingBottom = `${Math.round(Math.max(0, H * (1 - endAt) - last.offsetHeight / 2))}px`;
      const l = (window as unknown as { __lenis?: { resize?: () => void; scrollTo: (y: number, o: object) => void } }).__lenis;
      const to = window.scrollY + (roll.getBoundingClientRect().top - before);
      l?.resize?.(); window.scrollTo(0, to); l?.scrollTo(to, { immediate: true, force: true });
      // rolling on: the page scrolled on at the credits' pace while they fill the screen, unless the visitor scrolls
      /* (2026-12-18, the user: stuck there) the pace kept in whole pixels: at 120 or 144 frames a second a frame's share is
         under half a pixel, and a scroll asked for less than that comes to nothing; the part over carried to the next */
      let carry = 0, at = performance.now();
      const step = (now: number) => {
        const dt = Math.max(0, Math.min(0.1, (now - at) / 1000)); at = now;
        const r = el.getBoundingClientRect();
        if (now > hold && r.top <= 1 && r.bottom > window.innerHeight + 1) {
          carry += SPEED * dt;
          const px = Math.min(Math.floor(carry), Math.floor(r.bottom - window.innerHeight));
          if (px >= 1) {
            carry -= px;
            const to = Math.round(window.scrollY) + px;
            if (l) l.scrollTo(to, { immediate: true, force: true }); else window.scrollTo(0, to);
          }
        } else carry = 0;
        flowRaf = requestAnimationFrame(step);
      };
      window.addEventListener('wheel', wheelGate, { passive: false, capture: true });
      window.addEventListener('touchstart', fingerAt, { passive: true, capture: true });
      window.addEventListener('touchmove', fingerGate, { passive: false, capture: true });
      window.addEventListener('keydown', keyGate, { capture: true });
      flowRaf = requestAnimationFrame(step);
    };
    const io = pulled ? null : new IntersectionObserver(([e]) => {
      // (2026-12-17) it rolls as soon as the section shows, from where the screen shows it
      seen = e.isIntersecting;
      // gone back above it: from the start, next time
      if (!e.isIntersecting && e.boundingClientRect.top > 0) { begun = false; push = 0; y = from; ceil = -Infinity; put(); }
      if (seen && !begun) { begun = true; y = ceil = start(); put(); }
      if (seen && !raf) raf = requestAnimationFrame(tick);
    }, { threshold: [0] });
    io?.observe(el);
    let alive = true;
    document.fonts.ready.then(() => { if (alive) size(); });
    window.addEventListener('resize', size);
    return () => {
      alive = false; cancelAnimationFrame(raf); cancelAnimationFrame(flowRaf); io?.disconnect();
      window.removeEventListener('wheel', wheelGate, { capture: true }); window.removeEventListener('touchstart', fingerAt, { capture: true });
      window.removeEventListener('touchmove', fingerGate, { capture: true }); window.removeEventListener('keydown', keyGate, { capture: true }); window.removeEventListener('resize', size);
      el.removeEventListener('wheel', wheel); el.removeEventListener('touchstart', touchStart); el.removeEventListener('touchmove', touchMove);
    };
  }, [pulled, endAt, start0]);
  useEffect(() => { if (pulled) opened.current(!!open); }, [pulled, open]);
  useEffect(() => { if (flow) toFlow.current(); }, [flow]);

  const content = (
    <>
          <p className="cd12-cr-label">A note from the founders</p>
          <div className="cd12-cr-note">
            {/* (2026-12-21, the user: the real note, in place of the stand-in) */}
            <p>In your 30-year professional career, you will do many jobs. Some for money, growth, or experience. While you will get money, growth, and experience, the reason to take up this role is that you <em>can&rsquo;t not do it</em>.</p>
            <p>You get to work directly with some of the coolest founders and forge the story of a product their company has bet its entire success on, with 100% creative freedom. You are the one standing between a generational product and the attention it deserves. I don&rsquo;t see this role as just a job &ndash; it&rsquo;s an opportunity to compress 10 years of craft into 2. By the time you leave, you&rsquo;ll have a decorated portfolio of 20+ launches for some of the most exciting companies on earth, and an undeniable skill: getting 10M views for any product.</p>
            <p>If a product marketer and a film director had a child, you&rsquo;d probably get a Creative Director at Identity Labs.</p>
          </div>
          <p className="cd12-cr-sign">Ruchir &amp; Vedika</p>{/* (2026-12-18, the user: the founders' names; their full names as components/about/content.ts has them) */}
          <p className="cd12-cr-sub">Co-founders, Identity Labs</p>

          {/* (2026-12-21, the user) Written by / For, the ideas-rejected rows and Starring You removed; a Team after Launches */}
          <dl className="cd12-cr-list">
            <Row role="Launches">Wispr Flow<br />Matic<br />PlayerZero<br />Fish Audio<br />Pocket FM<br />PolyAI<br />Cartesia<br />Gamma</Row>
          </dl>
          <dl className="cd12-cr-list">
            <Row role="Team">Shimona<br />Aarav Mehta<br />Priya Nair<br />Daniel Okafor<br />Meera Iyer</Row>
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
