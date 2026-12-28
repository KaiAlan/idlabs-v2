'use client';

import { useEffect, useRef, useState } from 'react';
import { SOUNDS, soundFile, speaker, trackByKey, trackUrl } from './music';
import { hiss } from './hiss';

/* The set's sound (2026-12-03, the user: sound in the switching on, then something like a film reel;
   then small sounds on the logo's hover and between the sections). Recordings, all CC0 from Freesound
   (public/assets/cd5/SOURCES.txt): the first try synthesised them and the user heard a frog.
   - switching on, from load: a Sony CRT's power click and first burst, going into static that fades
     (tv-on.mp3; the first pick, a thunk with a whine, the user didn't like; the Sony's own tail had a
     broadcast's voices in it);
   - the picture coming up (html[data-tv-up]): a channel blip, as the set finds the picture (since
     2026-12-04 the loader's PLAY clunk lands there instead, loader());
   - then, under the page, the set left on: soft static with the tube's high whine faint under it
     (tv-bed.wav: 6s, its seam crossfaded, so it loops; WAV, as an MP3's padding would click at the
     loop). An 8mm projector here first sounded like an engine to the user;
   - a section playing in: a channel blip, a different one each time;
   - the wordmark hovered: a shorter, slightly higher blip.
   The blips: eight channel-change blips in one file, 0.4s apart (tv-blips.wav).
   Browsers keep a page silent until it is clicked or a key is pressed (autoplay rules). So the sound
   starts on the first click or key, picking up the switching on where it is, or, if the picture is up
   already, tuning in (the power click, then the bed). "Sound on / off" at the top right (the choice
   kept, localStorage). Silent while the tab is hidden.
   2026-12-04 (the user: low music that fits, not overkill): the set is tuned to a station playing
   easy-listening, heard through its small speaker: a CC0 track (SOURCES.txt) in mono, cut to the
   speaker's band (HP 320Hz, LP 3.2kHz, a boxy lift at 1.4kHz, a touch of saturation), its pitch
   wobbling slightly as a worn tape's, quiet, just over the static; it comes in with the bed, and when
   it ends, a few seconds of static alone, then again. Off by default since (the user: the track not
   good, and too much); ?music=<key> plays one of music.ts's, chosen at /exp/cd-5/music. The set switched off (Cd5Switch,
   'cd5-switch'): the glitch's sound, a recorded VHS glitch (tv-glitch.mp3) and nothing else, then the bed and the music fading out, the section and
   hover blips quiet; switched on again, the bed and the music come back after the glitch. */

const KEY = 'cd5-sound';
const HISS_KEY = 'cd12-hiss'; // (2026-12-17, the user: the set's hiss off over the whole page, a button beside the sound's to have it)
const VOLUME = 0.9;
const LEVEL = { on: 0.6, bed: 0.45, blip: 0.4, hover: 0.4, music: 0.13, glitch: 0.9, chan: 0.7, clip: 0.55 };
const FILES = { on: '/assets/cd5/tv-on.mp3', blips: '/assets/cd5/tv-blips.wav', bed: '/assets/cd5/tv-bed.wav', glitch: '/assets/cd5/tv-glitch.mp3', music: '', chan: '' };
const MUSIC_GAP = 4; // s of static alone between the track's plays
const BACKTRACK = '/assets/cd12/backtrack-loop.wav', BACKTRACK_LEVEL = 0.1, UNDER_FILM = 1; // (2026-12-16, the user: the backtrack under the opening's film too, not lowered)
const BLIPS = 8, SLOT = 0.4; // tv-blips.wav
const GALLERY_SOUND = false; // (/exp/cd-13, 2026-12-21) the gallery clips' own audio, off and unloaded (toGallery)
// (/exp/cd-14) the WAVs heard by default, played from their M4A twins (made by ffmpeg -c:a aac, 128k mono, 160k stereo)
/* (2026-12-22, the user: a strange constant hiss or glitch all over) the two loops back to WAV: as AAC, decoded in Chrome,
   the backtrack came out at 30dB SNR (its coding noise a faint swish under it the whole page long) and its loop's seam
   jumped twice as far (a click every 7.2s); the bed at 15dB. The one-shots stay AAC */
const M4A = new Set(['/assets/cd5/rc/start.wav', '/assets/cd5/tv-blips.wav', '/assets/cd5/rc/glitch-choppy.wav', '/assets/cd5/rc/glitch-tracking.wav']);
// each blip's silence before it starts, s: skipped, so a blip sounds the moment it is played
const LEAD = [0.054, 0.009, 0.009, 0.009, 0.009, 0.009, 0.004, 0.009];
const SECTIONS = '.cd3 section'; // cd-3's sections

