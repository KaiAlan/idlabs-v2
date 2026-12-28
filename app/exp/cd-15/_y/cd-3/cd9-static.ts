/* The dark's base glitch (the 'aha' x-ray's, Cd9Aha; /exp/cd-10's dark deck too): faint static, hairlines, a
   rolling band, on canvas `c` at the window's pixels, about 30 times a second; every 1.5-4.5s a burst, `box`
   given data-jolt for it. Returns what stops it. Not to be started for reduced motion. */
/* `loud` (/exp/cd-12's 'aha', 2026-12-16, the user: "glitches and much grains and colour distortion"): grain
   four times as dense, some of it red or blue, torn lines fringed red and blue, bursts twice as often with
   coloured bars across them, and `--cd-sx` on `box` (px) for its CSS to split red from blue by, jittering. */
export function startStatic(c: HTMLCanvasElement, box: HTMLElement, { loud = false }: { loud?: boolean } = {}) {
  const x = c.getContext('2d')!;
  let W = 0, Hc = 0, img: ImageData | null = null, px: Uint32Array | null = null;
  const fit = () => {
    W = c.width = Math.ceil(window.innerWidth); Hc = c.height = Math.ceil(window.innerHeight);
    img = x.createImageData(W, Hc); px = new Uint32Array(img.data.buffer);
  };
  const grey = (v: number, a: number) => ((a & 255) << 24) | (v << 16) | (v << 8) | v;
  const rgba = (r: number, g: number, b: number, a: number) => ((a & 255) << 24) | (b << 16) | (g << 8) | r;
  const tint = (a: number) => (Math.random() < 0.5 ? rgba(255, 50, 70, a) : rgba(50, 160, 255, a));
  let gl = 0, lastG = 0, burstUntil = 0, nextBurst = performance.now() + 1500 + Math.random() * 3000;
  const glitch = (now: number) => {
    gl = requestAnimationFrame(glitch);
    if (now - lastG < 33 || !px || !img) return;
    lastG = now;
    /* /exp/cd-12 (2026-12-16, the user): where the page is quiet (html[data-tv-calm], Cd12Calm), the specks alone:
       no rolling band, no bursts, no torn hairlines */
    const calm = !loud && 'tvCalm' in document.documentElement.dataset;
    const burst = !calm && now < burstUntil;
    if (calm) nextBurst = Math.max(nextBurst, now + 1500);
    if (!burst && !calm && now >= nextBurst) {
      burstUntil = now + 120 + Math.random() * (loud ? 160 : 100);
      nextBurst = now + (loud ? 700 + Math.random() * 1500 : 1500 + Math.random() * 3000);
      box.dataset.jolt = Math.random() < 0.5 ? 'l' : 'r';
    } else if (!burst && 'jolt' in box.dataset) delete box.dataset.jolt;
    px.fill(0);
    if (loud) box.style.setProperty('--cd-sx', `${((burst ? 6 + Math.random() * 9 : 1.5 + Math.random() * 2.5) * (Math.random() < 0.5 ? -1 : 1)).toFixed(1)}px`);
    // static: sparse specks, each a few pixels long
    const specks = (W * Hc * (loud ? (burst ? 0.05 : 0.022) : burst ? 0.016 : 0.005)) | 0;
    for (let k = 0; k < specks; k++) {
      const o = (Math.random() * W * Hc) | 0, run = 1 + ((Math.random() * 2) | 0), v = 120 + ((Math.random() * 135) | 0);
      const a = loud ? 60 + Math.random() * (burst ? 170 : 110) : 40 + Math.random() * (burst ? 120 : 60);
      const p = loud && Math.random() < 0.18 ? tint(a) : grey(v, a);
      for (let i = 0; i < run; i++) px[o + i] = p;
    }
    // the rolling band: a few rows lighter, moving down the screen over 7s
    const band = ((now / 7000) % 1) * (Hc + 120) - 60;
    if (!calm) for (let r = Math.max(0, band | 0); r < Math.min(Hc, (band + 42) | 0); r++) {
      const o = r * W, a = (loud ? 18 : 10) * Math.sin(((r - band) / 42) * Math.PI);
      for (let i = 0; i < W; i++) if (!px[o + i]) px[o + i] = grey(200, a);
    }
    // hairlines torn across: one or two, now and then; a burst's many, brighter
    const lines = calm ? 0 : loud ? (burst ? 14 + ((Math.random() * 18) | 0) : 2 + ((Math.random() * 5) | 0))
      : burst ? 8 + ((Math.random() * 14) | 0) : Math.random() < 0.55 ? 1 + ((Math.random() * 3) | 0) : 0;
    for (let k = 0; k < lines; k++) {
      const r = 1 + ((Math.random() * (Hc - 2)) | 0), s0 = (Math.random() * W * 0.8) | 0, len = (W * (0.08 + Math.random() * (burst ? 0.8 : 0.35))) | 0;
      const v = 150 + ((Math.random() * 100) | 0), a = burst ? 120 + Math.random() * 110 : 40 + Math.random() * 60;
      for (let i = s0, o = r * W; i < Math.min(W, s0 + len); i++) if (Math.random() > 0.06) {
        px[o + i] = grey(v, a);
        // its fringes: red a row above and a little left, blue a row below and a little right
        if (loud) { if (i > 3) px[o - W + i - 3] = rgba(255, 50, 70, a * 0.8); if (i + 3 < W) px[o + W + i + 3] = rgba(50, 160, 255, a * 0.8); }
      }
    }
    // a burst's bars: a few slabs of rows washed red, blue or white, part way across
    if (loud && burst) for (let k = 2 + ((Math.random() * 4) | 0); k > 0; k--) {
      const r0 = (Math.random() * Hc) | 0, h = 3 + ((Math.random() * 36) | 0), s0 = (Math.random() * W * 0.6) | 0, len = (W * (0.2 + Math.random() * 0.8)) | 0;
      const a = 30 + Math.random() * 50, q = Math.random(), p = q < 0.4 ? rgba(255, 50, 80, a) : q < 0.8 ? rgba(40, 170, 255, a) : grey(230, a);
      for (let r = r0; r < Math.min(Hc, r0 + h); r++) for (let i = s0, o = r * W; i < Math.min(W, s0 + len); i++) if (!px[o + i]) px[o + i] = p;
    }
    x.putImageData(img, 0, 0);
  };
  fit();
  gl = requestAnimationFrame(glitch);
  window.addEventListener('resize', fit);
  return () => {
    cancelAnimationFrame(gl);
    window.removeEventListener('resize', fit);
    x.clearRect(0, 0, W, Hc);
    delete box.dataset.jolt;
    box.style.removeProperty('--cd-sx');
  };
}
