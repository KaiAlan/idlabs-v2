'use client';

import { useEffect, useRef } from 'react';

/* The track (2026-12-29): one canvas fixed behind the page, drawn only while something moves. A loop with rounded corners, LANES wide,
   seen from above and as long as the page; the text is always in its infield, so no line ever crosses a word.
   - The camera: while the opening sentence is held on the screen the track goes by behind it (PASS screens of it), then it moves with
     the page.
   - The runner: a line in lane 3, anticlockwise as they are run: off the start as the first phrase is read, round the first bend, down
     the left, round the last bend to the finish.
   - The dog: Muybridge's greyhound (scripts/bake-hg-track-dog.py). It runs in as the last fold arrives; under "Join us" it goes
     through the finish and round again, for as long as the pointer stays. */

const LANES = 6, MINE = 2;            // the runner's lane, from the inside, counted from 0
const PASS = 1.7;                     // screens
const LINE = '#d6d6d6', MARK = '#b4b4b4', INK = '#1a1a1a';
const DOG = '/assets/hg-track/dog.webp', CELL = [440, 204], FEET = 192, REST = 4; // its frame at rest: the full stretch
const STRIDE = 2;                     // of its own length

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const soft = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };

export default function Track() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current, page = c?.closest('main'), g = c?.getContext('2d');
    const intro = page?.querySelector<HTMLElement>('.hg-intro'), line = page?.querySelector<HTMLElement>('.hg-line');
    const end = page?.querySelector<HTMLElement>('.hg-end'), join = page?.querySelector<HTMLElement>('.hg-end-go');
    if (!c || !g || !intro || !line || !end || !join) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

    let W = 0, H = 0, lane = 0, r = 0, x0 = 0, x1 = 0, y0 = 0, y1 = 0; // the infield, in the track's own px (its y: 0 at the top of the first screen)
    let stagger = 0, start = 0, finish = 0, dogW = 0, dogX = 0, dogY = 0, lastBend = 0;
    let head = 0, raf = 0, last = 0;
    let run = 0, speed = 0, over = false, here = false; // the dog: how far past its place it has run, px

    // px of scroll while the sentence is held, and where the camera is for a scroll
    const held = () => Math.max(1, intro.offsetHeight - H);
    const camera = () => { const y = Math.max(0, window.scrollY - intro.offsetTop), h = held(); return y < h ? (y / h) * PASS * H : PASS * H + y - h; };

    const foot = () => (PASS + 1) * H + end.offsetHeight; // the page's own foot: the held screen, then the last fold

    // a point `s` px along lane `off` px out from the infield, anticlockwise from the top straight's right end, and its heading. s is measured on the runner's line
    const mid = () => (MINE + 0.5) * lane;
    const parts = () => { const R = r + mid(), top = x1 - x0 - 2 * r, side = y1 - y0 - 2 * r; return { R, top, side, turn: (Math.PI / 2) * R }; };
    const at = (s: number, off = mid()): [x: number, y: number, a: number] => {
      const { top, side, turn } = parts(), R = r + off;
      if (s < top) return [x1 - r - s, y0 - off, Math.PI];
      s -= top;
      if (s < turn) { const a = s / turn * Math.PI / 2; return [x0 + r - R * Math.sin(a), y0 + r - R * Math.cos(a), Math.PI - a]; }
      s -= turn;
      if (s < side) return [x0 - off, y0 + r + s, Math.PI / 2];
      s -= side;
      if (s < turn) { const a = s / turn * Math.PI / 2; return [x0 + r - R * Math.cos(a), y1 - r + R * Math.sin(a), Math.PI / 2 - a]; }
      s -= turn;
      return [x0 + r + s, y1 + off, 0];
    };

    const layout = () => {
      W = c.clientWidth; H = c.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wide = W >= 700, text = line.offsetHeight;
      // wide: room in the infield for the sentence and the picture that opens past its end. On a phone the straights are off its sides, their inside line down its edge
      const half = wide ? Math.min(W / 2 - 40, line.offsetWidth / 2 + Math.max(72, W * 0.072)) : W / 2 - 9;
      const first = calm.matches ? (H - text) / 2 : H - text - Math.max(18, H * 0.055); // where the sentence first stands (HgIntro `low`)
      y0 = first - (wide ? 56 : 40);
      lane = Math.max(12, Math.min(wide ? (W / 2 - half) / (LANES + 0.4) : 30, (y0 - 66) / LANES, 60));
      if (wide) lane = Math.max(lane, Math.min(26, (y0 - 66) / LANES)); // a narrow window: the outer lanes run off it
      r = Math.min(half * 0.55, wide ? 210 : 90);
      x0 = W / 2 - half; x1 = W / 2 + half;
      y1 = foot() - LANES * lane - Math.max(20, H * 0.035);
      const { top, side, turn } = parts();
      stagger = lane * 1.1; start = top * 0.16 + MINE * stagger; lastBend = top + turn + side;
      dogW = Math.min(wide ? 520 : W * 0.72, H * 0.6);
      dogX = W / 2 - dogW * (wide ? 0.5 : 0.54); dogY = y1 + mid() + lane * 0.5; // its feet on the lane's outer line
      finish = lastBend + turn + Math.max(0, dogX + dogW * 0.3 - x0 - r); // the line ends under the dog
      page!.style.setProperty('--foot', `${Math.round(foot() - dogY + dogW * CELL[1] / CELL[0] + 8)}px`);
    };

    // how far the runner is for a camera: kept a little under the middle of the screen, off the start and into the finish softly
    const runner = (cam: number) => {
      const { top, turn } = parts(), stop = foot() - H;
      const y = cam + H * 0.62, down = top + turn + Math.max(0, y - y0 - r);
      const off = start + (Math.min(down, lastBend) - start) * soft(cam / (H * 0.62));
      return off + (finish - off) * soft((cam - (stop - H * 0.55)) / (H * 0.53));
    };

    let sheet: HTMLImageElement | null = null;
    const fetchDog = () => {
      if (sheet) return;
      sheet = new Image(); sheet.onload = () => wake(); sheet.src = DOG;
    };

    const across = (s: number, from: number, to: number) => { const a = at(s, from * lane), b = at(s, to * lane); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); };
    const draw = (cam: number) => {
      const near = (s: number) => { const y = at(s)[1] - cam; return y > -lane * LANES - 80 && y < H + lane * LANES + 80; };
      g.clearRect(0, 0, W, H);
      g.save(); g.translate(0, -cam);
      // the lanes
      g.lineWidth = 1; g.strokeStyle = LINE; g.beginPath();
      for (let i = 0; i <= LANES; i++) { const o = i * lane; g.roundRect(x0 - o, y0 - o, x1 - x0 + 2 * o, y1 - y0 + 2 * o, r + o); }
      g.stroke();

      // the start: each lane a little further on than the one inside it, and its number behind it
      g.strokeStyle = MARK; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i < LANES; i++) across(start + (i - MINE) * stagger, i, i + 1);
      g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const say = (t: string, s: number, l: number, size: number, tint: string, turned = true) => {
        const [x, y, a] = at(s, l * lane); g.save(); g.translate(x, y); if (turned) g.rotate(a); g.fillStyle = tint;
        g.font = `400 ${size}px 'Season Mix', serif`; g.fillText(t, 0, size * 0.06); g.restore();
      };
      for (let i = 0; i < LANES; i++) say(String(i + 1), start + (i - MINE) * stagger - lane * 0.62, i + 0.5, lane * 0.62, i === MINE ? INK : MARK, false);

      // down the straight: a mark across the lines every so often, and the distance; they are what is seen to move
      const { top, side, turn } = parts(), from = top + turn, gap = Math.max(110, lane * 4), n = Math.floor(side / gap);
      g.strokeStyle = MARK; g.lineWidth = 1; g.beginPath();
      for (let k = 1; k < n; k++) {
        const s = from + k * gap;
        if (!near(s)) continue;
        if (k % 4) for (let i = 1; i < LANES; i++) across(s, i - 0.09, i + 0.09); else across(s, 0, LANES);
        // the far straight: the same marks, the other side
        const y = at(s)[1];
        if (k % 4) for (let i = 1; i < LANES; i++) { g.moveTo(x1 + (i - 0.09) * lane, y); g.lineTo(x1 + (i + 0.09) * lane, y); } else { g.moveTo(x1, y); g.lineTo(x1 + LANES * lane, y); }
      }
      g.stroke();
      for (let k = 4; k < n; k += 4) if (near(from + k * gap)) say(`${k * 25}`, from + k * gap + lane * 0.7, 0.5, lane * 0.42, MARK);

      // the finish
      const f = finish + Math.min(dogW * 0.98, W - lane * 0.8 - at(finish)[0]); // never off a phone's side
      if (near(f)) {
        const size = lane / 4, x = at(f)[0];
        g.fillStyle = INK;
        for (let i = 0; i < LANES * 4; i++) g.fillRect(x + (i % 2 ? size : 0), y1 + i * size, size, size);
      }

      // the runner's line: long, and fainter the further back
      const tail = Math.min(head - start, H * 1.15), bits = Math.max(1, Math.ceil(tail / 14));
      if (tail > 1) {
        g.lineWidth = Math.max(2, lane * 0.075); g.lineCap = 'butt';
        for (let i = 0; i < bits; i++) {
          const a = at(head - tail * (1 - i / bits)), b = at(head - tail * (1 - (i + 1) / bits) + (i + 1 < bits ? 1 : 0)), t = Math.round(255 - 229 * ((i + 1) / bits) ** 1.6); // tints, not see-through ink: where two bits overlap it would show
          g.strokeStyle = `rgb(${t} ${t} ${t})`; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
        }
      }
      const [hx, hy] = at(head);
      g.fillStyle = INK; g.beginPath(); g.arc(hx, hy, Math.max(3.5, lane * 0.15), 0, 7); g.fill();

      // the dog
      if (sheet?.complete && sheet.naturalWidth && here) {
        const span = W + dogW * 1.3, stride = span / Math.max(1, Math.round(span / (dogW * STRIDE)));
        const k = (REST + Math.floor(run / stride * 12)) % 12, w = sheet.naturalWidth / 3, h = sheet.naturalHeight / 4;
        let x = dogX + run;
        if (x > W + dogW * 0.05) x -= span;
        const high = dogW * CELL[1] / CELL[0];
        g.drawImage(sheet, (k % 3) * w, Math.floor(k / 3) * h, w, h, x, dogY - high * FEET / CELL[1], dogW, high);
      }
      g.restore();
    };

    const tick = (time: number) => {
      raf = 0;
      const dt = Math.min(40, time - last) / 1000, cam = camera(), stop = foot() - H, quiet = calm.matches;
      last = time;
      if (cam > stop - H * 1.6) fetchDog();
      const to = runner(cam);
      head = quiet ? to : head + (to - head) * (1 - Math.exp(-dt * 9));
      if (Math.abs(to - head) < 0.3) head = to;
      // the dog comes in from the left once its straight is on the screen, and waits off it until then
      const span = W + dogW * 1.3, arrived = cam > stop - H * 0.3;
      if (arrived !== here && sheet?.complete && sheet.naturalWidth) { here = arrived; run = here && !quiet ? span - (dogX + dogW * 1.2) : 0; speed = here && !quiet ? W * 1.1 : 0; }
      if (here && !quiet) {
        const top = Math.max(700, W * 1.15), left = run > 0 ? span - run : 0;
        const want = over ? top : left > 0.5 ? Math.min(top, Math.sqrt(2 * top * 1.5 * left) + 40) : 0; // let go: on round to its place, slowing into it
        speed += (want - speed) * (1 - Math.exp(-dt * (over ? 5 : 14)));
        run += speed * dt;
        if (run >= span) run = over ? run - span : 0;
        if (!over && run === 0) speed = 0;
      }
      draw(cam);
      if (!document.hidden && (head !== to || (here && (over || run > 0) && !quiet))) raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf) { last = performance.now() - 16; raf = requestAnimationFrame(tick); } };
    const again = () => { layout(); head = runner(camera()); wake(); };

    again();
    document.fonts.load("400 20px 'Season Mix'").then(again, () => {});
    const sizes = new ResizeObserver(again); // the window, or the sentence in its own font
    sizes.observe(c); sizes.observe(line);
    const enter = () => { over = true; wake(); }, leave = () => { over = false; wake(); };
    window.addEventListener('scroll', wake, { passive: true });
    document.addEventListener('visibilitychange', wake);
    for (const t of ['pointerenter', 'focus']) join.addEventListener(t, enter);
    for (const t of ['pointerleave', 'pointercancel', 'blur']) join.addEventListener(t, leave);
    return () => {
      cancelAnimationFrame(raf); raf = 1; sizes.disconnect(); // raf = 1: a late wake (the font, the dog) starts nothing
      window.removeEventListener('scroll', wake); document.removeEventListener('visibilitychange', wake);
      for (const t of ['pointerenter', 'focus']) join.removeEventListener(t, enter);
      for (const t of ['pointerleave', 'pointercancel', 'blur']) join.removeEventListener(t, leave);
    };
  }, []);

  return <canvas className="hg-track" ref={canvas} aria-hidden="true" />;
}
