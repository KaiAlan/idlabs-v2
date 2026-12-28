'use client';

import { inRowNow } from './turn';
import { useEffect } from 'react';

/* /exp/cd-12 (2026-12-15, the user): the set's hiss and glitches very subtle through two stretches of the page,
   as ever elsewhere. Quiet from the claim and the gallery until "Our Creative Process"; as ever through the
   process and the deck; quiet again once the deck is dealt out into its board, through the two years, the
   videos and the founders' note; as ever from Join. Sets html[data-tv-calm], which the set's picture (Cd5Tv),
   its hiss (Cd5Sound), the tube's shade (cd5.css) and the deck's static (cd10-stack.css) ease down to, no glitch between. Read from where things are on
   the screen, every scroll. */
export default function Cd12Calm() {
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const top = (s: string) => document.querySelector(s)?.getBoundingClientRect().top ?? Infinity;
    /* the change (2026-12-16, the user: no glitch between the two, nor its sound; no strong one at the deck's dark):
       the grain, the band, the shade and the hiss only easing over (Cd5Tv, cd5.css, Cd5Sound). Before, a burst of the
       set's snow and a swell of its hiss (460ms, and a strong grey one of 640ms at the deck's dark). */
    /* the deck's dark (Cd10Stack, 'cd12-snow'; 2026-12-16, the user: smoother, never a black screen in between, nothing
       appearing at once): the page's own colours eased from light to dark, every colour and background on the page
       moving together for FADE (html[data-cd12-fade], cd10-stack.css), the page live all along. No static, no sound.
       (A view transition was tried: the screen showed black while it ran.) */
    const FADE = 900;
    let fading = 0;
    const onSnow = (e: Event) => {
      const d = (e as CustomEvent<{ apply: () => void; played: boolean }>).detail;
      d.played = true;
      root.dataset.cd12Fade = '';
      d.apply();
      window.clearTimeout(fading);
      fading = window.setTimeout(() => { delete root.dataset.cd12Fade; }, FADE + 100);
    };
    window.addEventListener('cd12-snow', onSnow);
    const check = () => {
      raf = 0;
      const H = window.innerHeight;
      const deck = document.querySelector('.cd10');
      // the claim shows (it waits, pinned, until the clients have gone), or the gallery is well on its way
      const gallery = () => Number(getComputedStyle(document.querySelector('.cd3-work .cd3-lead') ?? root).opacity) > 0.05 && top('.cd3-work') < H * 0.6
        || top('.cd3-work') < -H * 0.8;
      /* /exp/cd-14 (2026-12-22, the user: the TV, its bend and all, only over the hero's film; off after it, for the lag):
         html[data-tv-past] once the opening (Cd12Open) is half faded for the next screen ("Our Creative directors…", the
         stage's fade, Cd3Stage) or half off the screen; cd5.css hides the set's layers, Cd5Tv stops drawing, Cd5Sound
         quiets the set's sounds. Back on when scrolled up to it */
      const op = document.querySelector<HTMLElement>('.cd12-open');
      const beyond = !!op && (op.style.visibility === 'hidden' || parseFloat(op.style.opacity || '1') < 0.5 || op.getBoundingClientRect().bottom < H * 0.5);
      /* (then, the user: the TV's button back, to turn it on if one wants) html[data-tv-beyond] where the page is, whatever
         the TV; switched on there by hand (Cd5Switch, html[data-tv-keep]) the set stays on, not past */
      if (beyond !== ('tvBeyond' in root.dataset)) root.toggleAttribute('data-tv-beyond', beyond);
      /* (then, the user: the TV and its bend back, smoothly, as the CD in the footer is pulled: over the end credits only)
         not past while the credits are pulled up (Cd12Pull open or done); off again as they go */
      /* (then, the user: off again going back up from the credits, smoothly) settled into the page (done), only while the
         credits' sheet holds the screen (its top above half way); pulled far enough or opening, always */
      const pullEl2 = document.querySelector<HTMLElement>('.cd12-pull'), pst = pullEl2?.dataset.state;
      const credits = !!pullEl2 && (pst === 'open' || (pst === 'peek' && 'far' in pullEl2.dataset)
        || (pst === 'done' && top('.cd12-pull-sheet') < H * 0.5));
      const past = beyond && !credits && !('tvKeep' in root.dataset);
      if (past !== ('tvPast' in root.dataset)) root.toggleAttribute('data-tv-past', past);
      let clean = false;
      /* as ever from Join: the Join section, or (2026-12-18, the user: the TV gone on the credits pulled up, Cd12Pull) the
         credits' sheet once pulled up */
      const joined = Math.min(top('.cd9-j'), top('.cd12-pull:is([data-state="open"], [data-state="done"]) .cd12-pull-sheet'));
      /* /exp/cd-13 (2026-12-19, the user): quiet from the deck's dark (after Scene 2, html[data-cd10-dark]) to the end of
         the two years' climb (the deck's pin let go, its foot up past the screen's); the videos and the note after it
         at the (now subtler) usual. Before, from the deck dealt out to Join. */
      const calm = joined < H * 0.75 ? false
        : 'cd10Dark' in root.dataset && deck && deck.getBoundingClientRect().bottom > H * 0.98 ? true
        : top('.cd3-process > .cd3-step') < H * 0.6 ? false
        : (clean = gallery());
      /* (2026-12-18, the user) the gallery scene, the claim to "Our Creative Process": no TV at all but the curve
         (html[data-tv-clean], cd5.css and Cd5Tv): no grain, band, scanlines, shade or colour fringe */
      if (clean !== ('tvClean' in root.dataset)) root.toggleAttribute('data-tv-clean', clean);
      if (calm === ('tvCalm' in root.dataset)) return;
      root.toggleAttribute('data-tv-calm', calm);
    };
    /* /exp/cd-14 (2026-12-21, the user: the deck laggy): read just after the frame is drawn, not in it: in the frame the
       deck's writes leave the styles stale, and these reads made the browser restyle the deck there and then (about a
       second of every ten through it); after it they cost nothing. A frame later at most, for a quiet that fades anyway */
    let late = 0;
    const kick = () => { if (!raf) raf = requestAnimationFrame(() => { late = window.setTimeout(check, 0); }); };
    check();
    const onScroll = () => { if (!inRowNow()) kick(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', kick);
    // the deck deals itself out on its own frames, after the scroll: looked at again a little later too
    const slow = window.setInterval(kick, 400);
    // switched on or off by hand past the hero (Cd5Switch): looked at again at once
    const keepMo = new MutationObserver(check);
    keepMo.observe(root, { attributes: true, attributeFilter: ['data-tv-keep'] });
    // and as the credits are pulled up or put away (Cd12Pull's data-state; it mounts late, so looked for till found)
    let pullEl: Element | null = null;
    const findPull = () => { if (pullEl) return; pullEl = document.querySelector('.cd12-pull'); if (pullEl) keepMo.observe(pullEl, { attributes: true, attributeFilter: ['data-state', 'data-far'] }); };
    findPull();
    const pullLook = window.setInterval(() => { findPull(); if (pullEl) window.clearInterval(pullLook); }, 1000);
    return () => { keepMo.disconnect(); window.clearInterval(pullLook); cancelAnimationFrame(raf); window.clearTimeout(late); window.clearTimeout(fading); delete root.dataset.cd12Fade; window.removeEventListener('cd12-snow', onSnow); window.clearInterval(slow); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', kick); root.removeAttribute('data-tv-calm'); root.removeAttribute('data-tv-clean'); root.removeAttribute('data-tv-past'); root.removeAttribute('data-tv-beyond'); };
  }, []);
  return null;
}
