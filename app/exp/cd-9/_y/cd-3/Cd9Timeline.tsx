'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/* /exp/cd-9 (2026-12-12, the user): the process seen from further back, as a timeline. After the last
   line, a pinned screen: "This is what the first 2 months as a Creative Director at Identity Labs looks
   like" over a thin line across the screen, a little wavering (after the user's reference, a day's
   timeline drawn as a hand-ruled line with dots and small caps notes either side), its stops the process's
   stages, from DAY 1 to 2 MONTHS. It closes like a zipper: a front runs left to right, the line drawn
   behind it, and each stage's note, waiting out toward the top or the foot of the screen, comes in and
   locks onto the line as the front reaches it. Then the two months close up to the left, the line runs on
   to 2 YEARS, the next words come ("In 2 years…"), and the launches zip in along the rest.
   Only the ends are dated: the stages are in order, not on a schedule. Scroll-driven, eased as the
   sideways strip (Cd9Strip). Reduced motion: the strip of scroll still moves it, no easing. */

export type Stop = { label: string; note?: string; kind?: 'end' | 'mark' };

const EASE = 0.09;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

// the scroll's share for each part
const INTRO = [0, 0.06], ZIP = [0.06, 0.46], CLOSE = [0.55, 0.67], ZIP2 = [0.69, 0.95];
const part = (p: number, [a, b]: number[]) => clamp((p - a) / (b - a));

