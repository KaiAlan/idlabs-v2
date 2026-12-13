'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import './cd9-timeline.css';

/* /exp/cd-9 (2026-12-12, the user): "In 2 years…" over a graph from 2 MONTHS to 2 YEARS, the launches along it.
   After two references: a day drawn as one wandering line (a straight lead in, the stops on its bends, a straight
   tail, the turning point in orange), here across; and a spec sheet's micro type (small mono labels, the values
   in the sans). Each launch is at its place in order, the bend as deep as its views (on a log scale), up
   and down by turns; a hairline drops from it to a ruler of the months. The ruler is the two years, not
   the launches' dates.
   Small and flat, in a lot of white, the whole of it one screen (the user). It plays by itself, once, when it comes into
   view, not by the scroll (the user): the words rise in, then the line draws itself and each launch is set
   down as the line reaches it. On phones the line runs down, as the reference's. Reduced motion: all there. */

export type Launch = { name: string; what: string; views: string; m: number /* its views, millions */ };

const RUN = 1800; // ms the line takes (3200 till 2026-12-13, the user: drawn too late)
const MONTHS = [2, 24];
const LABELLED = [2, 6, 12, 18, 24];
// along the line, 0 to 1: where the wandering starts and ends (the turning point, 2 YEARS); before and after, straight
const LEAD = 0.07, TURN = 0.93;
const NS = 'http://www.w3.org/2000/svg';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
// between two stops: along (share), across (share of the way from one's height to the next's), and a nudge
// (of the depth): shoulders and small kinks, as a pen's; a few hands, by turns
const HANDS: [number, number, number][][] = [
  [[0.1, 0.03, 0.05], [0.3, 0.3, 0.02], [0.44, 0.42, -0.06], [0.62, 0.78, 0.03], [0.88, 1, 0.08]],
  [[0.14, 0.1, -0.03], [0.26, 0.4, 0.03], [0.5, 0.52, 0.05], [0.68, 0.6, -0.04], [0.86, 0.94, 0.02]],
  [[0.08, -0.05, 0.02], [0.34, 0.22, -0.05], [0.48, 0.6, 0], [0.72, 0.84, 0.05], [0.9, 1.04, 0]],
];

