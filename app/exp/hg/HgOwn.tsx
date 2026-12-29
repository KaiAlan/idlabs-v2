'use client';

import { Words, foldOf } from './HgMore';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/* The client's fourth fold (2026-12-29, the user; after the Pinterest video on the client's Notion page): the six parts of the job
   as a graph, the Head of Growth in the middle: under the heading at first, then on the left with the part's card on the right. A click on a point goes straight to its part, and only a click (2026-12-29, the user: not
   by the scroll, which just goes on to the next fold; and not through the ones between). The change is the video's (the user: its bounce, its
   shapes, how some points stay while others come up and connect): the chosen point springs into the middle and the one that was there
   springs out to its place; most of the others stay, joined, and give a little as it lands; the two across from it pop away and
   come up again in each other's places, one after the other, each with its line drawn out to it.
   It is never still (the user: alive at rest too): each point drifts slowly about its place, the line with it.
   Phones, and windows too small for the map: nothing is held; the parts follow each other under a slim numbered line.
   The words are the client's, exactly (Notion). Pictures: ours; art-* are stand-ins until the real ones come (public/assets/hg). */

type Pic = [file: string, ratio: number, at: 'tl' | 'tr' | 'bl' | 'br' | 'r'];
type Part = { title: string; body: ReactNode; pics: Pic[] };
const PARTS: Part[] = [
  {
    title: 'Set product marketing goals directly with founders',
    body: <>
      <p>Say you’re launching a new version of Lovable. You get on a call with the founder, Anton, and align on 1,000 new paying customers in 30 days. You even fly down to SF or Sweden, if required.</p>
      <p>Founders hand you the product their whole company spent the last six months building, and the company’s trajectory is determined by the goals you define and own.</p>
    </>,
    pics: [['lovable', 16 / 9, 'tl'], ['art-meet', 4 / 3, 'br']],
  },
  {
    title: 'Come up with the launch plan that will drive 1,000 new customers and $5M+ in sales',
    body: <>
      <p>Work backwards from Lovable’s launch goal. For eg: 1,000 paying customers means roughly 10M views. So you:</p>
      <ul>
        <li>Align with Anton on a killer launch offer users can’t refuse eg: free month of Pro for the first 1,000 sign-ups.</li>
        <li>Lock the storyboard for the main launch video 3 weeks out, so production has time to get every frame right.</li>
        <li>Source and brief 150 coder/solo founder creators 2 weeks before launch</li>
        <li>Plan for 200 assets made by Lovable’s own employees</li>
      </ul>
    </>,
    pics: [['call', 16 / 9, 'tr'], ['storyboard', 1200 / 492, 'tl'], ['assets', 960 / 589, 'br'], ['gantt', 960 / 688, 'bl']],
  },
  {
    title: 'Manage budgets north of $1M',
    body: <>
      <p>A million dollars to play with. Ideas in the room can range from</p>
      <ul>
        <li>Let’s get Charlie Puth to make a beat live with the product</li>
        <li>What if we got Messi to explain multi-agent AI using a passing move?</li>
        <li>We need to put up 1,000 billboards across the country by next week</li>
        <li>What if we giveaway a porche as a product challenge?</li>
        <li>Let’s make someone the official ice cream taster for Snoop Dogg’s ice cream brand</li>
      </ul>
    </>,
    pics: [['art-pass', 4 / 3, 'tr'], ['art-beat', 4 / 3, 'tl'], ['art-scoop', 4 / 3, 'r'], ['porsche', 16 / 9, 'br'], ['art-boards', 4 / 3, 'bl']],
  },
  {
    title: 'Determine variables only controlled by the founder to make trajectory changing decisions for the whole company',
    body: <>
      <p>For Icon’s launch, we told them to change their price from $29 to $999. It was an AI ad platform, and people pay thousands of dollars for ads every month. We knew you could charge for the value the tool is creating instead of charging the standard base SaaS fee. They reached $4M ARR in 30 days.</p>
      <p>Matic Robots wanted to announce voice as a new feature. We convinced them to relaunch the entire product with voice at its centre instead, and got 300 of their own customers to post about it on launch day. Matic did $4M in sales the next month, and $3M the month after.</p>
    </>,
    pics: [['art-fold', 4 / 3, 'tr'], ['founder-film', 912 / 436, 'tl'], ['matic-robot', 960 / 446, 'br'], ['matic-set', 16 / 9, 'bl']],
  },
  {
    title: 'Assemble and lead your own team',
    body: <>
      <p>You put together your own launch team, hiring whoever the launch needs externally: a film crew in SF, motion designers, or the right creators depending on the type of launch.</p>
      <ul>
        <li>One day you’re running storyboard working sessions with creative directors to align on the main features that go into the launch. Using your sense for virality and business to know which creative decisions will get the launch 10M views and 1,000 customers, and which won’t.</li>
        <li>Work with the asset team to extrapolate the aha features from the launch video into 100+ unique assets, each one geared to sell.</li>
        <li>Mobilise 500 employee creators and 1,000+ external creators.</li>
        <li>Work with the tech team to build the dashboards that track directly attributable SQOs.</li>
        <li>Work with the ads team to set the strategy, and change demographics, creatives or use cases mid-launch if something isn’t working.</li>
      </ul>
    </>,
    pics: [['org', 1200 / 597, 'tl'], ['session', 16 / 9, 'tr'], ['calendar', 960 / 878, 'br']],
  },
  {
    title: 'Creative and execution freedom to do whatever it takes to win',
    body: <ul>
      <li>You’re in the dashboard figuring out why “we almost shut down” outperformed the funding announcement 4:1, and rebuilding the rest of the campaign around it.</li>
      <li>You’re arguing the demo link needs to be in the first tweet, not the second. The second performs 400% worse.</li>
      <li>You’re in the Meta Ads Library pulling every ad the client has ever run, cross-referencing them with their top organic posts to find which narratives actually converted, and turning those into 40 new assets.</li>
      <li>You’re reviewing 30 assets two days before launch and killing anything generic before it ships.</li>
      <li>You’re asking their VP of Sales for three call recordings to find when customers had a jaw-dropping reaction — then building the launch video around it.</li>
    </ul>,
    pics: [['art-free', 4 / 3, 'tl'], ['edit', 16 / 9, 'br']],
  },
];
const N = PARTS.length;
const HEAD = 'Founder level ownership to run launches end-to-end';