export default function Cd9Timeline({ say, then, stages, launches, start, mid, end }: {
  say: ReactNode; then: ReactNode; stages: Stop[]; launches: Stop[]; start: Stop; mid: Stop; end: Stop;
}) {
  const root = useRef<HTMLElement>(null);
  // every stop in order: the start, the stages, the two months, the launches, the two years
  const stops: Stop[] = [start, ...stages, mid, ...launches, end];
  const nA = stages.length + 2; // the stops through 2 MONTHS

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const pin = el.querySelector<HTMLElement>('.cd9-t-pin')!;
    const path = el.querySelector<SVGPathElement>('.cd9-t-line')!;
    const svg = el.querySelector<SVGSVGElement>('.cd9-t-svg')!;
    const nodes = [...el.querySelectorAll<HTMLElement>('.cd9-t-stop')];
    const notes = nodes.map((n) => n.querySelector<HTMLElement>('.cd9-t-note')!);
    const says = [...el.querySelectorAll<HTMLElement>('.cd9-t-say')];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // a fixed waver for each stop, so the line is the same every time
    const wob = nodes.map((_, i) => (i === 0 || i === nA - 1 || i === nodes.length - 1 ? 0 : ((i % 2 ? 1 : -1) * (8 + ((i * 37) % 15)))));
    let W = 0, H = 0, lineY = 0, xA: number[] = [], xB: number[] = [];
    const layout = () => {
      W = pin.clientWidth; H = pin.clientHeight; lineY = H * 0.6;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const mx = Math.max(56, W * 0.07), span = W - 2 * mx;
      // the two months spread over the whole width; then closed up into the first third, the launches and
      // the two years over the rest
      xA = nodes.map((_, i) => (i < nA ? mx + (i * span) / (nA - 1) : W + 80 + (i - nA) * 60));
      const cut = mx + span * 0.32, nB = nodes.length - nA;
      xB = nodes.map((_, i) => (i < nA ? mx + (i * (cut - mx)) / (nA - 1) : cut + ((i - nA + 1) * (W - mx - cut)) / nB));
      cur = -1; kick();
    };
    let raf = 0, cur = -1, last = 0;
    const target = () => {
      const r = el.getBoundingClientRect(), run = r.height - window.innerHeight;
      return run > 0 ? clamp(-r.top / run) : 0;
    };
    // a smooth line through the points (Catmull-Rom as cubic Béziers)
    const curve = (pts: [number, number][]) => {
      if (pts.length < 2) return '';
      let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
        const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
        const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
      }
      return d;
    };
    const frame = (now: number) => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < -vh || r.top > vh * 2) { cur = -1; return; }
      const to = target();
      const dt = Math.min(64, last ? now - last : 16.7);
      last = now;
      cur = cur < 0 || still ? to : cur + (to - cur) * (1 - Math.pow(1 - EASE, dt / 16.7));
      if (Math.abs(to - cur) < 0.0004) cur = to;
      const p = cur;
      const z = smooth(part(p, CLOSE));
      const xs = nodes.map((_, i) => xA[i] + (xB[i] - xA[i]) * z);
      const ys = nodes.map((_, i) => lineY + wob[i] * (1 - 0.5 * z));
      // the front: across the two months, then on across the launches
      const f1 = part(p, ZIP), f2 = part(p, ZIP2);
      const front = f2 > 0 ? xs[nA - 1] + (xs[nodes.length - 1] - xs[nA - 1]) * f2 : xs[0] - 2 + (xs[nA - 1] - xs[0] + 2) * f1;
      // the line: through every stop the front has passed, and on to the front
      const pts: [number, number][] = [];
      for (let i = 0; i < nodes.length; i++) {
        if (xs[i] <= front) { pts.push([xs[i], ys[i]]); continue; }
        const a = pts[pts.length - 1];
        if (a && front > a[0]) pts.push([front, a[1] + ((ys[i] - a[1]) * (front - a[0])) / (xs[i] - a[0])]);
        break;
      }
      // hand-ruled: two small wobbles inside each stretch between stops, fixed per stretch
      const hand: [number, number][] = [];
      pts.forEach((q, k) => {
        hand.push(q);
        const nx = pts[k + 1];
        if (!nx) return;
        for (const [f, j] of [[0.34, ((k * 53) % 9) - 4], [0.68, ((k * 29) % 11) - 5]]) {
          hand.push([q[0] + (nx[0] - q[0]) * f, q[1] + (nx[1] - q[1]) * f + j * (1 - 0.5 * z)]);
        }
      });
      path.setAttribute('d', f1 > 0 ? curve(hand) : '');
      // the notes: each waits out toward its edge, comes in as the front nears and locks on as it passes
      const lead = W * 0.14;
      nodes.forEach((n, i) => {
        const e = smooth(clamp((front - xs[i] + lead) / lead));
        const up = i % 2 === 1;
        const away = (1 - e) * H * 0.42 * (up ? -1 : 1);
        // the stages' notes give way as the two months close up; their dots stay
        const fade = i > 0 && i < nA - 1 ? 1 - clamp(z * 1.6) : 1;
        n.style.transform = `translate3d(${xs[i].toFixed(1)}px, ${(ys[i] + away).toFixed(1)}px, 0)`;
        notes[i].style.opacity = (e * fade).toFixed(3);
        n.toggleAttribute('data-on', xs[i] <= front + 0.5);
      });
      // the words: the first in, then giving way to the next as the line runs on
      says[0].style.opacity = (part(p, INTRO) * (1 - clamp(z * 2))).toFixed(3);
      says[1].style.opacity = clamp((z - 0.4) / 0.6).toFixed(3);
      if (cur !== to) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    layout();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', layout);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', layout);
    };
  }, [nA]);

  return (
    <section className="cd9-t" ref={root} aria-label="The first two months, and two years">
      <div className="cd9-t-pin">
        <div className="cd9-t-head">
          <p className="cd9-t-say">{say}</p>
          <p className="cd9-t-say">{then}</p>
        </div>
        <svg className="cd9-t-svg" aria-hidden="true"><path className="cd9-t-line" /></svg>
        <ol className="cd9-t-stops">
          {stops.map((s, i) => (
            <li key={i} className="cd9-t-stop" data-side={i % 2 === 1 ? 'up' : 'down'} data-kind={s.kind}>
              <i className="cd9-t-dot" />
              <span className="cd9-t-note">
                <span className="cd9-t-label">{s.label}</span>
                {s.note && <span className="cd9-t-sub">{s.note}</span>}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
