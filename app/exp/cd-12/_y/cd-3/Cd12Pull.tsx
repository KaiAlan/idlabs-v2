'use client';

import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import OptionTabs, { useOption } from '../../../../../components/flow/OptionTabs';
import { ahaGlitch } from './Cd9Aha';
import Cd12Credits from './Cd12Credits';
import './cd9-join.css';
import './cd12-pull.css';

/* /exp/cd-12 (2026-12-18, the user, after wabi.ai/manifesto's ending): the Join button no longer a section of its own
   with the end credits after it. At the page's end a handle peeks up from the screen's foot, "Pull up" on it; pulled
   up, the end credits come up behind it (the sheet's top edge under it), and let go it either goes on, the credits
   filling the screen and the handle turning into the Join button at their foot, or falls back.
   The gesture is wabi's (read from its source, intro-orb/game/sim.js and motion.js, a port of Apple's): the handle
   follows the finger 1:1 on a tight spring (damping ratio 0.92, response 0.34s); a movement under 10px is a tap, and
   a tap opens it; on release the flick is projected (UIScrollView's normal deceleration, 0.998) and it goes to
   whichever end that lands nearer, on a looser spring (0.8, 1.2s). Scrolling only brings the handle in, as there.
   (Then, the user: once pulled, done: no pulling again.) Once the sheet has come up and settled, it becomes the page's
   own end: the credits a section in the page's flow, the page scrolled to it in the same instant (nothing moves on
   the screen), the Join button at their foot; the page scrolls back up as ever, and the credits and Join stay there.
   (Then, the user: the handle and the button redesigned, all three ways of each, by tabs at the top here: ?pull=,
   ?joinbtn=.) The handles: a dark glass dome (wabi's orb on our set), a VHS tape's end out of a slot (the set's VCR),
   a small grip. The buttons: the VCR's tape-door key (/exp/cd-9's Join, back), the light card (/exp/cd-10's), and an
   end title (new): the credits' own type, a hairline round it, filled under the pointer.
   Reduced motion: no springs, the sheet just there or not. */

type Pull = 'dome' | 'tape' | 'grip' | 'cd' | 'vinyl' | 'reel';
type Join = 'vcr' | 'card' | 'title';
// (2026-12-18, the user: more ways, a CD case, an old camera's film reel)
const PULLS: [Pull, string][] = [['dome', 'Dome'], ['tape', 'Tape'], ['grip', 'Grip'], ['cd', 'CD'], ['vinyl', 'Vinyl'], ['reel', 'Film reel']];
// (then, the user: the CD without its case, turning slowly; a vinyl record too)
const JOINS: [Join, string][] = [['vcr', 'VCR key'], ['card', 'Card'], ['title', 'End title']];
// how much of each handle shows while it waits at the screen's foot
// (2026-12-18, the user: not visible at all at the foot; more than half of it, its "Pull up" within)
const PEEK: Record<Pull, number> = { dome: 1, tape: 0.62, grip: 1, cd: 0.15, vinyl: 0.15, reel: 0.62 };

type Spring = { k: number; c: number };
const spring = (ratio: number, response: number): Spring => { const w = (2 * Math.PI) / response; return { k: w * w, c: 2 * ratio * w }; };
const DRAG = spring(0.92, 0.34), THROW = spring(0.8, 1.2), ENTER = spring(1, 0.5);
const SLOP = 10;
/* (2026-12-18, the user: the small disc kept, taken to the bottom right corner, over the set's three buttons there, and
   named Join, a hand's arrow beside it, "click to join") its size and where it sits: its middle over the buttons' (they
   run from 28 to 146px off the right, 30px tall, 24px up) */
