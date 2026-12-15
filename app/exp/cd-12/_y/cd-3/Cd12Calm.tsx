'use client';

import { useEffect } from 'react';

/* /exp/cd-12 (2026-12-15, the user): the set's hiss and glitches very subtle through two stretches of the page,
   as ever elsewhere. Quiet from the claim and the gallery until "Our Creative Process"; as ever through the
   process and the deck; quiet again once the deck is dealt out into its board, through the two years, the
   videos and the founders' note; as ever from Join. Sets html[data-tv-calm], which the set's picture (Cd5Tv),
   its hiss (Cd5Sound) and the deck's static (cd10-stack.css) ease down to, through a short glitch. Read from where things are on
   the screen, every scroll. */
export default function Cd12Calm() {
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const top = (s: string) => document.querySelector(s)?.getBoundingClientRect().top ?? Infinity;
    /* the change through the set's short glitch (Cd5Switch, 'cd9-glitch'; 2026-12-15, the user: as an old set's
       signal drops and comes back, not out of nowhere), in the page's white where it is white and black where
       it is dark; the change itself at the glitch's turn. Asked again shortly if the set is mid-glitch */
    let want: boolean | null = null, retry = 0, first = true;
    const ask = (calm: boolean) => {
      if (want === calm) return;
      want = calm;
      window.clearTimeout(retry);
      const d = { apply: () => { root.toggleAttribute('data-tv-calm', calm); want = null; }, played: false, short: true, light: !('cd10Dark' in root.dataset) };
      window.dispatchEvent(new CustomEvent('cd9-glitch', { detail: d }));
      if (!d.played) { want = null; retry = window.setTimeout(kick, 150); }
    };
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
    // the deck deals itself out on its own frames, after the scroll: looked at again a little later too
    const slow = window.setInterval(kick, 400);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(retry); window.clearInterval(slow); window.removeEventListener('scroll', kick); window.removeEventListener('resize', kick); root.removeAttribute('data-tv-calm'); };
  }, []);
  return null;
}
