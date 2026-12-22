'use client';

import { useEffect, useRef } from 'react';
import { level } from './hiss';

/* The old TV over /exp/cd-3 (cd-5). One fixed layer, never taking the pointer:
   - the screen: the whole window, no bezel or rounded corners (the user wants it full screen,
     2026-12-03), bulging: the picture bent through a barrel map (barrel(), .tv-bulge), no shading;
   - the tube: scanlines, a slow roll bar, and grain (a canvas of noise at a third of the window's
     pixels, redrawn every other frame, multiplied in); no flicker (the user didn't like it, 2026-12-03);
   - the tape: the tracking band crawling along the screen's foot, colour speckles in it, as the
     reference's;
   - at load, the light of the set switching on (the point and the streak, drawn by flare(), moved by cd5.css .tv-on); the
     picture itself coming up out of the streak is Cd5Page's.
   No OSD (PLAY, VCR TAPE, VOLUME …): the user took it off, 2026-12-03.
   Reduced motion: the screen and the scanlines standing still; no grain, roll or switching on. The
   fringe on the page's type is cd5.css's (html[data-tv]). */

/* The light of the set switching on, drawn once at load (2026-12-03: CSS gradients looked fake to the
   user — an even hairline, a small crisp dot). As a lens records a point of light: every part falls
   off exponentially from the centre, and the sum goes through a film-like curve (1 - e^-x), so the
   hot middle blows out softly instead of clipping. At half the window's pixels (it is all glow).
   - 'star': the point, a blown-out core and a wide soft bloom round it;
   - 'streak': the anamorphic streak, thickest and hottest at the centre, thinning and dying away
     toward the sides, in a soft haze; and the faint diamond of light round it, as the reference. */
