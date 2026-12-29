'use client';

import { useEffect, useRef } from 'react';

/* The grains (2026-12-29): one fixed canvas behind the page, WebGL points moved here, at rest whenever nothing changes.
   - The opening: sand on a vibrating plate (Chladni's figures). It starts loose; each phrase, as its picture opens, shakes it, and it
     settles nearer the lines where the plate stands still: 10M+ views is the whole figure. A grain only ever goes to the line nearest
     where it first lay, so nothing flies about. They thin out to nothing round the sentence, wherever it is.
   - The end: the same grains gather into .hg-dog. The dog is Muybridge's greyhound (scripts/bake-hg-dog.py: dog.bin), one
     stride, each grain keeping to its own bit of the body from frame to frame; it stands mid-stride and runs under "Join us". */

const DOG = '/assets/hg-grains/dog.bin';
const MANY = 9000, FEW = 4500;            // grains; phones
const DUST = 0.07;                        // the share of them on the ground under the dog
const FIGURES: [a: number, b: number, settled: number][] = [[1, 3, 0], [1, 3, 0.5], [2, 5, 0.8], [3, 7, 1]]; // loose, then one a phrase
const SHAKE = 1100;                       // ms a tremor lasts
const STRIDE = 0.62;                      // seconds
const CLEAR = 170;                        // px round the sentence over which they thin out: fewer and fewer grains, never an edge
const LOOSE = 0.4;                        // the share of them that shows while they lie loose: the page opens quiet, and fills as it is read

const VERT = `attribute vec2 p; attribute float s; attribute float n; uniform float share; uniform vec2 view; uniform float dpr; uniform vec4 box; uniform float clear; varying float a;
void main() {
  gl_Position = vec4(p.x / view.x * 2. - 1., 1. - p.y / view.y * 2., 0., 1.);
  gl_PointSize = s * dpr + 1.;
  vec2 d = max(max(box.xy - p, p - box.zw), 0.);
  float here = smoothstep(6., clear, length(d)) * share; // each grain has its own number: it shows where enough of them do
  a = smoothstep(n - .04, n + .04, here * 1.08 - .04);
}`;
const FRAG = `precision mediump float; varying float a;
void main() { float r = length(gl_PointCoord - .5); gl_FragColor = vec4(.102, .102, .102, 1.) * (1. - smoothstep(.34, .5, r)) * a * .82; }`;

type Dog = { slots: number; frames: number; next: Uint16Array; at: Uint16Array };

const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());

