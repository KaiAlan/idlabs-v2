'use client';

import { inRowNow } from './turn';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react';
import OptionTabs, { useOption } from '../cd/OptionTabs';
import { ahaGlitch } from './Cd9Aha';
import Cd12Credits from './Cd12Credits';
import Cd13ReelGL from './Cd13ReelGL';
import Cd3Clapper from './Cd3Clapper';
import CdDiscGL from './CdDiscGL';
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
   (Then, the user: the handle and the button redesigned, all three ways of each, by tabs at the top here: ?pull=.) The handles: a dark glass dome (wabi's orb on our set), a VHS tape's end out of a slot (the set's VCR),
   a small grip. The buttons: the VCR's tape-door key (/exp/cd-9's Join, back), the light card (/exp/cd-10's), and an
   end title (new): the credits' own type, a hairline round it, filled under the pointer.
   Reduced motion: no springs, the sheet just there or not. */

type Pull = 'dome' | 'tape' | 'cd' | 'vinyl' | 'reel' | 'clapper'; // (2026-12-18, the user: the grip taken out)
// (2026-12-18, the user: more ways, a CD case, an old camera's film reel)
// (2026-12-19, the user) the film reel the primary: first, and the default
// (2026-12-21, the user) the CD final: /exp/cd-13 has it alone; /exp/cd-12-end keeps every way by its tabs, CD first
// (2026-12-19, the user: the clapperboard we made, as another way, working as the others)
const PULLS: [Pull, string][] = [['cd', 'CD'], ['reel', 'Film reel'], ['clapper', 'Clapper'], ['dome', 'Dome'], ['tape', 'Tape'], ['vinyl', 'Vinyl']];
const FINAL: Pull = 'cd';
// (then, the user: the CD without its case, turning slowly; a vinyl record too)
// how much of each handle shows while it waits at the screen's foot
// (2026-12-18, the user: not visible at all at the foot; more than half of it, its "Pull up" within)
const PEEK: Record<Pull, number> = { dome: 0.15, tape: 0.62, cd: 0.15, vinyl: 0.15, reel: 0.3, clapper: 0.5 };

type Spring = { k: number; c: number };
const spring = (ratio: number, response: number): Spring => { const w = (2 * Math.PI) / response; return { k: w * w, c: 2 * ratio * w }; };
/* (2026-12-18, the user: the pull not feeling good) held, it is under the finger at once (DRAG all but rigid); let go,
   it flies on a quicker, livelier spring */
const DRAG = spring(1, 0.06), THROW = spring(0.82, 0.62), ENTER = spring(1, 0.5);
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

// (2026-12-18, the user: no arrow by "Pull up", on any of them)

/* (2026-12-19, the user: "still not liquid glass", after research: kube.io's "Liquid Glass in the browser", the WebGL
   replicas) the lens's displacement map computed as the glass would bend light, not drawn: a convex squircle bezel
   round the rim (height (1-(1-x)^4)^(1/4), x 0 at the rim to 1 where the flat middle starts), each pixel's ray coming
   straight down through it bent by Snell's law (air 1, glass 1.5) and carried through the glass's thickness there,
   so the page behind is taken from further in toward the rim and curls round it; the flat middle untouched. Encoded as
   feDisplacementMap reads it (128 none; red across, green down, normalised to the largest shift, which is the scale) */
/* (2026-12-19, the user, wabi's orb beside it: ours a glass strip, theirs has volume) the whole of it a lens now, a
   sphere's cap (height sqrt(1-(1-x)^2) from rim to middle) not a flat middle with a bezel: the page magnified toward
   its middle and squeezed hard at its rim, as a ball of glass does */
const LENS_N = 1.5, LENS_BEZEL = 1, LENS_PX = 1024; // (fine enough not to step at the dome's 1300px)
function lensMap(): string {
  const c = document.createElement('canvas'); c.width = c.height = LENS_PX;
  const ctx = c.getContext('2d'); if (!ctx) return '';
  const R = LENS_PX / 2, B = R * LENS_BEZEL, T = B * 0.5, base = B * 0.08; // bezel width, its height, the glass under it
  /* (2026-12-19, the user's lens film: a 3D thing, its edge thick, rings of colour) a thick lens's profile: a rounded lip
     rising steeply at the rim (to 1 by 0.13), a shallow trough inside it (0.62 at 0.24), then the face doming gently to
     the middle (0.9); each turn of the slope folds the page behind again, so the rim shows rings */
  const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const h = (x0: number) => {
    const x = Math.min(1, Math.max(0, x0));
    if (x < 0.13) { const t = 1 - x / 0.13; return Math.sqrt(1 - t * t); }
    if (x < 0.24) return 1 - 0.38 * ss(0.13, 0.24, x);
    return 0.62 + 0.28 * Math.sin(((x - 0.24) / 0.76) * Math.PI / 2);
  };
  // the shift across the bezel, sampled once along a radius (the circle is the same all round)
  const N = 1024, shift = new Float32Array(N + 1);
  let max = 0;
  for (let k = 0; k <= N; k++) {
    const x = k / N, e = 1e-3;
    const slope = ((h(x + e) - h(Math.max(0, x - e))) / (x + e - Math.max(0, x - e))) * (T / B);
    const t1 = Math.atan(Math.max(-60, Math.min(slope, 60))), t2 = Math.asin(Math.sin(t1) / LENS_N);
    shift[k] = Math.tan(t1 - t2) * (base + T * h(x)); if (Math.abs(shift[k]) > max) max = Math.abs(shift[k]);
  }
  const img = ctx.createImageData(LENS_PX, LENS_PX), d = img.data;
  for (let y = 0; y < LENS_PX; y++) for (let x = 0; x < LENS_PX; x++) {
    const dx = x + 0.5 - R, dy = y + 0.5 - R, r = Math.hypot(dx, dy), o = (y * LENS_PX + x) * 4;
    let ux = 0, uy = 0;
    if (r < R && r > 0) {
      const xb = (R - r) / B;
      if (xb < 1) { const q = xb * N, k0 = Math.floor(q), m = (shift[k0] + (shift[Math.min(N, k0 + 1)] - shift[k0]) * (q - k0)) / max; /* (read between samples) */ ux = (-dx / r) * m; uy = (-dy / r) * m; } // toward the middle
    }
    d[o] = Math.round(128 + ux * 127); d[o + 1] = Math.round(128 + uy * 127); d[o + 2] = 128; d[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

/* the filter itself: in the dome's own box (objectBoundingBox), the largest shift 5.5% of the glass's width; the colour
   split as liquid glass has, red bent least and blue most, so a fringe shows where the bend is strongest. (2026-12-19,
   the user: keep the colour split, it was right) */
function DomeLens() {
  const [map, setMap] = useState('');
  useEffect(() => { setMap(lensMap()); }, []);
  const ch = (sc: number, m: string, r: string) => (
    <>
      <feDisplacementMap in="SourceGraphic" in2="map" scale={map ? sc : 0} xChannelSelector="R" yChannelSelector="G" result={`d${r}`} />
      <feColorMatrix in={`d${r}`} type="matrix" values={m} result={r} />
    </>
  );
  return (
    <svg className="cd12-lg-defs" width="0" height="0" aria-hidden="true">
      <filter id="cd12-lg" x="0" y="0" width="1" height="1" filterUnits="objectBoundingBox" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
        {map && <feImage x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map" href={map} />}
        {ch(0.11, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', 'r')}
        {ch(0.127, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', 'g')}
        {ch(0.146, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0', 'b')}
        <feBlend in="r" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="b" mode="screen" />
      </filter>
    </svg>
  );
}

/* the CD (/exp/cd-13, 2026-12-19, the user: "more metallic shine, proper lighting; moving it should change the lighting,
   and the reflection too"): lit by a light where the pointer is. The face, turning, is the bare silver with its grooves,
   the clear hub and a faint printed inner ring (so the turn shows); the light on it stays still, as on a real disc: the
   metal's bright bowtie and the rainbow the grooves throw both point along the light's line through the middle, the
   rainbow's colours sliding in and out with the light's distance; a glare under the light; the far side dimmer. Pulling
   swings the light round; with no pointer it drifts slowly. All drawn by gradients and masks, no filters (the long page's
   Chrome bug). --la: the light's angle (deg, 0 up, clockwise), --ld: its distance (radii), --gx/--gy: the glare (%). */
function CdDisc() {
  const ref = useRef<HTMLSpanElement>(null);
  // (the user: "looks fake; real 3D, or a shader") drawn by a shader (CdDiscGL) when WebGL is there; these layers otherwise
  const [gl, setGl] = useState<boolean | null>(null);
  const onReady = useCallback((ok: boolean) => setGl(ok), []);
  useEffect(() => {
    const el = ref.current;
    if (!el || gl !== false) return;
    let px = NaN, py = NaN, la = -25, ld = 0.9, gx = 40, gy = 20, raf = 0;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const put = () => {
      el.style.setProperty('--la', `${la.toFixed(2)}deg`); el.style.setProperty('--ld', ld.toFixed(3));
      el.style.setProperty('--gx', `${gx.toFixed(2)}%`); el.style.setProperty('--gy', `${gy.toFixed(2)}%`);
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.bottom < 0 || r.top > innerHeight) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;
      const pull = parseFloat(getComputedStyle(el).getPropertyValue('--pull')) || 0;
      // where the light is: the pointer, or (none yet) up and to the left, drifting
      const drift = Math.sin(now / 2600) * 9 + Math.sin(now / 1700) * 4;
      const lx = Number.isNaN(px) ? cx - R * 0.6 : px, ly = Number.isNaN(py) ? cy - R * 1.1 : py;
      const want = (Math.atan2(ly - cy, lx - cx) * 180) / Math.PI + 90 + drift + pull * 70;
      const wantD = Math.min(1.6, Math.hypot(lx - cx, ly - cy) / R);
      la += (((want - la + 540) % 360) - 180) * 0.12; // the short way round
      ld += (wantD - ld) * 0.12;
      gx += (((lx - r.left) / r.width) * 100 - gx) * 0.15; gy += (((ly - r.top) / r.height) * 100 - gy) * 0.15;
      put();
    };
    const onMove = (e: PointerEvent) => { px = e.clientX; py = e.clientY; };
    if (still) { put(); return; }
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); };
  }, [gl]);
  return (
    <span className="cd12-h cd12-h-disc cd12-h-cd" ref={ref} aria-hidden="true" data-gl={gl ? '' : undefined}>
      <span className="cd12-h-disc-turn"><span className="cd12-h-disc-face"><span className="cd12-cd-print" /></span></span>
      <span className="cd12-h-disc-shine">
        <span className="cd12-cd-metal" /><span className="cd12-cd-rain" /><span className="cd12-cd-spec" /><span className="cd12-cd-glare" /><span className="cd12-cd-edge" />
      </span>
      <CdDiscGL host={ref} onReady={onReady} />
      {/* (the user: only its half showing, and no "The end credits" on it; just "Pull up", no arrow) */}
      <span className="cd12-h-disc-words"><span className="cd12-h-disc-say cd12-say-pull">Pull up</span></span>
    </span>
  );
}

function Handle({ kind }: { kind: Pull }) {
  if (kind === 'dome') return (
    <span className="cd12-h cd12-h-dome" aria-hidden="true">
      <DomeLens />
      {/* (2026-12-19: a ring and discs of light tried inside it, for the glass to bend; the user: no, they read as drawn
         shapes. The glass bends only what is truly behind it) */}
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
  if (kind === 'cd') return <CdDisc />;
  if (kind === 'vinyl') return (
    <span className="cd12-h cd12-h-disc cd12-h-vinyl" aria-hidden="true">
      <span className="cd12-h-disc-turn"><span className="cd12-h-disc-face"><span className="cd12-h-vinyl-label" /></span></span>
      <span className="cd12-h-disc-shine" />
      {/* (the user, as the CD: just "Pull up", no arrow nor other words; bigger, 40-50% of it showing) */}
      <span className="cd12-h-disc-words"><span className="cd12-h-disc-say cd12-say-pull">Pull up</span></span>
    </span>
  );
  /* the film reel (2026-12-18, the user, after three references: an old reel, not a new one): dark worn gunmetal with a grain,
     its rim an embossed double ring, six round windows onto the dark film wound behind, a raised spoke between each two,
     the hub's embossed ring, a slotted cap and a small gold paper label; turning slowly, "Pull up" engraved pale on the rim
     round its top, staying upright */
  /* the clapperboard (2026-12-19, the user: the one we made, Cd3Clapper, as another way): the page's own 3D board, turned a
     little so its thickness shows, its top half up from the foot; its arm clapping now and then while it waits, opening as
     it is pulled, snapping shut as it is let go (cd12-pull.css) */
  if (kind === 'clapper') return (
    <span className="cd12-h cd12-h-clap" aria-hidden="true">
      <span className="cd12-h-say">Pull up</span>
      <span className="cd12-h-clap-obj"><Cd3Clapper /></span>
    </span>
  );
  if (kind === 'reel') return (
    <span className="cd12-h cd12-h-reel" aria-hidden="true">
      {/* (/exp/cd-13, 2026-12-19, the user: shiny chrome, 3D, lit live) the reel by the GPU (Cd13ReelGL); the SVG's metal the fallback */}
      <Cd13ReelGL />
      <svg viewBox="0 0 200 200">
        <defs>
          <radialGradient id="cd12-reel-metal" cx="0.42" cy="0.38" r="0.7"><stop offset="0" stopColor="#5a5c57" /><stop offset="0.55" stopColor="#3b3d39" /><stop offset="1" stopColor="#262825" /></radialGradient>
          <radialGradient id="cd12-reel-film"><stop offset="0.25" stopColor="#1c1a17" /><stop offset="1" stopColor="#0b0a09" /></radialGradient>
          <filter id="cd12-reel-grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="7" /><feColorMatrix values="0 0 0 0 0.9  0 0 0 0 0.88  0 0 0 0 0.82  0 0 0 0.55 -0.18" /><feComposite in2="SourceGraphic" operator="in" /></filter>
          <mask id="cd12-reel-holes"><rect width="200" height="200" fill="#fff" /><circle cx="100.0" cy="47.0" r="21" fill="#000" /><circle cx="145.9" cy="73.5" r="21" fill="#000" /><circle cx="145.9" cy="126.5" r="21" fill="#000" /><circle cx="100.0" cy="153.0" r="21" fill="#000" /><circle cx="54.1" cy="126.5" r="21" fill="#000" /><circle cx="54.1" cy="73.5" r="21" fill="#000" /></mask>
          <path id="cd12-reel-arc" d="M 15.6 100 A 84.4 84.4 0 0 1 184.4 100" /><path id="cd12-reel-arc-gl" d="M 9.6 100 A 90.4 90.4 0 0 1 190.4 100" />{/* (/exp/cd-13: the chrome reel's, on its flat outer band) */}{/* (the user: not right there) its letters centred in the band between the two rims */}
        </defs>
        <g className="cd12-reel-spin">
          <circle cx="100" cy="100" r="90" fill="url(#cd12-reel-film)" />
          <circle cx="100" cy="100" r="30.0" className="cd12-reel-wind" /><circle cx="100" cy="100" r="32.6" className="cd12-reel-wind" /><circle cx="100" cy="100" r="35.2" className="cd12-reel-wind" /><circle cx="100" cy="100" r="37.8" className="cd12-reel-wind" /><circle cx="100" cy="100" r="40.4" className="cd12-reel-wind" /><circle cx="100" cy="100" r="43.0" className="cd12-reel-wind" /><circle cx="100" cy="100" r="45.6" className="cd12-reel-wind" /><circle cx="100" cy="100" r="48.2" className="cd12-reel-wind" /><circle cx="100" cy="100" r="50.8" className="cd12-reel-wind" /><circle cx="100" cy="100" r="53.4" className="cd12-reel-wind" /><circle cx="100" cy="100" r="56.0" className="cd12-reel-wind" /><circle cx="100" cy="100" r="58.6" className="cd12-reel-wind" /><circle cx="100" cy="100" r="61.2" className="cd12-reel-wind" /><circle cx="100" cy="100" r="63.8" className="cd12-reel-wind" /><circle cx="100" cy="100" r="66.4" className="cd12-reel-wind" /><circle cx="100" cy="100" r="69.0" className="cd12-reel-wind" /><circle cx="100" cy="100" r="71.6" className="cd12-reel-wind" /><circle cx="100" cy="100" r="74.2" className="cd12-reel-wind" /><circle cx="100" cy="100" r="76.8" className="cd12-reel-wind" /><circle cx="100" cy="100" r="79.4" className="cd12-reel-wind" /><circle cx="100" cy="100" r="82.0" className="cd12-reel-wind" /><circle cx="100" cy="100" r="84.6" className="cd12-reel-wind" />
          <g mask="url(#cd12-reel-holes)">
            <circle cx="100" cy="100" r="96" fill="url(#cd12-reel-metal)" />
            <circle cx="100" cy="100" r="96" filter="url(#cd12-reel-grain)" opacity="0.5" />
            <line x1="114.0" y1="76.9" x2="139.9" y2="33.0" className="cd12-reel-spoke-dark" /><line x1="127.0" y1="100.6" x2="178.0" y2="101.1" className="cd12-reel-spoke-dark" /><line x1="113.0" y1="123.7" x2="138.1" y2="168.1" className="cd12-reel-spoke-dark" /><line x1="86.0" y1="123.1" x2="60.1" y2="167.0" className="cd12-reel-spoke-dark" /><line x1="73.0" y1="99.4" x2="22.0" y2="98.9" className="cd12-reel-spoke-dark" /><line x1="87.0" y1="76.3" x2="61.9" y2="31.9" className="cd12-reel-spoke-dark" />
            <line x1="113.5" y1="76.6" x2="139.0" y2="32.5" className="cd12-reel-spoke" /><line x1="127.0" y1="100.0" x2="178.0" y2="100.0" className="cd12-reel-spoke" /><line x1="113.5" y1="123.4" x2="139.0" y2="167.5" className="cd12-reel-spoke" /><line x1="86.5" y1="123.4" x2="61.0" y2="167.5" className="cd12-reel-spoke" /><line x1="73.0" y1="100.0" x2="22.0" y2="100.0" className="cd12-reel-spoke" /><line x1="86.5" y1="76.6" x2="61.0" y2="32.5" className="cd12-reel-spoke" />
            <circle cx="100" cy="100" r="93.5" className="cd12-reel-ring" /><circle cx="100" cy="100" r="92.5" className="cd12-reel-ring-dark" />
            <circle cx="100" cy="100" r="81" className="cd12-reel-ring" /><circle cx="100" cy="100" r="80" className="cd12-reel-ring-dark" />
          </g>
          <circle cx="100" cy="100" r="95.6" className="cd12-reel-edge" />
          <circle cx="100" cy="100" r="25" className="cd12-reel-hub" />
          <circle cx="100" cy="100" r="24" className="cd12-reel-ring" /><circle cx="100" cy="100" r="22.8" className="cd12-reel-ring-dark" />
          <circle cx="100" cy="100" r="6.5" className="cd12-reel-cap" />
          <line x1="96" y1="98" x2="104" y2="102" className="cd12-reel-slot" />
          <rect x="102" y="104" width="20" height="7" rx="0.8" transform="rotate(-18 112 107.5)" className="cd12-reel-label" />
        </g>
        <text className="cd12-reel-say"><textPath href="#cd12-reel-arc" startOffset="50%" textAnchor="middle">Pull up</textPath></text>
        <text className="cd12-reel-say cd12-reel-say-gl"><textPath href="#cd12-reel-arc-gl" startOffset="50%" textAnchor="middle">Pull up</textPath></text>
      </svg>
    </span>
  );
  return null;
}

/* (2026-12-18, the user: the Join tab gone, every handle settling as Join in the corner) the three buttons' faces (the VCR key,
   the card, the end title) taken out */

/* the film reel's strip (2026-12-18, the user: one strip off the reel, as their sketches; then: let out by the reel with real
   motion; then, after three pictures of real film: laid out as real film is, in three dimensions). A ribbon in space: its
   centre a rope of points (Verlet, in x, y and depth), one end on the reel, the other where the reel was taken up from,
   its length growing as the reel goes so the film plays out behind it; once let go, each point drawn to its place on a
   line in space: out of the reel, one loose loop beside it, down along the foot and up to the left edge, coming toward the
   eye (so it widens, as their sketch had it). Seen in perspective. Its width turns with the line, so it twists and shows
   its back (darker); drawn piece by piece from the far to the near (a loop over itself right), each piece with what lies
   on it: the sprocket holes, the dark line between frames, our launches' stills in the frames, all in the strip's own
   measure so they bend, shorten and turn with it. Under the credits' words; still once it has settled */
const N = 72;
// the strip's pictures: our launches' stills
const STILLS = ['wispr-flow-feature-release', 'matic-robots-launch', 'lovable-agent-launch', 'gamma-100m-arr-announcement', 'fish-audio-seed-raise', 'pocket-fm-product-launch', 'playerzero', 'cartesia-fundraise-model-launch', 'polyai-product-demo', 'lindy',
  'airwallex-growth-story', 'superblocks', 'triple-whale', 'deel-growth-story', 'lovable-fundraise', 'matic-robots-design-documentary', 'enterpret', 'anything', 'akai', 'freehand'];
type V3 = { x: number; y: number; z: number; w: number };
// a smooth line in space through points (Catmull-Rom), n samples a span, with its length so far
function spline3(pts: V3[], n: number): (V3 & { u: number })[] {
  const raw: V3[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t, f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      raw.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y), z: f(p0.z, p1.z, p2.z, p3.z), w: p1.w + (p2.w - p1.w) * t });
    }
  }
  raw.push(pts[pts.length - 1]);
  let u = 0;
  return raw.map((q, i) => { if (i) u += Math.hypot(q.x - raw[i - 1].x, q.y - raw[i - 1].y, q.z - raw[i - 1].z); return { ...q, u }; });
}
function at3(line: (V3 & { u: number })[], u: number): V3 {
  let lo = 0, hi = line.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (line[m].u < u) lo = m; else hi = m; }
  const a = line[lo], b = line[hi], t = b.u > a.u ? Math.max(0, Math.min(1, (u - a.u) / (b.u - a.u))) : 0;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, w: a.w + (b.w - a.w) * t };
}
function ReelStrip() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const pull = cv.closest<HTMLElement>('.cd12-pull')!;
    let W = 0, H = 0, k = 1, dpr = 1, F = 1400;
    let target: V3[] = [], designLen = 1, wide = 60;
    const design = () => {
      W = document.documentElement.clientWidth; H = window.innerHeight; k = Math.max(0.6, Math.min(1.2, W / 1440));
      dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; F = Math.max(W, H);
      wide = 62 * k; // (the user: bigger, the near end most: by its nearness, ~3.3x)
      // the line in space (x, y on the screen at depth 0; z away from the eye, less is nearer)
      const R = { x: W - C_RIGHT, y: H - C_BOTTOM - CORNER / 2 }, X = (x: number) => x * W, Y = (y: number) => y * H;
      /* (the user: the bends looked impossible; nearer, so bigger, toward the left) no loop, no twist: their third sketch's
         clean high curve, out of the reel and off the foot at the right, back in as one long sweep up to the left edge,
         coming toward the eye all the way (so it grows, ~3x by the left edge). Placed by where each point is to show on the
         screen and how near it is; turned into space so the perspective puts it there */
      /* how big each point shows (1 at the reel, ~3.3x by the left edge), turned into its depth; (the user: a broken bigger
         try had come almost to the eye) never nearer than that. And (the user: it would not come out so) off the reel's rim,
         at its foot a little right of its middle, heading down, as film leaves a reel, not out of its middle */
      const rr = CORNER * 0.46;
      const sp: [number, number, number][] = [
        [R.x + rr * 0.3, R.y + rr * 0.95, 1], [R.x + rr * 0.55, H + 24, 1], [X(0.86), H + 200, 1.08], [X(0.66), H + 270, 1.3], [X(0.48), H + 210, 1.55],
        [X(0.39), Y(1.02), 1.8], [X(0.29), Y(0.89), 2.1], [X(0.17), Y(0.76), 2.45], [X(0.03), Y(0.62), 2.8], [X(-0.14), Y(0.5), 3.1], [X(-0.36), Y(0.41), 3.3],
      ];
      const pts: V3[] = sp.map(([sx, sy, sc], j) => { const z = F / sc - F, m = (F + z) / F; return { x: W / 2 + (sx - W / 2) * m, y: H / 2 + (sy - H / 2) * m, z, w: j === 0 ? 0.5 : 1 }; });
      const dense = spline3(pts, 30);
      designLen = dense[dense.length - 1].u;
      target = Array.from({ length: N }, (_, i) => at3(dense, (designLen * i) / (N - 1)));
    };
    design();
    const pics = STILLS.map((n) => { const im = new Image(); im.src = `/assets/launches/${n}.webp`; return im; });
    const p = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, ox: 0, oy: 0, oz: 0 }));
    let start: { x: number; y: number } | null = null, len = 0, pullK = 0, then = 0, raf = 0, phase = 0;
    const RUN = 38; // (the user: the film running on out of the reel, as a film plays) px of film a second, once settled
    // the point on the reel's rim the film leaves from (its foot, a little right of its middle)
    const reel = () => { const r = pull.querySelector('.cd12-h-reel')?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2 + r.width * 0.46 * 0.3, y: r.top + r.height / 2 + r.height * 0.46 * 0.95 } : null; };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (inRowNow()) return;
      const dt = then ? Math.min(0.05, (now - then) / 1000) : 1 / 60; then = now;
      const st = pull.dataset.state, settled = st === 'open' || st === 'done', held = st === 'peek' && 'dragging' in pull.dataset, c = reel();
      if (c && !start && (held || settled)) { start = { x: c.x, y: c.y + 40 }; p.forEach((q) => { q.x = q.ox = c.x; q.y = q.oy = c.y; q.z = q.oz = 0; }); }
      if (!start || !c) { paint(false); return; }
      const want = settled ? designLen : held ? Math.min(designLen, Math.hypot(c.x - start.x, c.y - start.y) * 1.35 + 30) : 0;
      if (settled) len = Math.min(designLen, len + (designLen / 1.3) * dt); else len += (want - len) * Math.min(1, dt * 6);
      pullK = settled ? Math.min(1, pullK + dt / 1.3) : 0;
      const seg = Math.max(0.5, len / (N - 1)), g = 900 * 0.3 * dt * dt;
      for (let i = 0; i < N; i++) {
        const q = p[i], vx = (q.x - q.ox) * 0.96, vy = (q.y - q.oy) * 0.96, vz = (q.z - q.oz) * 0.96;
        q.ox = q.x; q.oy = q.y; q.oz = q.z; q.x += vx; q.y += vy + (settled ? 0 : g); q.z += vz;
        if (pullK > 0) { const t = target[i], f = pullK >= 1 ? 0.25 : 0.05 * pullK * pullK; q.x += (t.x - q.x) * f; q.y += (t.y - q.y) * f; q.z += (t.z - q.z) * f; }
      }
      for (let it = 0; it < 14; it++) {
        p[0].x = c.x; p[0].y = c.y; p[0].z = 0;
        if (!settled) { p[N - 1].x = start.x; p[N - 1].y = start.y; p[N - 1].z = 0; }
        for (let i = 0; i < N - 1; i++) {
          const a2 = p[i], b2 = p[i + 1], dx = b2.x - a2.x, dy = b2.y - a2.y, dz = b2.z - a2.z, dl = Math.hypot(dx, dy, dz) || 0.001, d = (dl - seg) / dl / 2;
          if (i > 0) { a2.x += dx * d; a2.y += dy * d; a2.z += dz * d; b2.x -= dx * d; b2.y -= dy * d; b2.z -= dz * d; } else { b2.x -= dx * d * 2; b2.y -= dy * d * 2; b2.z -= dz * d * 2; }
        }
      }
      if (!settled && len < 2 && !held) { start = null; paint(false); return; }
      if (settled && len >= designLen) phase += RUN * dt;
      // the reel turned by the film let out and running through (a turn every 900px)
      pull.style.setProperty('--reel-turn', `${(-((len + phase) / 900) * 360).toFixed(1)}deg`);
      paint(len > 2 && !('cornerOff' in pull.dataset));
    };
    const proj = (x: number, y: number, z: number): [number, number] => { const s2 = F / (F + z), cx = W / 2, cy = H / 2; return [cx + (x - cx) * s2, cy + (y - cy) * s2]; };
    const paint = (on: boolean) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      if (!on) return;
      const grow = Math.min(1, 0.4 + 0.6 * (len / designLen));
      const line = spline3(p.map((q, i) => ({ x: q.x, y: q.y, z: q.z, w: target[i].w * wide * grow })), 6);
      const L = line[line.length - 1].u, n = line.length;
      // flat to the eye (no twist): each sample drawn where it shows, its width scaled by how near it is, across the drawn line
      const scr = line.map((q) => { const s2 = F / (F + q.z); return { x: W / 2 + (q.x - W / 2) * s2, y: H / 2 + (q.y - H / 2) * s2, w: q.w * s2 }; });
      const nrm = scr.map((q, i) => { const a2 = scr[Math.max(0, i - 1)], b2 = scr[Math.min(n - 1, i + 1)], dx = b2.x - a2.x, dy = b2.y - a2.y, dl = Math.hypot(dx, dy) || 1; return [-dy / dl, dx / dl]; });
      const pt = (i: number, t: number, v: number): [number, number] => {
        const a2 = scr[i], b2 = scr[i + 1], na = nrm[i], nb = nrm[i + 1];
        const x = a2.x + (b2.x - a2.x) * t, y = a2.y + (b2.y - a2.y) * t, w = a2.w + (b2.w - a2.w) * t;
        return [x + (na[0] + (nb[0] - na[0]) * t) * v * w, y + (na[1] + (nb[1] - na[1]) * t) * v * w];
      };
      // a point on the strip by where it is along it from the reel (u) and across it (v, -0.5 to 0.5)
      const P = (u: number, v: number): [number, number] => {
        let lo = 0, hi = n - 1;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (line[m].u < u) lo = m; else hi = m; }
        const t = line[hi].u > line[lo].u ? Math.max(0, Math.min(1, (u - line[lo].u) / (line[hi].u - line[lo].u))) : 0;
        return pt(lo, t, v);
      };
      const box = (u0: number, u1: number, v0: number, v1: number) => { const steps = Math.max(1, Math.ceil((u1 - u0) / 8)); ctx.beginPath(); for (let j = 0; j <= steps; j++) { const [x, y] = P(u0 + ((u1 - u0) * j) / steps, v0); if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); } for (let j = steps; j >= 0; j--) ctx.lineTo(...P(u0 + ((u1 - u0) * j) / steps, v1)); ctx.closePath(); };
      /* (2026-12-18, the user: the strip as a real negative, their picture) near black with a teal cast, small rounded holes
         close together right at the edges, wide frames with thin lines between, an amber barcode and the odd orange mark in
         the margin by the holes. Measured from the reel less the film run through, so the frames travel out of the reel */
      const hp = 0.105 * wide, hl = 0.058 * wide, fp = 0.86 * wide, sep = 0.022 * wide;
      const BASE = '#0e1413', GATE = '#050807', LINE = '#18211f', HOLE = '#26302e', AMBER = '#d88a2e';
      box(0, L, -0.5, 0.5); ctx.fillStyle = BASE; ctx.fill();
      box(0, L, -0.36, 0.36); ctx.fillStyle = GATE; ctx.fill();
      ctx.save(); box(0, L, -0.35, 0.35); ctx.clip();
      for (let f = Math.floor(-phase / fp); f * fp + phase < L; f++) {
        const u0 = f * fp + sep + phase, u1 = (f + 1) * fp + phase, im = pics[((f % pics.length) + pics.length) % pics.length];
        if (u1 < 0 || !im.complete || !im.naturalWidth) continue;
        // the picture over its frame in one piece: its left toward the far end (the screen's left), its top on the upper edge
        const um = (u0 + u1) / 2, up = P(um, -0.35)[1] < P(um, 0.35)[1] ? -0.35 : 0.35;
        const O = P(u1, up), Xp = P(u0, up), Yp = P(u1, -up), iw = im.naturalWidth, ih = im.naturalHeight;
        ctx.setTransform(dpr * (Xp[0] - O[0]) / iw, dpr * (Xp[1] - O[1]) / iw, dpr * (Yp[0] - O[0]) / ih, dpr * (Yp[1] - O[1]) / ih, dpr * O[0], dpr * O[1]);
        ctx.globalAlpha = 0.62; ctx.drawImage(im, 0, 0);
      }
      ctx.restore();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let f = Math.floor(-phase / fp); f * fp + phase < L; f++) {
        const fl = f * fp + phase;
        if (fl + fp < 0) continue;
        box(Math.max(0, fl), Math.max(0, fl + sep), -0.36, 0.36); ctx.fillStyle = LINE; ctx.fill();
        ctx.fillStyle = AMBER; ctx.globalAlpha = 0.75;
        if (f % 3 === 0) for (let bar = 0; bar < 14; bar++) { const b0 = fl + fp * 0.3 + bar * fp * 0.022; if (b0 > 0 && b0 < L) { box(b0, b0 + fp * (bar % 3 === 0 ? 0.012 : 0.007), 0.365, 0.395); ctx.fill(); } }
        ctx.globalAlpha = 1;
        if (((f % 5) + 5) % 5 === 2) { const b0 = fl + fp * 0.55; if (b0 > 0 && b0 < L) { box(b0, b0 + fp * 0.035, -0.395, -0.37); ctx.fillStyle = '#c2541f'; ctx.fill(); } }
      }
      ctx.fillStyle = HOLE;
      for (let h = Math.floor(-phase / hp) * hp + phase; h < L; h += hp) {
        if (h + hl < 0) continue;
        const a1 = Math.max(0, h), b1 = h + hl;
        box(a1, b1, -0.475, -0.415); ctx.fill(); box(a1, b1, 0.415, 0.475); ctx.fill();
      }
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', design);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', design); };
  }, []);
  return <canvas className="cd12-reelstrip" ref={ref} aria-hidden="true" />;
}

