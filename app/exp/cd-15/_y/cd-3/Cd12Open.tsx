'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { ahaGlitch } from './Cd9Aha';
import { startStatic } from './cd9-static';
import './cd12-open.css';

/* The 'aha' at the film's end (2026-12-15, the user): the film doesn't loop by itself. At its last frame (the
   MacBook Air side on, flat on his hand) the set glitches (Cd5Switch's short glitch, 'cd9-glitch') and at its
   turn the frame is x-rayed as the process's 'aha' (Cd9Aha): black and white and dark, the static over it, a
   vignette round the laptop, and the laptop alone lit: a red and blue split flashing off it, a scan crossing it
   that leaves it in its colour, a sheen down its length, its glow breathing, the whole frame pushing in on it
   (cd12-open.css). Its sound: a hit, a whoosh with the scan, a shine with the sheen (aha-hit.mp3, from the sfx
   library). The caption "We call this the 'aha' moment." It holds HOLD ms, glitches back, and the film plays
   from its start: round and round. 2026-12-15, the user (the first cut was poor, too short): the laptop is a
   cutout of the last frame (a smooth outline read off its edges; cleaned, doubled, sharpened, its colour made the
   aluminium's; local only, as the film), placed by LAP. */
const HOLD = 7000; // (2026-12-15, the user: held longer, 4.6s then 7s)
// the cutout's box in the frame, % of the film's width and height
const LAP = { left: 19.948, top: 51.204, width: 49.896, height: 14.259 };
const HIT = '/assets/cd12/aha-hit.mp3';
/* the cheer (2026-12-16, the user: a cheer from the film itself as he takes the MacBook out; then, the applause going
   on till the visitor scrolls away; the film's sound not cut at the stop): the crowd's applause after the reveal, 0:43.0
   to 0:48.7 of the keynote film (the steadiest, broadest stretch: applause; before 0:42.75 a word of his crept in, the
   user heard it), made a seamless 4.7s loop (its
   end crossfaded into its start, cheer.m4a), played by Web Audio (gapless, as an <audio> loop isn't). It comes in as the
   MacBook comes out of the envelope (CHEER_AT, the clip's time), runs over the stop and the zoom, settles a little lower
   (CHEER_REST) once the note has come, and goes on till the block is gone, then fades. Heard as the film is: the
   page's sound on, after the visitor's first click or key. The film's own sound, playing on unseen under the stopped
   frame's still, eased out over TAIL ms from the stop */
/* the shutter (2026-12-16, the user: a modern iPhone camera's click, smooth and subtle, as the big box goes to the small
   one; then: not heard under the rest, and too short for the box's whole closing): one sound the zoom's length, a
   whoosh building through it (the sfx library's cinematic-whoosh-reverse-4, the 1.25s up to its peak) into the
   click as the box lands (BigSoundBank's 'iPhone - Camera', #0448, Joseph Sardin, CC0: its first shot, its harsh
   top and rumble taken off), the click the loudest (zoom-shutter.m4a, its peak at -0.3dBFS); started with the zoom.
   Then (the user: the camera burst opening a reel, its voice leaking in: recreated, louder) the click a burst, the
   first three frames of BigSoundBank's 'SLR camera in burst mode #2' (#2391, a Canon EOS in burst, CC0), 0.47s,
   compressed and over a quieter whoosh (7dB under it): then the user kept the iPhone's click on the plain page, the
   burst at ?shutter=reel (below). The applause ducked to a third round the click (cheerTick) */
/* (2026-12-17, the user: the shutter's sound off, and the box's blink with it, for now; the whoosh kept, a little louder)
   the whoosh alone (zoom-whoosh.m4a: the same 1.25s of cinematic-whoosh-reverse-4, 3dB up, eased out over 0.3s where
   the click was); the click's forms still at ?shutter=iphone|reel|single, the blink with them */
/* (2026-12-18, the user: more under the zoom, a breeze and a whoosh together as the box goes; then two breezes and
   a pop heard, so: one swell, and a paper snap and a finger snap at the end) zoom-glide.m4a, 1.9s from the zoom's
   start (scripts/bake-cd12-zoom-sound.py): the sfx library's breeze, shoooo and low air laid peak on peak and given one
   one shape, its loudness the zoom's own speed (2026-12-19: its top at 0.775s, out as it stops); at 1.25s, as the box lands, the
   user's own swoosh (2026-12-19, in place of the paper and finger snaps; makoto-ae-swoosh-1), its peak on the landing,
   the loudest thing in it (-10dBFS); then the pencil with the arrow's line and two flicks with its head. The whoosh alone at ?shutter=whoosh */
/* (/exp/cd-13, 2026-12-21, the user: the whoosh too much, the zoom a little faster, the sound in step) zoom-glide-13.m4a
   (scripts/bake-cd13-zoom-sound.py): the same sound for a 1.0s zoom, the air ~6dB and the swoosh ~7dB quieter, the
   swoosh's peak where the move is seen to stop (93%) */
const SHUTTER = '/assets/cd12/zoom-glide-13.m4a', SHUTTER_VOL = 1;
/* (the user: then the box shut to nothing and open again with the click, quick, a shutter's blink; the click quicker)
   the click sped up 1.7x (its pitch kept), at CLICK_AT in the sound; the box's blink (data-snap, cd12-open.css, 0.25s)
   started so it is shut on it */
const CLICK_AT = 1253, SNAP_SHUT = 110;
const CHEER = '/assets/cd12/cheer.m4a', CHEER_AT = 7.4, CHEER_VOL = 0.55, CHEER_REST = 0.6, FILM_OUT = 8.05, TAIL = 350, CHEER_IN = 4500; // (CHEER_IN: 2026-12-17, the user: the applause came in too suddenly; faded in over 3s, then a little more, 4.5s) // (CHEER_VOL: 2026-12-16, the user: the applause too much, turned down)