export default function Grains() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current, page = c?.closest('main');
    const gl = c?.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    const intro = page?.querySelector<HTMLElement>('.hg-intro'), line = page?.querySelector<HTMLElement>('.hg-line');
    const place = page?.querySelector<HTMLElement>('.hg-dog'), join = page?.querySelector<HTMLElement>('.hg-join-go');
    if (!c || !gl || !intro || !line || !place || !join) return; // no WebGL: the page without grains
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)'), touch = window.matchMedia('(hover: none)');

    const N = window.innerWidth < 700 ? FEW : MANY, dust = Math.round(N * DUST);
    const pos = new Float32Array(N * 2), size = new Float32Array(N), own = new Float32Array(N * 2), pace = new Float32Array(N), rank = new Float32Array(N);
    for (let i = 0; i < N; i++) { size[i] = 1.15 + Math.random() ** 2 * 1.1; own[i * 2] = gauss(); own[i * 2 + 1] = gauss(); pace[i] = 0.6 + Math.random() * 0.8; rank[i] = Math.random(); }
    let figures: Float32Array[] = [], W = 0, H = 0, dpr = 1;

    // the plate: a square as wide as the window's longer side, about its middle. How far it swings at a point, and which way that grows
    const plate = (x: number, y: number, a: number, b: number) => {
      const P = Math.PI, ax = Math.cos(a * P * x), bx = Math.cos(b * P * x), ay = Math.cos(a * P * y), by = Math.cos(b * P * y);
      return [ax * by - bx * ay,
        P * (b * Math.sin(b * P * x) * ay - a * Math.sin(a * P * x) * by),
        P * (a * bx * Math.sin(a * P * y) - b * ax * Math.sin(b * P * y))];
    };
    const layout = () => {
      W = c.clientWidth; H = c.clientHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      const half = Math.max(W, H) / 2, cols = Math.max(1, Math.round(Math.sqrt(N * W / H))), rows = Math.ceil(N / cols);
      // loose: evenly spread, each somewhere in its own square
      const loose = new Float32Array(N * 2);
      for (let i = 0; i < N; i++) {
        loose[i * 2] = ((i % cols) + Math.random()) / cols * W;
        loose[i * 2 + 1] = (Math.floor(i / cols) + Math.random()) / rows * H;
      }
      figures = FIGURES.map(([a, b, settled]) => {
        if (!settled) return loose;
        const out = new Float32Array(N * 2);
        for (let i = 0; i < N; i++) {
          const x0 = (loose[i * 2] - W / 2) / half, y0 = (loose[i * 2 + 1] - H / 2) / half;
          let x = x0, y = y0;
          for (let n = 0; n < 14; n++) {
            const [f, fx, fy] = plate(x, y, a, b), g = fx * fx + fy * fy + 0.6, most = 0.012;
            const dx = -f * fx / g, dy = -f * fy / g, k = Math.min(1, most / (Math.hypot(dx, dy) || 1));
            x += dx * k; y += dy * k;
          }
          out[i * 2] = W / 2 + (x0 + (x - x0) * settled) * half + own[i * 2] * 2.6;
          out[i * 2 + 1] = H / 2 + (y0 + (y - y0) * settled) * half + own[i * 2 + 1] * 2.6;
        }
        return out;
      });
    };

    // the drawing
    let look: { view: WebGLUniformLocation | null; dpr: WebGLUniformLocation | null; box: WebGLUniformLocation | null; clear: WebGLUniformLocation | null; share: WebGLUniformLocation | null } | null = null;
    const setup = () => {
      const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { look = null; return; }
      gl.useProgram(prog);
      const p = gl.getAttribLocation(prog, 'p'), s = gl.getAttribLocation(prog, 's');
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, size, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(s); gl.vertexAttribPointer(s, 1, gl.FLOAT, false, 0, 0);
      const n = gl.getAttribLocation(prog, 'n');
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, rank, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(n); gl.vertexAttribPointer(n, 1, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); // stays bound: the positions
      gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      look = { view: gl.getUniformLocation(prog, 'view'), dpr: gl.getUniformLocation(prog, 'dpr'), box: gl.getUniformLocation(prog, 'box'), clear: gl.getUniformLocation(prog, 'clear'), share: gl.getUniformLocation(prog, 'share') };
    };
    const draw = () => {
      if (!look) return;
      const r = line.getBoundingClientRect(), wide = W >= 700;
      gl.viewport(0, 0, c.width, c.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(look.view, W, H); gl.uniform1f(look.dpr, dpr); gl.uniform1f(look.clear, wide ? CLEAR : CLEAR * 0.4); gl.uniform1f(look.share, share);
      gl.uniform4f(look.box, r.left - (wide ? 16 : 0), r.top, r.right + (wide ? 16 : 0), r.bottom);
      gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, N);
    };

    // the dog: where a grain belongs in it now. After a stride each grain goes on as the one it has become (next)
    let dog: Dog | null = null, asked = false, step = 3 /* at rest: the full stretch */, speed = 0, ground = 0, share = LOOSE;
    let slot = new Uint16Array(0);
    const fetchDog = () => {
      if (asked) return;
      asked = true;
      fetch(DOG).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then((b) => {
        const d = new Uint16Array(b), slots = d[0], frames = d[1];
        dog = { slots, frames, next: d.subarray(2, 2 + slots), at: d.subarray(2 + slots) };
        slot = Uint16Array.from({ length: N }, (_, i) => i % slots);
        wake(3000);
      }).catch(() => { asked = false; });
    };

    let figure = 0, asDog = false, since = -1e9, shook = -1e9, until = 0, raf = 0, last = 0, over = false, top = 0;
    const running = () => !!dog && asDog && !calm.matches && !document.hidden && (over || (touch.matches && place.getBoundingClientRect().top < H * 0.45));
    const now4 = () => {
      const on = intro.querySelector<HTMLElement>('.hg-slot[data-on]'), r = intro.getBoundingClientRect();
      if (r.bottom < window.innerHeight * 0.98) return 3;
      return on ? Number(on.dataset.slot) : r.top > -60 ? 0 : figure; // between two pictures: as it was
    };

    const tick = (time: number) => {
      raf = 0;
      const dt = Math.min(34, time - last) / 1000, box = place.getBoundingClientRect(), quiet = calm.matches;
      last = time;
      if (box.top < window.innerHeight * 2.2) fetchDog();
      const nowDog = !!dog && box.top < window.innerHeight * (asDog ? 0.8 : 0.7), f = now4();
      if (nowDog !== asDog || f !== figure) {
        if (!nowDog) shook = time;
        asDog = nowDog; figure = f; since = time; until = Math.max(until, time + 3200);
      }
      speed += ((running() ? 1 : 0) - speed) * (1 - Math.exp(-dt * 5));
      if (speed < 0.004) speed = 0;
      const show = asDog || figure ? 1 : LOOSE;
      share = quiet ? show : share + (show - share) * (1 - Math.exp(-dt * 2.6));
      const go = Math.min(1, (time - since) / 1300), hold = asDog ? 2 + 26 * go * go + 90 * Math.max(0, Math.min(1, (time - since - 1300) / 900)) : 1.5 + 5 * go; // slow to leave, then sure; once in the dog, with it to the frame, or a run smears
      if (asDog && dog) {
        const { slots, frames, next, at } = dog;
        step += speed * dt / STRIDE * frames; ground += speed * dt / STRIDE * 0.95;
        while (step >= frames) { step -= frames; for (let i = 0; i < N; i++) slot[i] = next[slot[i]]; }
        const k = Math.floor(step), t = step - k, a = k * slots * 2, b = ((k + 1) % frames) * slots * 2, turn = k + 1 === frames;
        const w = box.width / 65535, h = box.height / 65535, spread = box.width * 0.0016, moved = box.top - top;
        for (let i = 0; i < N; i++) {
          let x, y;
          if (i < dust) { // the ground, going by under it
            const u = (((i * 0.61803) % 1) - ground * (0.8 + pace[i] * 0.2)) % 1;
            x = box.left + ((u + 1) % 1 * 1.16 - 0.08) * box.width; y = box.top + box.height * (0.965 + own[i * 2 + 1] * 0.007);
            if (Math.abs(x - pos[i * 2]) > box.width * 0.6 && go >= 1) pos[i * 2] = x; // round to the other side, not back across
          } else {
            const s = slot[i] * 2, e = turn ? next[slot[i]] * 2 : s;
            x = box.left + (at[a + s] * (1 - t) + at[b + e] * t) * w + own[i * 2] * spread;
            y = box.top + (at[a + s + 1] * (1 - t) + at[b + e + 1] * t) * h + own[i * 2 + 1] * spread;
          }
          const m = quiet ? 1 : 1 - Math.exp(-dt * hold * pace[i]);
          pos[i * 2 + 1] += moved; // with the page
          pos[i * 2] += (x - pos[i * 2]) * m; pos[i * 2 + 1] += (y - pos[i * 2 + 1]) * m;
        }
      } else {
        const to = figures[figure], [a, b] = FIGURES[figure], half = Math.max(W, H) / 2;
        const shake = quiet ? 0 : Math.max(0, 1 - (time - shook) / SHAKE) ** 2 * 7 * Math.min(1, dt * 60);
        for (let i = 0; i < N; i++) {
          const m = quiet ? 1 : 1 - Math.exp(-dt * hold * pace[i]);
          let x = pos[i * 2], y = pos[i * 2 + 1];
          if (shake > 0.02) { // they jump where the plate swings, and lie still on its lines
            const swing = Math.abs(plate((x - W / 2) / half, (y - H / 2) / half, a, b)[0]) * shake + shake * 0.12;
            x += (Math.random() - 0.5) * 2 * swing; y += (Math.random() - 0.5) * 2 * swing;
          }
          pos[i * 2] = x + (to[i * 2] - x) * m; pos[i * 2 + 1] = y + (to[i * 2 + 1] - y) * m;
        }
      }
      top = box.top;
      draw();
      if (!document.hidden && (time < until || speed > 0 || running())) raf = requestAnimationFrame(tick);
    };
    const wake = (ms: number) => {
      const t = performance.now();
      until = Math.max(until, t + ms);
      if (!raf) { last = t; raf = requestAnimationFrame(tick); }
    };

    layout(); setup();
    figure = now4(); pos.set(figures[figure]); top = place.getBoundingClientRect().top;
    wake(400);
    document.fonts.ready.then(() => wake(400));

    const seen = new MutationObserver(() => wake(1600)); // a picture has opened: the phrase has landed
    intro.querySelectorAll('.hg-slot').forEach((e) => seen.observe(e, { attributes: true, attributeFilter: ['data-on'] }));
    const onScroll = () => wake(1800); // the sentence goes on moving for a while after the page has stopped
    const onSize = () => {
      if (c.clientWidth === W && c.clientHeight === H && Math.min(2, window.devicePixelRatio || 1) === dpr) return;
      layout();
      if (!asDog) pos.set(figures[figure]);
      wake(1800);
    };
    const enter = () => { over = true; wake(400); }, leave = () => { over = false; wake(400); };
    const onShow = () => { if (!document.hidden) wake(400); };
    const lost = (e: Event) => { e.preventDefault(); look = null; }, back = () => { setup(); wake(400); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onSize);
    document.addEventListener('visibilitychange', onShow);
    for (const t of ['pointerenter', 'focus']) join.addEventListener(t, enter);
    for (const t of ['pointerleave', 'blur']) join.addEventListener(t, leave);
    c.addEventListener('webglcontextlost', lost); c.addEventListener('webglcontextrestored', back);
    return () => {
      cancelAnimationFrame(raf); raf = 1; seen.disconnect(); // raf = 1: a late wake (the dog, the fonts) starts nothing
      window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onSize); document.removeEventListener('visibilitychange', onShow);
      for (const t of ['pointerenter', 'focus']) join.removeEventListener(t, enter);
      for (const t of ['pointerleave', 'blur']) join.removeEventListener(t, leave);
      c.removeEventListener('webglcontextlost', lost); c.removeEventListener('webglcontextrestored', back);
    };
  }, []);

  return <canvas className="hg-grains" ref={canvas} aria-hidden="true" />;
}