function flare(c: HTMLCanvasElement, kind: 'star' | 'streak') {
  const W = (c.width = Math.ceil(window.innerWidth / 2));
  const H = (c.height = Math.ceil(window.innerHeight / 2));
  const k = Math.min(W / 720, 1.4); // the flare's size with the window (720: half of a 1440 screen)
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const cx = W / 2, cy = H / 2;
  /* symmetric both ways: one quarter worked out and mirrored into the other three, and what depends on
     the column alone worked out once a column (2026-12-08: the two flares took ~350ms at load) */
  const QW = Math.ceil(W / 2), QH = Math.ceil(H / 2);
  const cols = Array.from({ length: QW }, (_, x) => {
    const dx = Math.abs(x + 0.5 - cx), u = dx / (W * 0.5); // u: 0 at the centre … 1 at the window's side
    return {
      dx,
      t: (0.7 + 2.6 * Math.exp(-u * 7)) * k, // the core's half-thickness, in px
      a: 2.2 * Math.exp(-u * 3.4),
      b: 0.5 * Math.exp(-u * 2.6),
      c: (5 + 16 * Math.exp(-u * 5)) * k,
      e: Math.exp(-2.4 * (dx / (W * 0.42))),
    };
  });
  for (let y = 0; y < QH; y++) {
    const dy = Math.abs(y + 0.5 - cy);
    const ey = Math.exp(-2.4 * (dy / (H * 0.3)));
    for (let x = 0; x < QW; x++) {
      const col = cols[x];
      let warm = 0, cool = 0; // light near white, and the cooler light further out
      if (kind === 'star') {
        const r = Math.hypot(col.dx, dy) / k;
        warm = 4 * Math.exp(-((r / 3.2) ** 2)) + 0.9 * Math.exp(-r / 7);
        cool = 0.35 / (1 + (r / 22) ** 2) ** 1.4;
      } else {
        warm = col.a * Math.exp(-((dy / col.t) ** 2));
        cool = col.b * Math.exp(-dy / col.c) + 0.17 * col.e * ey;
      }
      // the film curve per channel; the cool light a touch blue
      const R = 255 * (1 - Math.exp(-(warm + cool * 0.86)));
      const G = 255 * (1 - Math.exp(-(warm + cool * 0.93)));
      const B = 255 * (1 - Math.exp(-(warm + cool * 1.08)));
      const y2 = H - 1 - y, x2 = W - 1 - x;
      for (const i of [(y * W + x) * 4, (y * W + x2) * 4, (y2 * W + x) * 4, (y2 * W + x2) * 4]) {
        d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

/* The bulge (2026-12-03: the user wants the picture actually bulging, not shaded): a real barrel
   distortion of everything under the set, as a tube's convex glass gives. A fixed layer the window's
   size over the page samples what is behind it (backdrop-filter) through an SVG displacement map, so
   the page itself is untouched (its fixed and pinned parts work as ever) and only what shows is bent.
   For each point of the screen, the picture is taken from nearer the middle: p (1 − K g), g =
   (1 − u²)(1 − v²) (u, v −1…1 across the window), so the middle swells and straight lines bow out,
   most midway, while the screen's own edges stay put: nothing is cut off there, the picture only
   crowded toward them (2026-12-03: stronger, the user not seeing it at the first strength). The map: red the sideways shift, green the
   vertical, 0.5 none (barrel()). One pass for the bend and the rolling band's tear together, the
   band's rows added onto the bend's map (2026-12-03: the page lagged with three).
   Chrome and Edge bend it; Safari and Firefox ignore a filter there and show the page flat. */
/* the bulge: the middle of the picture magnified 1 / (1 − K). ?k= in the address tries another
   (0–0.4), to compare (2026-12-03) */
const K0 = 0.11;
let K = K0;
/* The map at the window's full size. An 8-bit map steps the shift in jumps of scale / 255 px, about a
   quarter of a pixel at this strength, which the tube's softness (the blur after) hides. */
const MAP_RES = 4;
// the clean bend's reads, at most px either way along the diagonal (#tv-barrel-clean)
const AA = 0.5;
function barrel(W: number, H: number) {
  // the largest shift, either way: u (1 − u²) is largest at u = 1/√3; and room for the tear
  const scale = 2 * Math.ceil((K * 0.385) * Math.max(W, H) / 2 + 4);
  /* at a quarter of the window's size, stretched over it by the filter (feImage, preserveAspectRatio
     none): the map is a smooth curve, so nothing is lost, and it is 16 times less work and a far smaller
     image (2026-12-08: at full size it took ~240ms at load and a 600KB PNG) */
  const MW = Math.ceil(W / MAP_RES), MH = Math.ceil(H / MAP_RES);
  const c1 = document.createElement('canvas');
  c1.width = MW; c1.height = MH;
  const x1 = c1.getContext('2d')!;
  const m1 = x1.createImageData(MW, MH);
  const q = (d: number) => Math.max(0, Math.min(255, Math.round(255 * (0.5 + d / scale))));
  for (let y = 0; y < MH; y++) {
    const v = ((y + 0.5) / MH) * 2 - 1;
    for (let x = 0; x < MW; x++) {
      const u = ((x + 0.5) / MW) * 2 - 1;
      const f = -K * (1 - u * u) * (1 - v * v); // how far toward the middle to take it from
      const dx = u * f * (W / 2), dy = v * f * (H / 2); // in window px
      const i = (y * MW + x) * 4;
      const rx = q(dx), ry = q(dy);
      m1.data[i] = rx; m1.data[i + 1] = ry; m1.data[i + 2] = 128; m1.data[i + 3] = 255;
    }
  }
  x1.putImageData(m1, 0, 0);
  return { map: c1.toDataURL(), scale };
}

/* The rolling band's tear (2026-12-03: as an old set's, the picture pulled a little to the right as the
   band passes over it): a map of the band's rows, each row's sideways shift, most at the band's middle,
   ragged row to row, flickering. Each point takes the picture from its left (feDisplacementMap reads
   from p + shift), so the rows move right; the shift is eased in from the window's left side over its
   first 1/16, so nothing from beyond the window is pulled in there (the user saw the sides glitch).
   ROLL_COLS wide, stretched across the window. */
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ROLL = 0.22; // the band's height, of the window's (cd5.css .tv-roll)
const ROLL_PX = 3; // (/exp/cd-13, 2026-12-19, the user: the usual subtler; it was 5)
// // the most it pulls to the right, px
const ROLL_MS = 9000; // a pass, top to foot
const ROLL_COLS = 32;
/* Glitches (/exp/cd-7, 2026-12-03, the user): now and then, every few seconds, a thin strip of the picture
   torn hard to the right for a moment, at a random height, jittering while it lasts. */
const GLITCH_PX = 10; // (/exp/cd-13: subtler, it was 16)
// // the most a glitch pulls, px
const GLITCH_EVERY = 8000; // (/exp/cd-13: rarer, it was 4500)
// // ms between glitches, on average
/* The tear's map is three windows tall, neutral (128: no shift) but for the band at its middle, so that
   wherever the band is put it covers the whole window: no edge of it ever shows (a displacement map's
   empty parts shift the picture). It is its own pass, after the bend, in its own scale (TEAR_SCALE):
   cheaper than adding it onto the bend's map, which cost the page most of its frames (2026-12-03). */
const TALL = 3; // windows
const TALL_ROWS = 768;
const TEAR_SCALE = 2 * (GLITCH_PX + 2);
// amp: px at most; frac: the band's share of the map's height
function rollMap(c: HTMLCanvasElement, amp: number, frac: number) {
  const x = c.getContext('2d')!, n = c.height, w = c.width, img = x.createImageData(w, n);
  img.data.fill(128);
  const rows = Math.max(2, Math.round(frac * n)), r0 = Math.round((n - rows) / 2);
  const ragged = Math.random() * 0.5 + 0.5;
  for (let k = 0; k < rows; k++) {
    const t = k / (rows - 1);
    // rising to the band's darkest row (55% down, as its shade) and falling away after
    const env = Math.sin((Math.PI / 2) * (t < 0.55 ? t / 0.55 : (1 - t) / 0.45)) ** 1.5;
    const dx = env * amp * (0.7 + 0.3 * Math.random()) + env * ragged * (Math.random() - 0.5) * 1.6;
    for (let col = 0; col < w; col++) {
      const ease = Math.min(1, col / 2); // 0 at the left side, whole by the third column
      const i = ((r0 + k) * w + col) * 4;
      img.data[i] = Math.round(128 - (255 * dx * ease) / TEAR_SCALE);
    }
  }
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
  x.putImageData(img, 0, 0);
  return c.toDataURL();
}

// tube={false}: without the tube's grain and scanlines (/exp/cd-7, whose picture is old film, Cd6Film,
// with its own grain); roll={false}: no band rolling down the picture (cd-7); glitch: now and then a
// strip torn hard aside (GLITCH_PX)
export default function Cd5Tv({ tube = true, roll: rolling = true, glitch = false }: { tube?: boolean; roll?: boolean; glitch?: boolean }) {
  const grain = useRef<HTMLCanvasElement>(null);
  const band = useRef<HTMLCanvasElement>(null);

  const mapImg = useRef<SVGFEImageElement>(null);
  const mapDisp = useRef<SVGFEDisplacementMapElement>(null);
  const calmF = useRef<SVGFilterElement>(null); // (/exp/cd-13) the quiet's bend: no tear
  const star = useRef<HTMLCanvasElement>(null);
  const streak = useRef<HTMLCanvasElement>(null);
  const roll = useRef<HTMLDivElement>(null);
  const rollImg = useRef<SVGFEImageElement>(null);
  const clean = useRef<SVGFilterElement>(null);

  useEffect(() => {
    flare(star.current!, 'star');
    flare(streak.current!, 'streak');
    const root = document.documentElement;
    root.dataset.tv = '';
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) root.dataset.tvStill = '';

    let frame = 0;
    let raf = 0;

    // the grain at a third of the window's pixels, stretched over the screen: specks of 2–3px
    const gc = grain.current!;
    const g = gc.getContext('2d')!;
    let gImg = g.createImageData(1, 1);
    let px = new Uint32Array(gImg.data.buffer);
    const q = new URLSearchParams(location.search);
    const k = parseFloat(q.get('k') ?? '');
    /* /exp/cd-14 (2026-12-21, the user: the bend laggy; cd5.css .tv-bulge): ?bend=old, cd-13's way to compare: the set's
       texture under the bend, the slow roll's tear all the time */
    const old = q.get('bend') === 'old';
    if (old) root.dataset.tvBendOld = '';
    let tearing = false;
    const tear = (on: boolean) => { if (on !== tearing) { tearing = on; root.toggleAttribute('data-tv-tear', on); } };
    K = Number.isFinite(k) ? Math.min(0.4, Math.max(0, k)) : K0;
    /* /exp/cd-14 (2026-12-22, the user: the TV's going off and on snappy): the bend's strength (bf, 0 flat … 1 full) eased
       over PAST_T as html[data-tv-past] comes and goes (Cd12Calm), on the rim's curve (cd5.css --tv-past-e); every bend's
       displacement at full × bf, so the picture unwinds to flat and winds back, never jumping */
    // cubic-bezier(0.45, 0, 0.2, 1), the CSS's: x(u) solved by Newton's method, then y(u)
    const PAST_T = 1100, bz = (a: number, b: number, u: number) => 3 * a * u * (1 - u) * (1 - u) + 3 * b * u * u * (1 - u) + u * u * u;
    const ease = (t: number) => { let u = t; for (let n = 0; n < 8; n++) { const d = (bz(0.45, 0.2, u + 1e-4) - bz(0.45, 0.2, u)) / 1e-4; if (!d) break; u -= (bz(0.45, 0.2, u) - t) / d; u = Math.min(1, Math.max(0, u)); } return bz(0, 1, u); };
    let full = 0, bf = 'tvPast' in root.dataset ? 0 : 1, bfRaf = 0;
    const setBend = () => {
      const v = `${(full * bf).toFixed(2)}`;
      // the rim's corners and its hair of black on the same clock (cd5.css .tv-edge, --bf), set on the rim alone (on the
      // root every element would restyle); html[data-tv-flat] once flat: the set's layers no longer painted
      (document.querySelector('.tv-edge') as HTMLElement | null)?.style.setProperty('--bf', bf.toFixed(4));
      if ((bf === 0) !== ('tvFlat' in root.dataset)) root.toggleAttribute('data-tv-flat', bf === 0);
      mapDisp.current?.setAttribute('scale', v);
      calmF.current?.querySelector('feDisplacementMap')?.setAttribute('scale', v);
      clean.current?.querySelectorAll('feDisplacementMap').forEach((n) => n.setAttribute('scale', v));
    };
    const bendTo = () => {
      cancelAnimationFrame(bfRaf);
      const to = 'tvPast' in root.dataset ? 0 : 1, from = bf;
      if (from === to) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { bf = to; setBend(); return; }
      const t0 = performance.now(), T = PAST_T * Math.abs(to - from);
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / T);
        bf = from + (to - from) * ease(t);
        setBend();
        if (t < 1) bfRaf = requestAnimationFrame(step);
      };
      bfRaf = requestAnimationFrame(step);
    };
    const pastMo = new MutationObserver(bendTo);
    pastMo.observe(root, { attributes: true, attributeFilter: ['data-tv-past'] });
    const size = () => {
      // the bulge's map, for this window's size
      const W = window.innerWidth, H = window.innerHeight, m = barrel(W, H);
      const fe = mapImg.current!;
      // the filter's region and the map: the window
      for (const el of [fe, fe.parentElement!]) for (const [k, v] of [['x', '0'], ['y', '0'], ['width', `${W}`], ['height', `${H}`]]) el.setAttribute(k, v);
      fe.setAttribute('href', m.map);
      full = m.scale;
      // (/exp/cd-13) the quiet's bend: the same map, once, no tear (none shows there), the same softness
      const qf = calmF.current!;
      for (const el of [qf, ...qf.querySelectorAll('feImage')]) for (const [k, v] of [['x', '0'], ['y', '0'], ['width', `${W}`], ['height', `${H}`]]) el.setAttribute(k, v);
      qf.querySelector('feImage')!.setAttribute('href', m.map);
      // the clean bend's (cd-12's gallery): the same map, read twice, AA px either way along the diagonal
      const cf = clean.current!;
      for (const [k, v] of [['x', '0'], ['y', '0'], ['width', `${W}`], ['height', `${H}`]]) cf.setAttribute(k, v);
      cf.querySelectorAll('feImage').forEach((n) => { for (const [k, v] of [['x', '0'], ['y', '0'], ['width', `${W}`], ['height', `${H}`]]) n.setAttribute(k, v); n.setAttribute('href', m.map); });
      // (/exp/cd-14) two reads along the diagonal, 2/3 of AA either way: a bent edge in two shades, not a step (cd-13
      // read it four times, -AA to AA: twelve passes over the whole screen, now six)
      cf.querySelectorAll('feColorMatrix').forEach((n, k) => {
        const v = (((k * 2 - 1) * (2 / 3)) * AA / m.scale).toFixed(5);
        n.setAttribute('values', `1 0 0 0 ${v}  0 1 0 0 ${v}  0 0 1 0 0  0 0 0 1 0`);
      });
      setBend();
      rollImg.current!.setAttribute('width', `${W}`);
      rollImg.current!.setAttribute('height', `${TALL * H}`);
      gc.width = Math.ceil(window.innerWidth / 2.5);
      gc.height = Math.ceil(window.innerHeight / 2.5);
      gImg = g.createImageData(gc.width, gc.height);
      px = new Uint32Array(gImg.data.buffer);
    };
    size();
    // a new map only once the window has settled at a new size (2026-12-08: the scrollbar coming in
    // at load fired a resize, and the whole map was made again mid-load)
    let sized = `${window.innerWidth}x${window.innerHeight}`, rt = 0;
    const resized = () => {
      window.clearTimeout(rt);
      rt = window.setTimeout(() => {
        const now = `${window.innerWidth}x${window.innerHeight}`;
        if (now !== sized) { sized = now; size(); }
      }, 150);
    };
    window.addEventListener('resize', resized);
    const b = band.current!.getContext('2d')!;
    const bW = band.current!.width, bH = band.current!.height;
    const bImg = b.createImageData(bW, bH);

    // crack: how hard the hiss is crackling now (hiss.ts: 0 its usual, 1 its loudest crackles)
    let crack = 0, cz = 0; // cz: how quiet (0 as ever, 1 quiet)
    /* /exp/cd-14 (2026-12-21, the user: the gallery laggy; the TV's loop ~0.75s of every 8 through it): the grain not
       made anew each time, pixel by pixel (200,000 random numbers a draw), but six frames made once each for the hiss at
       rest and at its loudest crackle, taken in turn (the crackle's when it is over a third), never the same one twice */
    const GRAIN_FRAMES = 6;
    let grainSets: [ImageData[], ImageData[]] = [[], []], grainAt = 0;
    const grainFrame = (loud: number, k: number) => {
      const set = grainSets[loud];
      if (!set[k] || set[k].width !== gc.width || set[k].height !== gc.height) {
        const im = g.createImageData(gc.width, gc.height), q = new Uint32Array(im.data.buffer), c = loud;
        for (let i = 0; i < q.length; i++) {
          const v = (205 - 55 * c + Math.random() * (50 + 55 * c)) | 0; // light specks (the page stays white, 2026-12-03), darker ones on a crackle
          q[i] = 0xff000000 | (v << 16) | (v << 8) | v;
        }
        set[k] = im;
      }
      return set[k];
    };
    const drawGrain = () => {
      grainAt = (grainAt + 1 + ((Math.random() * (GRAIN_FRAMES - 1)) | 0)) % GRAIN_FRAMES;
      g.putImageData(grainFrame(crack > 0.33 ? 1 : 0, grainAt), 0, 0);
    };
    void px; void gImg;

    // the tracking band: dense at the foot, thinning upward; mostly grey specks, some red, some blue,
    // rows torn sideways now and then
    const drawBand = (t: number) => {
      const d = bImg.data;
      d.fill(0);
      for (let y = 0; y < bH; y++) {
        const depth = y / (bH - 1); // 0 top … 1 foot
        const density = Math.pow(depth, 2.2) * (0.55 + 0.25 * Math.sin(t / 900 + y * 0.35)) * (0.6 + 1.3 * crack);
        const tear = Math.random() < 0.04 ? (Math.random() * 40) | 0 : 0;
        for (let x = 0; x < bW; x++) {
          if (Math.random() > density) continue;
          const i = (y * bW + ((x + tear) % bW)) * 4;
          const r = Math.random();
          if (r < 0.14) { d[i] = 220; d[i + 1] = 60; d[i + 2] = 80; }
          else if (r < 0.3) { d[i] = 70; d[i + 1] = 90; d[i + 2] = 220; }
          else { const v = 60 + Math.random() * 90; d[i] = d[i + 1] = d[i + 2] = v; }
          d[i + 3] = 90 + Math.random() * 140 * depth;
        }
      }
      b.putImageData(bImg, 0, 0);
    };

    if (still) {
      if (tube) drawGrain();
      drawBand(0);
      return () => {
        window.removeEventListener('resize', resized); window.clearTimeout(rt);
        delete root.dataset.tv;
        delete root.dataset.tvStill; delete root.dataset.tvBendOld;
      };
    }

    // the band rolling down, and its tear with it: only once the picture is up
    const rc = document.createElement('canvas');
    rc.width = ROLL_COLS; rc.height = TALL_ROWS;
    const rEl = roll.current!, rImg = rollImg.current!;
    // the band (centre and height, px) where the tear's map puts it; a new map when its height changes
    let at = NaN, mapH = 0, mapAmp = 0;
    const put = (centre: number, h: number, amp: number, fresh: boolean) => {
      const H = window.innerHeight;
      if (fresh || h !== mapH || amp !== mapAmp) { rImg.setAttribute('href', rollMap(rc, amp, h / (TALL * H))); mapH = h; mapAmp = amp; }
      if (centre !== at) { rImg.setAttribute('y', (centre - (TALL * H) / 2).toFixed(1)); at = centre; }
    };
    // a map from the start, the band above the window: the filter is dropped whole while an image is missing
    put(-0.4 * window.innerHeight, ROLL * window.innerHeight, ROLL_PX, true);
    let t0 = -1;
    let burst: { end: number; y: number; h: number; amp: number } | null = null;
    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if ('tvOff' in root.dataset || 'tvPast' in root.dataset) return; // switched off (Cd5Switch), or past the hero (Cd12Calm): nothing drawn
      frame++;
      /* the texture played to the base hiss (2026-12-04, the user: the look matched to the sound;
         hiss.ts): calm at its usual, on a crackle the grain darker and redrawn every other frame, its
         layer a shade stronger, and the tracking band busier */
      /* /exp/cd-12 (2026-12-15, the user): quiet through some of the page (html[data-tv-calm], Cd12Calm): the
         grain and the tracking band faint, no crackle, no torn strips, the roll's tear a hair; eased in and out */
      cz += (('tvCalm' in root.dataset ? 1 : 0) - cz) * 0.04;
      const lv = level(now);
      // (and Cd12Calm's burst between the two: the crackle at full, whatever the calm)
      const bz = (window as unknown as { __tvBurst?: number }).__tvBurst ?? 0;
      crack = Math.max(Math.min(1, Math.max(0, (lv - 1.15) / 1.2)) * (1 - 0.9 * cz), bz);
      const busy = crack > 0.15;
      // (/exp/cd-14) none of it drawn while the set's texture is hidden (the gallery's clean picture, html[data-tv-clean])
      const hidden = 'tvClean' in root.dataset;
      if (!hidden && tube && frame % (busy ? 2 : 5) === 0) drawGrain();
      if (!hidden && frame % (busy ? 2 : 4) === 0) drawBand(now);
      // the grain's layer: 0.12 at its usual, up to 0.20 on a crackle (/exp/cd-9, 2026-12-12, the user:
      // calmer; it was 0.17 to 0.25)
      /* /exp/cd-13 (2026-12-19, the user: the usual subtler, the quiet as it was): the usual 0.07 to 0.12 (it was 0.12
         to 0.20), the quiet still 0.024 to 0.04; the band 0.38 (it was 0.6), quiet still 0.15 */
      const op = (mix(0.07 + 0.05 * crack, 0.024 + 0.016 * crack, cz)).toFixed(3); // (2026-12-16, the user: quiet, the grain at 20%)
      if (gc.style.opacity !== op) gc.style.opacity = op;
      const bo = mix(0.38, 0.15, cz).toFixed(3);
      if (band.current!.style.opacity !== bo) band.current!.style.opacity = bo;
      const ro = (1 - cz).toFixed(3); // (2026-12-16, the user: no band at all where it is quiet)
      if (rEl.style.opacity !== ro) rEl.style.opacity = ro;
      const H = window.innerHeight;
      const away = -0.4 * H; // the band's centre, above the window
      if (!('tvUp' in root.dataset)) { if (old) put(away, mapH, mapAmp, false); return; }
      if (t0 < 0) t0 = now;
      const y = (-ROLL + ((now - t0) % ROLL_MS) / ROLL_MS * (1 + ROLL)) * H;
      if (rolling) rEl.style.transform = `translateY(${y.toFixed(1)}px)`;
      // a glitch: the tear's map taken over by a thin strip, torn hard, jittering, for a moment
      const dt = last ? now - last : 0;
      last = now;
      // the loudest crackles: a thin strip torn for a moment, as the hiss spits
      if (!burst && cz < 0.5 && lv >= 2.3 && Math.random() < 0.3) {
        burst = { end: now + 50 + Math.random() * 80, y: H * (0.05 + Math.random() * 0.9), h: Math.round(2 + Math.random() * 4), amp: 2 + Math.random() * 2.5 }; // (/exp/cd-13: it was 3 to 7)
      }
      if (glitch && !burst && cz < 0.5 && Math.random() < dt / GLITCH_EVERY) {
        burst = { end: now + 90 + Math.random() * 220, y: H * (0.05 + Math.random() * 0.9), h: Math.round(14 + Math.random() * 70), amp: GLITCH_PX * (0.5 + Math.random() * 0.5) };
      }
      if (burst) {
        if (now > burst.end) burst = null;
        else {
          tear(true);
          put(burst.y + (Math.random() - 0.5) * 8, burst.h, burst.amp, frame % 2 === 0);
          return;
        }
      }
      /* (/exp/cd-14) no strip torn: the bend alone, its map left as it is, so nothing in it changes and the screen is
         bent again only when what is under it moves (cd-13's slow roll's tear, a few px, re-ran the whole bend every
         frame; ?bend=old keeps it) */
      if (!old) { if (tearing) { put(away, Math.round(ROLL * H), ROLL_PX, false); tear(false); } return; }
      tear(cz <= 0.5);
      // no band: the map left still, above the window, so nothing under the bend changes for it
      if (!rolling) { put(away, Math.round(ROLL * H), ROLL_PX, false); return; }
      if (cz > 0.5) { put(away, Math.round(ROLL * H), ROLL_PX, false); return; }
      put(y + (ROLL * H) / 2, Math.round(ROLL * H), ROLL_PX, frame % 6 === 0);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf); cancelAnimationFrame(bfRaf); pastMo.disconnect(); root.removeAttribute('data-tv-flat');
      window.removeEventListener('resize', resized); window.clearTimeout(rt);
      delete root.dataset.tv; delete root.dataset.tvBendOld; root.removeAttribute('data-tv-tear');
    };
  }, [tube, rolling, glitch]);

  return (
    <>
    <div className="tv" aria-hidden="true">
      <div className="tv-screen">
        <canvas ref={grain} className="tv-grain" hidden={!tube} />
        <div className="tv-lines" hidden={!tube} />
        <div ref={roll} className="tv-roll" hidden={!rolling} />
        <div className="tv-vignette" />
        <canvas ref={band} className="tv-band" width={320} height={28} />
      </div>
      {/* switching on (cd5.css): the glow, the streak, the point of light */}
      <div className="tv-on">
        <canvas ref={streak} className="tv-on-streak" />
        <canvas ref={star} className="tv-on-star" />
      </div>
      {/* the bulge: everything under it seen through the barrel map (barrel()), last so the grain, the
          scanlines and the tracking band bend with the picture */}
      <svg className="tv-bulge-defs" width="0" height="0" aria-hidden="true">
        <filter id="tv-barrel" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage ref={mapImg} preserveAspectRatio="none" result="map" />
          {/* the rolling band's tear: no shift (grey) but where the band is (rollMap), added onto the bend */}
          <feDisplacementMap ref={mapDisp} in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" result="bent" />
          <feImage ref={rollImg} preserveAspectRatio="none" x="0" y="-9999" width="1" height="1" result="tearMap" />
          <feDisplacementMap in="bent" in2="tearMap" scale={TEAR_SCALE} xChannelSelector="R" yChannelSelector="G" result="rolled" />
          {/* the displacement takes whole pixels, so type steps where the shift crosses one; a tube's
              softness smooths the steps */}
          <feGaussianBlur in="rolled" stdDeviation="0.6" />
        </filter>
        {/* /exp/cd-13 (2026-12-19, the user: the deck laggy): where it is quiet (html[data-tv-calm], cd5.css) the bend alone,
            the tear's map and its second displacement dropped: half the work for the whole screen, every frame it changes */}
        <filter ref={calmF} id="tv-barrel-calm" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage preserveAspectRatio="none" result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" result="bent" />
          <feGaussianBlur in="bent" stdDeviation="0.6" />
        </filter>
        {/* /exp/cd-12 (2026-12-18, the user: the cards' edges stepped): the bend alone, no tear, for the gallery
            (html[data-tv-clean], cd5.css). A displacement takes the nearest pixel, so a bent edge stairs; here it is
            read four times, a little apart along the diagonal (the map nudged up to AA px each way), and averaged:
            the edges smooth, nothing blurred more than a hair */}
        <filter ref={clean} id="tv-barrel-clean" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage preserveAspectRatio="none" result="map" />
          {['a', 'b'].map((n) => <feColorMatrix key={n} in="map" type="matrix" result={`map-${n}`} />)}
          {['a', 'b'].map((n) => <feDisplacementMap key={n} in="SourceGraphic" in2={`map-${n}`} xChannelSelector="R" yChannelSelector="G" result={n} />)}
          <feComposite in="a" in2="b" operator="arithmetic" k1="0" k2="0.5" k3="0.5" k4="0" />
        </filter>
      </svg>
    </div>
    {/* outside the set's layer, at the top of the page: a backdrop-filter sees only what is behind it
        within its nearest stacking ancestor, and inside .tv that is the set alone */}
    <div className="tv-bulge" aria-hidden="true" />
    {/* the tube's rim, over the bulge so the band's tear never drags it (cd5.css) */}
    <div className="tv-edge" aria-hidden="true" />
    </>
  );
}