export default function Cd12Pull({ href, options = false }: { href: string; options?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [flow, setFlow] = useState(false);
  const [picked, pickPull] = useOption<Pull>('pull', PULLS, FINAL);
  const pull = options ? picked : FINAL;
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
      peekPart = PEEK[(el.dataset.pull as Pull) || 'reel'] ?? 1;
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
      // (the dome's glass shrinks within an unscaled box: its whole circle is the box's width)
      const tall = d?.classList.contains('cd12-h-dome') ? d.offsetWidth : d ? Math.max(d.offsetHeight, ...[...d.children].map((c) => (c as HTMLElement).offsetTop + (c as HTMLElement).offsetHeight || 0)) : CORNER;
      const k = d ? Math.min(1, CORNER / Math.max(d.offsetWidth, tall)) : 1;
      el.style.setProperty('--cscale', k.toFixed(4));
      el.dataset.corner = '';
      hT = H - C_BOTTOM - (d ? tall * k : CORNER); hxT = cornerX();
    };
    const FAR = 0.3;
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
      /* (/exp/cd-14, 2026-12-22, the user: the TV back the moment the CD is pulled far enough) data-far once pulled past
         FAR of the way up, or open: Cd12Calm brings the set back from then (and lets it go if it falls back) */
      const far = state === 'open' || state === 'done' || (state === 'peek' && pulled(hy) > FAR);
      if (far !== ('far' in el.dataset)) el.toggleAttribute('data-far', far);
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
    const present = () => { measure(); setState('open'); hs = THROW; fs = ENTER; hT = dock(); fT = 1; toCorner(); go(); };
    api.current = {
      present, moved: () => wasMoved,
      // (a tab switched: the new handle's or button's height)
      measure: () => {
        measure();
        /* (2026-12-19, the user's recording: held and pulled, it kept snapping back to the foot for a frame or two and
           then to the finger) measured again mid-pull (the credits rolling in under it re-draw the button), its place
           was put back to the peek under the finger; held, the finger alone places it */
        if (drag) return;
        if (state === 'peek') { hT = peek(); go(); }
        else if (state === 'open') { if ('corner' in el.dataset) toCorner(); else hT = dock(); go(); }
        else if (state === 'done') { if ('corner' in el.dataset) { toCorner(); hy = hT; hx = hxT; } else hy = hT = dock(); paint(); }
      },
    };

    // scrolling brings it in: once the page's end is on the screen, the handle peeks up; scrolled away, it goes
    // scrolled: carried with the page (at once, unless it is still springing back after a pull let go too soon)
    const onScroll = () => {
      if (state !== 'peek' || drag || inRowNow()) return;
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
        /* (2026-12-19, the user: dragged back down to its place, the video above came back through the credits) once the
           credits have started, the page stays black whatever the finger does */
        fT = rolling ? 1 : Math.min(1, pulled(hT) / ROLL_AT);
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
      // the nearer end: the screen's middle (the sheet risen) or the foot (fallen back); (2026-12-19) once the credits
      // have started rolling they go on, wherever it is let go, never the page behind again
      if (rolling || Math.abs(at - H * 0.42) < Math.abs(at - peek())) present(); else toPeek();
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
  useEffect(() => { const r = requestAnimationFrame(() => api.current?.measure()); return () => cancelAnimationFrame(r); }, [pull]);

  // closed, the handle (tapped, clicked or by the keyboard) opens the sheet; open, it is Join, to the role's page
  const click = (e: ReactMouseEvent) => {
    if (api.current?.moved()) { e.preventDefault(); return; }
    if (!open) { e.preventDefault(); api.current?.present(); return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab or window: the link's own
    e.preventDefault();
    ahaGlitch(() => window.location.assign(href));
  };

  return (
    <div className="cd12-pull" ref={root} data-state="away" data-pull={pull}>
      {/* the page's end: room for the handle to peek into, and what tells it the end is on the screen */}
      <div className="cd12-pull-end" aria-hidden="true" />
      <div className="cd12-pull-sheet">
        {pull === 'reel' && <ReelStrip />}
        <Cd12Credits open={open} end={0.6} from="foot" flow={flow} />
      </div>
      <a className="cd12-pull-btn cd9-j-key cd9-jd-link" href={href} draggable={false} onClick={click} aria-label="Join as a Creative Director (pull up for the end credits)">
        <Handle kind={pull} />
      </a>
      {/* (the user: a black band under the logo) the credits going into the dark at the screen's top, under the wordmark */}
      <span className="cd12-pull-top" aria-hidden="true" />
      {/* the corner's note: a hand's arrow to the disc */}
      <span className="cd12-pull-aside" aria-hidden="true">
        <span>click to join</span>
        <svg viewBox="0 0 60 40"><path d="M3 8C20 4 40 10 50 30" /><path d="M41 26 50 31 53 21" /></svg>
      </span>
      {options && <div className="cd12-pull-opts">
        <OptionTabs groups={[
          { label: 'Pull', options: PULLS, value: pull, onChange: (x) => pickPull(x as Pull) },
        ]} selector=".cd12-pull" when={when} label="End options" dark />
      </div>}
    </div>
  );
}
