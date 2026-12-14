'use client';

// @refresh reset (in development: start over on an edit, or an open tab keeps the old motion on the new markup)

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { startStatic } from './cd9-static';
import './cd10-stack.css';

/* /exp/cd-10 (2026-12-12, the user, after a recording of poly.app's showcase): cd-9's sideways strip as a deck
   of cards instead. A pinned screen: each section's line at the top, its picture a big card under it. The next
   card slides up over it with the scroll, and the ones before shrink a little and step back, their top
   edges showing behind; the line goes as its card is covered and the next one's rises in word by word as
   its card gets there. The line is short; its story, a sentence of its own, is
   small beneath the card (`under`), if it has one.
   At the end, cd-9's pull back for a deck (Cd9Strip): it draws back to the middle and deals itself out, the
   top card first, into a ring round `words`; then what came before it (`before`), then the words.
   Dark (2026-12-13, the user: as the 'aha' x-ray): as the deck takes the screen the set glitches, once and short (Cd5Switch SHORT,
   'cd9-glitch') and at its turn the whole page is dark (html[data-cd10-dark], cd10-stack.css), the x-ray's
   static over the deck (cd9-static). It stays dark to the page's foot (the user), and is glitched back only
   above the deck.
   The pieces are cd-9's own: the rejects are told where they are by the same 'cd9-strip' event, the film is
   played by the scroll while its card is held. Reduced motion: the cards change at once, nothing slides. */

export type Card = { say: ReactNode; under?: ReactNode; node: ReactNode; hold?: number };

// screens of scroll: a card rests, and the next slides up; the dealing out, and the board then stays
const HOLD = 0.4, MOVE = 0.75, DEAL = 2.3, STAY = 0.9;
const EASE = 0.12; // how far the deck moves toward the scroll's place each frame (at 60fps)
const BACK = 0.055, EDGE = 17, DEEP = 2; // a step back: how much smaller, how much higher (px), and how many show
// the board: the tiles' middles, % of the screen, clockwise from the top left, in the order things happened
const RING = { w: 0.17, at: [[13, 16], [37.5, 18.5], [62.5, 15.5], [87, 18], [88, 50], [89, 82], [69.5, 85], [50, 82], [30.5, 85], [11, 82], [12, 50]] };
const RING_SMALL = { w: 0.32, at: [[27, 13], [73, 13], [73, 25], [73, 37], [73, 65], [73, 77], [73, 89], [27, 89], [27, 77], [27, 65], [27, 31]] };

