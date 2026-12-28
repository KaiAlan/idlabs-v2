'use client';

import { inRowNow } from './turn';
import { useEffect } from 'react';

/* The text transitions between the first three blocks, as /exp/cd-2's (Cd2Stage), drawn from the scroll
   position, which never rests part way: one scroll glides the page the whole way to the next block (see
   the stops, below). The headline and the clients are stacked on one pinned screen (.cd3-pin) and take turns:
   a block's pieces (words, client names) arrive from below and leave upward one after another, fading,
   while the block blurs, eases its scale and drifts. The claim comes in the same way on the gallery's
   own pinned screen, which overlaps the stage's last screen (cd3.css), so it takes over without a seam;
   the gallery waits LEAD screens for it (leadIn), then the claim's ink fills in (--p) and the clips show
   (--gl). The things on the headline leave with it.
   The pieces move by `translate`, never `transform`: the headline's words dip under the falling things
   with a transform animation, and the things are placed by theirs (Cd3Props).
   html.cd3-staged turns it all on: not for reduced motion, nor where a block doesn't fit the screen. */

const STAGGER = 0.55, RISE = 46, LIFT = 34, BLUR = 10, DRIFT = 70; // as Cd2Stage
/* One screen of scroll from a block to the next, with no hold at either end, so it moves on the first
   frame: a block goes out over the first OUT of it and the next comes in from IN0 to IN1. The stage is
   1 + OUT screens of run (cd3.css), so the claim's screen takes over just as the clients have gone. */
const OUT = 0.45, IN0 = 0.38, IN1 = 0.95;
const LEAD = 0.65; // screens of scroll the claim takes on the gallery's pinned screen
const CLAIM = 0.75; // ... the share of it spent coming in; its ink fills over the last half

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const piece = (t: number, i: number, n: number) => clamp(t * (1 + STAGGER) - (n > 1 ? (i / (n - 1)) * STAGGER : 0));

const GLIDE = 1; // seconds from one block to the next
const IDLE = 180; // ms without scrolling after which a page left part way finishes the move

// (/exp/cd-14, 2026-12-21, the user: the gallery laggy) the page's scroll as Lenis holds it: reading window.scrollY makes the browser
// restyle and lay out the page there and then if anything has changed; Lenis's own number costs nothing (window.scrollY without it)
const scrollAt = () => (window as unknown as { __lenis?: { animatedScroll: number } }).__lenis?.animatedScroll ?? window.scrollY;
const staged = () => document.documentElement.classList.contains('cd3-staged');
const CLIPS_AT = 0.1; // the share of LEAD after which the clips show (/exp/cd-13, 2026-12-21, the user: they came late: 0.4 to 0.1)
const SOLO = 0.9; // the joined reel (.cd3-solo): screens more, over which the claim leaves and the band comes
/** px of scroll the gallery holds still for, while the claim comes in (solo: and goes out again) */
export const leadIn = (solo = false) => (staged() ? (LEAD + (solo ? SOLO : 0)) * window.innerHeight : 0);
/** px of it before the clips start to show: nothing to draw until then */
export const clipsFrom = (solo = false) => (staged() ? (solo ? LEAD + SOLO * 0.35 : LEAD * CLIPS_AT) * window.innerHeight : 0);
// for Cd3Props, which measures the headline's words: everything at rest, then back as the scroll has it
export const stage = { rest: () => {}, draw: () => {} };

/* A block's coming and going (e: 0 → 1 in, x: 0 → 1 out): its pieces (words, names) one after another,
   rising in and lifting out, fading (wave); the block itself blurring, easing its scale and drifting
   (block). Also for /exp/cd-5's process lines (Cd3Beats). */