// home, for each of the six, as shares of the map: clockwise from the top
const HOME = [[0.68, 0.08], [0.9, 0.46], [0.71, 0.82], [0.35, 0.84], [0.1, 0.58], [0.17, 0.17]];
const MID = [0.5, 0.5]; // level with the middle of the card (own.css --axis)
// the springs (stiffness, damping): the points', about a fifth past their place and back (2026-12-29, the user: more bounce than the tenth it was); the pop of one coming up, a little more
const MOVE = [52, 6.2], POP = [250, 11];
// seconds: the last one keeps the middle for WAIT; the two across are gone by GONE, back from BACK on; the graph goes across the screen in ACROSS
const WAIT = 0.22, GONE = 0.13, BACK = 0.44, ACROSS = 0.95;
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
// coming up: one by one, EACH after the other, showing in RISE; the line LAG after it, drawn in DRAW
const EACH = 0.1, RISE = 0.2, LAG = 0.12, DRAW = 0.45;
const DRIFT = 0.025;                   // how far they wander, as a share of the map's width; each round takes 6 to 14s

// each point its own shape (24 by 24), and the colour it takes in the middle, with its number's
const STAR = Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12, d = i % 2 ? 9.3 : 11.6; return `${(12 + d * Math.sin(a)).toFixed(2)},${(12 - d * Math.cos(a)).toFixed(2)}`; }).join(' ');
const gon = (n: number, d: number, cy = 12, turn = 0) => Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n + turn; return `${(12 + d * Math.sin(a)).toFixed(2)},${(cy - d * Math.cos(a)).toFixed(2)}`; }).join(' ');
const SHAPES: [points: string | null, fill: string, ink: string][] = [
  [gon(6, 11.4), '#5f8238', '#fff'],                       // hexagon
  ['2.2,2.2 21.8,2.2 21.8,21.8 2.2,21.8', '#2846e0', '#fff'], // square
  [gon(3, 14.6, 14.4), '#f2c02e', '#1a1a1a'],              // triangle
  [null, '#f08fa0', '#1a1a1a'],                            // circle
  [gon(4, 13), '#1f6b58', '#fff'],                         // diamond
  [gon(5, 12, 12.6), '#7a5cd6', '#fff'],                   // pentagon
];

