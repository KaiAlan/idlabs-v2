'use client';

// @refresh reset (in development: start over on an edit, or an open tab keeps the old motion on the new markup)

import { useEffect, useRef, type ReactNode } from 'react';

/* /exp/cd-9 (2026-12-12, the user, after igochi.studio/studio): the process from the 'aha' moment's scene
   to its last line, sideways. The section is as tall as the strip is wide (less a screen), and holds a pinned
   screen; scrolling down slides the strip left. Groups of pictures (close together) and short text blocks
   between them (well apart), each centred on the screen's height.
   The strip eases after the scroll (wheel steps glide); the text blocks lag a little behind the pictures
   (depth), and the pictures grow to their size as they come in from the right. A text block's ink words
   fill in as it comes toward the middle (--p, as Cd3Scroll's do going up the page: cd3.css .cd3-ink).
   A film (.cd9-h-film, the set's scene): the strip slides it to the middle, growing to its size, and
   holds there while the scroll plays it (--s 0 → 1, its counter), then goes on. A piece with data-hold
   (screens of scroll) is held the same way; a scene (.cd9-r, Cd9Rejects) moves its own parts, told where
   it is by a 'cd9-strip' event.
   Reduced motion: the strip follows the scroll, nothing else moves and nothing holds. */
const INK0 = 0.92, INK1 = 0.42; // a text block's left edge, in screen widths: its ink starts, and is full
const EASE = 0.09; // how far the strip moves toward the scroll's place each frame (at 60fps)
const TEXT_LAG = 0.08; // the text's lag behind the pictures, a share of its distance from the middle
const GROW = 0.08; // the pictures' shrink at the right edge, growing to their size by the middle
const FILM_GROW = 0.3; // a film's shrink as it comes in, at its size by the middle
const HOLD = 1.6; // screens of scroll a film is held for, playing

/* The pull back (2026-12-12, the user: at the strip's end everything since "Our Creative Process" zoomed out
   into one board, round "This is what the first 2 months…"). The strip stopped on its last line, the camera
   draws back from it: the pieces themselves, not pictures of them (the laptop, the call and the deck go on
   playing), gathered as tiles in a ring, with what came before the strip (`before`: the film, the 'aha'
   line, the whiteboard) first. One plain zoom about one point, so the last line shrinks from just where it
   stood; the rest, off the screen then, are moved to their places on the board unseen, and laid down one
   by one, in the order things happened, as it draws back; the words in the middle last. A text and the piece after it make a tile; pieces with a line of their own, one each; the last
   two texts stay as they stood. */