const CORNER = 112, C_RIGHT = 87, C_BOTTOM = 70;
const ROLL_AT = 0.5; // how far pulled (of the way to the screen's middle) before the credits start
const project = (p: number, v: number) => p + (v / 1000) * (0.998 / (1 - 0.998));
// a 1-D spring, sub-stepped at 240Hz so it feels the same at any refresh rate (as wabi's stepSpring)
const step = (x: number, v: number, to: number, s: Spring, dt: number) => {
  let left = Math.min(dt, 0.25);
  while (left > 0) { const h = Math.min(1 / 240, left); left -= h; v += (-s.k * (x - to) - s.c * v) * h; x += v * h; }
  return [x, v];
};
type Lenis = { stop: () => void; start: () => void; resize?: () => void; scrollTo: (y: number, o: object) => void };
// the tabs while the end is on the screen
const atEnd = (r: DOMRect, vh: number) => r.top < vh && r.bottom > vh * 0.5;

const Arrow = () => <svg viewBox="0 0 44 22" aria-hidden="true"><path d="M2 12.5C13 9.6 27 9.4 41 11.4" /><path d="M32.5 4C35 7 38 9.6 41 11.4C37.6 13.2 34.6 15.6 32 18.8" /></svg>;
// (2026-12-18, the user: no arrow by "Pull up", on any of them)

function Handle({ kind }: { kind: Pull }) {
  if (kind === 'dome') return (
    <span className="cd12-h cd12-h-dome" aria-hidden="true">
      {/* (2026-12-18, the user: Apple's liquid glass) the lens's bend: the page behind pushed out toward the rim, still in the
         middle (a displacement map: red across, green down, a neutral grey disc blurred over the middle) */}
      <svg className="cd12-lg-defs" width="0" height="0" aria-hidden="true">
        <filter id="cd12-lg" x="0" y="0" width="1" height="1" filterUnits="objectBoundingBox" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
          <feImage x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map"
            href={`data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><defs><linearGradient id="r"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="9"/></filter></defs><rect width="100" height="100" fill="url(#r)"/><rect width="100" height="100" fill="url(#g)" style="mix-blend-mode:screen"/><circle cx="50" cy="50" r="34" fill="#808000" filter="url(#b)"/></svg>')}`} />
          {/* (the user: colour split, as liquid glass has) each channel bent a little more than the last, red least, blue most, and laid back together */}
          <feDisplacementMap in="SourceGraphic" in2="map" scale="0.1" xChannelSelector="R" yChannelSelector="G" result="dr" />
          <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale="0.12" xChannelSelector="R" yChannelSelector="G" result="dg" />
          <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale="0.15" xChannelSelector="R" yChannelSelector="G" result="db" />
          <feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
          <feBlend in="r" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="b" mode="screen" />
        </filter>
      </svg>
      <span className="cd12-h-dome-glass" />
      <span className="cd12-h-dome-sheen" />
      <span className="cd12-h-say">Pull up</span>
    </span>
  );
  if (kind === 'tape') return (
    <span className="cd12-h cd12-h-tape" aria-hidden="true">
      <span className="cd12-h-tape-label">
        <span className="cd12-h-tape-hand">The end credits</span>
        <span className="cd12-h-tape-small"><span>Pull up</span><span>VHS · T-120</span></span>
      </span>
    </span>
  );
  // the discs turn under their words, which stay upright to be read
  if (kind === 'cd') return (
    <span className="cd12-h cd12-h-disc cd12-h-cd" aria-hidden="true">
      <span className="cd12-h-disc-turn"><span className="cd12-h-disc-face" /></span>
      <span className="cd12-h-disc-shine" />
      {/* (the user: only its half showing, and no "The end credits" on it; just "Pull up", no arrow) */}
      <span className="cd12-h-disc-words"><span className="cd12-h-disc-say cd12-say-pull">Pull up</span></span>
    </span>
  );
  if (kind === 'vinyl') return (
    <span className="cd12-h cd12-h-disc cd12-h-vinyl" aria-hidden="true">
      <span className="cd12-h-disc-turn"><span className="cd12-h-disc-face"><span className="cd12-h-vinyl-label" /></span></span>
      <span className="cd12-h-disc-shine" />
      {/* (the user, as the CD: just "Pull up", no arrow nor other words; bigger, 40-50% of it showing) */}
      <span className="cd12-h-disc-words"><span className="cd12-h-disc-say cd12-say-pull">Pull up</span></span>
    </span>
  );
  if (kind === 'reel') return (
    <span className="cd12-h cd12-h-reel" aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <defs>
          <mask id="cd12-reel-holes"><rect width="200" height="200" fill="#fff" />{[0, 120, 240].map((a) => <circle key={a} cx={100 + 52 * Math.sin((a * Math.PI) / 180)} cy={100 - 52 * Math.cos((a * Math.PI) / 180)} r="29" fill="#000" />)}<circle cx="100" cy="100" r="6" fill="#000" /></mask>
          <path id="cd12-reel-arc" d="M 26 100 A 74 74 0 0 1 174 100" />
        </defs>
        <circle cx="100" cy="100" r="88" className="cd12-reel-film" />
        {[62, 70, 78, 86].map((r) => <circle key={r} cx="100" cy="100" r={r} className="cd12-reel-wind" />)}
        <g className="cd12-reel-spin">
          <circle cx="100" cy="100" r="96" className="cd12-reel-flange" mask="url(#cd12-reel-holes)" />
          <circle cx="100" cy="100" r="17" className="cd12-reel-hub" mask="url(#cd12-reel-holes)" />
          <text className="cd12-reel-say"><textPath href="#cd12-reel-arc" startOffset="50%" textAnchor="middle">Pull up</textPath></text>
        </g>
      </svg>
    </span>
  );
  return (
    <span className="cd12-h cd12-h-grip" aria-hidden="true">
      <span className="cd12-h-grip-bar" />
      <span className="cd12-h-say">Pull up</span>
    </span>
  );
}