const HELD = '(min-width: 1000px) and (min-height: 620px)';                         // own.css has the same
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function HgOwn() {
  const section = useRef<HTMLElement>(null);
  const goTo = useRef<(k: number) => void>(() => {});

  useEffect(() => {
    const sec = section.current;
    if (!sec) return;
    const $ = <T extends Element>(q: string) => [...sec.querySelectorAll<T & HTMLElement>(q)];
    const map = sec.querySelector<HTMLElement>('.hgo-map')!, head = sec.querySelector<HTMLElement>('.hgo-head')!;
    const nodes = $<HTMLElement>('.hgo-node'), parts = $<HTMLElement>('.hgo-part'), marks = $<HTMLElement>('.hgo-rail button');
    const lines = [...sec.querySelectorAll<SVGPathElement>('.hgo-map path')];
    const wide = window.matchMedia(HELD);
    let came = still(); // it has come onto the screen once: until then only the middle shows
    let raf = 0, last = 0, clock = 0, W = 0, H = 0, near = false; // near: on the screen
    let now = -1;           // now: the part in the middle
    // place: 0 the middle, 1 to 6 round it. x, y: from the middle, as shares of the map; far: 0 in the middle, 1 at a place; pop: its size; each with
    // its speed. t: seconds since it was sent; it keeps the middle for wait, is popping away while exit, and comes up at back
    const body = nodes.map((_, n) => ({ place: n, x: 0, y: 0, vx: 0, vy: 0, far: 0, vf: 0, pop: 1, vp: 0, show: 1, line: 1, t: 9, wait: 0, exit: false, back: 0 }));
    let open = 1, fopen = 1, topen = 9, tmid = 9, hit = true; // open: 1 the opening, 0 a part; tmid: seconds since the middle changed; hit: the chosen one has landed

    // the line from a to b with its one bend, as much of it as is drawn (g, 0 to 1)
    // It is left out where words are: they have no white behind them, a white box drifting over the dots flickers at its edges (2026-12-29, the user)
    type Box = [x0: number, y0: number, x1: number, y1: number];
    const line = (a: number[], b: number[], g: number, words: Box[]) => {
      const e = [a[0] + (b[0] - a[0]) * 0.64, a[1] + (b[1] - a[1]) * 0.07];
      const one = Math.hypot(e[0] - a[0], e[1] - a[1]), two = Math.hypot(b[0] - e[0], b[1] - e[1]), at = g * (one + two);
      let d = '', pen = false; // pen: down, at the end of the piece before
      for (const [u, v, long, end] of [[a, e, one, Math.min(at, one)], [e, b, two, at - one]] as const) {
        if (long < 0.01 || end <= 0) continue;
        const dx = (v[0] - u[0]) / long, dy = (v[1] - u[1]) / long, to = (t: number) => `${(u[0] + dx * t).toFixed(2)} ${(u[1] + dy * t).toFixed(2)}`;
        // the stretches of this piece that are inside a box
        const gaps: number[][] = [];
        for (const [x0, y0, x1, y1] of words) {
          let from = 0, till = end;
          for (const [o, k, lo, hi] of [[u[0], dx, x0, x1], [u[1], dy, y0, y1]]) {
            if (Math.abs(k) < 1e-6) { if (o <= lo || o >= hi) till = -1; continue; }
            const p = (lo - o) / k, q = (hi - o) / k;
            from = Math.max(from, Math.min(p, q)); till = Math.min(till, Math.max(p, q));
          }
          if (till > from) gaps.push([from, till]);
        }
        gaps.sort((p, q) => p[0] - q[0]);
        let t = 0;
        for (const [from, till] of [...gaps, [end, end]]) {
          if (from > t) { d += `${pen && t === 0 ? '' : `M${to(t)}`}L${to(from)}`; pen = from >= end; } else if (from <= 0 && till > 0) pen = false;
          t = Math.max(t, till);
        }
      }
      return d || `M${a[0].toFixed(2)} ${a[1].toFixed(2)}`;
    };
    // where each point's words are, from the point; measured when the size or the font changes
    let words: Box[] = [];
    const measure = () => {
      words = nodes.map((e) => {
        const text = document.createRange(); text.selectNodeContents(e.querySelector('span')!);
        const w = text.getBoundingClientRect(), c = e.getBoundingClientRect(), x = (c.left + c.right) / 2, y = (c.top + c.bottom) / 2;
        return [w.left - x - 5, w.top - y - 3, w.right - x + 5, w.bottom - y + 5];
      });
    };

    const home = (place: number) => (place ? [HOME[place - 1][0] - MID[0], HOME[place - 1][1] - MID[1]] : [0, 0]);
    const change = (k: number) => {
      const a = body[k], b = body.find((e) => e.place === 0)!, free = a.place;
      b.place = free; a.place = 0;
      Object.assign(a, { t: 0, wait: 0, exit: false, back: 0 }); Object.assign(b, { t: 0, wait: WAIT, exit: false, back: 0 });
      tmid = 0; hit = false;
      // the two furthest round from the chosen one's place (never the Head of Growth) change places
      const away = (e: { place: number }) => { const d = Math.abs(e.place - free); return Math.min(d, N - d); };
      const two = body.filter((e, n) => n && e !== a && e !== b).sort((x, y) => away(y) - away(x)).slice(0, 2);
      [two[0].place, two[1].place] = [two[1].place, two[0].place];
      two.forEach((e, i) => Object.assign(e, { t: 0, wait: 0, exit: true, back: BACK + i * EACH * 1.6 }));
      if ((k === 0) !== (now === 0)) { fopen = open; topen = 0; }
    };
    const arrive = () => {
      if (came || now < 0) return;
      came = true;
      body.forEach((b) => { if (b.place) Object.assign(b, { t: 0, back: 0.15 + (b.place - 1) * EACH, pop: 0, vp: 0, show: 0, line: 0, x: home(b.place)[0] * 0.8, y: home(b.place)[1] * 0.8 }); });
    };
    const show = (k: number) => {
      if (k === now) return;
      if (now >= 0) change(k);
      now = k;
      head.toggleAttribute('data-on', k === 0);
      parts.forEach((e, i) => e.toggleAttribute('data-on', i + 1 === k));
      nodes.forEach((e, n) => {
        e.toggleAttribute('data-mid', n === k);
        if (n === k) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current');
      });
    };
    // a slow wander, never quite the same round twice
    const wander = (n: number) => {
      if (still()) return [0, 0];
      const a = 0.74 + (n * 0.137) % 0.3, r = W * DRIFT;
      return [r * (Math.sin(clock * a + n * 1.7) * 0.7 + Math.sin(clock * a * 0.57 + n * 4.1) * 0.5), r * (Math.cos(clock * a * 0.83 + n * 2.9) * 0.7 + Math.sin(clock * a * 0.49 + n) * 0.5)];
    };
    // dt in seconds; 0: straight to their places
    const paint = (dt: number) => {
      const quiet = !dt || still();
      topen += dt; tmid += dt;
      open = quiet ? +(now === 0) : fopen + (+(now === 0) - fopen) * inOut(Math.min(1, topen / ACROSS));
      // the middle, in the map's box, which stands on the left, beside the cards. The opening (2026-12-29, the user): the heading over
      // the graph, so there it is in the middle of the screen, under it, and wider. It goes across all in one piece
      const calm = wander(9), spread = 1 + 0.2 * open;
      const mx = W / 2 + (window.innerWidth / 2 - map.offsetLeft - W / 2) * open + calm[0] * 0.6;
      const my = H / 2 + (window.innerHeight * 0.55 - map.offsetTop - H / 2) * open + calm[1] * 0.6;
      // each spring in small steps, so a slow frame doesn't throw it
      const steps = Math.max(1, Math.ceil(dt / 0.008)), q = dt / steps;
      const landed = !hit && tmid > WAIT + 0.06;
      if (landed) hit = true;
      body.forEach((b, n) => {
        const h = home(b.place), out = b.place ? 1 : 0;
        b.t += dt;
        if (quiet) {
          const seen = came || !out ? 1 : 0;
          Object.assign(b, { x: h[0], y: h[1], vx: 0, vy: 0, far: out, vf: 0, pop: seen, vp: 0, show: seen, line: seen, t: 9, exit: false });
          return;
        }
        if (!came && out) return;
        if (b.exit) {
          b.show = Math.max(0, b.show - dt / GONE); b.pop = Math.min(b.pop, 0.4 + 0.6 * b.show);
          if (b.t < GONE) return;
          Object.assign(b, { exit: false, x: h[0] * 0.8, y: h[1] * 0.8, vx: 0, vy: 0, far: 1, vf: 0, pop: 0, vp: 0, show: 0, line: 0 });
        }
        if (b.t < b.back) return;
        if (landed && out && b.t > 1) { b.vx += h[0] * 1.7; b.vy += h[1] * 1.7; } // those that stay give as it lands
        const go = b.t < b.wait ? [0, 0, 0] : [h[0], h[1], out];
        for (let i = 0; i < steps; i++) {
          b.vx += ((go[0] - b.x) * MOVE[0] - b.vx * MOVE[1]) * q; b.x += b.vx * q;
          b.vy += ((go[1] - b.y) * MOVE[0] - b.vy * MOVE[1]) * q; b.y += b.vy * q;
          b.vf += ((go[2] - b.far) * MOVE[0] - b.vf * MOVE[1]) * q; b.far += b.vf * q;
          b.vp += ((1 - b.pop) * POP[0] - b.vp * POP[1]) * q; b.pop += b.vp * q;
        }
        b.show = Math.min(1, b.show + dt / RISE);
        if (b.t > b.back + LAG) b.line = Math.min(1, b.line + dt / DRAW);
      });
      // the lines meet in the point that has the middle: in the last one till the chosen one is nearly there, then in that one, bounce and all
      const c = body[now], w = quiet ? 1 : Math.min(1, Math.max(0, (tmid - 0.16) / 0.14)), hx = mx + c.x * W * spread * w, hy = my + c.y * H * w;
      const spots = body.map((b, n) => {
        const d = wander(n);
        return [mx + b.x * W * spread + (d[0] - calm[0] * 0.6) * b.far, my + b.y * H + (d[1] - calm[1] * 0.6) * b.far];
      });
      // the words' boxes now, each as big as its words are there (own.css fades them the same), and the gap up to their point
      const taken: Box[] = [];
      spots.forEach(([x, y], n) => {
        const seen = body[n].show * (n ? Math.min(1, Math.max(0, 1 - (1 - body[n].far) * 5)) : 1);
        if (seen < 0.02) return;
        const [x0, y0, x1, y1] = words[n], cx = x + (x0 + x1) / 2, cy = y + (y0 + y1) / 2, rx = ((x1 - x0) / 2) * seen, ry = ((y1 - y0) / 2) * seen;
        taken.push([cx - rx, cy - ry, cx + rx, cy + ry]);
        const neck = nodes[n].offsetWidth * 0.4 * seen;
        taken.push([x - neck, y, x + neck, y + y0 + 1]);
      });
      body.forEach((b, n) => {
        const [x, y] = spots[n];
        nodes[n].style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        nodes[n].style.opacity = b.show.toFixed(3);
        nodes[n].style.setProperty('--near', (1 - b.far).toFixed(3));
        nodes[n].style.setProperty('--pop', Math.max(0, b.pop).toFixed(3));
        lines[n].setAttribute('d', line([hx, hy], [x, y], 1 - (1 - b.line) ** 3, taken));
        lines[n].style.strokeOpacity = b.show.toFixed(3);
        if (n) lines[n].style.strokeDashoffset = (-(clock * 5) % 7).toFixed(2); // the dots travel out from the middle
      });
    };
    // nothing held: the parts as they stand, and the line's mark for the one being read
    const plain = () => {
      const foot = window.innerHeight * 0.45;
      const k = parts.reduce((n, e, i) => (e.getBoundingClientRect().top < foot ? i : n), 0);
      marks.forEach((e, i) => { e.toggleAttribute('data-past', i <= k); if (i === k) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
    };
    const tick = (time: number) => {
      raf = 0;
      if (!wide.matches) { plain(); return; }
      const dt = Math.max(0.001, Math.min(0.05, (time - last) / 1000));
      last = time; clock += dt;
      paint(dt);
      if (near && !still()) raf = requestAnimationFrame(tick);
    };
    const follow = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const again = () => {
      if (!wide.matches) { plain(); return; }
      W = map.offsetWidth; H = map.offsetHeight; measure();
      if (now < 0) show(0);
      paint(0); follow();
    };

    goTo.current = (k) => {
      if (wide.matches) { show(k); if (still()) paint(0); else follow(); return; }
      const e = parts[k - 1];
      if (e) window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - marks[0].getBoundingClientRect().bottom - 24, behavior: still() ? 'instant' : 'smooth' });
    };
    const onScroll = () => { if (!wide.matches) follow(); };

    again();
    const size = new ResizeObserver(again);
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting; full = e.intersectionRatio > 0.4; look();
    }, { threshold: [0, 0.45] });
    // on the held screen it is always in the window: it is there when its fold is (HgIntro)
    let seen = false, full = false;
    const look = () => {
      const fold = foldOf(sec), here = !fold || fold.hasAttribute('data-here');
      near = seen && here;
      if (full && here) arrive();
      if (near) follow();
    };
    const turned = new MutationObserver(look);
    turned.observe(sec, { attributeFilter: ['data-here'] });
    watch.observe(sec);
    document.fonts.ready.then(() => { if (sec.isConnected) again(); });
    size.observe(map); size.observe(document.documentElement);
    window.addEventListener('scroll', onScroll, { passive: true });
    wide.addEventListener('change', again);
    return () => {
      cancelAnimationFrame(raf); size.disconnect(); watch.disconnect(); turned.disconnect();
      window.removeEventListener('scroll', onScroll); wide.removeEventListener('change', again);
    };
  }, []);

  return (
    <section className="hgo" ref={section} aria-labelledby="hgo-head">
      <div className="hgo-stage">
        <h2 className="hgo-head" id="hgo-head"><Words>{HEAD}</Words></h2>
        <nav className="hgo-map" data-bit="" aria-label={HEAD}>
          <svg aria-hidden="true">
            {/* the Head of Growth's, the only solid one, and the six parts' */}
            {[...Array(N + 1)].map((_, i) => <path key={i} className={i ? 'hgo-next' : undefined} />)}
          </svg>
          <button type="button" className="hgo-node hgo-you" onClick={() => goTo.current(0)}><i><svg viewBox="0 0 24 24" aria-hidden="true"><polygon points={STAR} /></svg></i><span>Head of Growth</span></button>
          {PARTS.map((p, i) => (
            <button key={p.title} type="button" className="hgo-node" data-shape={i + 1} style={{ '--c': SHAPES[i][1], '--ink': SHAPES[i][2] } as CSSProperties} onClick={() => goTo.current(i + 1)}>
              <i><svg viewBox="0 0 24 24" aria-hidden="true">{SHAPES[i][0] ? <polygon points={SHAPES[i][0]!} /> : <circle cx="12" cy="12" r="11" />}</svg><b>{i + 1}</b></i><span>{p.title}</span>
            </button>
          ))}
        </nav>
        <nav className="hgo-rail" aria-label={HEAD}>
          {PARTS.map((p, i) => <button key={p.title} type="button" aria-label={p.title} onClick={() => goTo.current(i + 1)}><i>{i + 1}</i></button>)}
        </nav>
        <div className="hgo-parts">
          {PARTS.map((p, i) => (
            <article key={p.title} className="hgo-part">
              <div className="hgo-box" data-bit="">
                {p.pics.map(([file, ratio, at], n) => (
                  <img key={file} className="hgo-pic" data-at={at} src={`/assets/hg/${file}.webp`} alt="" loading="lazy" decoding="async" draggable={false} style={{ '--r': ratio, '--i': n } as CSSProperties} />
                ))}
                <div className="hgo-card"><h3><i>{i + 1}</i>{p.title}</h3>{p.body}</div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
