'use client';

import { inRowNow } from '../cd-3/turn';
import { useEffect, useRef, useState } from 'react';

/* The set switched off and on (2026-12-04, the user: a switch at the bottom right, as "Sound on / off",
   between the old TV and the plain site; the change through a full-screen black glitch with its sound,
   after their two references: a screen of torn black and white bars, and dark static).
   html[data-tv-off] is the plain site (cd5.css hides the set's layers, Cd5Tv and Cd6Film stop drawing,
   Cd5Sound quiets the set); the glitch is a canvas over everything, DUR ms, played to its sound
   (2026-12-04, the user: the choppy breakup, the animation matched to it): LEVEL is the sound's
   loudness every 25ms (rc/glitch-choppy.wav, 0 silent … 1 loudest), and each frame is drawn from it:
     a spike (≥ 0.9)        a frame of dark static, a flash
     loud (≥ 0.65)          covered: black, bands of thin torn lines lit white and grey (the first
                            reference); dark static (the second) through the middle of the long loud
                            stretch, where the mode changes (FLIP)
     the hiss (0.2–0.65)    thin dark lines over the page, as many as it is loud
     silent                 nothing: the page (by then the other mode) shows for a moment
   Every line a row or two of the canvas (2–4px), never a solid block (2026-12-04: the first strips were
   too thick for the user). Drawn at half the window's pixels, stretched, pixelated; a new frame every
   display frame. 'cd5-switch' tells Cd5Sound, which plays the glitch's sound. Only once the
   picture has come up at load (html[data-tv-done]). Not kept between visits: each load switches the
   set on. Reduced motion: the change at once. */

const STEP = 25; // ms, a LEVEL's span
// prettier-ignore
const LEVEL = [0.44, 0.97, 0.5, 0.42, 0.29, 0.25, 0.27, 1, 0.55, 0.27, 0.31, 0.31, 0.26, 0.3, 0.29, 1, 0.83, 0.75, 0.86, 0.71, 0.85, 0.81, 0.74, 0.84, 0.83, 0.76, 0.83, 0.72, 0.84, 0.82, 0.74, 0.85, 0.28, 0.35, 1, 0, 0, 0, 0, 0, 0, 0.26, 0.82, 0.96, 0.78, 0.33, 0.46, 0.28, 0.4, 0.58, 0.33, 0];
const DUR = LEVEL.length * STEP; // 1300, the sound's length
const STATIC: [number, number] = [550, 800]; // ms: the static through the long loud stretch
const FLIP = 600 / DUR;
const RES = 2;
/* the short one (/exp/cd-10's dark, 2026-12-13, the user: a simple glitch, not three after one another): the torn
   lines alone, thickening over the page once, covering it for a moment (the change), and thinning out */
const SHORT = 340;
const SHORT_FLIP = 0.45;
/* (/exp/cd-13, 2026-12-21, the user: the switch's and the 'aha' click's glitch shorter and subtler, matched to their
   sound, the channel-change blip: a flat ~0.2s burst cut off sharp, tv-blips.wav at 0.92x) the lines as the blip: in at
   once, held thin through it (covering only round the turn, to hide the change), out as it cuts */
const CHAN = 220, CHAN_FLIP = 0.42;

/* auto (/exp/cd-8, 2026-12-08, the user: the gallery plain, the set switched off through the glitch
   before it comes in and on again once it is done): a selector; the set off while that element is on the
   screen (AUTO_IN), on again when it isn't. Edge-triggered, so the switch still works by hand between
   times; a change asked for mid-glitch is played as soon as the glitch ends. */
const AUTO_IN = { top: 1.5, bottom: 0.55 }; // in while its top is above 1.5 screens (the glitch's flip comes 0.6s in, the page still moving) and its foot below 0.55

