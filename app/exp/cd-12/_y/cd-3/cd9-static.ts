/* The dark's base glitch (the 'aha' x-ray's, Cd9Aha; /exp/cd-10's dark deck too): faint static, hairlines, a
   rolling band, on canvas `c` at the window's pixels, about 30 times a second; every 1.5-4.5s a burst, `box`
   given data-jolt for it. Returns what stops it. Not to be started for reduced motion. */
export function startStatic(c: HTMLCanvasElement, box: HTMLElement) {
  const x = c.getContext('2d')!;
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
    /* /exp/cd-12 (2026-12-16, the user): where the page is quiet (html[data-tv-calm], Cd12Calm), the specks alone:
       no rolling band, no bursts, no torn hairlines */
    const calm = 'tvCalm' in document.documentElement.dataset;
    const burst = !calm && now < burstUntil;
    if (calm) nextBurst = Math.max(nextBurst, now + 1500);
    if (!burst && !calm && now >= nextBurst) {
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
    if (!calm) for (let r = Math.max(0, band | 0); r < Math.min(Hc, (band + 42) | 0); r++) {
      const o = r * W, a = 10 * Math.sin(((r - band) / 42) * Math.PI);
      for (let i = 0; i < W; i++) if (!px[o + i]) px[o + i] = grey(200, a);
    }
    // hairlines torn across: one or two, now and then; a burst's many, brighter
    const lines = calm ? 0 : burst ? 8 + ((Math.random() * 14) | 0) : Math.random() < 0.55 ? 1 + ((Math.random() * 3) | 0) : 0;
    for (let k = 0; k < lines; k++) {
      const r = (Math.random() * Hc) | 0, s0 = (Math.random() * W * 0.8) | 0, len = (W * (0.08 + Math.random() * (burst ? 0.8 : 0.35))) | 0;
      const v = 150 + ((Math.random() * 100) | 0), a = burst ? 120 + Math.random() * 110 : 40 + Math.random() * 60;
      for (let i = s0, o = r * W; i < Math.min(W, s0 + len); i++) if (Math.random() > 0.06) px[o + i] = grey(v, a);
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
  };
}