export const clear = (el: HTMLElement) => { for (const k of ['opacity', 'visibility', 'translate', 'transform', 'filter']) el.style.removeProperty(k); };
export const clearPart = (el: HTMLElement) => { el.style.removeProperty('opacity'); el.style.removeProperty('translate'); };
// k: the distances' scale (/exp/cd-12: the claim's, by its type size against the 48px they were set for)
export const wave = (list: HTMLElement[], e: number, x: number, k = 1) => list.forEach((part, i) => {
  if (e >= 1 && x <= 0) { clearPart(part); return; }
  const a = easeOut(piece(e, i, list.length)), b = easeIn(piece(x, i, list.length));
  part.style.opacity = (a * (1 - b)).toFixed(3);
  part.style.translate = `0 ${((RISE * (1 - a) - LIFT * b) * k).toFixed(1)}px`;
});
export const block = (el: HTMLElement, e: number, x: number, drift: number, blur = BLUR) => {
  if (x > 0.998) x = 1; // a stage's last block ends a hair short of it (its run is 1 + OUT screens), blurred for good
  el.style.opacity = e > 0 && x < 1 ? '1' : '0';
  // gone: out of the picture, its blur with it (/exp/cd-11: Cd11Rest)
  if (e <= 0 || x >= 1) { el.style.visibility = 'hidden'; el.style.filter = el.style.transform = 'none'; el.setAttribute('data-moving', ''); return; }
  el.style.removeProperty('visibility');
  const change = Math.max(1 - easeOut(e), easeIn(x));
  el.toggleAttribute('data-moving', change > 0.002); // the boil rests meanwhile (cd3.css)
  el.style.filter = change > 0.002 && blur > 0 ? `blur(${(blur * change).toFixed(2)}px)` : 'none';
  const scale = 1 + 0.035 * (1 - easeOut(e)) - 0.03 * easeIn(x);
  el.style.transform = Math.abs(drift) < 0.05 && scale === 1 ? 'none' : `translate3d(0, ${drift.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
};
export { DRIFT, clamp };

export default function Cd3Stage() {
  useEffect(() => {
    const html = document.documentElement;
    const roots = [...document.querySelectorAll<HTMLElement>('.cd3-stage')];
    const work = document.querySelector<HTMLElement>('.cd3-work');
    if (!roots.length || !work || !html.classList.contains('cd-js')) return;
    html.style.setProperty('--cd3-lead', String(LEAD));

    const PARTS = '.cd-w, .cd3-names > li';
    /* /exp/cd-11 (2026-12-14, the user): two stages, the film between them in the page's own scroll
       (Cd11Watch): the headline and the clients; then the two lines after the film, and the claim */
    const stages = roots.map((root) => {
      const scenes = [...root.querySelectorAll<HTMLElement>('.cd12-open, .cd3-hero, .cd3-clients, .cd3-say, .cd11-say')].map((el) => ({
        el,
        parts: [...el.querySelectorAll<HTMLElement>(PARTS)],
        things: [...el.querySelectorAll<HTMLElement>('.cd3-props img')],
      }));
      return { root, scenes, RUN: scenes.length - 1 + OUT, restAt: null as number | null };
    });
    const scenes = stages.flatMap((s) => s.scenes);
    // screens of run: one from each block to the next, then OUT for the last going (cd3.css sizes the
    // stage to match: 1 + RUN screens)
    stages.forEach(({ root, RUN }) => root.style.setProperty('--cd3-run', String(RUN)));
    // the claim is mounted anew with each gallery version
    let claim: HTMLElement | null = null, claimParts: HTMLElement[] = [], claimK = 1;
    const findClaim = () => {
      if (claim?.isConnected && claimK) return;
      claim = work.querySelector<HTMLElement>('.cd3-reel-head .cd3-lead');
      claimParts = claim ? [...claim.querySelectorAll<HTMLElement>(PARTS)] : [];
      claimK = claim ? Math.min(1, parseFloat(getComputedStyle(claim).fontSize) / 48) : 1;
    };

    const solo = () => !!work.querySelector('.cd3-solo[data-on]:not([data-off])');

    /* 'cd3-move' on window as the page sets off from a block's stop, either way: the moment a block
       starts going and the next coming (for /exp/cd-5's sound, Cd5Sound, 2026-12-03) */
    const draw = () => {
      if (!staged()) return;
      const H = window.innerHeight;
      const boxes = stages.map(({ root }) => root.getBoundingClientRect());
      stages.forEach((s, i) => {
      const r = boxes[i], run = r.height - H, { RUN } = s;
      const p = run > 0 ? clamp(-r.top / run) * RUN : 0; // in screens
      if (Math.abs(p - Math.round(p)) < 0.004) s.restAt = Math.round(p);
      else if (s.restAt !== null) { s.restAt = null; window.dispatchEvent(new Event('cd3-move')); }
      s.scenes.forEach(({ el, parts, things }, k) => {
        // 0 at the block's own stop; a later stage's first block comes in as its screen scrolls up
        const rising = i > 0 && k === 0 && r.top > 0;
        const t = rising ? -r.top / H : p - k;
        const e = i === 0 && k === 0 ? 1 : clamp((t + 1 - IN0) / (IN1 - IN0)), x = clamp(t / OUT);
        el.toggleAttribute('data-on', e > 0.85 && x < 0.15);
        // (/exp/cd-14) the opening's on mirrored onto <html> (cd12-open.css: was html:has(.cd12-open[data-on]), which re-checked the whole page on any change)
        if (el.classList.contains('cd12-open')) { const on = e > 0.85 && x < 0.15; if (on !== document.documentElement.hasAttribute('data-cd12-on')) document.documentElement.toggleAttribute('data-cd12-on', on); }
        block(el, e, x, rising ? 0 : k === 0 || t > 0 ? -DRIFT * t : -0.5 * DRIFT * Math.max(t, -1));
        /* /exp/cd-12: the opening film, the whole screen, isn't blurred nor moved up off it (the page would show
           under it): it fades and settles back as the clients come */
        if (el.classList.contains('cd12-open') && e > 0 && x < 1) {
          el.style.filter = 'none';
          el.style.opacity = (1 - easeOut(x)).toFixed(3);
          // (/exp/cd-14, 2026-12-22, the user: the film going small as it left looked bad) full size, only fading; it was scaled to 94%
          el.style.transform = 'none';
        }
        if (e <= 0 || x >= 1) return;
        wave(parts, e, x);
        wave(things.filter((im) => im.hasAttribute('data-on')), e, x);
        // a block with ink in it (the note, apart): filled over the second half of its coming in
        if (el.classList.contains('cd3-say')) el.style.setProperty('--p', clamp((e - 0.5) / 0.5).toFixed(4));
      });
      });
      // the claim, on the gallery's screen
      findClaim();
      const at = -work.getBoundingClientRect().top / H, l = clamp(at / LEAD);
      const s = solo() ? clamp((at - LEAD) / SOLO) : 0, x = clamp(s / 0.5); // the claim going out again
      /* /exp/cd-12 (2026-12-15, the user: it came in too fast): over the whole way to its stop, from once the
         clients have mostly gone, not its first three quarters (CLAIM), the glide being quickest at its start */
      const e = clamp((l - 0.15) / 0.85);
      work.toggleAttribute('data-here', e > 0.85);
      work.style.setProperty('--gl', easeOut(solo() ? clamp((s - 0.35) / 0.6) : clamp((l - CLIPS_AT) / (1 - CLIPS_AT))).toFixed(3));
      if (!claim) return;
      /* (/exp/cd-13, 2026-12-21) on the screen or not: its ink boils only while it is (cd3.css), its filter otherwise off,
         so it can't blank the long page below (the reason it had been off, 2026-12-09) */
      { const cr = claim.getBoundingClientRect(); claim.toggleAttribute('data-seen', cr.bottom > 0 && cr.top < H); }
      block(claim, e, x, 0.5 * DRIFT * (1 - easeOut(e)) - DRIFT * s);
      wave(claimParts, e, x, claimK);
      claim.style.pointerEvents = x > 0.15 ? 'none' : '';
      claim.style.setProperty('--p', clamp((l - 0.5) / 0.5).toFixed(4));
    };
    const rest = () => {
      findClaim();
      scenes.forEach(({ el, parts, things }) => { clear(el); el.style.removeProperty('--p'); parts.forEach(clearPart); things.forEach(clearPart); el.removeAttribute('data-on'); });
      if (claim) { clear(claim); claimParts.forEach(clearPart); }
    };
    stage.rest = rest; stage.draw = draw;

    // on where both blocks fit the screen (measured as staged); the gallery re-lays itself out on a change
    const fit = () => {
      claimK = 0; // (the claim measured again: its type size goes with the screen's)
      const was = staged();
      rest();
      html.classList.add('cd3-staged');
      // the headline by its text, not its section's overflow: the things thrown about don't count
      const ok = scenes.every(({ el }) => {
        if (el.classList.contains('cd12-open')) return true; // (the film: the screen, whatever its size)
        const text = el.querySelector<HTMLElement>('.cd3-hero-in');
        return text ? text.offsetHeight <= el.clientHeight : el.scrollHeight <= el.clientHeight + 1;
      });
      html.classList.toggle('cd3-staged', ok);
      if (ok) draw();
      else { work.removeAttribute('data-here'); work.style.removeProperty('--gl'); claim?.style.removeProperty('--p'); }
      if (ok !== was) window.dispatchEvent(new Event('resize'));
    };
    let raf = 0, alive = true;
    const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (!inRowNow()) draw(); }); };
    fit();
    document.fonts.ready.then(() => { if (alive) fit(); });
    // the claim comes back unset when the gallery version changes
    const mo = new MutationObserver(() => { unstop(); ask(); later(); });
    mo.observe(work.querySelector('.cd3-gallery') ?? work, { childList: true });
    /* The stops: the headline, the clients, the claim (its ink filled in), and the joined reel's band. The wheel plays the whole move
       to the next one, and what is left of its momentum is dropped so it can't skip a stop; a scroll left
       between two stops any other way (touch, keys, the scrollbar) is finished in the direction it was
       going. Below the last the page scrolls freely; scrolling up into it goes back to the one before. */
    type LenisLike = { scrollTo: (t: number, o: object) => void };
    const ease = (t: number) => 1 - Math.pow(1 - t, 2); // off at once, easing to rest
    // a run of stops for each stage, the claim's with the last; between two runs the page scrolls freely
    /* (/exp/cd-14, 2026-12-21, the user: the gallery laggy) the stops measured once and kept, measured again only when a
       stage, the work or the page changes size: on every scroll event they were read afresh, and the reads made the browser
       restyle and lay the page out there and then (about half a second of every eight through the gallery) */
    let stopsKept: number[][] | null = null;
    const unstop = () => { stopsKept = null; };
    const stopsRO = new ResizeObserver(unstop);
    [document.body, work, ...stages.map(({ root }) => root)].forEach((n) => stopsRO.observe(n));
    let soloWas = false;
    const stops = () => { const so = solo(); if (so !== soloWas) { soloWas = so; stopsKept = null; } return stopsKept ??= measureStops(); };
    const measureStops = () => {
      const runs = stages.map(({ root, scenes: list, RUN }) => {
        const top = root.getBoundingClientRect().top + window.scrollY, run = root.offsetHeight - window.innerHeight;
        return list.map((_, k) => Math.round(top + (k * run) / RUN));
      });
      const w = work.getBoundingClientRect().top + window.scrollY, H = window.innerHeight;
      runs[runs.length - 1].push(...[w + LEAD * H, ...(solo() ? [w + (LEAD + SOLO) * H] : [])].map(Math.round));
      return runs;
    };
    const NEAR = 3; // px
    let entry: number | null = null; // the stop just scrolled in over from a free stretch: rested at first
    let lastY = window.scrollY, dir = 1, seq = 0, playing = 0, touching = false, idle = 0;
    let gate = false, gateAt = 0, wheelAt = 0, wheelD = 0; // dropping a wheel's leftover momentum
    const next = (y: number, d: number) => {
      const s = stops().find((v) => y >= v[0] - NEAR && y <= v[v.length - 1] + NEAR);
      if (!s) return null;
      return d > 0 ? s.find((v) => v > y + NEAR) ?? null : [...s].reverse().find((v) => v < y - NEAR) ?? null;
    };
    const glide = (to: number) => {
      const id = (playing = ++seq), from = window.scrollY;
      const l = (window as unknown as { __lenis?: LenisLike }).__lenis;
      const done = () => { if (id !== playing) return; playing = 0; lastY = window.scrollY; gateAt = performance.now(); };
      gate = true; gateAt = Infinity;
      // a short way left takes less time
      let duration = GLIDE * Math.max(0.45, Math.min(1.2, Math.abs(to - from) / window.innerHeight));
      /* /exp/cd-12 (2026-12-15, the user: the claim came in too fast): the glide onto the claim's stop, and back up off
         it, 1.7 times as long: its words come in with the scroll, so over the whole of it */
      const claimAt = Math.round(work.getBoundingClientRect().top + window.scrollY + LEAD * window.innerHeight);
      if (Math.abs(to - claimAt) <= NEAR || (to < from && Math.abs(from - claimAt) <= NEAR)) duration *= 1.7;
      // never left locked, should the glide be cut short without completing
      window.setTimeout(() => { if (alive && id === playing) { done(); later(); } }, duration * 1000 + 400);
      if (l) { l.scrollTo(to, { duration, easing: ease, lock: true, force: true, onComplete: done }); return; }
      const t0 = performance.now();
      const tick = (now: number) => {
        if (!alive || id !== playing) return;
        const t = clamp((now - t0) / (duration * 1000));
        window.scrollTo(0, from + (to - from) * ease(t));
        if (t < 1) requestAnimationFrame(tick); else done();
      };
      requestAnimationFrame(tick);
    };
    const onWheel = (e: WheelEvent) => {
      // (2026-12-19) not while the 'aha' x-ray is open (Cd9Aha): the wheel scrolls its words, not the page under it
      if (!staged() || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || document.documentElement.hasAttribute('data-cd9-aha')) return;
      const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      const now = e.timeStamp, gap = now - wheelAt, a = Math.abs(e.deltaY);
      // a new gesture: after a pause, or pushing harder than the dying momentum was; or a wheel with
      // notches still turning (equal steps, where momentum only ever dies away) a moment after the glide
      const fresh = gap > 200 || a > wheelD * 1.5 + 4 || (a >= 100 && a === wheelD && now - gateAt > 300);
      wheelAt = now; wheelD = a;
      if (playing) { eat(); return; }
      if (gate) {
        if (!fresh) { eat(); return; }
        gate = false;
      }
      const to = next(scrollAt(), Math.sign(e.deltaY));
      if (to !== null) { eat(); glide(to); }
    };
    const settle = () => {
      if (!alive || !staged() || playing || touching) return;
      const y = scrollAt(), s = stops().find((v) => y > v[0] && y < v[v.length - 1] - NEAR);
      if (!s || s.some((v) => Math.abs(v - y) <= NEAR)) { entry = null; return; }
      const to = entry !== null && Math.abs(y - entry) < window.innerHeight * 0.6 ? entry : next(y, dir);
      entry = null;
      if (to !== null) glide(to);
    };
    const later = () => { window.clearTimeout(idle); idle = window.setTimeout(settle, IDLE); };
    const onScroll = () => {
      ask();
      const y = scrollAt();
      if (y !== lastY) dir = y > lastY ? 1 : -1;
      if (!playing && staged()) {
        const wheeled = performance.now() - wheelAt < 1500, runs = stops();
        runs.forEach((s, i) => {
          const end = s[s.length - 1], over = lastY >= end - NEAR && y < end - NEAR;
          // the wheel's glide carrying up out of the gallery, over the last stop
          if (i === runs.length - 1) { if (over && wheeled) glide(s[s.length - 2]); }
          // up out of the film, over the clients: they are rested at first
          else if (over && lastY > end + NEAR) { entry = end; if (wheeled) glide(end); }
          // down out of the film, over the first line after it: the same
          if (i > 0 && lastY < s[0] - NEAR && y > s[0] + NEAR) { entry = s[0]; if (wheeled) glide(s[0]); }
        });
      }
      lastY = y;
      later();
    };
    const onTouch = (e: TouchEvent) => { touching = e.touches.length > 0; if (!touching) later(); };
    const onResize = () => { fit(); later(); };
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchend', onTouch, { passive: true });
    window.addEventListener('touchcancel', onTouch, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    later();
    return () => {
      window.clearTimeout(idle);
      window.removeEventListener('wheel', onWheel, { capture: true });
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchend', onTouch);
      window.removeEventListener('touchcancel', onTouch);
      alive = false;
      cancelAnimationFrame(raf); mo.disconnect();
      window.removeEventListener('scroll', onScroll);
      stopsRO.disconnect(); window.removeEventListener('resize', onResize);
      rest(); html.classList.remove('cd3-staged');
      stage.rest = stage.draw = () => {};
    };
  }, []);
  return null;
}