/* The 'aha' as a note (2026-12-16, the user, the glitch's 'aha' not liked; the default now, the glitch's at
   ?open=glitch): no glitch, all smooth. The film, at its own size (no drift), stops at STOP, the frame where
   Steve Jobs, small on the stage, holds the laptop and the screen behind him shows it in his hand. Over 1.4s the
   frame goes black and white and faded but for a box round Steve (2026-12-16, the user: a '+' at each corner, thin
   lines joining them), drawn over the film's last 1.6s, the film still playing (PRE), traced as one stroke; the colour only inside it. Zooming,
   the box closes in to the laptop in his hand, the colour with it (BOX0 to BOX). A red arrow draws from under the note to it, the note "We call that the 'aha' moment"
   comes up word by word as the frame zooms in on him (0.5s after the stop: not held as a still), the picture
   dimming a touch under it; it rests there, the note kept up. The box, the arrow and the note are drawn on the screen over the
   film (track(), each frame, where the laptop is now), so they stay thin and small through the zoom. (2026-12-16, the user, a video on film's 'gate weave') Stopped, the frame
   is never quite still: it weaves as a film frame in a projector's gate, After Effects' wiggle(12, 2) on its
   position (2px at 1080), and flickers, wiggle(14, .2) on its exposure (in stops); WEAVE. On a tall screen, where the
   film's cover would leave him off its left, the frame first pans him into view. Scrolled away and back
   (2026-12-16, the user), it all starts again: the film from its start. */
const STOP = 264.5 / (30000 / 1001); // frame 264 of the clip (0:30.8 of the keynote film), the envelope still flying on the screen
const ON = { x: 355 / 1920, y: 832 / 1080, h: 0.3 }; // his middle, and his height, in fractions of the frame
const PRE = 1.6, ZOOM_AT = 200, ZOOM_MS = 1000, /* (cd-13, 2026-12-21: 1.25s to 1.0s) */ NOTE_AT = ZOOM_AT + ZOOM_MS; // the box drawn faint over the film's last 1.6s; the blackout at the stop; the zoom after it, the box closing in with it; the arrow and the note once it has landed (2026-12-16, the user)
const WEAVE = { f: 12, px: 2, ef: 14, stops: 0.2, from: 1000 }; // the flicker from when the grey has settled
/* the box, in the 1920x1080 frame's px (2026-12-16, the user): drawn round Steve on the stage PRE s before the stop,
   the film still playing; held there; zooming, it closes in to the laptop in his hand, the colour with it */
/* (2026-12-17, the user: the small box over the envelope too, and so the big one a little bigger) the laptop and the
   envelope under his other hand (x 373-438, y 820-858) both inside it */
const BOX0 = { x0: 262, y0: 652, x1: 462, y1: 1002 }, BOX = { x0: 322, y0: 754, x1: 446, y1: 866 };
const ARROW = { w: 74, h: 54, head: 9 };
/* the mouse's drift in the note's form (2026-12-16, the user missed it: it had gone with the start's 8% zoom): 5% bigger
   than the screen, moved at most 1.6% toward the pointer (cd12-open.css has the same for the film and the drawn layer) */
const DRIFT = { scale: 1.05, move: 0.016 }; // the arrow's tail from its tip, and its head's strokes, in screen px
/* an easing from a speed: rising as (u/a)^1.5 to its top at a, then easing off to nothing at 1 along half a cosine
   (soft: its slowing itself gentle at both ends);
   summed (a table of 256) and scaled to end at 1 */
function whoop(a: number) {
  const N = 256, acc = new Float64Array(N + 1);
  for (let i = 1; i <= N; i++) {
    const u = (i - 0.5) / N, v = u <= a ? (u / a) ** 1.5 : 0.5 + 0.5 * Math.cos((Math.PI * (u - a)) / (1 - a));
    acc[i] = acc[i - 1] + v;
  }
  for (let i = 0; i <= N; i++) acc[i] /= acc[N];
  return (u: number) => { if (u <= 0) return 0; if (u >= 1) return 1; const x = u * N, i = Math.floor(x); return acc[i] + (acc[i + 1] - acc[i]) * (x - i); };
}
/* van Wijk and Nuij's zoom and pan between two views (middle ux, uy and width w, the same units): the path seen as
   at an even speed; as d3-interpolate's interpolateZoom, rho √2. Returns t (0..1) to [ux, uy, w] */
function zoomPath(ux0: number, uy0: number, w0: number, ux1: number, uy1: number, w1: number, rho = Math.SQRT2) {
  const r2 = rho * rho, r4 = r2 * r2, dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy;
  if (d2 < 1e-12) { const S = Math.log(w1 / w0) / rho; return (t: number) => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)]; }
  const d1 = Math.sqrt(d2);
  const b0 = (w1 * w1 - w0 * w0 + r4 * d2) / (2 * w0 * r2 * d1), b1 = (w1 * w1 - w0 * w0 - r4 * d2) / (2 * w1 * r2 * d1);
  const q0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), q1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), S = (q1 - q0) / rho;
  return (t: number) => {
    const s = t * S, c0 = Math.cosh(q0), u = (w0 / (r2 * d1)) * (c0 * Math.tanh(rho * s + q0) - Math.sinh(q0));
    return [ux0 + u * dx, uy0 + u * dy, (w0 * c0) / Math.cosh(rho * s + q0)];
  };
}
// a CSS cubic-bezier(x1, y1, x2, y2) as a function of 0..1 (x solved by Newton's method, then bisection)
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const f = (a: number, b: number, t: number) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  const df = (a: number, b: number, t: number) => 3 * a * (1 - t) * (1 - t) + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
  return (u: number) => {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    let t = u;
    for (let i = 0; i < 6; i++) { const d = df(x1, x2, t); if (Math.abs(d) < 1e-6) break; t -= (f(x1, x2, t) - u) / d; }
    if (t < 0 || t > 1 || Math.abs(f(x1, x2, t) - u) > 1e-4) { let lo = 0, hi = 1; t = u; for (let i = 0; i < 30; i++) { if (f(x1, x2, t) < u) lo = t; else hi = t; t = (lo + hi) / 2; } }
    return f(y1, y2, t);
  };
}
// smooth noise in -1..1, as AE's wiggle: a random value every 1/f s, eased between (k: which of a few)
const rnd = (i: number, k: number) => { const t = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (t - Math.floor(t)) * 2 - 1; };
const wig = (t: number, f: number, k: number) => { const x = t * f, i = Math.floor(x), u = x - i, e = u * u * (3 - 2 * u); return rnd(i, k) + (rnd(i + 1, k) - rnd(i, k)) * e; };