const ZOOM = 2.3, STAY = 0.9; // screens of scroll the pull back takes, and the board then stays
// shares of the pull back (2026-12-12, the user: one by one as it zooms out, the words last): the first tile
// comes in, from one to the next, how long each takes; and the words
const IN0 = 0.4, IN_STEP = 0.055, IN_EACH = 0.08, SAY0 = 0.9;
// the tiles' middles, % of the screen, clockwise from the top left: in the order things happened, the last
// tile the left one, where the strip ends; and a tile's most, screen widths and heights
const RING = { w: 0.21, h: 0.21, at: [[13.5, 17], [38, 19.5], [62, 16.5], [86.5, 19], [86, 50], [86.5, 81], [62, 84], [38, 81], [13.5, 83.5], [13, 50]] };
const RING_SMALL = { w: 0.4, h: 0.095, at: [[27, 12], [73, 12], [73, 23], [73, 34], [73, 69], [73, 80], [27, 80], [27, 69], [27, 34], [27, 23]] };

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export default function Cd9Strip({ label, before, say, children }: { label: string; before: ReactNode[]; say: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const track = el.querySelector<HTMLElement>('.cd9-h-track')!;
    const items = [...el.querySelectorAll<HTMLElement>('.cd9-h-item')].map((node) => ({
      node, text: node.classList.contains('cd9-h-text'), film: node.classList.contains('cd9-h-film'),
      scene: node.classList.contains('cd9-r'), mid: 0, hold: 0, s: 0,
      ink: node.querySelector<HTMLElement>('.cd9-h-ink'), // a line inside a piece, inked in as the text blocks are
      time: node.querySelector<HTMLElement>('.cd3-ph-time span'),
    }));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pin = el.querySelector<HTMLElement>('.cd9-h-pin')!;
    const firsts = [...el.querySelectorAll<HTMLElement>('.cd9-z-tile')];
    const words = el.querySelector<HTMLElement>('.cd9-z-say')!, rise = words.querySelector<HTMLElement>('[data-reveal]');
    // a piece on the board: where its middle stands in the pin at the strip's end (x0, y0), its middle on the
    // board at the end of the pull back (x, y), and its size there (s)
    type Spot = { node: HTMLElement; x0: number; y0: number; x: number; y: number; s: number; own: boolean; gone: boolean; n: number /* which to come in */ };
    let spots: Spot[] = [], k0 = 1, fx = 0, fy = 0, zoomed = false;
    const plan = () => {
      const p = pin.getBoundingClientRect(), W = p.width, H = p.height, small = W <= 760, ring = small ? RING_SMALL : RING;
      const end = Math.max(0, track.scrollWidth - W);
      const box = (n: HTMLElement) => {
        // the rejects' group hangs out of its piece's box, to the left
        const parts = n.classList.contains('cd9-r') ? [...n.querySelectorAll<HTMLElement>('.cd9-r-text, .cd9-r-set')] : [n];
        const rs = parts.map((q) => q.getBoundingClientRect()), b = n.getBoundingClientRect();
        const l = Math.min(...rs.map((r) => r.left)), t = Math.min(...rs.map((r) => r.top));
        const w = Math.max(...rs.map((r) => r.right)) - l, h = Math.max(...rs.map((r) => r.bottom)) - t;
        const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        // the storyboard: its sheets alone (its words don't show on the board), a band across its middle
        if (n.classList.contains('cd9-b')) return { w: b.width * 0.78, h: b.height * 0.5, ox: 0, oy: b.height * 0.01, x0: cx - p.left, y0: cy - p.top };
        // w, h: what shows; ox, oy: its middle from the piece's own
        return { w, h, ox: l + w / 2 - cx, oy: t + h / 2 - cy, x0: cx - p.left, y0: cy - p.top };
      };
      // the tiles
      const tiles: (typeof items)[] = [];
      for (let i = 0; i < items.length; i++) {
        const a = items[i], b = items[i + 1];
        const pair = a.text && b && (i + 2 === items.length ? b.text : !b.text && !b.node.querySelector('.cd9-h-line'));
        tiles.push(pair ? [a, b] : [a]);
        if (pair) i++;
      }
      const mw = ring.w * W, mh = ring.h * H;
      const slot = (i: number): [number, number] => { const [x, y] = ring.at[Math.min(i, ring.at.length - 1)]; return [(x / 100) * W, (y / 100) * H]; };
      spots = [];
      firsts.forEach((node, i) => {
        const b = box(node), [x, y] = slot(i);
        spots.push({ node, x0: b.x0, y0: b.y0, x, y, s: Math.min((mw * 0.86) / b.w, mh / b.h), own: false, gone: false, n: i });
      });
      const lastAt = ring.at.length - 1;
      tiles.forEach((tile, i) => {
        const end_ = i === tiles.length - 1;
        const [x, y] = slot(end_ ? lastAt : Math.min(firsts.length + i, lastAt - 1));
        const bs = tile.map((it) => box(it.node));
        const put = (j: number, cx: number, s: number, gone = false) => spots.push({
          node: tile[j].node, x0: bs[j].x0 - end, y0: bs[j].y0, x: cx - bs[j].ox * s, y: y - bs[j].oy * s, s, own: end_, gone, n: firsts.length + i,
        });
        if (end_ && tile.length === 2) {
          // as they stood, the first a little nearer for its lag
          const gap = (bs[1].x0 - bs[0].x0) * (1 - (still ? 0 : TEXT_LAG)), w = gap + (bs[0].w + bs[1].w) / 2;
          const s = Math.min((mw * 0.92) / w, mh / Math.max(bs[0].h, bs[1].h));
          put(0, x - (gap * s) / 2, s); put(1, x + (gap * s) / 2, s);
        } else if (tile.length === 2 && !small) {
          // the text small at the left, the piece beside it
          const ts = Math.min((0.074 * W) / bs[0].w, mh / bs[0].h), tw = bs[0].w * ts, gap = 0.011 * W;
          const s = Math.min((mw - tw - gap) / bs[1].w, mh / bs[1].h), w = tw + gap + bs[1].w * s;
          put(0, x - w / 2 + tw / 2, ts); put(1, x + w / 2 - (bs[1].w * s) / 2, s);
        } else {
          // phones: the piece without its text
          const j = tile.length - 1;
          put(j, x, Math.min(mw / bs[j].w, mh / bs[j].h));
          if (j) put(0, x, 0.1, true);
        }
      });
      // the one point the zoom is about: the last piece at its own size, just where it stands, at the start
      const z = spots[spots.length - 1];
      k0 = 1 / z.s;
      fx = (z.x0 - z.x * k0) / (1 - k0); fy = (z.y0 - z.y * k0) / (1 - k0);
    };
    const board = (z: number) => {
      if (z <= 0) {
        if (!zoomed) return;
        zoomed = false;
        delete el.dataset.zoom;
        for (const { node } of spots) { node.style.transform = node.style.opacity = node.style.willChange = ''; }
        words.style.opacity = '0';
        rise?.removeAttribute('data-in');
        return;
      }
      if (!zoomed) {
        zoomed = true;
        el.dataset.zoom = '';
        // every line inked, the rejects crossed, the film played, wherever the page was come to from
        for (const it of items) {
          it.node.style.setProperty('--p', '1'); it.ink?.style.setProperty('--p', '1'); it.node.style.setProperty('--s', '1');
          if (it.scene) it.node.dispatchEvent(new CustomEvent('cd9-strip', { detail: { c: -1, s: 1 } }));
        }
      }
      const e = 1 - (1 - z) ** 3 * (1 + 3 * z); // eased at both ends, most of it early: the board is there for the tiles to come in on
      const k = Math.exp(Math.log(k0) * (1 - e)); // an even zoom, so many times a step
      for (const p of spots) {
        const x = fx + (p.x - fx) * k, y = fy + (p.y - fy) * k;
        const a = p.own ? 1 : 1 - (1 - clamp((z - IN0 - p.n * IN_STEP) / IN_EACH)) ** 3;
        p.node.style.willChange = z < 1 ? 'transform' : '';
        p.node.style.transform = `translate3d(${(x - p.x0).toFixed(2)}px, ${(y - p.y0).toFixed(2)}px, 0) scale(${(p.s * k * (0.84 + 0.16 * a)).toFixed(5)})`;
        p.node.style.opacity = p.own ? '' : p.gone ? '0' : a.toFixed(3);
      }
      // the words, on the board too, once everything else is there
      const x = fx + (pin.clientWidth / 2 - fx) * k, y = fy + (pin.clientHeight / 2 - fy) * k;
      // risen word by word as the page's other lines (cd.css [data-reveal]); gone in a fade if it is scrolled back
      if (z >= SAY0) rise?.setAttribute('data-in', '');
      else if (z < SAY0 - 0.06) rise?.removeAttribute('data-in');
      words.style.opacity = clamp((z - SAY0 + 0.06) / 0.06).toFixed(3);
      words.style.transform = `translate(-50%, -50%) translate3d(${(x - pin.clientWidth / 2).toFixed(2)}px, ${(y - pin.clientHeight / 2).toFixed(2)}px, 0) scale(${k.toFixed(5)})`;
    };
    let travel = 0, raf = 0, cur = -1, last = 0;
    // the section's height: the strip's travel and the holds, plus the pinned screen itself;
    // each piece's middle along the strip, measured at rest
    const size = () => {
      const vw = document.documentElement.clientWidth, zh = (ZOOM + STAY) * window.innerHeight;
      board(0);
      track.style.transform = 'none';
      for (const it of items) { it.node.style.transform = 'none'; it.mid = it.node.offsetLeft + it.node.offsetWidth / 2; }
      for (const it of items) it.hold = still ? 0 : window.innerHeight * (it.film ? HOLD : Number(it.node.dataset.hold) || 0);
      for (const n of firsts) n.style.transform = 'none';
      plan();
      travel = Math.max(0, track.scrollWidth - vw) + items.reduce((a, it) => a + it.hold, 0);
      el.style.height = `${travel + zh + window.innerHeight}px`;
      cur = -1;
      kick();
    };
    const target = () => {
      const r = el.getBoundingClientRect();
      return Math.min(travel + (ZOOM + STAY) * window.innerHeight, Math.max(0, -r.top));
    };
    const frame = (now: number) => {
      raf = 0;
      const r = el.getBoundingClientRect(), H = window.innerHeight;
      if (r.bottom < -H || r.top > H * 2) { cur = -1; return; }
      const to = target();
      // eased toward the scroll's place, by the time since the last frame (the same at any frame rate)
      const dt = Math.min(64, last ? now - last : 16.7);
      last = now;
      cur = cur < 0 || still ? to : cur + (to - cur) * (1 - Math.pow(1 - EASE, dt / 16.7));
      if (Math.abs(to - cur) < 0.3) cur = to;
      const vw = document.documentElement.clientWidth;
      // the strip's place: the scroll's, less what it was held for
      let pos = Math.min(cur, travel);
      for (const it of items) {
        if (!it.hold) continue;
        const s = it.s = clamp((pos - (it.mid - vw / 2)) / it.hold);
        pos -= s * it.hold;
        if (!it.film) continue;
        it.node.style.setProperty('--s', s.toFixed(4));
        const pc = `${String(Math.round(s * 100)).padStart(3, '0')}%`;
        if (it.time && it.time.textContent !== pc) it.time.textContent = pc;
      }
      track.style.transform = `translate3d(${(-pos).toFixed(1)}px, 0, 0)`;
      const z = clamp((cur - travel) / (ZOOM * H));
      const back = zoomed && z <= 0; // just back on the strip: every piece put right, not only the near ones
      board(still ? Math.round(z) : z);
      if (!zoomed) for (const it of items) {
        const c = (it.mid - pos - vw / 2) / vw; // its middle from the screen's, in screen widths
        if (Math.abs(c) > 1.5 && !back) continue;
        if (it.ink) it.ink.style.setProperty('--p', clamp((INK0 - it.ink.getBoundingClientRect().left / vw) / (INK0 - INK1)).toFixed(4));
        if (it.scene) {
          it.node.dispatchEvent(new CustomEvent('cd9-strip', { detail: { c, s: it.s } }));
        } else if (it.text) {
          // a nearer layer: the text a little slower than the pictures; its ink filling in on its way in
          if (!still) it.node.style.transform = `translate3d(${(-c * vw * TEXT_LAG).toFixed(1)}px, 0, 0)`;
          const x = (it.node.getBoundingClientRect().left) / vw;
          it.node.style.setProperty('--p', clamp((INK0 - x) / (INK0 - INK1)).toFixed(4));
        } else if (it.film) {
          if (!still) it.node.style.transform = `scale(${(1 - FILM_GROW * clamp(c / 0.9)).toFixed(4)})`;
        } else if (!still) {
          // the pictures growing to their size as they come in from the right
          const g = clamp((c - 0.15) / 0.55);
          it.node.style.transform = `scale(${(1 - GROW * g).toFixed(4)})`;
        }
      }
      if (cur !== to) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    size();
    let alive = true;
    document.fonts.ready.then(() => { if (alive) size(); });
    // and again whenever a piece changes width (a font, a picture, an edit), or the holds stop off-centre
    // (offsetWidth: on the board the pieces' transforms reach past the track, and scrollWidth with them)
    let wide = track.offsetWidth;
    const ro = new ResizeObserver(() => { if (track.offsetWidth !== wide) { wide = track.offsetWidth; size(); } });
    ro.observe(track);
    for (const it of items) ro.observe(it.node);
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', size);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', size);
    };
  }, []);

  return (
    <section className="cd9-h" ref={root} aria-label={label}>
      <div className="cd9-h-pin">
        <div className="cd9-h-track">{children}</div>
        {before.map((b, i) => <div key={i} className="cd9-z-tile" aria-hidden="true">{b}</div>)}
        <p className="cd9-z-say" data-reveal-own="">{say}</p>
      </div>
    </section>
  );
}