export default function Cd5Switch({ auto }: { auto?: string } = {}) {
  const [tv, setTv] = useState(true);
  const cv = useRef<HTMLCanvasElement>(null);
  const busy = useRef(false);
  const tvRef = useRef(true); // the set as it is now, for the auto switch's listeners
  const want = useRef<boolean | null>(null); // what the auto switch asked for, if not yet played

  useEffect(() => () => { delete document.documentElement.dataset.tvOff; delete document.documentElement.dataset.tvKeep; }, []);

  /* /exp/cd-14 (2026-12-22, the user: the TV only over the hero's film, then the button back to turn it on if one wants):
     past the hero (html[data-tv-beyond], Cd12Calm) the set is off unless kept on by hand (html[data-tv-keep]); the button
     shows and flips that there, and the plain on/off (html[data-tv-off]) over the film */
  const beyond = () => 'tvBeyond' in document.documentElement.dataset;
  const shown = () => { const d = document.documentElement.dataset; return beyond() ? 'tvKeep' in d : !('tvOff' in d); };
  useEffect(() => {
    const mo = new MutationObserver(() => setTv(shown()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tv-beyond', 'data-tv-keep', 'data-tv-off'] });
    return () => mo.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const settle = () => {
    if (want.current === null || busy.current) return;
    if (want.current === tvRef.current) { want.current = null; return; }
    flip(want.current);
  };

  useEffect(() => {
    if (!auto) return;
    let was: boolean | null = null, raf = 0;
    const check = () => {
      raf = 0;
      const el = document.querySelector(auto);
      if (!el) return;
      const r = el.getBoundingClientRect(), H = window.innerHeight;
      const inside = r.top < H * AUTO_IN.top && r.bottom > H * AUTO_IN.bottom;
      if (inside !== was) { was = inside; want.current = !inside; }
      settle();
    };
    const on = () => { if (!raf && !inRowNow()) raf = requestAnimationFrame(check); };
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    // the set comes up after load: try again then, in case the page was opened at the gallery
    const mo = new MutationObserver(on);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tv-done'] });
    on();
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); mo.disconnect(); cancelAnimationFrame(raf); };
    // once: flip and settle work through refs, so the first render's are good for good
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto]);

  // apply: in place of switching the set, what happens at the glitch's turn (/exp/cd-9's 'aha' x-ray,
  // Cd9Aha), the set staying as it is; false if the glitch can't play now
  // light (/exp/cd-12, 2026-12-15, the user): the short one in the page's white, not black, where the page is
  // white: the same lines, their tones turned over
  const flip = (target?: boolean, apply?: () => void, short = false, light = false, soft = false) => {
    /* (/exp/cd-13, 2026-12-21, the user: the TV's on/off glitch too strong and too long, its sound too much) the switch
       itself (by hand or auto, not another's glitch through it) the short one, ~0.3s, and a channel change's sound (chan) */
    /* (then, 2026-12-21, the user: the 'aha' click's glitch (soft) subtler and shorter, its sound the switch's) the same
       short one, and the switch's channel-change blip with it */
    const chan = !apply || soft;
    if (chan) short = true;
    const dur = chan ? CHAN : short ? SHORT : DUR, turn = chan ? CHAN_FLIP : short ? SHORT_FLIP : FLIP;
    if (busy.current) return false;
    const root = document.documentElement;
    if (!('tvDone' in root.dataset)) return false;
    const keepIt = !apply && target === undefined && beyond(); // by hand, past the hero
    const to = apply ? tvRef.current : keepIt ? !('tvKeep' in root.dataset) : target ?? !tvRef.current;
    if (target === undefined && !apply) want.current = null; // by hand: the auto switch waits for its next edge
    const set = apply ?? (keepIt ? () => { root.toggleAttribute('data-tv-keep', to); if (to) { delete root.dataset.tvOff; tvRef.current = true; } setTv(shown()); } : () => {
      if (to) delete root.dataset.tvOff;
      else root.dataset.tvOff = '';
      tvRef.current = to;
      setTv(to);
    });
    // its sound: the set's hiss drops and comes back after, as switching on (it stays on)
    window.dispatchEvent(new CustomEvent('cd5-switch', { detail: { tv: apply ? true : to, ms: dur, short, soft, chan } }));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { set(); return true; }

    busy.current = true;
    const c = cv.current!;
    const W = (c.width = Math.ceil(window.innerWidth / RES));
    const H = (c.height = Math.ceil(window.innerHeight / RES));
    const x = c.getContext('2d')!;
    const img = x.createImageData(W, H);
    const px = new Uint32Array(img.data.buffer);
    c.style.display = 'block';
    const t0 = performance.now();
    let flipped = false, last = -1, clock = 0, before = t0;

    const grey = (v: number) => 0xff000000 | (v << 16) | (v << 8) | v;
    /* lines: bands of a few rows, each band covering (cover: the share of bands drawn) or not; a band
       black with a faint noise, or lit (light: the share lit) along a stretch torn across it, each row of
       the stretch shifted a little from the next, its tone uneven, with drop-outs */
    const lines = (cover: number, light: number) => {
      px.fill(0);
      let y = 0;
      while (y < H) {
        // while it tears in or out, a single row each, torn across part of the window: hairlines over
        // the page, never a solid band (the user, 2026-12-04)
        if (cover < 1) {
          if (Math.random() < cover) {
            const s0 = Math.random() < 0.5 ? 0 : (Math.random() * W * 0.7) | 0;
            const e0 = Math.min(W, s0 + ((W * (0.3 + Math.random() * 0.9)) | 0));
            const lit = Math.random() < light;
            const tone = 170 + Math.random() * 80;
            for (let i = s0, o = y * W; i < e0; i++) {
              px[o + i] = lit && Math.random() > 0.05 ? grey(Math.min(255, (tone + (Math.random() - 0.5) * 40) | 0)) : grey(6 + ((Math.random() * 14) | 0));
            }
          }
          y += 1 + (Math.random() < 0.5 ? 1 : 0);
          continue;
        }
        const rows = 1 + ((Math.random() ** 1.5 * 10) | 0);
        {
          const lit = Math.random() < light;
          const s0 = (Math.random() * W * 1.2 - W * 0.2) | 0;
          const len = (W * (0.1 + Math.random() * 0.9)) | 0;
          const tone = Math.random() < 0.65 ? 200 + Math.random() * 50 : 80 + Math.random() * 90;
          for (let r = y; r < Math.min(H, y + rows); r++) {
            const o = r * W;
            for (let i = 0; i < W; i++) px[o + i] = grey(6 + ((Math.random() * 14) | 0));
            // a lit row: the stretch, torn sideways row to row; some rows of a lit band left dark
            if (!lit || Math.random() < 0.25) continue;
            const s1 = Math.max(0, s0 + (((Math.random() - 0.5) * 24) | 0));
            const e1 = Math.min(W, s1 + len + (((Math.random() - 0.5) * 40) | 0));
            const rowTone = tone * (0.75 + Math.random() * 0.25);
            for (let i = s1; i < e1; i++) {
              if (Math.random() < 0.04) continue; // a drop-out
              px[o + i] = grey(Math.min(255, (rowTone + (Math.random() - 0.5) * 40) | 0));
            }
          }
        }
        y += rows;
      }
    };
    // dark static: specks, each smeared a few pixels sideways, a few rows brighter
    const noise = () => {
      for (let r = 0; r < H; r++) {
        const bright = Math.random() < 0.05 ? 1.7 : 1;
        const o = r * W;
        let i = 0;
        while (i < W) {
          const run = 1 + ((Math.random() * 4) | 0);
          const v = Math.random() < 0.2 * bright ? Math.min(255, (Math.random() ** 2 * 240 * bright) | 0) : 4 + ((Math.random() * 16) | 0);
          for (let k = 0; k < run && i < W; k++, i++) px[o + i] = grey(v);
        }
      }
    };

    const tick = (now: number) => {
      // the short one on its own clock, no frame more than 45ms of it: a slow frame can't step over its cover
      clock += Math.min(45, Math.max(0, now - before)); before = now;
      const t = (short ? clock : now - t0) / dur;
      if (t >= 1) {
        // a slow frame can step right over the turn: the change still happens (2026-12-12)
        if (!flipped) { flipped = true; set(); }
        c.style.display = 'none';
        busy.current = false;
        settle(); // a change the auto switch asked for meanwhile
        return;
      }
      requestAnimationFrame(tick);
      if (!flipped && t >= turn) { flipped = true; set(); }
      if (chan) {
        const k = t < 0.1 ? t / 0.1 : t > 0.88 ? (1 - t) / 0.12 : 1;
        const cover = t > 0.3 && t < 0.52 ? 1 : 0.55 * k;
        lines(cover, cover >= 1 ? (soft ? 0.12 : 0.22) : 0.1);
        if (light) for (let i = 0; i < px.length; i++) if (px[i]) px[i] = 0xff000000 | (~px[i] & 0xffffff);
        x.putImageData(img, 0, 0);
        return;
      }
      if (short) {
        const k = t < 0.35 ? t / 0.35 : t < 0.55 ? 1 : (1 - t) / 0.45;
        lines(k >= 1 ? 1 : k * 0.75, k >= 1 ? 0.3 : 0.15);
        if (light) for (let i = 0; i < px.length; i++) if (px[i]) px[i] = 0xff000000 | (~px[i] & 0xffffff);
        x.putImageData(img, 0, 0);
        return;
      }
      // every frame, so a 25ms spike is never skipped; the loudest step since the last frame drawn
      const ms = now - t0, i1 = Math.min(LEVEL.length - 1, Math.floor(ms / STEP));
      let lv = LEVEL[i1];
      for (let i = last + 1; i < i1; i++) lv = Math.max(lv, LEVEL[i]);
      last = i1;
      if (lv >= 0.9 || (lv >= 0.65 && ms >= STATIC[0] && ms < STATIC[1])) noise();
      else if (lv >= 0.65) lines(1, 0.25 + Math.random() * 0.2);
      else if (lv >= 0.2) lines(Math.min(0.9, (lv - 0.2) * 1.8), 0.12);
      else px.fill(0);
      x.putImageData(img, 0, 0);
    };
    requestAnimationFrame(tick);
    return true;
  };

  // the glitch for something else (/exp/cd-9: Cd9Aha's ahaGlitch): detail.apply at its turn; detail.played
  // set when it will play, so the caller can do it at once otherwise
  useEffect(() => {
    const on = (ev: Event) => {
      const d = (ev as CustomEvent<{ apply: () => void; played: boolean; short?: boolean; light?: boolean; soft?: boolean }>).detail;
      d.played = flip(undefined, d.apply, d.short, d.light, d.soft);
    };
    window.addEventListener('cd9-glitch', on);
    return () => window.removeEventListener('cd9-glitch', on);
    // flip works through refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <canvas ref={cv} className="tv-glitch" aria-hidden="true" />
      <button type="button" className="tv-switch" aria-label="TV" title={tv ? 'TV on' : 'TV off'} aria-pressed={tv} onClick={() => flip()}>
        {/* the set's power button (/exp/cd-9, 2026-12-12, the user's picture): in while the set is on (cd5.css) */}
        <span className="tv-switch-cap">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.2v7.2M7.6 7.1a6.6 6.6 0 1 0 8.8 0" /></svg>
        </span>
      </button>
    </>
  );
}