// channel={false}: no channel change into the gallery (/exp/cd-8, where the set switches off for it instead)
export default function Cd5Sound({ channel = true }: { channel?: boolean } = {}) {
  const [on, setOn] = useState(false); // shown: wanted and playing
  const [hissOn, setHissOn] = useState(false);
  const api = useRef<{ toggle: () => void; toggleHiss: () => void } | null>(null);

  useEffect(() => {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const root = document.documentElement;
    let want = localStorage.getItem(KEY) !== 'off';
    let started = false; // the switching on (or the tuning in) played
    let bedding = false;
    let alive = true;

    const master = ctx.createGain();
    master.gain.value = want ? VOLUME : 0;
    master.connect(ctx.destination);
    /* the set's hiss (2026-12-17, the user): the loader's switching on, the bed and the whispers, off by default, on by
       its own button (HISS_KEY kept); the backtrack, the films, the applause and the shutter go on as they are */
    // (/exp/cd-13, 2026-12-21, the user: the old TV's static noise gone, its button hidden for now, cd5.css) never on, whatever was kept
    let hissWant = false && localStorage.getItem(HISS_KEY) === 'on';
    setHissOn(hissWant);
    const tvg = ctx.createGain();
    tvg.gain.value = hissWant ? 1 : 0;

    /* the music: (2026-12-16, the user) by default the backtrack, low: the track of an Instagram reel the user gave
       (BACKTRACK), played as it is (not through the set's speaker), at BACKTRACK_LEVEL; ?music=<key> for one of
       music.ts's instead, ?music=none for none. The file: public/assets/cd12/backtrack-loop.wav, shipped
       by the user's choice (2026-12-17; before, local only in cd5/local) */
    const pick = new URLSearchParams(location.search).get('music') ?? '';
    const backtrack = pick === '';
    const q = new URLSearchParams(location.search);
    /* the channel changed as the gallery comes in and goes (2026-12-05, the user: the gallery's tracks
       all bad; a VHS glitch like changing channels, then the clips' own sound): one of the set's
       glitches (music.ts SOUNDS.glitch), tracking noise unless ?chan= */
    const chan = SOUNDS.glitch.find((x) => x.key === q.get('chan')) ?? SOUNDS.glitch.find((x) => x.key === 'tracking')!;
    // the set's sounds (music.ts SOUNDS): RC-TV's by default since 2026-12-04, the old ones by ?loader=old …
    const files = {
      ...FILES,
      on: soundFile('loader', q.get('loader')),
      bed: soundFile('bed', q.get('bed')),
      glitch: soundFile('glitch', q.get('glitch')),
      music: trackByKey(pick) ? trackUrl(pick) : backtrack ? BACKTRACK : '',
      chan: chan.file,
    };
    const tvOff = () => 'tvOff' in root.dataset;

    /* /exp/cd-14 (2026-12-21, the user's engineer friend: the load laggy): the WAVs as AAC (M4A: each decodes to the very
       same samples, its encoder's padding trimmed, so the loops still meet without a click; 2.75MB to 0.41MB), and only
       the loader's and the bed's fetched at once; the rest once the picture has settled and the page is idle, not while
       the intro is drawn */
    for (const k of Object.keys(files) as (keyof typeof FILES)[]) if (M4A.has(files[k])) files[k] = files[k].replace(/\.wav$/, '.m4a');
    const buf: Partial<Record<keyof typeof FILES, AudioBuffer>> = {};
    const got: Partial<Record<keyof typeof FILES, Promise<void>>> = {};
    const load = (k: keyof typeof FILES) => {
      if (files[k] && !got[k]) got[k] = fetch(files[k]).then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a)).then((b) => { buf[k] = b; }).catch(() => {});
    };
    load('on'); load('bed');
    const rest = () => (Object.keys(files) as (keyof typeof FILES)[]).forEach(load);
    const idle = (f: () => void) => (typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 300));
    const restMo = new MutationObserver(() => { if ('tvDone' in root.dataset) { restMo.disconnect(); idle(rest); } });
    if ('tvDone' in root.dataset) idle(rest); else restMo.observe(root, { attributes: true, attributeFilter: ['data-tv-done'] });
    // (and at the first click or key, whichever comes first: a sound wanted then is fetched then)
    const early = () => rest();
    window.addEventListener('pointerdown', early, { once: true }); window.addEventListener('keydown', early, { once: true });
    const live = () => alive && want && ctx.state === 'running';

    /* the loader (2026-12-04, the user: the animation matched to the sound): the VCR's motor, then the
       PLAY clunk at HIT s in, which lands as the picture pops up (html[data-tv-up]: Cd5Page says when,
       'cd5-up-at'), the two clicks after it on the picture's overshoot and dip (cd5.css tv-pic); started
       late, it starts part way in, the clunk still on the picture. The bed comes in under its hiss. */
    const HIT = /\/rc\/start\.(wav|m4a)$/.test(files.on) ? 0.3 : 0;
    let upAt = NaN; // performance.now() of the picture coming up
    const onUpAt = (ev: Event) => { upAt = (ev as CustomEvent<number>).detail; if (started && !loaded) loader(); };
    window.addEventListener('cd5-up-at', onUpAt);
    let loaded = false;
    const loader = () => {
      if (!buf.on || loaded) return;
      const now = ctx.currentTime;
      // the picture's moment, on the audio clock (or now, tuning in after it has come up)
      const hit = 'tvUp' in root.dataset || Number.isNaN(upAt) ? now + 0.02 + HIT : now + (upAt - performance.now()) / 1000;
      if (Number.isNaN(upAt) && !('tvUp' in root.dataset)) return; // waits for 'cd5-up-at'
      loaded = true;
      // late: started part way in, but never past the clunk
      const at = hit - HIT, skip = Math.min(HIT, Math.max(0, now + 0.02 - at));
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf.on; g.gain.value = LEVEL.on;
      s.connect(g); g.connect(tvg);
      s.start(Math.max(now + 0.02, at + skip), skip);
      // the bed under the loader's hiss, coming in as that fades
      window.setTimeout(() => alive && bed(), Math.max(0, (hit - now + 0.7) * 1000));
    };
    // blip n (of the eight), at a level, a speed, for at most len seconds (faded off at the end)
    let next = 0;
    const blip = (level: number, rate = 1, len = SLOT, n = next++ % BLIPS) => {
      if (!buf.blips || !live() || tvOff() || 'tvPast' in root.dataset) return;
      const t = ctx.currentTime;
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf.blips; s.playbackRate.value = rate;
      g.gain.setValueAtTime(level, t);
      g.gain.setValueAtTime(level, t + len - 0.03);
      g.gain.linearRampToValueAtTime(0, t + len);
      s.connect(g); g.connect(master);
      s.start(t, n * SLOT + LEAD[n], SLOT - LEAD[n]);
      s.stop(t + len);
    };

    /* in the blips' place (2026-12-16, the user: the channel blips replaced by a very, very subtle hiss): a breath of
       the set's own hiss (a stretch of tv-bed.wav), its edge taken off (lowpassed), eased in and out, low */
    const whisper = (level: number, len = 0.5) => {
      if (!buf.bed || !live() || tvOff()) return;
      const t = ctx.currentTime + 0.01;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = buf.bed;
      f.type = 'lowpass'; f.frequency.value = 3200; f.Q.value = 0.5;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(level, t + len * 0.35);
      g.gain.linearRampToValueAtTime(0.0001, t + len);
      s.connect(f); f.connect(g); g.connect(tvg);
      s.start(t, Math.random() * Math.max(0, buf.bed.duration - len - 0.1));
      s.stop(t + len + 0.02);
    };

    // the set's own sound (the bed and the music), faded out while it is switched off
    const set = ctx.createGain();
    set.connect(master);
    tvg.connect(set);

    // the music: through the set's small speaker
    const mg = ctx.createGain(); mg.gain.value = backtrack ? BACKTRACK_LEVEL : LEVEL.music;
    /* (2026-12-16, the user didn't hear the backtrack: the film's sound silenced the whole page, the music too) the music
       on its own way out, as the set's (mset, as set: the set switched off) and the master's (mmaster, as master: the
       sound's button), but under a film being heard only lowered (UNDER_FILM), not silenced: a backtrack under it all */
    const mmaster = ctx.createGain(); mmaster.gain.value = want ? VOLUME : 0; mmaster.connect(ctx.destination);
    const mset = ctx.createGain(); mset.connect(mmaster);
    mg.connect(mset);
    const spk = speaker(ctx, mg);
    // &clean: as it is, not through the set's speaker (a film's ambience wants its whole range)
    const clean = q.has('clean') || backtrack;
    // the page's music and the gallery's, each on its own bus, so one can hand over to the other
    const mainBus = ctx.createGain(), galBus = ctx.createGain();
    galBus.gain.value = 0;
    mainBus.connect(clean ? mg : spk.input);
    // the gallery's (the clips' own sound, to come) through the set's speaker too
    galBus.connect(clean ? mg : spk.input);
    let musicing = false;
    const music = (at: number) => {
      if (!buf.music || !alive) return;
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf.music;
      if (!clean) spk.wobble(s);
      // a track with loop points (music.ts): one seamless loop, faded in once, never out, no gap. The backtrack
      // (2026-12-16, the user: a constant loop, joined properly; the 4/4 cuts still broke the rhythm at the join): its
      // file is the loop itself, found by measure, not by counting bars: the track repeats every 12 beats (it counts in
      // threes), 7.1999s, from 4.068s of backtrack.m4a, the cut where the two ends match best; the end blended over 30ms
      // into what precedes the start, so the wrap goes on as the track does (a WAV: an AAC's padding would gap the
      // loop); faded in once at the very start (2.5s), never out
      const lp = backtrack ? ([0, buf.music.duration] as [number, number]) : trackByKey(pick)?.loop;
      if (lp) {
        s.loop = true; s.loopStart = lp[0]; s.loopEnd = lp[1];
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(1, at + 5); // (2026-12-17, the user: a longer fade in, 2.5s to 5s)
        s.connect(g); g.connect(mainBus);
        s.start(at);
        return;
      }
      const end = at + buf.music.duration;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(1, at + 2.5);
      g.gain.setValueAtTime(1, end - 2);
      g.gain.linearRampToValueAtTime(0, end);
      s.connect(g); g.connect(mainBus);
      s.start(at);
      s.onended = () => { spk.unwobble(s); music(Math.max(ctx.currentTime, end) + MUSIC_GAP); };
    };

    // the bed (the set left on), fading in; the music coming in with it
    const bed = () => {
      if (bedding || !alive) return;
      // not in yet (a slow line, the film's frames ahead of it): as soon as it is, else it never came
      if (!buf.bed) { got.bed?.then(() => { if (buf.bed) bed(); }); return; }
      bedding = true;
      const t = ctx.currentTime + 0.05;
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf.bed; s.loop = true;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(LEVEL.bed, t + 1.5);
      /* /exp/cd-12 (2026-12-15, the user): the hiss down to a third where the page is quiet (html[data-tv-calm],
         Cd12Calm), eased */
      const quiet = ctx.createGain();
      const watch = new MutationObserver(() => hush());
      /* (2026-12-16, the user: no hiss over the opening; after it, on the scroll, the hiss, lower, the backtrack over it)
         none while the opening is on screen (html[data-cd12-open], Cd12Open), and LEVEL.bed lowered (0.8 to 0.45) */
      const hush = () => { if (!alive) { watch.disconnect(); return; } quiet.gain.setTargetAtTime('cd12Open' in root.dataset || 'tvPast' in root.dataset /* (/exp/cd-14: none past the hero) */ ? 0 : 'tvCalm' in root.dataset ? 0.25 : 0.6 /* (/exp/cd-13, 2026-12-19, the user: the usual subtler; it was 1) */, ctx.currentTime, 'tvCalm' in root.dataset ? 0.5 : 1.4); }; // (2026-12-16, the user: 10% was lost; a quarter, very subtle but there) // (up slowly, never a sudden rise) // (2026-12-16, the user: quiet, the hiss at 10%)
      hush();
      watch.observe(root, { attributes: true, attributeFilter: ['data-tv-calm', 'data-cd12-open', 'data-tv-past'] });
      // (2026-12-16, the user: no swell of the hiss between the page's two kinds any more; Cd12Calm no longer asks)
      s.connect(g); g.connect(quiet); quiet.connect(tvg);
      s.start(t, Math.random() * 5);
      /* its loudness for the tube's texture (hiss.ts, Cd5Tv): an analyser on the bed as recorded (before
         its fade), each read against a slow average of itself; only while it is heard */
      const an = ctx.createAnalyser();
      an.fftSize = 1024;
      s.connect(an);
      const data = new Float32Array(an.fftSize);
      let avg = 0;
      hiss.read = () => {
        if (!live() || !hissWant || 'tvOff' in root.dataset || 'tvPast' in root.dataset) return NaN;
        an.getFloatTimeDomainData(data);
        let e = 0;
        for (let i = 0; i < data.length; i++) e += data[i] * data[i];
        const rms = Math.sqrt(e / data.length);
        avg = avg ? avg + (rms - avg) * 0.02 : rms;
        return rms / (avg * 0.85); // the average sits a little over the usual, lifted by the crackles
      };
      startMusic(t + 1.2);
    };
    /* (/exp/cd-13, 2026-12-21, the user: the backtrack began before the film) held while the opening waits to be played
       (html[data-cd12-wait], Cd12Open): in with the film, or as soon as the opening is scrolled away unplayed */
    const startMusic = (at: number) => {
      if (musicing || !alive) return;
      if ('cd12Wait' in root.dataset) return;
      // (/exp/cd-14) its file fetched later now: started once it is in, if it isn't yet
      if (!buf.music && files.music) { rest(); got.music?.then(() => { if (buf.music) startMusic(ctx.currentTime + 0.05); }); return; }
      musicing = true; music(Math.max(at, ctx.currentTime + 0.05)); if (here) toGallery(true);
    };
    const waitMo = new MutationObserver(() => { if (bedding && !('cd12Wait' in root.dataset)) startMusic(ctx.currentTime + 0.05); });
    waitMo.observe(root, { attributes: true, attributeFilter: ['data-cd12-wait'] });

    /* the gallery's screen (Cd3Stage: .cd3-work[data-here] as its claim comes in): the channel changed,
       the page's music cut under the glitch; scrolled back up, changed back, the music in again */
    const ramp = (p: AudioParam, to: number, t: number, len: number) => {
      p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(to, t + len);
    };
    let inGallery = false;

    /* the clips' own sound (2026-12-05, the user: the videos' audio, low, the 3-4 on screen): each
       gallery clip's sound cut from its launch film at the clip's moment (public/assets/cd/audio,
       SOURCES.txt there), fetched on the first visit to the gallery; the most-seen four on screen heard,
       each kept with its video's own time, through the set's speaker; heard only while the gallery is */
    const MAX_CLIPS = 4;
    type Voice = { v: HTMLVideoElement; buf?: AudioBuffer; src?: AudioBufferSourceNode; g: GainNode; t0: number };
    const voices = new Map<string, Voice>();
    let clipTimer = 0;
    const slugOf = (v: HTMLVideoElement) => v.getAttribute('src')?.match(/\/assets\/cd\/([\w-]+)\.mp4/)?.[1];
    const fetchClips = () => {
      document.querySelectorAll<HTMLVideoElement>('.cd3-work video').forEach((v) => {
        const slug = slugOf(v);
        if (!slug || voices.has(slug)) return;
        const g = ctx.createGain(); g.gain.value = 0; g.connect(galBus);
        const voice: Voice = { v, g, t0: 0 };
        voices.set(slug, voice);
        fetch(`/assets/cd/audio/${slug}.wav`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
          .then((a) => ctx.decodeAudioData(a)).then((b) => { voice.buf = b; }).catch(() => {});
      });
    };
    // (re)started at the video's own time
    const sync = (x: Voice) => {
      if (!x.buf) return;
      try { x.src?.stop(); } catch {}
      const s = ctx.createBufferSource();
      s.buffer = x.buf; s.loop = true;
      if (!clean) spk.wobble(s);
      s.onended = () => spk.unwobble(s);
      s.connect(x.g);
      const at = ctx.currentTime + 0.01;
      const off = (x.v.currentTime + 0.01) % x.buf.duration;
      s.start(at, off);
      x.src = s; x.t0 = at - off;
    };
    const seen = (el: Element) => {
      const r = el.getBoundingClientRect(), H = window.innerHeight, W = window.innerWidth;
      const w = Math.max(0, Math.min(r.right, W) - Math.max(r.left, 0)), h = Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0));
      return r.width && r.height ? (w * h) / (r.width * r.height) : 0;
    };
    const tickClips = () => {
      const t = ctx.currentTime;
      const on = [...voices.entries()]
        .map(([k, x]) => ({ k, x, f: x.buf && !x.v.paused ? seen(x.v) : 0 }))
        .filter((c) => c.f > 0.45)
        .sort((a, b) => b.f - a.f).slice(0, MAX_CLIPS);
      const level = LEVEL.clip / Math.sqrt(Math.max(1, on.length));
      for (const [k, x] of voices) {
        const hear = on.some((c) => c.k === k);
        if (hear) {
          if (!x.src) sync(x);
          else {
            // drifted from its video (a pause off screen, a stall): back in step
            const d = x.buf!.duration, at = (t - x.t0) % d;
            let drift = Math.abs(at - x.v.currentTime); drift = Math.min(drift, d - drift);
            if (drift > 0.12) sync(x);
          }
        }
        x.g.gain.setTargetAtTime(hear ? level : 0, t, hear ? 0.25 : 0.15);
        if (!hear && x.src && x.g.gain.value < 0.002) { try { x.src.stop(); } catch {} x.src = undefined; }
      }
    };
    const clipsOn = (on: boolean) => {
      window.clearInterval(clipTimer);
      if (on) { fetchClips(); tickClips(); clipTimer = window.setInterval(tickClips, 250); }
      else window.setTimeout(() => { if (!inGallery) for (const x of voices.values()) { try { x.src?.stop(); } catch {} x.src = undefined; x.g.gain.value = 0; } }, 600);
    };

    const toGallery = (into: boolean) => {
      // (/exp/cd-13, 2026-12-21, the user: the gallery's sound removed, its clips' audio not even loaded) never: the
      // page's music plays on through the gallery; nothing fetched, nothing crossfaded
      if (!GALLERY_SOUND) return;
      if (!musicing || !alive || into === inGallery) return;
      inGallery = into;
      const t = ctx.currentTime + 0.02;
      const len = buf.chan?.duration ?? 0.6;
      /* (2026-12-16, the user: no glitch sounds on the scroll) no channel-change noise any more: the music and the
         clips crossfaded, smoothly */
      const [out, inn] = into ? [mainBus, galBus] : [galBus, mainBus];
      ramp(out.gain, 0, t, 0.6);
      ramp(inn.gain, 1, t + 0.15, 0.7);
      clipsOn(into);
    };
    const work = document.querySelector('.cd3-work');
    let here = !!work?.hasAttribute('data-here');
    const wo = new MutationObserver(() => {
      const now = !!work?.hasAttribute('data-here');
      if (now === here) return;
      here = now; toGallery(now);
    });
    if (work && channel) wo.observe(work, { attributes: true, attributeFilter: ['data-here'] });


    /* the glitch of the set switched off or on (Cd5Switch): the recorded glitch; the set's sound out
       under it, or back after it */
    const glitch = (ev: Event) => {
      const { tv, ms, short, soft, chan } = (ev as CustomEvent<{ tv: boolean; ms: number; short?: boolean; soft?: boolean; chan?: boolean }>).detail;
      // the switch's click may be the page's first: the sound then starts with it (unlock)
      if (ctx.state !== 'running') { if (want) ctx.resume().then(() => alive && play(tv, ms, short, soft, chan)); return; }
      play(tv, ms, short, soft, chan);
    };
    /* (/exp/cd-13, 2026-12-21, the user: the switch's sound too much; a channel change's: the sections' old blip, then the
       'aha' glitch's last burst, then: the blip was better, only a little sharp) the blip (tv-blips.wav, the next of
       the eight, as blip(LEVEL.blip) on 'cd3-move' before 2026-12-16), softened: its top rolled off (low-pass 2.8kHz,
       gentle), its first 12ms eased in (the click's edge), a touch slower and lower (0.92x), ~2dB down */
    const chanClick = () => {
      if (!buf.blips || !live()) return;
      const t = ctx.currentTime, n = next++ % BLIPS, rate = 0.92, len = (SLOT - LEAD[n]) / rate, lvl = LEVEL.blip * 0.8;
      const s = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = buf.blips; s.playbackRate.value = rate;
      lp.type = 'lowpass'; lp.frequency.value = 2800; lp.Q.value = 0.4;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + 0.012);
      g.gain.setValueAtTime(lvl, t + len - 0.04); g.gain.linearRampToValueAtTime(0, t + len);
      s.connect(lp); lp.connect(g); g.connect(master);
      s.start(t, n * SLOT + LEAD[n], SLOT - LEAD[n]); s.stop(t + len + 0.01);
    };
    const play = (tv: boolean, ms: number, short = false, soft = false, chan = false) => {
      const t = ctx.currentTime, len = ms / 1000;
      if (!short || (chan && !soft)) { // (the 'aha's, soft: the set's sound goes on under it) // (a short one, /exp/cd-10's dark: over the set's sound, which goes on)
      set.gain.cancelScheduledValues(t);
      set.gain.setValueAtTime(set.gain.value, t);
      if (tv) { set.gain.setValueAtTime(0, t + len * 0.75); set.gain.linearRampToValueAtTime(1, t + len + 0.8); }
      else set.gain.linearRampToValueAtTime(0, t + 0.12);
      /* (/exp/cd-13, 2026-12-21, the user: the TV off turns off only the TV's sounds; the music and every other sound
         stay) the music dips under the switch's glitch either way and comes back, never left out */
      mset.gain.cancelScheduledValues(t);
      mset.gain.setValueAtTime(mset.gain.value, t);
      mset.gain.linearRampToValueAtTime(0.25, t + 0.12); mset.gain.setValueAtTime(0.25, t + len * 0.75); mset.gain.linearRampToValueAtTime(1, t + len + 0.8);
      }
      if (chan) { chanClick(); return; }
      // one sound: the recorded glitch alone (2026-12-04, the user: with the chopped static and the blips
      // it was three sounds, not one glitch)
      if (!buf.glitch || !live()) return;
      const gs = ctx.createBufferSource(), gg = ctx.createGain();
      /* (2026-12-19, the user: the 'aha' x-ray's glitch more subtle) the 'aha' x-ray's glitch (soft: Cd9Aha's
         ahaGlitch opening or closing it) about 8dB down and its hiss's top rolled off (low-pass 3.2kHz); the switch's own as it was */
      const lvl = LEVEL.glitch * (soft ? 0.4 : 1);
      gs.buffer = buf.glitch; gg.gain.value = lvl;
      if (soft) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; lp.Q.value = 0.5; gs.connect(lp); lp.connect(gg); }
      else gs.connect(gg);
      gg.connect(master);
      gs.start(t);
      // cut to the short one's length
      if (short) { gg.gain.setValueAtTime(lvl, t + len * 0.7); gg.gain.linearRampToValueAtTime(0, t + len); gs.stop(t + len + 0.02); }
    };
    window.addEventListener('cd5-switch', glitch);

    /* the sections: a blip as each one starts playing in, the moment its first block of text gets
       data-in (CdReveal: as it comes into view), so the sound lands with what is seen (the user found a
       blip at the window's middle too late, 2026-12-03). Once a section, as a section's blocks come in
       one after another; nothing until the picture has been up a moment (the hero plays in with it). */
    const played = new WeakSet<Element>();
    let quietUntil = Infinity, lastBlip = 0;
    const ro = new MutationObserver((ms) => {
      if (performance.now() < quietUntil) return;
      for (const m of ms) {
        const el = m.target as Element;
        if (!el.hasAttribute('data-in')) continue;
        const sec = el.closest(SECTIONS);
        if (!sec || played.has(sec)) continue;
        played.add(sec);
        sectionBlip();
      }
    });
    ro.observe(document.body, { attributes: true, attributeFilter: ['data-in'], subtree: true });
    // the pinned blocks at the top (the headline, the clients, the claim) are moved by the scroll,
    // not revealed: their blip as the page sets off from one to the next (Cd3Stage, 'cd3-move')
    const sectionBlip = () => {
      const now = performance.now();
      if (now < quietUntil || now - lastBlip < 600) return;
      lastBlip = now;
      whisper(0.06); // (2026-12-16, the user: no channel blip, a very subtle hiss)
    };
    window.addEventListener('cd3-move', sectionBlip);
    // /exp/cd-11: the film playing (Cd11Watch): the set's own sound out of its way, and back after it
    const watch = (ev: Event) => {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(want && !(ev as CustomEvent<boolean>).detail ? VOLUME : 0, now + 0.4);
      filmOn = (ev as CustomEvent<boolean>).detail;
      mmaster.gain.cancelScheduledValues(now);
      mmaster.gain.setValueAtTime(mmaster.gain.value, now);
      mmaster.gain.linearRampToValueAtTime(want ? VOLUME * (filmOn ? UNDER_FILM : 1) : 0, now + 0.4);
    };
    let filmOn = false;
    window.addEventListener('cd11-watch', watch);
    const watchSections = () => {
      if (quietUntil !== Infinity) return;
      quietUntil = performance.now() + 1200;
      // what is in already by then has played with the page coming up
      window.setTimeout(() => document.querySelectorAll(`${SECTIONS} [data-in]`).forEach((el) => played.add(el.closest(SECTIONS)!)), 1150);
    };

    // the wordmark hovered
    let lastHover = 0;
    const hover = (ev: PointerEvent) => {
      const mark = (ev.target as Element | null)?.closest?.('.cd-mark');
      if (!mark || mark.contains(ev.relatedTarget as Node | null)) return;
      const now = performance.now();
      if (now - lastHover < 250) return;
      lastHover = now;
      whisper(0.04, 0.35); // (2026-12-16, the user: no channel blip, a very subtle hiss)
    };
    document.addEventListener('pointerover', hover);

    // the picture coming up: a blip as the set finds it, then the bed; and the sections watched
    const mo = new MutationObserver(() => {
      if (!('tvUp' in root.dataset)) return;
      watchSections();
      if (!started || bedding || !live()) return;
      if (!loaded) loader();
    });
    mo.observe(root, { attributes: true, attributeFilter: ['data-tv-up'] });
    if ('tvUp' in root.dataset) watchSections();

    // the sound from wherever the set has got to
    const begin = async () => {
      if (started || !live()) return;
      started = true;
      // the loader as soon as its own file is in (waiting on them all, the music too, it missed the picture)
      await got.on;
      if (!alive) return;
      loader();
    };
    const unlock = (ev: Event) => {
      // the toggle's own click is the toggle's (else this turns it on and the click straight off)
      if (!want || (ev.target as Element | null)?.closest?.('.tv-sound-btn')) return;
      // the set's switch as the first click: no power click over its glitch, the set's sound only
      if (!started && (ev.target as Element | null)?.closest?.('.tv-switch:not(.tv-hiss-btn)')) {
        started = true;
        ctx.resume().then(() => { if (alive) { setOn(true); if ('tvUp' in root.dataset) bed(); } });
        return;
      }
      ctx.resume().then(() => { if (alive) { setOn(true); begin(); } });
    };
    const gestures = ['pointerdown', 'keydown', 'touchend'] as const;
    for (const g of gestures) window.addEventListener(g, unlock, { capture: true });
    // allowed already (a site the browser trusts): straight away, with the light
    // (else it waits, and is turned down if the page is left first: nothing to do then)
    ctx.resume().then(() => { if (live()) { setOn(true); begin(); } }, () => {});

    const vis = () => {
      if (document.hidden) ctx.suspend();
      else if (want && started) ctx.resume();
    };
    document.addEventListener('visibilitychange', vis);

    api.current = {
      toggle: () => {
        want = !want;
        localStorage.setItem(KEY, want ? 'on' : 'off');
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(want ? VOLUME : 0, now + 0.25);
        mmaster.gain.cancelScheduledValues(now);
        mmaster.gain.setValueAtTime(mmaster.gain.value, now);
        mmaster.gain.linearRampToValueAtTime(want ? VOLUME * (filmOn ? UNDER_FILM : 1) : 0, now + 0.25);
        if (want) {
          ctx.resume().then(() => {
            if (!alive) return;
            setOn(true);
            if (!started) begin();
            else if (!bedding && 'tvUp' in root.dataset) bed();
          });
        } else setOn(false);
      },
      toggleHiss: () => {
        hissWant = !hissWant;
        localStorage.setItem(HISS_KEY, hissWant ? 'on' : 'off');
        setHissOn(hissWant);
        const now = ctx.currentTime;
        tvg.gain.cancelScheduledValues(now);
        tvg.gain.setValueAtTime(tvg.gain.value, now);
        tvg.gain.linearRampToValueAtTime(hissWant ? 1 : 0, now + 0.4);
      },
    };

    return () => {
      alive = false;
      hiss.read = null;
      for (const g of gestures) window.removeEventListener(g, unlock, { capture: true });
      document.removeEventListener('visibilitychange', vis);
      document.removeEventListener('pointerover', hover);
      mo.disconnect();
      ro.disconnect();
      wo.disconnect();
      window.clearInterval(clipTimer);
      window.removeEventListener('cd3-move', sectionBlip);
      window.removeEventListener('cd11-watch', watch);
      window.removeEventListener('cd5-switch', glitch); waitMo.disconnect();
      restMo.disconnect(); window.removeEventListener("pointerdown", early); window.removeEventListener("keydown", early);
      window.removeEventListener('cd5-up-at', onUpAt);
      api.current = null;
      ctx.close();
    };
  }, []);

  return (<>
    {/* /exp/cd-12 (2026-12-15, the user): a button as the set's power button (Cd5Switch, cd5.css .tv-switch), just
       left of it, in place of the words at the top right: a speaker, its waves while on, crossed out while off */}
    <button type="button" className="tv-switch tv-sound-btn" aria-label="Sound" title={on ? 'Sound on' : 'Sound off'} aria-pressed={on} onClick={() => api.current?.toggle()}>
      <span className="tv-switch-cap">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4.5 9.5h3l4-3.5v12l-4-3.5h-3z" />
          {on ? <path d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.4 7.4 0 0 1 0 10.4" /> : <path d="M15.5 9.5l5 5M20.5 9.5l-5 5" />}
        </svg>
      </span>
    </button>
    {/* (2026-12-17, the user) the set's hiss, its own button just left of the sound's: a static wave, crossed out while off */}
    <button type="button" className="tv-switch tv-hiss-btn" aria-label="TV hiss" title={hissOn ? 'TV hiss on' : 'TV hiss off'} aria-pressed={hissOn} onClick={() => api.current?.toggleHiss()}>
      <span className="tv-switch-cap">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 12h2l1.5-4 2 8 2-10 2 12 2-9 2 6 1.5-3H21" />
          {!hissOn && <path d="M5 19L19 5" />}
        </svg>
      </span>
    </button>
  </>);
}
