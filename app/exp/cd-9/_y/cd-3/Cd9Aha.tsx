'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/* /exp/cd-9 (2026-12-12, the user, after Shopify's design page: its "Our design philosophy" opening a dark
   x-ray of the page with the text over it): "'aha' moments™" in the process is a link; clicked, the set
   glitches (Cd5Switch's glitch and sound, 'cd9-glitch') and, at the glitch's turn, the page goes dark: the
   page itself still there under it, inverted and dimmed (an x-ray), and over it "So what is an 'aha'
   moment?", the copy doc's words as written, a column that scrolls on its own. Each paragraph lights up as
   it comes up the screen. Closing (the button, Esc, or a click anywhere off the words, where the cursor is
   a cross) glitches back. The page doesn't scroll meanwhile. */

const M = ({ children }: { children: ReactNode }) => <mark className="cd9-aha-mark">{children}</mark>;
// the doc's links, to the launches' films (the user, 2026-12-12), in a new tab
const Ref = ({ href, children }: { href: string; children: ReactNode }) => <a className="cd9-aha-ref" href={href} target="_blank" rel="noreferrer">{children}</a>;

const BODY: ReactNode[] = [
  <>Any sufficiently advanced body of knowledge requires its own invented vocabulary</>,
  <>AI: embeddings, tokens, gradients, RL<br />Mathematics: regression, integrals, vectors<br />Vedic philosophy: Brahman, Non-Duality, Samsara</>,
  <>New words are a compression algorithm for understood and repeated concepts. Precision is hard without special vocabulary. Discussion is tiring if you have to re-explain foundational concepts everytime you want to talk about them.</>,
  <>‘Aha’ moment is an Identity Labs invented term to isolate the single-most interesting aspect of a thing. And work backwards from that. It is the at the core of everything we do : writing, proposals, sales, recruiting, brand, and yes, launches.</>,
  <>If you’ve watched the <Ref href="https://www.youtube.com/watch?v=MnrJzXM7a6o&t=207s">2007 iPhone keynote</Ref>, you probably remember Steve Jobs announcing 3 products (an iPod, a phone and an internet communicator) and repeating them until the audience realised he was talking about one device, <M>the iphone.</M></>,
  <>Or the <Ref href="https://www.youtube.com/watch?v=ffnspcID1lQ">MacBook Air launch</Ref> a year later, where he pulled the laptop out of a <M>paper thin, manila office envelope</M> and left the audience speechless.</>,
  <>Why do people still remember these moments almost 20 years later?</>,
  <>Ask anyone who watched them and they’ll remember these exact moments. <M>The envelope. “Are you getting it?”</M></>,
  <>These weren’t moments born out of fluke.</>,
  <>They took a team that understood the product in depth, narrowed down on the one feature that made it exceptional, and worked backwards to find the best way to show it.</>,
  <>Every great product has a feature that sets it apart from everything else out there, the kind that makes people stop in their tracks.</>,
  <>We call it <M>the aha moment.</M></>,
  <>Take the MacBook Air.</>,
];
const LIST: ReactNode[] = [
  <>Somebody at Apple sat with the laptop long enough to ask: of everything this does, what is truly aha? It wasn’t the processor or the battery, even though both were incredible at the time. It was how thin it was. Impossibly thin. 0.76 inches at its thickest point. That was the aha moment.</>,
  <>Once you know the aha moment is thinness, the question changes. How do you make millions of people <em>feel</em> how thin 0.76 inches is? A side-profile shot could work, but doesn’t reallyyyy do it. Definitely not a number on a slide. But an office envelope could. Everyone has held one. Everyone knows how flat it is. Pulling a laptop out of an envelope makes the audience understand something no spec sheet could ever tell them: this laptop is SO thin it can fit in an envelope.</>,
];
const AFTER: ReactNode[] = [
  <>Same with the iPhone. The aha moment was that 3 devices people carried separately were now one. Repeating the 3 products until the audience made the connection themselves is what made it land.</>,
  <>The problem is that building a great product and knowing what makes it interesting are two very different faculties. Most founders have the first, but not the second. They’ll show you 14 features, and the aha moment is buried somewhere in the 9th, or in an offhand comment a customer made on a sales call 6 months ago.</>,
  <>And having the eye and attention to detail to isolate what is interesting enough to steal a million people’s attention matters more today than it ever has. 4B+ people spend more than 4 hours a day on their phones. Attention is the new currency. 99% of content disappears into the void. .</>,
  <>As a Creative Director at Identity Labs, your job is to create the 1% that doesn’t.</>,
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/* The colour split (2026-12-12, the user: a slight colour distortion from all four corners, not a bend; no
   black round it): as a cheap lens's, red pulled a little outward and blue a little inward, nothing in the
   middle, most in the corners (SPLIT px each way), growing with the square of the distance. Green stays
   where it is, so nothing moves and links are where they show. One map for both, red the sideways shift,
   green the vertical (as Cd5Tv barrel()'s), used at +scale and -scale; at a quarter of the window. */
const SPLIT = 9; // at 1400px wide and up; less on narrower windows, whose text runs to the sides
function splitMap(W: number, H: number) {
  const c = document.createElement('canvas');
  const w = (c.width = Math.ceil(W / 4)), h = (c.height = Math.ceil(H / 4));
  const x = c.getContext('2d')!, img = x.createImageData(w, h), d = img.data;
  const diag = Math.hypot(W, H) / 2;
  for (let j = 0, i = 0; j < h; j++) {
    const py = ((j + 0.5) / h - 0.5) * H;
    for (let k = 0; k < w; k++, i += 4) {
      const px = ((k + 0.5) / w - 0.5) * W, r = Math.hypot(px, py) / diag;
      // the direction out from the middle, times r squared: -1…1
      d[i] = 127.5 + 127.5 * (px / diag) * r; d[i + 1] = 127.5 + 127.5 * (py / diag) * r; d[i + 2] = 128; d[i + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL();
}

type Lenis = { stop: () => void; start: () => void };

/** opens or closes the x-ray, or does what it is given (Cd9Join), through the set's glitch (Cd5Switch); at
    once if the glitch can't play */
export function ahaGlitch(what: boolean | (() => void)) {
  const apply = typeof what === 'function' ? what : () => window.dispatchEvent(new CustomEvent('cd9-aha', { detail: { open: what } }));
  const ev = new CustomEvent('cd9-glitch', { detail: { apply, played: false } });
  window.dispatchEvent(ev);
  if (!ev.detail.played) apply();
}

export default function Cd9Aha() {
  const [open, setOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const splitImg = useRef<SVGFEImageElement>(null);
  const splitRed = useRef<SVGFEDisplacementMapElement>(null);
  const splitBlue = useRef<SVGFEDisplacementMapElement>(null);

  useEffect(() => {
    const on = (ev: Event) => {
      const want = (ev as CustomEvent<{ open: boolean }>).detail.open;
      if (want) opener.current = document.activeElement as HTMLElement | null;
      setOpen(want);
    };
    window.addEventListener('cd9-aha', on);
    return () => window.removeEventListener('cd9-aha', on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    html.dataset.cd9Aha = '';
    lenis?.stop();
    const sc = scroller.current!;
    sc.scrollTop = 0;
    close.current?.focus({ preventScroll: true });
    const paras = [...sc.querySelectorAll<HTMLElement>('.cd9-aha-p')];
    let raf = 0;
    // each paragraph lighting up as its top comes up past the lower part of the screen
    const draw = () => {
      raf = 0;
      const H = window.innerHeight;
      for (const p of paras) {
        const t = clamp((H * 0.92 - p.getBoundingClientRect().top) / (H * 0.3));
        p.style.opacity = (0.16 + 0.84 * t).toFixed(3);
      }
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw();
    sc.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    const split = () => {
      const w = window.innerWidth, h = window.innerHeight, fe = splitImg.current!;
      for (const el of [fe, fe.parentElement!]) { el.setAttribute('width', `${w}`); el.setAttribute('height', `${h}`); }
      fe.setAttribute('href', splitMap(w, h));
      const s = 2 * SPLIT * Math.min(1, Math.max(0.25, w / 1400));
      splitRed.current!.setAttribute('scale', `${-s}`);
      splitBlue.current!.setAttribute('scale', `${s}`);
    };
    split();
    window.addEventListener('resize', split);
    /* the base glitch, all the while it is open (2026-12-12, the user): on a canvas at the
       window's pixels, fine and dense (2026-12-12, the user: a third's too coarse), about 30 times a
       second: dark static, faint, specks of a pixel or two; one-pixel hairlines torn across; a soft band
       rolling down; and every 1.5-4.5s a burst (a fifth of a second: torn lines lit, more static) with the
       words jolted a few pixels sideways and split red and blue (data-jolt, cd3.css). Not for reduced motion. */
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const c = cv.current!, x = c.getContext('2d')!, box = root.current!;
    let W = 0, Hc = 0, img: ImageData | null = null, px: Uint32Array | null = null;
    const fit = () => {
      W = c.width = Math.ceil(window.innerWidth); Hc = c.height = Math.ceil(window.innerHeight);
      img = x.createImageData(W, Hc); px = new Uint32Array(img.data.buffer);
    };
    const grey = (v: number, a: number) => ((a & 255) << 24) | (v << 16) | (v << 8) | v;
    let gl = 0, lastG = 0, burstUntil = 0, nextBurst = performance.now() + 1500 + Math.random() * 3000;
    const glitch = (now: number) => {
      gl = requestAnimationFrame(glitch);
      if (now - lastG < 33 || !px || !img) return;
      lastG = now;
      const burst = now < burstUntil;
      if (!burst && now >= nextBurst) {
        burstUntil = now + 120 + Math.random() * 100;
        nextBurst = now + 1500 + Math.random() * 3000;
        box.dataset.jolt = Math.random() < 0.5 ? 'l' : 'r';
      } else if (!burst && 'jolt' in box.dataset) delete box.dataset.jolt;
      px.fill(0);
      // static: sparse specks, each a few pixels long
      const specks = (W * Hc * (burst ? 0.016 : 0.005)) | 0;
      for (let k = 0; k < specks; k++) {
        const o = (Math.random() * W * Hc) | 0, run = 1 + ((Math.random() * 2) | 0), v = 120 + ((Math.random() * 135) | 0);
        for (let i = 0; i < run; i++) px[o + i] = grey(v, 40 + Math.random() * (burst ? 120 : 60));
      }
      // the rolling band: a few rows lighter, moving down the screen over 7s
      const band = ((now / 7000) % 1) * (Hc + 120) - 60;
      for (let r = Math.max(0, band | 0); r < Math.min(Hc, (band + 42) | 0); r++) {
        const o = r * W, a = 10 * Math.sin(((r - band) / 42) * Math.PI);
        for (let i = 0; i < W; i++) if (!px[o + i]) px[o + i] = grey(200, a);
      }
      // hairlines torn across: one or two, now and then; a burst's many, brighter
      const lines = burst ? 8 + ((Math.random() * 14) | 0) : Math.random() < 0.55 ? 1 + ((Math.random() * 3) | 0) : 0;
      for (let k = 0; k < lines; k++) {
        const r = (Math.random() * Hc) | 0, s0 = (Math.random() * W * 0.8) | 0, len = (W * (0.08 + Math.random() * (burst ? 0.8 : 0.35))) | 0;
        const v = 150 + ((Math.random() * 100) | 0), a = burst ? 120 + Math.random() * 110 : 40 + Math.random() * 60;
        for (let i = s0, o = r * W; i < Math.min(W, s0 + len); i++) if (Math.random() > 0.06) px[o + i] = grey(v, a);
      }
      x.putImageData(img, 0, 0);
    };
    if (!still) { fit(); gl = requestAnimationFrame(glitch); window.addEventListener('resize', fit); }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') ahaGlitch(false); };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf); cancelAnimationFrame(gl);
      window.removeEventListener('resize', fit);
      window.removeEventListener('resize', split);
      sc.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      window.removeEventListener('keydown', onKey);
      delete html.dataset.cd9Aha;
      lenis?.start();
      opener.current?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    // a click anywhere off the text's block closes it (the cursor a cross there, cd3.css): the block is the
    // title to the last paragraph, a little round them, gaps and line ends included (the user, 2026-12-12);
    // not when it ends a selection of the words
    <div role="dialog" aria-modal="true" aria-labelledby="cd9-aha-title">
    <div className="cd9-aha" ref={root}
      onClick={(e) => {
        const t = e.target as HTMLElement;
        if (t.closest('.cd9-aha-body')) return;
        if (window.getSelection()?.toString()) return;
        ahaGlitch(false);
      }}>
      <canvas className="cd9-aha-glitch" ref={cv} aria-hidden="true" />
      <div className="cd9-aha-scroll" ref={scroller} data-lenis-prevent="">
        <article className="cd9-aha-col">
          <div className="cd9-aha-body">
            <h2 id="cd9-aha-title" className="cd9-aha-title">So what is an ‘aha’ moment?</h2>
            {BODY.map((b, k) => <p key={k} className="cd9-aha-p">{b}</p>)}
            <ol className="cd9-aha-list">{LIST.map((b, k) => <li key={k} className="cd9-aha-p">{b}</li>)}</ol>
            {AFTER.map((b, k) => <p key={k} className="cd9-aha-p">{b}</p>)}
          </div>
        </article>
      </div>
    </div>
      {/* the colour split over the set's glass, then Close over both, so it is clicked where it shows */}
      <svg className="tv-bulge-defs" width="0" height="0" aria-hidden="true">
        <filter id="cd9-split" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage ref={splitImg} x="0" y="0" preserveAspectRatio="none" result="map" />
          <feDisplacementMap ref={splitRed} in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" />
          <feColorMatrix values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red" />
          <feDisplacementMap ref={splitBlue} in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue" />
          <feColorMatrix in="SourceGraphic" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" />
          <feBlend in2="red" mode="screen" />
          <feBlend in2="blue" mode="screen" />
        </filter>
      </svg>
      <div className="cd9-aha-split" aria-hidden="true" />
      <button type="button" className="cd9-aha-close" ref={close} onClick={() => ahaGlitch(false)}>Close ×</button>
    </div>,
    document.body,
  );
}
