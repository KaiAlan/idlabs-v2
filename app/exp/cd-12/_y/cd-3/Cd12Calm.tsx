'use client';

import { useEffect } from 'react';

/* /exp/cd-12 (2026-12-15, the user): the set's hiss and glitches very subtle through two stretches of the page,
   as ever elsewhere. Quiet from the claim and the gallery until "Our Creative Process"; as ever through the
   process and the deck; quiet again once the deck is dealt out into its board, through the two years, the
   videos and the founders' note; as ever from Join. Sets html[data-tv-calm], which the set's picture (Cd5Tv),
   its hiss (Cd5Sound) and the deck's static (cd10-stack.css) ease down to, through a burst of its hiss. Read from where things are on
   the screen, every scroll. */
export default function Cd12Calm() {
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const top = (s: string) => document.querySelector(s)?.getBoundingClientRect().top ?? Infinity;
    /* the change through a burst of the set's own hiss (2026-12-15, the user: not the torn strips, the base kind of
       glitch, as an old set's signal fades into snow and comes back), on the wall clock: the snow thickening over
       the page for a moment, the grain and the tracking band crackling with it (Cd5Tv reads __tvBurst), the hiss
       swelling (Cd5Sound, 'cd12-burst'); the change itself at its height. Dark specks over the white, light ones
       over the dark. A change asked for during one is played at its height, or right after it. */
    const DUR = 460, TURN = 0.5; // (2026-12-16, the user: quicker and smoother, fewer dark specks)
    /* the strong one (2026-12-16, the user: the deck's change from white to dark the same kind, stronger;
       'cd12-snow', Cd10Stack): longer, the snow nearly covering the page at its height, plain grey static (not
       blended), so the change of colour under it never shows */
    const STRONG = 640;
    const cv = document.createElement('canvas');
    cv.className = 'cd12-burst';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    const g = cv.getContext('2d')!;
    let img = g.createImageData(1, 1), px = new Uint32Array(img.data.buffer);
    const fit = () => {
      cv.width = Math.ceil(window.innerWidth / 3); cv.height = Math.ceil(window.innerHeight / 3);
      img = g.createImageData(cv.width, cv.height); px = new Uint32Array(img.data.buffer);
    };
    fit();
    const w = window as unknown as { __tvBurst?: number };
    let want: boolean | null = null, first = true, t0 = 0, done = false, braf = 0;
    let dur = DUR, strong = false, apply: (() => void) | null = null;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const snow = (dark: boolean, k: number) => {
      for (let y = 0, i = 0; y < cv.height; y++) {
        const row = 0.75 + Math.random() * 0.5; // rows a little uneven, as a tube's
        for (let x = 0; x < cv.width; x++, i++) {
          const v = strong
            ? Math.min(255, ((Math.random() ** 1.3 * 200 + 30) * row) | 0) // a tube's snow, grey on grey
            : dark ? Math.min(255, (Math.random() ** 4 * row * k * 220) | 0) : Math.max(0, 255 - ((Math.random() ** 4 * row * k * 150) | 0));
          px[i] = 0xff000000 | (v << 16) | (v << 8) | v;
        }
      }
      g.putImageData(img, 0, 0);
    };
    const burst = (now: number) => {
      const t = (now - t0) / dur;
      if (!done && t >= TURN) { done = true; apply?.(); apply = null; }
      if (t >= 1) { cv.style.display = 'none'; delete cv.dataset.strong; w.__tvBurst = 0; t0 = 0; braf = 0; kick(); return; }
      const env = Math.sin(Math.PI * t) ** (strong ? 1.2 : 2); // in and out in one smooth swell, no hold
      w.__tvBurst = env;
      const dark = 'cd10Dark' in root.dataset;
      cv.dataset.dark = dark ? '1' : '';
      snow(dark, 0.6 + 0.4 * env);
      cv.style.opacity = ((strong ? 0.94 : dark ? 0.42 : 0.45) * env * (0.92 + Math.random() * 0.16)).toFixed(3);
      braf = requestAnimationFrame(burst);
    };
    // one burst: false if one is on already
    const run = (ms: number, hard: boolean, then: () => void) => {
      if (t0) return false;
      if (still) { then(); return true; }
      t0 = performance.now(); done = false; dur = ms; strong = hard; apply = then;
      cv.style.display = 'block';
      cv.toggleAttribute('data-strong', hard);
      window.dispatchEvent(new CustomEvent('cd12-burst', { detail: { ms, strong: hard } }));
      braf = requestAnimationFrame(burst);
      return true;
    };
    const settle = () => { if (want !== null) root.toggleAttribute('data-tv-calm', want); want = null; };
    const ask = (calm: boolean) => {
      want = calm;
      // one on already: its height makes this change too, or it is looked at again after it
      if (t0) { if (!done && !strong) apply = settle; return; }
      run(DUR, false, settle);
    };
    // the deck's dark (Cd10Stack): detail.apply at the height, detail.played whether it will play
    const onSnow = (e: Event) => {
      const d = (e as CustomEvent<{ apply: () => void; played: boolean }>).detail;
      d.played = run(STRONG, true, d.apply);
    };
    window.addEventListener('cd12-snow', onSnow);
    const check = () => {
      raf = 0;
      const H = window.innerHeight;
      const deck = document.querySelector('.cd10');
      const calm = top('.cd9-j') < H * 0.75 ? false
        : deck?.hasAttribute('data-dealt') || (deck && deck.getBoundingClientRect().bottom < H * 0.5) ? true
        : top('.cd3-process > .cd3-step') < H * 0.6 ? false
        // the claim shows (it waits, pinned, until the clients have gone), or the gallery is well on its way
        : Number(getComputedStyle(document.querySelector('.cd3-work .cd3-lead') ?? root).opacity) > 0.05 && top('.cd3-work') < H * 0.6
          || top('.cd3-work') < -H * 0.8;
      if (calm === ('tvCalm' in root.dataset)) { want = null; return; }
      // at load, wherever the page opens: as it is, no glitch
      if (first) { root.toggleAttribute('data-tv-calm', calm); return; }
      ask(calm);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    first = false;
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    window.addEventListener('resize', fit);
    // the deck deals itself out on its own frames, after the scroll: looked at again a little later too
    const slow = window.setInterval(kick, 400);
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(braf); cv.remove(); w.__tvBurst = 0; window.removeEventListener('cd12-snow', onSnow); window.removeEventListener('resize', fit); window.clearInterval(slow); window.removeEventListener('scroll', kick); window.removeEventListener('resize', kick); root.removeAttribute('data-tv-calm'); };
  }, []);
  return null;
}