/* /exp/cd-12 (2026-12-15, the user): the page opens on the film, the whole screen: Steve Jobs unveiling the
   first MacBook Air. The set's switching on plays over it (Cd5Page, Cd5Tv); as the picture comes up
   (html[data-tv-up]) it starts, muted, and loops. Its line, a caption on it. With a mouse it sits a little
   bigger than the screen and drifts toward the pointer (cd-11's film's, Cd11Watch). It is the first block
   of the page's stage (Cd3Stage), the clients coming in over the next scroll; it stops while it is gone.
   The file itself is local only (public/assets/cd5/local, git-ignored: Apple's footage, not ours to ship):
   where it is missing, the still. Reduced motion: the still, no film, no drift.
   Its sound (2026-12-15, the user): heard when the page's sound is on (Cd5Sound's button) and the browser lets
   it, after the visitor's first click or key; till then it plays muted. While it is heard, 'cd11-watch' (true)
   so the set's own sound makes way (Cd5Sound), and back (false) when it stops or goes quiet. */

export default function Cd12Open({ src, webm, still, cut, stop, line, aha, note, label }: { src: string; webm?: string; still: string; cut: string; stop: string; line: ReactNode; aha: ReactNode; note: string; label: string }) {
  const sec = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const noise = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = sec.current!, f = box.current!, v = film.current!, html = document.documentElement;
    const glitchy = new URLSearchParams(location.search).get('open') === 'glitch';
    el.dataset.mode = glitchy ? 'glitch' : 'note';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let raf = 0, mx = 0, my = 0, sx = 0, sy = 0, up = html.hasAttribute('data-tv-up'), near = true, heard = false;
    /* (/exp/cd-13, 2026-12-21, the user) once the set is on, the film held on its first frame, "Click to play" in the
       middle and Skip hidden, till the visitor clicks: that click plays it, and turns the page's sound on with it */
    let waiting = !glitchy;
    if (waiting) { el.dataset.wait = ''; html.dataset.cd12Wait = ''; } // (html's: the page's backtrack held till then, Cd5Sound)
    let phase: 'play' | 'aha' | 'pre' | 'held' = 'play', hold = 0, quiet: (() => void) | null = null;
    const timers: number[] = [];
    const hit = new Audio(HIT); hit.preload = 'auto'; hit.volume = 0.9;
    /* the shutter's other forms, to compare (2026-12-16, the user: the plain page keeps the iPhone click; ?shutter=reel
       the reel's camera burst recreated clean, its own cut having a voice in it): ?shutter=reel the CC0 SLR burst's
       first three frames (zoom-shutter-burst.m4a), ?shutter=single its first frame alone (zoom-shutter-single.m4a) */
    const shutterQ = new URLSearchParams(location.search).get('shutter');
    const shot = new Audio(shutterQ === 'reel' ? '/assets/cd12/zoom-shutter-burst.m4a' : shutterQ === 'single' ? '/assets/cd12/zoom-shutter-single.m4a' : shutterQ === 'iphone' ? '/assets/cd12/zoom-shutter-iphone.m4a' : shutterQ === 'whoosh' ? '/assets/cd12/zoom-whoosh.m4a' : SHUTTER); shot.preload = 'auto'; shot.volume = SHUTTER_VOL;
    const clicks = !!shutterQ && shutterQ !== 'whoosh'; // a click in the sound: the box blinks with it, and the applause makes way
    let cheered = false, tailAt = 0, restAt = 0, clickAt = 0, landAt = 0;
    // the cheer's player: fetched now, decoded and started once the browser lets sound (a context made before the
    // visitor's first click would sit suspended)
    const cheerBytes = fetch(CHEER).then((r) => r.arrayBuffer()).catch(() => null);
    /* (2026-12-19, the user: the zoom's sound still out of step) the zoom's sound through Web Audio, not the <audio>
       element: that one starts when the browser gets to it (often 50-150ms late, never the same twice). Decoded with the
       cheer, scheduled to the sample, and the zoom timed from when it is heard (the output's latency in): zbuf */
    const zoomBytes = shutterQ ? null : fetch(SHUTTER).then((r) => r.arrayBuffer()).catch(() => null);
    let zbuf: AudioBuffer | null = null, zdecoding = false, zsrc: AudioBufferSourceNode | null = null;
    let actx: AudioContext | null = null, cbuf: AudioBuffer | null = null, csrc: AudioBufferSourceNode | null = null, cgain: GainNode | null = null;
    let cheerOn = false, cheerLevel = -1, decoding = false, cheerT0 = 0;
    const cheerStart = () => {
      if (csrc || !actx || !cbuf) return;
      cgain = actx.createGain(); cgain.gain.value = 0; cgain.connect(actx.destination);
      csrc = actx.createBufferSource(); csrc.buffer = cbuf; csrc.loop = true; csrc.loopStart = 0.03; csrc.loopEnd = cbuf.duration - 0.03;
      csrc.connect(cgain); csrc.start(); cheerLevel = -1; cheerT0 = performance.now();
    };
    const cheerStop = () => {
      cheerOn = false;
      if (csrc && cgain && actx) { const s0 = csrc; cgain.gain.setTargetAtTime(0, actx.currentTime, 0.12); window.setTimeout(() => { try { s0.stop(); } catch {} }, 700); }
      csrc = null; cgain = null; cheerLevel = -1;
    };
    // each frame: started when it can be, its level (the sound's button, the block's fade, settled after the note)
    const cheerTick = (op: number, heardNow: boolean) => {
      // (made and decoded as soon as sound is let, ahead of its cue, so it starts on it)
      /* (cd-13, 2026-12-21, the user: the sound out of step) made once the visitor has interacted, sound on or not, so the
         zoom's sound is decoded before the stop; it had been made only with the sound on, and the sound turned on late
         fell back to the <audio> element, started 50-150ms late */
      if (!actx && (heardNow || active())) { try { actx = new AudioContext(); } catch { return; } }
      if (actx && !cbuf && !decoding) { decoding = true; cheerBytes.then((b) => (b && actx ? actx.decodeAudioData(b) : null)).then((d) => { cbuf = d; }).catch(() => {}); }
      if (actx && zoomBytes && !zbuf && !zdecoding) { zdecoding = true; zoomBytes.then((b) => (b && actx ? actx.decodeAudioData(b) : null)).then((d) => { zbuf = d; }).catch(() => {}); }
      if (!cheerOn) return;
      if (actx && actx.state === 'suspended' && heardNow) actx.resume().catch(() => {});
      if (!csrc) cheerStart();
      if (!cgain || !actx) return;
      // (ducked to a third round the shutter's click, so it is heard)
      /* (2026-12-19, the user: where is the swoosh?) the applause, the same broad rush as the user's swoosh, hid it: it
         dips to a quarter round the box's landing (landAt), quickly, the swoosh's gathering to its tail, then back */
      const nowT = performance.now(), landing = landAt && nowT > landAt - 450 && nowT < landAt + 350;
      const duck = clickAt && nowT > clickAt - 200 && nowT < clickAt + 500 ? 0.33 : landing ? 0.25 : 1;
      const u = Math.min(1, (nowT - cheerT0) / CHEER_IN), fadeIn = u * u; // (slow at first, as a crowd joins in)
      const lv = heardNow ? CHEER_VOL * op * duck * fadeIn * (restAt && nowT > restAt ? CHEER_REST : 1) : 0;
      if (Math.abs(lv - cheerLevel) > 0.01) { cheerLevel = lv; cgain.gain.setTargetAtTime(lv, actx.currentTime, landAt && Math.abs(nowT - landAt) < 900 ? 0.07 : lv > 0 ? 0.25 : 0.12); }
    };
    const soundOn = () => !!document.querySelector('.tv-sound-btn[aria-pressed="true"]'); // (cd-13, 2026-12-21, the user: heard with the TV off too)
    const active = () => (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? false;
    // playing while the picture is up and the block is there (Cd3Stage hides it once it has gone)
    const want = () => {
      const on = up && near && el.style.visibility !== 'hidden' && !document.hidden;
      const out = !near || el.style.visibility === 'hidden';
      if (out !== gone) { gone = out; if (gone && !glitchy && (phase === 'held' || v.currentTime > 0.5)) reset(); }
      // (the page's hiss kept out while the opening is on screen, Cd5Sound: html[data-cd12-open])
      if (!glitchy && out === 'cd12Open' in html.dataset) { if (out) delete html.dataset.cd12Open; else html.dataset.cd12Open = ''; }
      v.muted = !(soundOn() && active());
      const op = Math.min(1, Math.max(0, parseFloat(el.style.opacity || '1'))); // (fading with the film as the clients come)
      /* the film's sound eased out before the stop (2026-12-16, the user heard 'see it' with the shutter: his voice
         rises from 8.2s, its loudest at 8.8-9.0s, on the stop; eased out after the stop, it was heard): from FILM_OUT
         over TAIL ms, by the film's own time, the applause (in from 7.4s) carrying on over it; stopped, then paused */
      const tail = glitchy ? 1 : Math.max(0, Math.min(1, 1 - (v.currentTime - FILM_OUT) / (TAIL / 1000)));
      v.volume = op * (phase === 'play' && v.currentTime < 1 ? 1 : tail);
      if (tailAt && !v.paused) v.pause();
      cheerTick(op, on && soundOn() && active());
      if (on && !waiting && v.paused && phase === 'play' && !v.ended) v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
      else if (!on && !v.paused) v.pause();
      // heard: only while the film's sound really is (playing, not muted, not yet eased out at the stop): once it is out, the page's sound back (2026-12-16)
      const now = on && !v.muted && (glitchy || (!v.paused && v.volume > 0.01));
      if (now !== heard) { heard = now; window.dispatchEvent(new CustomEvent('cd11-watch', { detail: now })); }
    };
    // through the set's glitch (at once if it can't play now)
    const glitch = (apply: () => void) => {
      const d = { apply, played: false, short: true };
      window.dispatchEvent(new CustomEvent('cd9-glitch', { detail: d }));
      if (!d.played) apply();
    };
    const enter = () => {
      phase = 'aha';
      // on its very last frame, the one the cutout is of (a slow machine may have stopped a few frames short)
      if (v.duration) v.currentTime = v.duration;
      el.dataset.aha = '';
      quiet = noise.current ? startStatic(noise.current, el, { loud: true }) : null;
      if (soundOn() && active() && near) { hit.currentTime = 0; hit.play().catch(() => {}); }
      hold = window.setTimeout(() => glitch(leave), HOLD);
    };
    const leave = () => {
      delete el.dataset.aha; delete el.dataset.jolt;
      quiet?.(); quiet = null;
      phase = 'play';
      v.currentTime = 0;
      want();
    };
    const ended = () => { if (phase === 'play' && glitchy) glitch(enter); };
    /* the note's, every frame while held (track): the frame's pan (a tall screen) and zoom, eased here, not by CSS,
       so the box, the arrow and the note can be drawn on the screen over it (thin, small, the same size zoomed or
       not: drawn on the film, the zoom had blown them up), each frame where the laptop is now; the weave with them */
    const fr = f.querySelector<HTMLElement>('.cd12-open-frame')!, inner = f.querySelector<HTMLElement>('.cd12-open-in')!;
    const over = el.querySelector<HTMLElement>('.cd12-open-over')!, boxEl = el.querySelector<HTMLElement>('.cd12-open-box')!;
    const noteEl = el.querySelector<HTMLElement>('.cd12-open-note')!;
    // (cd-13) the note measured again whenever its size changes (fonts in, the line under it laid out)
    const noteRO = new ResizeObserver(() => { nw = 0; });
    noteRO.observe(el.querySelector<HTMLElement>('.cd12-open-note')!);
    const [shaft, headA, headB] = Array.from(el.querySelectorAll<SVGPathElement>('.cd12-open-arrow path'));
    let G = { W: 0, H: 0, Fw: 0, Fh: 0, hx: 0, tx: 0, ty: 0, S: 1 }, preAt = 0, heldAt = 0, zoomAt = 0, nw = 0, nh = 0, narrow = false;
    const hue = el.querySelector<HTMLElement>('.cd12-open-hue')!, flick = el.querySelector<HTMLElement>('.cd12-open-flick')!;
    const last = new Map<string, string>();
    const set = (e: HTMLElement, k: 'transform' | 'clipPath' | 'cssText', val: string) => {
      const key = e.className + k;
      if (last.get(key) !== val) { last.set(key, val); e.style[k] = val; }
    };
    const place = () => {
      const W = inner.clientWidth, H = inner.clientHeight, Fw = fr.offsetWidth, Fh = (Fw * 9) / 16;
      const room = (S: number) => [Math.max(0, (S * Fw - W) / 2), Math.max(0, (S * Fh - H) / 2)];
      // held: him at least a fifth in from the left, the frame still covering the screen
      const [rx] = room(1), at = W / 2 + (ON.x - 0.5) * Fw;
      const hx = Math.min(rx, Math.max(0, 0.22 * W - at));
      // zoomed: him two thirds of the screen's height, a little left of its middle
      const S = Math.min(2.6, Math.max(1.6, (0.66 * H) / (ON.h * Fh)));
      const [zx, zy] = room(S);
      const tx = Math.min(zx, Math.max(-zx, 0.44 * W - W / 2 - S * (ON.x - 0.5) * Fw));
      const ty = Math.min(zy, Math.max(-zy, 0.52 * H - H / 2 - S * (ON.y - 0.5) * Fh));
      G = { W, H, Fw, Fh, hx, tx, ty, S };
      // the note's width; its size measured once it shows (track), not each frame (a read each frame made the
      // browser lay out each frame)
      el.style.setProperty('--note-w', `${Math.max(170, Math.min(560, W - 32))}px`);
      nw = 0;
    };
    /* the camera's easing (2026-12-16, the user, after a few: 'starts slow, gets faster toward the end, then stops
       right: whoooop'; then 'no need to brake super hard'): its speed built up through the first two thirds of the
       time (as u squared), at its fastest late, then eased off to nothing over the last third, softly, no
       overshoot (whoop). A
       cubic-bezier can't put the top speed that late and brake that short: whoop() is the speed itself, summed.
       The order: the box drawn faint over the film's last 1.6s; at the stop the blackout (0.8s, the box coming up
       full); then the zoom; once it has landed, the arrow, then the note */
    const ease = whoop(0.62), panEase = bezier(0.2, 0, 0, 1);
    const track = (now: number) => {
      const { W, H, Fw, Fh, hx, tx, ty, S } = G, t = now / 1000, still = phase === 'held';
      // (the pan, a tall screen's, from the box's drawing, so he is there for it; the zoom once stopped)
      const p = panEase((now - preAt) / 1000), z = zoomAt ? ease((now - zoomAt) / ZOOM_MS) : 0;
      /* the zoom (2026-12-16, the user: research the easing, correct it): the camera's path van Wijk and Nuij's
         ('Smooth and efficient zooming and panning', InfoVis 2003; d3.interpolateZoom's, flyTo's), its pan and zoom
         solved together for a speed seen as even (the picture's flow on the screen), rho √2; the time along it
         eased (ease), as d3 and Mapbox do, for its start and end (the path alone starts and stops at once). The
         view: its middle and width in the film's 1920x1080 px; from the held view (panned) to the zoomed one */
      const fk = Fw / 1920, ox0 = hx * p;
      const [cx, cy, vw] = zoomPath(960 - ox0 / fk, 540, W / fk, 960 - tx / (S * fk), 540 - ty / (S * fk), W / (S * fk))(z);
      const sc = W / (vw * fk), ox = (960 - cx) * sc * fk, oy = (540 - cy) * sc * fk;
      // (each written only when it changes: a write each frame, of the same, is work for nothing)
      set(fr, 'transform', `translate(${ox.toFixed(2)}px, ${oy.toFixed(2)}px) scale(${sc.toFixed(4)})`);
      // the zoom on its own layer while it moves (so it is only scaled, not redrawn); off when it lands, redrawn sharp once
      // (cd-13, 2026-12-21, the user: the zoom laggy) its layer made when it is held, 0.2s before it moves, not on its first frame
      const moving = zoomAt > 0 && z < 1;
      if (moving !== 'zooming' in el.dataset) { if (moving) el.dataset.zooming = ''; else delete el.dataset.zooming; }
      // the weave: the film's frame off by a pixel or two (and what is drawn over it, so the box keeps to the laptop)
      const k = still ? (WEAVE.px * Fh) / 1080 : 0, gx = wig(t, WEAVE.f, 1) * k, gy = wig(t, WEAVE.f, 2) * k;
      inner.style.transform = `translate(${gx.toFixed(2)}px, ${gy.toFixed(2)}px)`;
      // (what is drawn over it on whole pixels, the weave too: its 1px lines else fall between pixels and fade)
      over.style.transform = `translate(${Math.round(gx)}px, ${Math.round(gy)}px)`;
      if (still && now - heldAt > WEAVE.from) {
        if (!('weave' in el.dataset)) el.dataset.weave = '';
        // the flicker: a black layer over the frame, its opacity each frame (cheap: no picture refiltered), about
        // the ±0.2 stops (0 to 0.18 dark, about its middle)
        flick.style.opacity = (0.09 + 0.09 * wig(t, WEAVE.ef, 3)).toFixed(3);
      }
      /* the box now (2026-12-16, the user: closing in from every corner; then, in sync with the zoom): on the zoom's
         own progress, each corner on the screen straight from where it is round Steve (unzoomed) to where it lands
         round the laptop (zoomed), starting and landing with the zoom. The colour clipped to it, the box taken back
         onto the film */
      const X0 = (x: number) => W / 2 + ox0 + (x / 1920 - 0.5) * Fw, Y0 = (y: number) => H / 2 + (y / 1080 - 0.5) * Fh;
      const X1 = (x: number) => W / 2 + tx + S * (x / 1920 - 0.5) * Fw, Y1 = (y: number) => H / 2 + ty + S * (y / 1080 - 0.5) * Fh;
      const L = (a: number, b: number) => a + (b - a) * z;
      const rx0 = L(X0(BOX0.x0), X1(BOX.x0)), ry0 = L(Y0(BOX0.y0), Y1(BOX.y0)), rx1 = L(X0(BOX0.x1), X1(BOX.x1)), ry1 = L(Y0(BOX0.y1), Y1(BOX.y1));
      const FX = (sx2: number) => ((sx2 - W / 2 - ox) / (sc * Fw) + 0.5) * 100, FY = (sy2: number) => ((sy2 - H / 2 - oy) / (sc * Fh) + 0.5) * 100;
      if (still) set(hue, 'clipPath', `inset(${FY(ry0).toFixed(3)}% ${(100 - FX(rx1)).toFixed(3)}% ${(100 - FY(ry1)).toFixed(3)}% ${FX(rx0).toFixed(3)}%)`);
      const bx = Math.round(rx0), by = Math.round(ry0), bw = Math.round(rx1) - bx, bh = Math.round(ry1) - by;
      set(boxEl, 'cssText', `left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px`);
      if (!still) return; // (before the stop, the box alone)
      /* the note and the arrow. Beside the box: the arrow's tip just off its right side, a little below its middle,
         its tail up and to the right (ARROW, a fixed small size), the note's foot just over the tail, clear of the
         box. Where the screen's edge leaves no room beside it (a phone, zoomed), the note above the box instead and
         the arrow from under the note's end down to the box's side, so the two stay joined. Kept on the screen */
      if (!nw) {
        nw = noteEl.offsetWidth; nh = noteEl.offsetHeight;
        // beside or above, chosen once by where the box ends (zoomed), so the note doesn't jump mid-zoom
        narrow = W / 2 + tx + S * (BOX.x1 / 1920 - 0.5) * Fw + 16 + nw > W - 16;
      }
      let tipX = bx + bw + 9, tipY = by + bh * 0.55, sx0 = tipX + ARROW.w, sy0 = tipY - ARROW.h;
      let nx = Math.max(sx0 - nw * 0.3, bx + bw + 16) + 28, ny = sy0 - 12; // (/exp/cd-13, 2026-12-21, the user: the lines further from the box: 28px more)
      if (narrow) {
        nx = Math.min(Math.max(16, bx), W - 16 - nw); ny = Math.max(nh + 64, by - 16);
        tipY = by + Math.min(bh * 0.4, 46); sx0 = Math.min(W - 14, Math.max(tipX + 24, nx + nw * 0.8)); sy0 = ny + 10;
      }
      nx = Math.max(16, Math.min(nx, W - 16 - nw)); ny = Math.max(nh + 64, ny);
      /* (the mouse's drift, as the film's and the drawn layer's, cd12-open.css: 5% bigger, moved at most 1.6% toward the
         pointer; the note on its own, so carried here) */
      const dk = fine ? DRIFT.scale : 1, ddx = fine ? sx * DRIFT.move * W : 0, ddy = fine ? sy * DRIFT.move * H : 0;
      const qx = W / 2 + dk * (nx - W / 2) + ddx, qy = H / 2 + dk * (ny - H / 2) + ddy;
      // (/exp/cd-13, 2026-12-21, the user: the line under the note ran into the arrow) its foot set by the browser
      // (-100% of its own height), not by a height read once, which missed the second line
      noteEl.style.transform = `translate(${(qx + gx).toFixed(1)}px, ${qy.toFixed(1)}px) translateY(-100%)`;
      // the arrow's line: a hand's curve, down from the tail and round into the tip; its open head, along its end
      const aw = sx0 - tipX, ah = tipY - sy0;
      const c1x = sx0 + 2, c1y = sy0 + ah * 0.62, c2x = tipX + aw * 0.42, c2y = tipY + 3;
      shaft.setAttribute('d', `M ${sx0.toFixed(1)} ${sy0.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${tipX.toFixed(1)} ${tipY.toFixed(1)}`);
      const dx = tipX - c2x, dy = tipY - c2y, dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
      const arm = (a: number) => { const c = Math.cos(a), s2 = Math.sin(a); return [tipX - (ux * c - uy * s2) * ARROW.head, tipY - (ux * s2 + uy * c) * ARROW.head]; };
      const [ax, ay] = arm(0.6), [bx2, by2] = arm(-0.6);
      headA.setAttribute('d', `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${tipX.toFixed(1)} ${tipY.toFixed(1)}`);
      headB.setAttribute('d', `M ${tipX.toFixed(1)} ${tipY.toFixed(1)} L ${bx2.toFixed(1)} ${by2.toFixed(1)}`);
    };
    // the box drawn round him, PRE s before the stop, the film still playing
    const pre = () => {
      phase = 'pre';
      place();
      preAt = performance.now();
      track(preAt);
      el.dataset.pre = '';
    };
    const held = () => {
      phase = 'held';
      tailAt = performance.now(); // (the film not paused here: its sound eased out first, want())
      place();
      heldAt = performance.now();
      restAt = heldAt + ZOOM_AT + ZOOM_MS + 1500; // (the cheer settling lower once the note is up)
      clickAt = clicks ? heldAt + ZOOM_AT + CLICK_AT : 0;
      // the zoom's sound: scheduled (Web Audio) where it can be, the zoom then started when it is heard; else as before
      let lag = 0; // ms the zoom (and all after it) waits so it starts with the sound as heard
      const hear = soundOn() && active() && near;
      // (cd-13) a context still suspended (the tab's sound not yet let through) woken here and used, not skipped
      if (hear && actx && actx.state === 'suspended') actx.resume().catch(() => {});
      if (hear && actx && actx.state !== 'closed' && zbuf) {
        const c = actx, at = c.currentTime + ZOOM_AT / 1000;
        zsrc?.stop(); zsrc = c.createBufferSource(); zsrc.buffer = zbuf;
        const g = c.createGain(); g.gain.value = SHUTTER_VOL; zsrc.connect(g); g.connect(c.destination);
        zsrc.start(at);
        // when the context's time `at` comes out of the speakers, on performance.now()'s clock
        const ts = c.getOutputTimestamp?.();
        const heardAt = ts && ts.performanceTime && ts.contextTime !== undefined
          ? ts.performanceTime + (at - ts.contextTime) * 1000
          : heldAt + ZOOM_AT + ((c.outputLatency || 0) + (c.baseLatency || 0)) * 1000;
        lag = Math.max(0, Math.min(400, heardAt - (heldAt + ZOOM_AT)));
      } else if (hear) { shot.currentTime = 0; timers.push(window.setTimeout(() => { shot.play().catch(() => {}); }, ZOOM_AT)); }
      if (!zoomAt) zoomAt = heldAt + ZOOM_AT + lag;
      landAt = clicks ? 0 : zoomAt + ZOOM_MS;
      restAt += lag;
      if (clicks) timers.push(window.setTimeout(() => { el.dataset.snap = ''; }, ZOOM_AT + CLICK_AT - SNAP_SHUT));
      track(heldAt);
      el.dataset.held = '';
      /* (cd-13, 2026-12-21, the user: the zoom not smooth as the film) the set's bend lightened from the stop on, as in the
         deck's quiet (#tv-barrel-calm: the bend alone, no tear): the whole screen goes through it every frame the zoom
         changes, 60 a second, where the film changed it at its own ~30 */
      html.dataset.cd12Still = '';
      timers.push(window.setTimeout(() => { el.dataset.note = ''; }, NOTE_AT + lag));
      timers.push(window.setTimeout(() => { el.dataset.zoom = ''; }, ZOOM_AT + lag));
    };
    // Skip (2026-12-16, the user): straight to the end, stopped, zoomed, the box on the laptop, the arrow and the note
    // up, none of it drawn or eased in (data-skip holds the transitions off)
    const skip = () => {
      if (phase === 'held' && 'zoom' in el.dataset) return;
      timers.forEach(window.clearTimeout); timers.length = 0;
      v.pause(); v.currentTime = STOP; cheered = true; cheerOn = true; restAt = performance.now();
      phase = 'held';
      place();
      const now = performance.now();
      preAt = now - 10000; heldAt = now - (ZOOM_AT + ZOOM_MS + 50); zoomAt = heldAt;
      html.dataset.cd12Still = '';
      el.dataset.skip = ''; el.dataset.pre = ''; el.dataset.held = ''; el.dataset.note = ''; el.dataset.zoom = '';
      track(now);
    };
    /* the box's and the stop's cues, by the film's time: checked at each of its frames as it is shown
       (requestVideoFrameCallback: the stop on the very frame; a check at the page's own frames could run late, a
       busy page's late enough for the film to be seen to jump back), and at the page's frames too */
    const cue = (t: number) => {
      if (!cheered && (phase === 'play' || phase === 'pre') && t >= CHEER_AT) { cheered = true; cheerOn = true; }
      if (phase === 'play' && t >= STOP - PRE) pre();
      if (phase === 'pre' && t >= STOP - 0.02) held();
    };
    type VF = HTMLVideoElement & { requestVideoFrameCallback?: (cb: (now: number, m: { mediaTime: number }) => void) => number; cancelVideoFrameCallback?: (h: number) => void };
    const vv = v as VF;
    let vfh = 0;
    const onVF = (_n: number, m: { mediaTime: number }) => { cue(m.mediaTime); vfh = vv.requestVideoFrameCallback!(onVF); };
    if (!glitchy && vv.requestVideoFrameCallback) vfh = vv.requestVideoFrameCallback(onVF);
    const skipBtn = el.querySelector<HTMLButtonElement>('.cd12-open-skip')!;
    const playBtn = el.querySelector<HTMLButtonElement>('.cd12-open-play')!;
    const play = () => {
      if (!waiting) return;
      waiting = false; delete el.dataset.wait; delete html.dataset.cd12Wait;
      // the sound on: this click lets the browser play it, and Cd5Sound turns it on at a first click unless it was
      // turned off before (kept, 'cd5-sound'): then its button pressed for it
      if (localStorage.getItem('cd5-sound') === 'off') document.querySelector<HTMLButtonElement>('.tv-sound-btn')?.click();
      window.setTimeout(want, 0);
    };
    playBtn.addEventListener('click', play);
    if (!glitchy) skipBtn.addEventListener('click', skip);
    const onResize = () => { if (phase === 'held') place(); };
    // gone (scrolled past, Cd3Stage hiding it): back to the start, unseen, for when it comes back
    let gone = false;
    const reset = () => {
      timers.forEach(window.clearTimeout); timers.length = 0;
      delete html.dataset.cd12Still;
      cheerStop(); cheered = false; tailAt = 0; restAt = 0; clickAt = 0; landAt = 0;
      zoomAt = 0; try { zsrc?.stop(); } catch {} zsrc = null;
      delete el.dataset.snap; delete el.dataset.skip; delete el.dataset.pre; delete el.dataset.held; delete el.dataset.note; delete el.dataset.zoom; delete el.dataset.weave;
      inner.style.transform = ''; over.style.transform = ''; fr.style.transform = ''; hue.style.clipPath = ''; flick.style.opacity = ''; last.clear(); delete el.dataset.zooming;
      phase = 'play';
      v.currentTime = 0;
    };
    if (!glitchy) window.addEventListener('resize', onResize);
    v.addEventListener('ended', ended);
    const move = (e: PointerEvent) => { mx = (e.clientX / window.innerWidth) * 2 - 1; my = (e.clientY / window.innerHeight) * 2 - 1; };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      want();
      // the note's stop: within a frame of it, still there
      if (!glitchy && !v.paused) cue(v.currentTime); // (where the frame's own callback isn't, or misses)
      if ((phase === 'pre' || phase === 'held') && !gone) track(performance.now());
      if (fine && (Math.abs(mx - sx) > 0.0005 || Math.abs(my - sy) > 0.0005)) {
        sx += (mx - sx) * 0.08; sy += (my - sy) * 0.08;
        el.style.setProperty('--mx', sx.toFixed(4)); el.style.setProperty('--my', sy.toFixed(4));
      }
    };
    const mo = new MutationObserver(() => { up = html.hasAttribute('data-tv-up'); want(); });
    mo.observe(html, { attributes: true, attributeFilter: ['data-tv-up', 'data-tv-off'] });
    // the sound's button flipped
    const btn = new MutationObserver(want);
    const watchBtn = () => { const b = document.querySelector('.tv-sound-btn'); if (b) btn.observe(b, { attributes: true, attributeFilter: ['aria-pressed'] }); return !!b; };
    if (!watchBtn()) window.setTimeout(watchBtn, 1500);
    // the first click or key: the browser lets it be heard from then (after the page's own handlers)
    const touched = () => window.setTimeout(want, 0);
    for (const g of ['pointerdown', 'keydown', 'touchend']) window.addEventListener(g, touched, { passive: true });
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      // (the page's hiss let back in as soon as the opening is off the screen: frame() no longer runs then to say so)
      if (!near && !glitchy) delete html.dataset.cd12Open;
      // (scrolled away unplayed: the page's backtrack let in all the same; the film still waits for its click)
      if (!near) delete html.dataset.cd12Wait;
      cancelAnimationFrame(raf);
      if (near) raf = requestAnimationFrame(frame);
      want();
    });
    io.observe(el);
    if (fine) window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', want);
    return () => { noteRO.disconnect(); delete html.dataset.cd12Still; delete html.dataset.cd12Wait; shot.pause(); try { zsrc?.stop(); } catch {} delete html.dataset.cd12Open; cheerStop(); actx?.close().catch(() => {}); if (vfh) vv.cancelVideoFrameCallback?.(vfh); skipBtn.removeEventListener('click', skip); playBtn.removeEventListener('click', play); timers.forEach(window.clearTimeout); window.removeEventListener('resize', onResize); v.removeEventListener('ended', ended); window.clearTimeout(hold); quiet?.(); hit.pause(); btn.disconnect(); for (const g of ['pointerdown', 'keydown', 'touchend']) window.removeEventListener(g, touched); if (heard) window.dispatchEvent(new CustomEvent('cd11-watch', { detail: false })); mo.disconnect(); io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', want); };
  }, []);

  return (
    <section ref={sec} className="cd3-grid cd12-open" aria-label={label}>
      <div ref={box} className="cd12-open-film" aria-hidden="true">
        <div className="cd12-open-in">
          {/* the film's own frame, 16:9, covering the screen: what is placed on it is placed on the film */}
          <div className="cd12-open-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={still} alt="" width={1280} height={720} draggable={false} />
            {/* (/exp/cd-14, 2026-12-21, the user's engineer friend: the film in WebM) VP9 first (3.9MB, decoded by the
                graphics chip almost everywhere), the MP4 for a browser without it; neither playing, the film hidden (the
                error comes from the last source when every one has failed) */}
            <video ref={film} muted playsInline preload="auto" disablePictureInPicture>
              {webm && <source src={webm} type='video/webm; codecs="vp9, opus"' />}
              <source src={src} type="video/mp4" onError={(e) => { (e.currentTarget.parentElement as HTMLElement).style.display = 'none'; }} />
            </video>
            <i className="cd12-open-vig" />
            {/* the note's: the stopped frame itself as a still over the film (a seek lands a frame or two off,
                browser to browser: the still is the very frame his cutout is of), the same in colour inside
                the box, the box, the arrow to it, the note */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="cd12-open-stop" src={stop} alt="" width={1920} height={1080} draggable={false} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="cd12-open-hue" src={stop} alt="" width={1920} height={1080} draggable={false} />
            <i className="cd12-open-flick" />
            <div className="cd12-open-lap" style={{ left: `${LAP.left}%`, top: `${LAP.top}%`, width: `${LAP.width}%`, height: `${LAP.height}%`, '--cut': `url("${cut}")` } as CSSProperties}>
              {/* eslint-disable @next/next/no-img-element */}
              <img className="cd12-lap-r" src={cut} alt="" draggable={false} />
              <img className="cd12-lap-b" src={cut} alt="" draggable={false} />
              <img className="cd12-lap" src={cut} alt="" draggable={false} onError={(e) => { (e.currentTarget.parentElement as HTMLElement).style.display = 'none'; }} />
              {/* eslint-enable @next/next/no-img-element */}
              <i className="cd12-lap-sheen" />
              <i className="cd12-lap-scan" />
            </div>
          </div>
        </div>
        <canvas ref={noise} className="cd12-open-noise" />
      </div>
      {/* drawn on the screen over the film, where the laptop is each frame (track): the box, its corners' '+'s, the
          arrow (its line, then its open head, a stroke each side) */}
      <div className="cd12-open-over" aria-hidden="true">
        <div className="cd12-open-box"><i /><i /><i /><i /><span /><span /><span /><span /></div>
        <svg className="cd12-open-arrow"><path pathLength={1} /><path pathLength={1} /><path pathLength={1} /></svg>
      </div>
      {/* the note, on the screen too, word by word, the "aha" set apart */}
      <div className="cd12-open-note">
        {/* (/exp/cd-13) the "aha"'s own boil, beside it: the page's (CdClients) sit in the clients, hidden while the opening
            plays, and a filter whose svg isn't rendered blanks what it is on */}
        <svg className="cd-boil-defs" width="0" height="0" aria-hidden="true" focusable="false">
          {[1, 7, 13, 21].map((seed, k) => (
            <filter key={seed} id={`cd12-aha-boil-${k}`} x="-10%" y="-20%" width="120%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
        </svg>
        {/* (2026-12-22, the user) the whole line a link to the 'aha' x-ray, a small arrow box after it; on hover only the
            "aha" shows it, as before (cd12-open.css). The "aha"'s button stays the one for the keyboard */}
        <p className="cd12-open-line" onClick={(e) => { if ((e.target as HTMLElement).closest('.cd12-open-aha-link')) return; document.documentElement.dataset.cd9AhaDark = ''; ahaGlitch(true); }}>{note.split(' ').map((w, i) => (
          <span key={i} style={{ '--i': i } as CSSProperties}>{/aha/.test(w)
            /* (2026-12-19, the user) the "aha" a link: the process's dark 'aha' x-ray, through the set's glitch (Cd9Aha), as after Scene 1 */
            ? <button type="button" className="cd9-aha-link cd12-open-aha-link" onClick={() => { document.documentElement.dataset.cd9AhaDark = ''; ahaGlitch(true); }}><em className="cd12-open-ahaw">{w}{/* (/exp/cd-13, 2026-12-19, the user) underlined by hand, as the deck's words, and boiling as the 'aha' moments do (cd12-open.css) */}<svg className="cd12-open-ahaw-ink" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M2 6.5C30 4.2 68 3 98 3.4C70 4.6 40 6 22 8.6" pathLength={1} /></svg></em></button>
            : w}{' '}</span>
        ))}<span className="cd12-open-go" style={{ '--i': note.split(' ').length } as CSSProperties} aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" /></svg></span></p>
        {/* (/exp/cd-13, 2026-12-21, the user) under the note, subtle: a line of description, the note still the line */}
        <p className="cd13-open-sub">The single most undeniable thing about product.</p>
      </div>
      {/* (/exp/cd-13, 2026-12-21) held on the first frame till clicked: the whole screen the button, its words in the middle */}
      <button type="button" className="cd12-open-play" aria-label="Play the film, with sound"><span>Click to play</span></button>
      <button type="button" className="cd12-open-skip">Skip</button>
      {/* once it has all played, the cue to go on (2026-12-16, the user: subtle, as Skip) */}
      <p className="cd12-open-scroll" aria-hidden="true">Scroll</p>
      <div className="cd12-open-cap">
        <div className="cd12-open-say">{line}</div>
        <div className="cd12-open-aha">{aha}</div>
      </div>
    </section>
  );
}