// a smooth line through the points (Catmull-Rom as cubic Béziers)
const curve = (p: [number, number][]) => p.slice(0, -1).reduce((d, p1, i) => {
  const p0 = p[i - 1] ?? p1, p2 = p[i + 1], p3 = p[i + 2] ?? p2, f = (v: number) => v.toFixed(1);
  return `${d} C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
}, `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`);

export default function Cd9Timeline({ say, launches }: { say: ReactNode; launches: Launch[] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const fig = el.querySelector<HTMLElement>('.cd9-t-fig')!;
    const svg = el.querySelector<SVGSVGElement>('.cd9-t-svg')!;
    const path = el.querySelector<SVGPathElement>('.cd9-t-line')!;
    const rule = el.querySelector<SVGGElement>('.cd9-t-rule')!;
    const drops = [...el.querySelectorAll<SVGLineElement>('.cd9-t-drop')];
    const words = el.querySelector<HTMLElement>('[data-reveal]');
    const stops = [...el.querySelectorAll<HTMLElement>('.cd9-t-stop')]; // the start, the launches, the turn, the end
    const months = [...el.querySelectorAll<HTMLElement>('.cd9-t-month')];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const N = launches.length;
    // a launch's depth, 0.4 to 1 by its views
    const logs = launches.map((l) => Math.log(l.m)), lo = Math.min(...logs), hi = Math.max(...logs);
    const deep = logs.map((v) => 0.4 + (0.6 * (v - lo)) / (hi - lo || 1));
    let len = 0, ats: number[] = [], raf = 0, t0 = 0, cur = still ? 1 : 0;

    const layout = () => {
      const W = fig.clientWidth, H = fig.clientHeight, down = window.innerWidth <= 760;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      // along × across to the figure's own: across the screen, or down it on phones
      const a0 = down ? 8 : 4, a1 = (down ? H : W) - a0;
      const mid = down ? W * 0.24 : H * 0.4, amp = down ? W * 0.14 : H * 0.19;
      const at = (t: number, off: number): [number, number] => {
        const a = a0 + (a1 - a0) * t, b = mid + off * amp;
        return down ? [b, a] : [a, b];
      };
      const ts = launches.map((_, i) => LEAD + ((TURN - LEAD) * (i + 0.7)) / (N + 0.4));
      const offs = deep.map((d, i) => (i % 2 ? 1 : -1) * d);
      const pts: { t: number; o: number }[] = [{ t: 0, o: 0 }, { t: LEAD * 0.5, o: 0 }, { t: LEAD, o: 0 }];
      const marks = [{ t: LEAD, o: 0 }, ...ts.map((t, i) => ({ t, o: offs[i] })), { t: TURN, o: 0 }];
      for (let i = 0; i < marks.length - 1; i++) {
        const p = marks[i], q = marks[i + 1];
        for (const [f, g, n] of HANDS[i % HANDS.length]) pts.push({ t: p.t + (q.t - p.t) * f, o: p.o + (q.o - p.o) * g + n });
        pts.push(q);
      }
      pts.push({ t: (TURN + 1) / 2, o: 0 }, { t: 1, o: 0 });
      path.setAttribute('d', curve(pts.map((p) => at(p.t, p.o))));
      len = path.getTotalLength();
      path.style.strokeDasharray = `${len} ${len}`;

      // the stops, and how far along the line each is (it only ever goes on, so the first length past it)
      const where = [{ t: 0, o: 0 }, ...marks.slice(1, -1), { t: TURN, o: 0 }, { t: 1, o: 0 }];
      const foot = H * 0.9;
      let s = 0;
      ats = where.map(({ t, o }, i) => {
        const [x, y] = at(t, o), want = down ? y : x;
        while (s < len) { const q = path.getPointAtLength(s); if ((down ? q.y : q.x) >= want - 0.5) break; s += 2; }
        stops[i].style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        // (the turning point's under the line, clear of the last launch's)
        stops[i].dataset.side = down ? 'right' : o > 0 || t === TURN ? 'down' : 'up';
        const d = drops[i];
        if (d) for (const [k, v] of [['x1', x], ['x2', x], ['y1', y + 8], ['y2', foot - 5]] as const) d.setAttribute(k, v.toFixed(1));
        return Math.min(s, len) / len;
      });

      // the ruler: a tick a quarter of a month, longer on the month
      rule.replaceChildren();
      const [m0, m1] = MONTHS, xOf = (m: number) => a0 + ((a1 - a0) * TURN * (m - m0)) / (m1 - m0);
      if (!down) for (let q = 0; q <= (m1 - m0) * 4; q++) {
        const m = m0 + q / 4, x = xOf(m).toFixed(1), l = document.createElementNS(NS, 'line');
        const h = LABELLED.includes(m) ? 8 : q % 4 === 0 ? 5 : 2.5;
        for (const [k, v] of [['x1', x], ['x2', x], ['y1', `${foot}`], ['y2', `${foot + h}`]]) l.setAttribute(k, v);
        rule.append(l);
      }
      months.forEach((n, i) => { n.style.transform = `translate3d(${xOf(LABELLED[i]).toFixed(1)}px, ${(foot + 13).toFixed(1)}px, 0)`; });
      draw();
    };
    const draw = () => {
      path.style.strokeDashoffset = (len * (1 - cur)).toFixed(1);
      el.toggleAttribute('data-drawn', cur > 0);
      stops.forEach((n, i) => {
        const on = cur > 0 && cur >= ats[i] - 0.002;
        n.toggleAttribute('data-on', on);
        drops[i]?.toggleAttribute('data-on', on);
      });
      rule.style.clipPath = `inset(-20px ${((1 - cur) * 100).toFixed(2)}% -20px 0)`;
      months.forEach((n, i) => n.toggleAttribute('data-on', cur > 0 && cur >= ((LABELLED[i] - MONTHS[0]) / (MONTHS[1] - MONTHS[0])) * TURN - 0.01));
    };
    const frame = (now: number) => {
      t0 ||= now;
      const t = clamp((now - t0) / RUN);
      cur = 1 - (1 - t) ** 1.8; // off at once, easing in to the end
      draw();
      if (t < 1) raf = requestAnimationFrame(frame);
    };
    layout();
    // measured again whenever its box changes (the window, a font)
    const ro = new ResizeObserver(layout);
    ro.observe(fig);
    // the words when they are well in view; the graph as soon as it comes up past the screen's foot, so it is drawn
    // by the time it is looked at (2026-12-13, the user)
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        words!.dataset.in = '';
      }
    }, { rootMargin: '0px 0px -22% 0px', threshold: 0.2 });
    if (words) io.observe(words);
    const ioFig = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      ioFig.disconnect();
      if (!still) raf = requestAnimationFrame(frame);
    }, { rootMargin: '0px 0px -5% 0px' });
    ioFig.observe(fig);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ioFig.disconnect(); ro.disconnect(); };
  }, [launches]);

  return (
    <section className="cd9-t" ref={root} aria-label="Two years">
      <div data-reveal-own="">{say}</div>
      <div className="cd9-t-fig">
        <svg className="cd9-t-svg" aria-hidden="true">
          <g className="cd9-t-rule" />
          {Array.from({ length: launches.length + 2 }, (_, i) => <line key={i} className="cd9-t-drop" />)}
          <path className="cd9-t-line" />
        </svg>
        <ol className="cd9-t-stops">
          <li className="cd9-t-stop"><i /><p><b>02</b> Months</p></li>
          {launches.map((l) => <li key={l.name} className="cd9-t-stop"><i /><p><b>{l.views}</b> {l.name}<span>{l.what}</span></p></li>)}
          <li className="cd9-t-stop is-turn"><i /><p><b>02</b> Years<span>[Billions of views, $2B+ in revenue]</span></p></li>
          <li className="cd9-t-stop"><i /></li>
        </ol>
        <div aria-hidden="true">{LABELLED.map((m) => <span key={m} className="cd9-t-month">M{String(m).padStart(2, '0')}</span>)}</div>
      </div>
    </section>
  );
}