// dark: how far up the screen the deck's top has come, and where it goes back (apart, so resting on the edge doesn't flicker)
const DARK_IN = 0.55, DARK_OUT = 0.3;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export default function Cd10Stack({ label, cards, before, words }: { label: string; cards: Card[]; before: ReactNode[]; words: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const hiss = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = (s: string) => [...el.querySelectorAll<HTMLElement>(s)];
    const N = cards.length;
    const deck = q('.cd10-card').map((node) => ({
      node, veil: node.querySelector<HTMLElement>('.cd10-veil')!, reject: node.querySelector<HTMLElement>('.cd9-r'),
      film: node.querySelector<HTMLElement>('.cd9-h-film'), time: node.querySelector<HTMLElement>('.cd3-ph-time span'), reel: node.querySelector('video'), on: false,
    }));
    const says = q('.cd10-say'), unders = q('.cd10-under'), firsts = q('.cd10-first');
    const last = el.querySelector<HTMLElement>('.cd10-words')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hold = cards.map((c) => c.hold ?? HOLD);
    // where each card's rest starts, in screens
    const at = hold.map((_, i) => hold.slice(0, i).reduce((a, h) => a + h + MOVE, 0));
    const end = at[N - 1] + hold[N - 1], total = end + DEAL + STAY;
    el.style.setProperty('--run', String(total));

    /* the dark: asked for by where the deck is, changed at the glitch's turn. The glitch can't play while another
       does, or before the set is up: asked again then; far from the deck there is nothing to show, at once */
    const html = document.documentElement;
    let want = false, dark = false, playing = false, far = true, retry = 0, quiet: (() => void) | null = null;
    const turn = () => {
      playing = false;
      if (dark !== want) {
        dark = want;
        html.toggleAttribute('data-cd10-dark', dark);
        if (!dark) { quiet?.(); quiet = null; }
        kick(); // (its static: the frame loop, while the deck is on the screen)
      }
    };
    const ask = () => {
      window.clearTimeout(retry);
      if (want === dark || playing) return;
      if (far) return turn();
      const d = { apply: () => { turn(); ask(); }, played: false, short: true };
      playing = true;
      window.dispatchEvent(new CustomEvent('cd9-glitch', { detail: d }));
      if (!d.played) { playing = false; retry = window.setTimeout(ask, 120); }
    };

    let raf = 0, cur = -1, then = 0;
    // a line's words risen in (cd.css [data-reveal]), or put back
    const rise = (n: HTMLElement | null, on: boolean) => n?.toggleAttribute('data-in', on);
    const show = (n: HTMLElement, o: number) => { n.style.opacity = o.toFixed(3); n.style.visibility = o > 0 ? 'visible' : 'hidden'; };

    const frame = (now: number) => {
      raf = 0;
      const r = el.getBoundingClientRect(), H = window.innerHeight, W = document.documentElement.clientWidth;
      const come = (H - r.top) / H, off = r.bottom <= 0 || r.top >= H;
      far = come < -0.5 || r.bottom < -H / 2;
      const w = come > (want ? DARK_OUT : DARK_IN);
      if (w !== want) { want = w; ask(); } else if (far) ask();
      if (dark && !still && off !== !quiet) { quiet?.(); quiet = off ? null : startStatic(hiss.current!, el); }
      if (r.bottom < -H || r.top > H * 2) { cur = -1; return; }
      const to = clamp(-r.top / H, 0, total), dt = Math.min(64, then ? now - then : 16.7);
      then = now;
      cur = cur < 0 || still ? to : cur + (to - cur) * (1 - Math.pow(1 - EASE, dt / 16.7));
      if (Math.abs(to - cur) < 0.0005) cur = to;

      // which card, and how far the next is over it
      let i = N - 1;
      while (i > 0 && cur < at[i] - MOVE) i--;
      // (i: the card coming in, or at rest)
      const p0 = i === 0 ? 0 : i - 1 + clamp((cur - (at[i] - MOVE)) / MOVE);
      const P = still ? Math.round(p0) : p0;
      let z = clamp((cur - end) / DEAL);
      if (still) z = Math.round(z);
      el.toggleAttribute('data-dealt', z > 0);

      const cw = deck[0].node.offsetWidth, ch = deck[0].node.offsetHeight, cy = deck[0].node.offsetTop; // the card's middle, as the stylesheet has it (--mid)
      const ring = W <= 760 ? RING_SMALL : RING, size = (ring.w * W) / cw;
      const slot = (n: number): [number, number] => { const [x, y] = ring.at[n % ring.at.length]; return [((x - 50) / 100) * W, (y / 100) * H - cy]; };
      const draw = smooth(clamp(z / 0.4)); // the deck drawing back to the middle

      // the cards dealt so far: the one under them is the top of the deck then, at its full strength
      const gone = clamp((z - 0.14) / 0.065, 0, N - 1);
      deck.forEach((c, k) => {
        const d = z > 0 ? Math.min(0, k - (P - gone)) : k - P;
        let x = 0, y = 0, s = 1, veil = 0, o = 1;
        if (d > 0) y = Math.min(d, 1.05) * (H - cy + ch / 2 + 12);
        else {
          const b = Math.min(-d, DEEP + 1);
          s = 1 - BACK * b;
          y = -(ch * (1 - s)) / 2 - EDGE * b; // its top edge EDGE higher a step
          veil = clamp(b * 0.2);
          o = clamp(DEEP + 1 - b);
        }
        if (z > 0) {
          const g = mix(1, 0.5, draw), t = smooth(clamp((z - 0.14 - (N - 1 - k) * 0.065) / 0.22));
          const [tx, ty] = slot(before.length + k);
          x = tx * t; y = mix(y * g + (H * 0.5 - cy) * draw, ty, t); s = mix(s * g, size, t);
          veil *= 1 - t;
        }
        c.node.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
        // gone up into their places, the cards no longer lie on one another: the dealt ones over the deck
        c.node.style.visibility = o > 0 && d <= 1 ? 'visible' : 'hidden';
        c.node.style.opacity = o.toFixed(3);
        c.veil.style.opacity = veil.toFixed(3);
        // the card showing (or coming in), and all of them on the board: what moves in it moves, its film plays
        const on = z > 0 ? z > 0.9 || Math.abs(d) < 0.98 : Math.abs(d) < 0.98 && r.top < H;
        if (on !== c.on) {
          c.on = on;
          c.node.toggleAttribute('data-now', on);
          if (c.reel && !still) { if (on) c.reel.play().catch(() => { /* refused: the still stays */ }); else c.reel.pause(); }
        }
        // the rejects laid down as their card comes, crossed as it gets there
        c.reject?.dispatchEvent(new CustomEvent('cd9-strip', { detail: { c: Math.max(d, k === 0 ? r.top / H : d), s: 1 } }));
        if (c.film) {
          const f = clamp((cur - at[k]) / hold[k]);
          c.film.style.setProperty('--s', f.toFixed(4));
          const pc = `${String(Math.round(f * 100)).padStart(3, '0')}%`;
          if (c.time && c.time.textContent !== pc) c.time.textContent = pc;
        }
      });
      const up = r.top < H * 0.4; // the first line waits for its screen
      says.forEach((n, k) => {
        const off = Math.abs(k - P), o = clamp(1 - (off - 0.08) / 0.22) * clamp(1 - z / 0.06);
        show(n, o);
        rise(n.querySelector('[data-reveal]'), o > 0 && up);
      });
      unders.forEach((n) => show(n, clamp(1 - (Math.abs(Number(n.dataset.k) - P) - 0.04) / 0.16) * clamp(1 - z / 0.06)));
      firsts.forEach((n, k) => {
        const t = 1 - (1 - clamp((z - 0.72 - k * 0.055) / 0.1)) ** 3, [x, y] = slot(k);
        n.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(size * mix(0.84, 1, t)).toFixed(4)})`;
        show(n, t);
      });
      show(last, clamp((z - 0.86) / 0.05));
      rise(last.querySelector('[data-reveal]'), z >= 0.9);
      if (cur !== to) raf = requestAnimationFrame(frame);
      else then = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    kick();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    return () => { want = dark = false; window.clearTimeout(retry); quiet?.(); html.removeAttribute('data-cd10-dark'); cancelAnimationFrame(raf); window.removeEventListener('scroll', kick); window.removeEventListener('resize', kick); };
    // the cards are written in the page, the same for good
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="cd10" ref={root} aria-label={label}>
      <div className="cd10-pin" data-reveal-own="">
        {cards.map((c, k) => (
          <div key={k} className="cd10-part">
            <div className="cd10-say">{c.say}</div>
            <div className="cd10-card" style={{ zIndex: k + 1 } as CSSProperties}>{c.node}<i className="cd10-veil" /></div>
            {c.under && <div className="cd10-under" data-k={k}>{c.under}</div>}
          </div>
        ))}
        {before.map((b, k) => <div key={k} className="cd10-first" aria-hidden="true">{b}</div>)}
        <div className="cd10-words">{words}</div>
        <canvas className="cd10-hiss" ref={hiss} aria-hidden="true" />
      </div>
    </section>
  );
}

/* The cards' own pictures (2026-12-12, the user: the grey cards didn't look good): each card filled edge to edge
   with a place of its own, from our real footage (public/assets/cd, public/assets/launches). Their films play only
   while their card shows (the frame loop above). */
/* eslint-disable @next/next/no-img-element */
const CD = '/assets/cd/', LF = '/assets/launches/';

// the rejects' desk: a cutting mat under them (cd10-stack.css)
export const Desk = ({ children }: { children: ReactNode }) => <div className="cd10-desk">{children}</div>;
// the laptop in a room: a set of ours, out of focus, the laptop standing on the card's foot
export const Room = ({ children }: { children: ReactNode }) => <div className="cd10-room"><img src={`${CD}fishaudio-set.jpg`} alt="" loading="lazy" />{children}</div>;
// the storyboard's table
export const Table = ({ children }: { children: ReactNode }) => <div className="cd10-table">{children}</div>;

// the ideas in the room: a wall of what came of them, four columns drifting past one another
const WALL = [
  ['fishaudio-rig', 'matic-lab', 'wispr-opening', 'playerzero-red'],
  ['pocketfm-pitch', 'matic-studio', 'idlabs-sketch', 'fishaudio-set-wide'],
  ['lovable-200m', 'akai-bts', 'matic-zoom', 'playerzero-rally'],
  ['idlabs-moodboard', 'pocketfm-phone', 'matic-spill', 'idlabs-blender-scene'],
];
export function Wall() {
  return (
    <div className="cd10-wall" role="img" aria-label="A wall of stills from our launches and the rooms they were made in">
      {WALL.map((col, c) => <div key={c}><div className="cd10-col">{[...col, ...col].map((n, k) => <img key={k} src={`${CD}${n}.jpg`} alt="" loading="lazy" />)}</div></div>)}
    </div>
  );
}

// a stretch of one of our clips, round and round (seconds: from, to); played and paused with its card
function Reel({ name, from, to, label }: { name: string; from: number; to: number; label?: string }) {
  const back = (v: HTMLVideoElement) => { if (v.currentTime < from - 0.1 || v.currentTime >= to) v.currentTime = from; };
  return (
    <video className="cd10-film" src={`${CD}${name}.mp4`} poster={`${CD}${name}.jpg`} muted loop playsInline preload="metadata" aria-label={label}
      onPlay={(e) => back(e.currentTarget)} onTimeUpdate={(e) => back(e.currentTarget)} />
  );
}

// on set: the crew at the Porsche, until the scene's own film lands (after 7.5s the shot leaves them)
export const OnSet = () => <Reel name="wispr-bts" from={0} to={7.5} label="On the Wispr Flow set: the crew round the Porsche" />;

// the Ads Library: forty frames from the launches, filling in one after another
const FRAMES = [
  ...['cartesia-fundraise-model-launch-2', 'matic-robots-launch-4', 'playerzero-3', 'fish-audio-seed-raise-2', 'wispr-flow-feature-release-2', 'gamma-100m-arr-announcement-3', 'pocket-fm-product-launch-1', 'polyai-product-demo-4',
    'matic-robots-launch-2', 'wispr-flow-feature-release-1', 'fish-audio-seed-raise-4', 'polyai-product-demo-2', 'playerzero-1', 'cartesia-fundraise-model-launch-4', 'matic-robots-design-documentary-1', 'pocket-fm-product-launch-4',
    'polyai-product-demo-3', 'matic-robots-launch-3', 'gamma-100m-arr-announcement-1', 'matic-robots-design-documentary-4', 'wispr-flow-feature-release-4', 'cartesia-fundraise-model-launch-3', 'pocket-fm-product-launch-3', 'matic-robots-launch-1',
    'fish-audio-seed-raise-1', 'matic-robots-design-documentary-2', 'wispr-flow-feature-release-3', 'polyai-product-demo-1', 'matic-robots-design-documentary-3'].map((f) => `frames/${f}`),
  'lovable-agent-launch', 'airwallex-growth-story', 'deel-growth-story', 'lindy', 'superblocks', 'lovable-fundraise', 'triple-whale', 'enterpret', 'freehand', 'anything', 'akai',
];
export function Ads() {
  return (
    <div className="cd10-ads" role="img" aria-label="Forty frames from our launches">
      {FRAMES.map((f, k) => <img key={f} src={`${LF}${f}.webp`} alt="" loading="lazy" style={{ '--k': (k * 17) % 40 } as CSSProperties} />)}
    </div>
  );
}

// the edit: one of ours, cut in Resolve, the line's three cues flagged on its timeline
const CUES: [string, number][] = [['0:03', 0.41], ['0:08', 0.57], ['0:22', 0.91]]; // where across the card
export function Edit() {
  return (
    <div className="cd10-edit" role="img" aria-label="A launch film being cut, with three cues flagged: 0:03, 0:08 and 0:22">
      {/* (the stretch on the timeline; the rest goes to the grade and the sound) */}
      <Reel name="idlabs-edit-cut" from={9.6} to={12.2} />
      {CUES.map(([t, x]) => <span key={t} className="cd10-cue" style={{ '--at': x } as CSSProperties}><b>{t}</b></span>)}
    </div>
  );
}