function JoinFace({ kind }: { kind: Join }) {
  if (kind === 'vcr') return (
    <span className="cd12-j cd9-j-deck" data-finish="dark">
      <span className="cd9-j-well"><span className="cd9-j-cap"><span className="cd9-j-mark">Join</span><span className="cd9-j-sub">Creative Director</span></span></span>
    </span>
  );
  if (kind === 'card') return <span className="cd12-j cd9-jd-face"><span>Join as a <em>Creative Director</em></span><Arrow /></span>;
  return (
    <span className="cd12-j cd12-j-title">
      <span className="cd12-j-title-role">Join</span>
      <span className="cd12-j-title-name">as a Creative Director</span>
      <Arrow />
    </span>
  );
}

export default function Cd12Pull({ href }: { href: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [flow, setFlow] = useState(false);
  const [pull, pickPull] = useOption<Pull>('pull', PULLS, 'dome');
  const [join, pickJoin] = useOption<Join>('joinbtn', JOINS, 'title');
  const api = useRef<{ present: () => void; moved: () => boolean; measure: () => void } | null>(null);
  const when = useCallback(atEnd, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const end = el.querySelector<HTMLElement>('.cd12-pull-end')!, sheet = el.querySelector<HTMLElement>('.cd12-pull-sheet')!;
    const btn = el.querySelector<HTMLElement>('.cd12-pull-btn')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = () => (window as unknown as { __lenis?: Lenis }).__lenis;

    /* the handle-and-button's top (hy), in px from the screen's top, and the black over the page (f), each on its own
       spring. The handle and the button are drawn from the same top; their heights read from them */
    let H = window.innerHeight, hh = 60, jh = 70, peekPart = 1;
    const measure = () => {
      H = window.innerHeight;
      hh = el.querySelector<HTMLElement>('.cd12-h')?.offsetHeight || 60;
      jh = el.querySelector<HTMLElement>('.cd12-j')?.offsetHeight || 70;
      peekPart = PEEK[(el.dataset.pull as Pull) || 'dome'] ?? 1;
    };
    measure();
    const hidden = () => H + 24;
    /* (2026-12-18, the user: its coming in looked odd, nothing sticky, just as the page scrolls) where it sits is tied to
       the page's end: as the end scrolls up the screen the handle comes up with it, as any part of the page would, and it
       rests at its peek once the page has reached its end */
    const foot = () => end.getBoundingClientRect().bottom;
    const peek = () => { const b = Math.max(H, foot()); return peekPart >= 1 ? b - hh - Math.max(18, H * 0.03) : b - hh * peekPart; };
    const dock = () => H - jh - Math.max(24, H * 0.04);
    /* (2026-12-18, the user: pulling, the page's frames fade away to black, nothing else; let go, the button settles
       down and only then the end credits come in from the very foot) f: the black over the page, 0 to 1, by how far the
       handle has been pulled (to the screen's middle) while held, all of it once let go past the middle */
    let hy = hidden(), hv = 0, hT = hy, f = 0, fv = 0, fT = 0, hs = ENTER, fs = ENTER, hx = 0, hxv = 0, hxT = 0;
    // the corner's place for the disc: its top, and how far right of the screen's middle its middle is
    const cornerX = () => document.documentElement.clientWidth / 2 - C_RIGHT;
    /* (2026-12-18, the user: the others too, getting small and settling in the corner) any handle, its longer side made
       CORNER (none made bigger), its top placed so its foot sits where the disc's does */
    const toCorner = () => {
      const d = el.querySelector<HTMLElement>('.cd12-h');
      // (the dome's glass is a whole circle hanging under its box: its full height counted, or it sat over the buttons)
      const tall = d ? Math.max(d.offsetHeight, ...[...d.children].map((c) => (c as HTMLElement).offsetTop + (c as HTMLElement).offsetHeight || 0)) : CORNER;
      const k = d ? Math.min(1, CORNER / Math.max(d.offsetWidth, tall)) : 1;
      el.style.setProperty('--cscale', k.toFixed(4));
      el.dataset.corner = '';
      hT = H - C_BOTTOM - (d ? tall * k : CORNER); hxT = cornerX();
    };
    const pulled = (y: number) => Math.max(0, Math.min(1, (peek() - y) / Math.max(1, peek() - H * 0.42)));
    let state: 'away' | 'peek' | 'open' | 'done' = 'away', raf = 0, then = 0;
    let drag: { y0: number; h0: number; x0: number; hx0: number; moved: boolean; samples: { y: number; t: number }[] } | null = null;
    let wasMoved = false, rolling = false;

    const paint = () => {
      if (state !== 'done' || 'corner' in el.dataset) btn.style.transform = `translate3d(${hx.toFixed(1)}px, ${hy.toFixed(1)}px, 0)`;
      // the black over the page (cd12-pull.css), and how far it has been pulled
      el.style.setProperty('--fade', Math.max(0, Math.min(1, f)).toFixed(3));
      // (held at all of it once open: the discs stay small as they go, as wabi's orb)
      el.style.setProperty('--pull', (state === 'peek' ? pulled(hy) : state === 'open' ? 1 : 0).toFixed(3));
    };
    /* settled open: into the page's flow for good (the sheet in place of the end's room, the page scrolled to it at
       once, the button where it docked, now riding with the sheet), the page let go */
    const settle = () => {
      state = 'done';
      el.dataset.state = 'done';
      if (!('corner' in el.dataset)) btn.style.transform = '';
      setFlow(true);
      // (the corner's disc there while the credits are on the screen; scrolled back up into the page, it goes)
      const seen = new IntersectionObserver(([e]) => el.toggleAttribute('data-corner-off', !e.isIntersecting), { threshold: 0.2 });
      seen.observe(sheet);
      io.disconnect();
      const l = lenis();
      l?.start();
      // (Lenis told the page is taller now first, or it holds the scroll to the old end)
      const to = () => {
        const top = sheet.getBoundingClientRect().top + window.scrollY;
        l?.resize?.();
        window.scrollTo(0, top);
        l?.scrollTo(top, { immediate: true, force: true });
      };
      to(); requestAnimationFrame(to);
    };
    const tick = (now: number) => {
      const dt = then ? Math.min(0.12, (now - then) / 1000) : 1 / 60;
      then = now;
      if (still) { hy = hT; f = fT; hx = hxT; hv = fv = hxv = 0; } else {
        [hy, hv] = step(hy, hv, hT, hs, dt);
        [f, fv] = step(f, fv, fT, fs, dt);
        [hx, hxv] = step(hx, hxv, hxT, hs, dt);
      }
      paint();
      const rest = Math.abs(hy - hT) < 0.3 && Math.abs(hv) < 2 && Math.abs(hx - hxT) < 0.3 && Math.abs(hxv) < 2 && Math.abs(f - fT) < 0.002 && Math.abs(fv) < 0.01;
      if (rest && !drag) { hy = hT; hx = hxT; f = fT; paint(); raf = 0; then = 0; if (state === 'open' && fT === 1) settle(); return; }
      raf = requestAnimationFrame(tick);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const setState = (s: typeof state) => {
      state = s;
      if (s === 'peek') { rolling = false; delete el.dataset.rolling; }
      el.dataset.state = s;
      const on = s === 'open';
      setOpen(on || s === 'done');
      sheet.toggleAttribute('inert', !on);
      if (on) lenis()?.stop(); else lenis()?.start();
    };
    const toPeek = () => { measure(); setState('peek'); delete el.dataset.corner; hs = THROW; fs = THROW; hT = peek(); hxT = 0; fT = 0; go(); };
    // let go past the middle (or tapped): the page all black, the handle settling down to the foot as Join; the credits
    // rolling in from the foot (Cd12Credits `from="foot"`) as it lands
    const present = () => { measure(); setState('open'); hs = THROW; fs = DRAG; hT = dock(); fT = 1; toCorner(); go(); };
    api.current = {
      present, moved: () => wasMoved,
      // (a tab switched: the new handle's or button's height)
      measure: () => {
        measure();
        if (state === 'peek') { hT = peek(); go(); }
        else if (state === 'open') { if ('corner' in el.dataset) toCorner(); else hT = dock(); go(); }
        else if (state === 'done') { if ('corner' in el.dataset) { toCorner(); hy = hT; hx = hxT; } else hy = hT = dock(); paint(); }
      },
    };

    // scrolling brings it in: once the page's end is on the screen, the handle peeks up; scrolled away, it goes
    // scrolled: carried with the page (at once, unless it is still springing back after a pull let go too soon)
    const onScroll = () => {
      if (state !== 'peek' || drag) return;
      hT = peek();
      if (raf) return;
      hy = hT; paint();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const io = { disconnect: () => window.removeEventListener('scroll', onScroll) };
    // (its size read again whenever it changes: the first layout, the fonts, a tab)
    const ro = new ResizeObserver(() => api.current?.measure());
    el.querySelectorAll('.cd12-h, .cd12-j').forEach((n) => ro.observe(n));

    // the gesture
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || state === 'away' || state === 'done') return;
      drag = { y0: e.clientY, h0: hT, x0: e.clientX, hx0: hxT, moved: false, samples: [{ y: e.clientY, t: e.timeStamp }] };
      wasMoved = false;
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      drag.samples.push({ y: e.clientY, t: e.timeStamp });
      while (drag.samples.length > 2 && e.timeStamp - drag.samples[0].t > 80) drag.samples.shift();
      if (!drag.moved) {
        if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < SLOP) return;
        drag.moved = wasMoved = true; drag.y0 = e.clientY; drag.h0 = hy; drag.x0 = e.clientX; drag.hx0 = hx;
        btn.setPointerCapture?.(e.pointerId);
        hs = DRAG; fs = DRAG;
        el.dataset.dragging = '';
      }
      const dy = e.clientY - drag.y0;
      if (state === 'open') {
        hT = Math.max(dock() - 30, drag.h0 + dy);
      } else {
        // pulled up: the page's frames fading to black as it goes up, nothing else yet
        hT = Math.min(peek() + 40, drag.h0 + dy);
        // (2026-12-18, the user: moved anywhere, not only up, as wabi's orb) it follows the finger sideways too
        hxT = drag.hx0 + (e.clientX - drag.x0);
        // (the user: the video's frames still there with the credits) all black by the time the credits start (ROLL_AT)
        fT = Math.min(1, pulled(hT) / ROLL_AT);
        /* (2026-12-18, the user: once it is pulled up enough for the credits to be seen, they start, not waiting for the
           finger to let go) past ROLL_AT of the way, the credits roll in from the foot while it is still held */
        if (!rolling && fT >= ROLL_AT) { rolling = true; el.dataset.rolling = ''; setOpen(true); }
      }
      go();
    };
    const up = (e: PointerEvent) => {
      const d = drag;
      drag = null;
      delete el.dataset.dragging;
      if (!d || !d.moved) return; // a tap: the click decides
      const last = { y: e.clientY, t: e.timeStamp }, first = d.samples.find((s) => last.t - s.t >= 8);
      const v = first ? ((last.y - first.y) / (last.t - first.t)) * 1000 : 0, at = project(hy, v);
      if (state === 'open') { if (at > dock() + 90) toPeek(); else present(); return; }
      // the nearer end: the screen's middle (the sheet risen) or the foot (fallen back)
      if (Math.abs(at - H * 0.42) < Math.abs(at - peek())) present(); else toPeek();
    };
    btn.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    const resize = () => {
      measure();
      if (state === 'done') { if ('corner' in el.dataset) { toCorner(); hy = hT; hx = hxT; } else hy = hT = dock(); paint(); return; }
      hT = state === 'open' ? dock() : state === 'peek' ? peek() : hidden(); fT = state === 'open' ? 1 : 0;
      if (state === 'open' && 'corner' in el.dataset) toCorner();
      hy = hT; f = fT; paint();
    };
    window.addEventListener('resize', resize);
    setState('peek');
    hy = hT = peek(); f = fT = 0;
    paint();
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); lenis()?.start();
      btn.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      window.removeEventListener('resize', resize);
    };
  }, []);
  // a tab switched: measured again once drawn
  useEffect(() => { const r = requestAnimationFrame(() => api.current?.measure()); return () => cancelAnimationFrame(r); }, [pull, join]);

  // closed, the handle (tapped, clicked or by the keyboard) opens the sheet; open, it is Join, to the role's page
  const click = (e: ReactMouseEvent) => {
    if (api.current?.moved()) { e.preventDefault(); return; }
    if (!open) { e.preventDefault(); api.current?.present(); return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab or window: the link's own
    e.preventDefault();
    ahaGlitch(() => window.location.assign(href));
  };

  return (
    <div className="cd12-pull" ref={root} data-state="away" data-pull={pull} data-join={join}>
      {/* the page's end: room for the handle to peek into, and what tells it the end is on the screen */}
      <div className="cd12-pull-end" aria-hidden="true" />
      <div className="cd12-pull-sheet">
        <Cd12Credits open={open} end={0.6} from="foot" flow={flow} />
      </div>
      <a className="cd12-pull-btn cd9-j-key cd9-jd-link" href={href} draggable={false} onClick={click} aria-label="Join as a Creative Director (pull up for the end credits)">
        <Handle kind={pull} />
        <JoinFace kind={join} />
      </a>
      {/* the corner's note: a hand's arrow to the disc */}
      <span className="cd12-pull-aside" aria-hidden="true">
        <span>click to join</span>
        <svg viewBox="0 0 60 40"><path d="M3 8C20 4 40 10 50 30" /><path d="M41 26 50 31 53 21" /></svg>
      </span>
      <div className="cd12-pull-opts">
        <OptionTabs groups={[
          { label: 'Pull', options: PULLS, value: pull, onChange: (x) => pickPull(x as Pull) },
          { label: 'Join', options: JOINS, value: join, onChange: (x) => pickJoin(x as Join) },
        ]} selector=".cd12-pull" when={when} label="End options" dark />
      </div>
    </div>
  );
}
