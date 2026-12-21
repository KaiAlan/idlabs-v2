'use client';

import { useEffect, useRef } from 'react';

/* The CD drawn for real (/exp/cd-12 and cd-13, 2026-12-19, the user: "the shine is good but looks fake, can't we make
   this in real 3D, or a shader"): a WebGL fragment shader lighting a tilted disc as the thing it is.
   - The data side is a reflection grating: circular tracks 1.6µm apart. Its rainbow is the grating equation solved per
     pixel, d·((L+V)·g) = mλ along the radial g, for the first three orders, each wavelength's colour by Zucconi's fit of
     the visible spectrum, kept to where (L+V) has little across the tracks (the cone the orders lie in).
   - The metal: an anisotropic (Ward) highlight, tight along the tracks and wide across them, which is what draws a real
     CD's bright streak through its middle toward the light; and a soft studio around it, reflected, smeared across the
     tracks as brushed metal smears it.
   - Its build: the hole; the clear plastic hub (see-through, its stacking ring); the mirror band; the data area, a faint
     unevenness in it and a printed code round the hub that turn with it; the rim.
   - The light at the pointer, a little in front of the disc; with no pointer, drifting. The disc tilts toward the pointer
     (here in the light, and by the caller as a CSS 3D tilt). It turns slowly, faster as it is pulled (--pull on the host).
   Fed: the pointer (screen px), and read each frame: the host's rect and --pull. Draws only while on screen. */

const VS = `#version 300 es
in vec2 p; out vec2 q;
void main() { q = p; gl_Position = vec4(p, 0., 1.); }`;

const FS = `#version 300 es
precision highp float;
in vec2 q; out vec4 o;
uniform vec3 uL;      // the light, disc units (R = 1; x right, y up, z toward the viewer)
uniform vec2 uTilt;   // the disc's tilt: its normal's x and y
uniform float uSpin;  // its turn, radians
uniform float uPx;    // a pixel, in disc units (for the edges)
uniform sampler2D uInk; // the print: its alpha the ink, the disc's own picture (R = 1 to the texture's edge, y down)

const float PI = 3.14159265;
vec3 bump3(vec3 x, vec3 y) { return clamp(1. - x * x - y, 0., 1.); }
// Zucconi's six-term fit of the visible spectrum (nm)
vec3 spectral(float w) {
  float x = clamp((w - 400.) / 300., 0., 1.);
  const vec3 c1 = vec3(3.54585104, 2.93225262, 2.41593945), x1 = vec3(0.69549072, 0.49228336, 0.27699880), y1 = vec3(0.02312639, 0.15225084, 0.52607955);
  const vec3 c2 = vec3(3.90307140, 3.21182957, 3.96587128), x2 = vec3(0.11748627, 0.86755042, 0.66077860), y2 = vec3(0.84897130, 0.88445281, 0.73949448);
  return bump3(c1 * (x - x1), y1) + bump3(c2 * (x - x2), y2);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }

// the studio round it: a dark room, a high soft wash, a big softbox up left, a strip low right
vec3 env(vec3 d) {
  float up = smoothstep(-0.3, 1.0, d.y);
  vec3 c = mix(vec3(0.1), vec3(0.6, 0.62, 0.65), up);
  c += vec3(1.15) * exp(-pow(length(d - normalize(vec3(-0.55, 0.6, 0.6))), 2.) / 0.08);
  c += vec3(0.5, 0.52, 0.55) * exp(-pow(length(d - normalize(vec3(0.8, -0.35, 0.5))), 2.) / 0.03);
  return c;
}

void main() {
  vec2 xy = q;
  float r = length(xy);
  float aa = uPx * 1.5;
  if (r > 1. + aa) { o = vec4(0.); return; }
  vec3 N = normalize(vec3(uTilt, 1.));
  // the point on the tilted plane under this pixel, the eye straight in front
  vec3 P = vec3(xy, -(N.x * xy.x + N.y * xy.y) / N.z);
  vec3 V = normalize(vec3(0., 0., 3.2) - P);
  vec3 g = normalize(P + 1e-5);            // across the tracks (radial)
  vec3 T = normalize(cross(N, g));         // along them
  float ang = atan(xy.y, xy.x) + uSpin;    // its own angle, turning

  // which part of the disc
  float hole = smoothstep(0.085, 0.085 + aa, r);
  float clear = 1. - smoothstep(0.17, 0.17 + aa, r);            // the clear hub
  float data = smoothstep(0.215, 0.225, r) * (1. - smoothstep(0.962, 0.968, r));
  float rim = smoothstep(0.975, 0.99, r);

  vec3 R = reflect(-V, N);
  // brushed: the studio smeared across the tracks
  vec3 e = vec3(0.);
  for (int k = -3; k <= 3; k++) e += env(normalize(R + g * float(k) * 0.16));
  e /= 7.;
  vec3 silver = vec3(0.87, 0.92, 0.93); // (the user: some slight colour) a cool, faintly teal silver, as a real disc's
  // and a faint hue that wanders with the angle you see it at, as thin coatings do
  silver *= 1. + 0.1 * cos(6.2832 * (dot(V, g) * 1.6 + r * 0.8 + vec3(0., 0.33, 0.67))); // (cd-13, 2026-12-21: 0.07 to 0.1: the colour now mostly here, a tint, not rings)
  // the data area a shade darker, uneven, the unevenness turning with it
  float grain = noise(vec2(ang * 18., r * 60.)) * 0.5 + noise(vec2(ang * 60., r * 9.)) * 0.5;
  float tone = mix(1., 0.86 + grain * 0.1, data);
  vec3 col = e * silver * tone;

  // the light: its brushed highlight and the grating's colours
  vec3 Lv = uL - P; float dist = length(Lv); vec3 L = Lv / dist;
  float NL = max(dot(N, L), 0.), NV = max(dot(N, V), 0.001);
  vec3 H = normalize(L + V);
  float at = 0.035, ag = 0.55;
  float ht = dot(H, T) / at, hg = dot(H, g) / ag, hn = max(dot(H, N), 0.001);
  float ward = exp(-(ht * ht + hg * hg) / (hn * hn)) / (4. * PI * at * ag * sqrt(max(NL * NV, 0.001)));
  float fall = 2.2 / (0.6 + dist * dist);
  col += silver * ward * NL * fall * 0.55;

  vec3 S = L + V;
  float across = dot(S, T);
  /* (/exp/cd-13, 2026-12-21, the user: "not a rainbow", after how real ones look) a real disc under one light shows its
     colours as a narrow streak, centre to rim through the highlight, the hue changing along it, the rest bare silver:
     the cone narrowed (0.085 to 0.035), two orders not three (the third repeated the bands), softened toward white */
  float cone = exp(-across * across / (2. * 0.035 * 0.035));
  float w = abs(dot(S, g)) * 1600.;        // nm
  vec3 rain = vec3(0.);
  for (int m = 1; m <= 2; m++) {
    float lam = w / float(m);
    rain += spectral(lam) * smoothstep(380., 430., lam) * (1. - smoothstep(660., 740., lam)) / float(m); // faded at the ends, no hard edge
  }
  rain = mix(vec3(dot(rain, vec3(0.333))), rain, 0.75);
  col += rain * cone * data * NL * fall * 2.4;
  // (the user: "slight colour distortion", after a photo of a disc fanned with colour, "not this much") a second, wide and
  // faint lobe: the colours spread in broad fans round the sharp ones
  float wide = exp(-across * across / (2. * 0.32 * 0.32));
  vec3 rain2 = vec3(0.);
  for (int m = 1; m <= 1; m++) {
    float lam = w / float(m);
    rain2 += spectral(lam) * smoothstep(380., 450., lam) * (1. - smoothstep(640., 740., lam));
  }
  // (cd-13, 2026-12-21, the user: the broad fans read as a painted rainbow: off)
  col += rain2 * wide * data * (0.3 + NL * fall * 0.5) * 0.;

  // the printed code round the hub, and the stacking ring in the clear plastic
  float code = step(0.5, fract(ang * 7.5 / PI + 0.25 * step(0.7, hash(vec2(floor(ang * 7.5 / PI), 3.))))) * step(0.6, hash(vec2(floor(ang * 30. / PI), 1.)));
  col = mix(col, col * 0.55, code * smoothstep(0.188, 0.19, r) * (1. - smoothstep(0.202, 0.204, r)));
  float ring = exp(-pow((r - 0.135) / 0.004, 2.)) + exp(-pow((r - 0.16) / 0.003, 2.)) * 0.6;
  // the print, turning with the disc: dark ink, a little gloss of its own, the metal gone under it
  float cs = cos(uSpin), sn = sin(uSpin);
  vec2 loc = vec2(xy.x * cs - xy.y * sn, xy.x * sn + xy.y * cs);
  float ink = clamp(texture(uInk, vec2(loc.x, -loc.y) * 0.5 + 0.5).a * 1.7, 0., 1.); // (thin strokes thinned by the mips: brought back)
  col = mix(col, vec3(0.045, 0.05, 0.055) + vec3(0.25) * ward * NL * fall * 0.04, ink * 0.94);
  // the rim: a bevel catching the light
  col += vec3(0.5) * rim * pow(max(dot(normalize(vec3(xy, 0.4)), L), 0.), 6.) * fall;

  // tone and the coverage: the hub mostly clear, the hole empty, the edge smooth
  col = 1. - exp(-col * 1.8);
  col = pow(col, vec3(1. / 2.2));
  float a = hole * (1. - smoothstep(1. - aa, 1. + aa, r));
  float cl = 0.18 + ring * 0.4 + ward * NL * fall * 0.05;
  a *= mix(1., clamp(cl, 0., 0.85), clear);
  o = vec4(col * a, a);
}`;

/* the print (the user: "and some text too", after a printed disc): the page's own words, as a disc's are laid out. The
   title over the hub; the credits under it; the eight launches as its tracks below; at its sides a word each; a fine ring
   near the rim, and round the rim, small, a line along the top and the copyright along the foot. Drawn white (the alpha
   is the ink) on a 2048 square, the disc filling it */
const TRACKS = ['Wispr Flow', 'Matic', 'PlayerZero', 'Fish Audio', 'Pocket FM', 'PolyAI', 'Cartesia', 'Gamma'];
function printCanvas() {
  const S = 2048, C = S / 2, Rr = S / 2;
  const cv = document.createElement('canvas'); cv.width = cv.height = S;
  const x = cv.getContext('2d')!;
  x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const SERIF = '"Season Mix", "Instrument Serif", Georgia, serif', SANS = 'Inter, system-ui, sans-serif', MONO = '"IBM Plex Mono", ui-monospace, monospace';
  const spaced = (t: string, px: number, font: string, y: number, track: number) => {
    x.font = `400 ${px}px ${font}`;
    const ws = [...t].map((ch) => x.measureText(ch).width), total = ws.reduce((a, b) => a + b, 0) + track * (t.length - 1);
    let at = C - total / 2;
    [...t].forEach((ch, i) => { x.fillText(ch, at + ws[i] / 2, y); at += ws[i] + track; });
  };
  // round the rim: letters set along a circle, their feet toward the middle (top) or the rim (foot)
  const arc = (t: string, r: number, mid: number, px: number, foot: boolean) => {
    x.font = `400 ${px}px ${MONO}`;
    const track = px * 0.16, ws = [...t].map((ch) => x.measureText(ch).width + track), span = ws.reduce((a, b) => a + b, 0) / r;
    let a = mid + (foot ? span / 2 : -span / 2);
    [...t].forEach((ch, i) => {
      const step = ws[i] / r, m = a + (foot ? -step / 2 : step / 2);
      x.save(); x.translate(C + Math.cos(m) * r, C + Math.sin(m) * r); x.rotate(m + (foot ? -Math.PI / 2 : Math.PI / 2));
      x.fillText(ch, 0, 0); x.restore();
      a += foot ? -step : step;
    });
  };
  // the ring
  x.lineWidth = 2.2; x.beginPath(); x.arc(C, C, Rr * 0.915, 0, Math.PI * 2); x.stroke();
  arc('EVERY LAUNCH ON THIS DISC STARTED AS FOUR HUNDRED IDEAS · WRITTEN, SHOT AND CUT BY HAND', Rr * 0.947, -Math.PI / 2, 21, false);
  arc('© 2026 IDENTITY LABS · ALL RIGHTS RESERVED', Rr * 0.947, Math.PI / 2, 21, true);
  // the title and the credits
  spaced('IDENTITY LABS', 118, SERIF, C - Rr * 0.6, 10);
  x.font = `400 25px ${SANS}`;
  ['Written by Ruchir Jajoo & Vedika Bhaia', 'For the next Creative Director', 'Ideas rejected: 400+ a launch', 'Storyboards: every frame, by hand', 'Briefings: mostly at 2am', 'Starring: you']
    .forEach((t, i) => x.fillText(t, C, C - Rr * 0.47 + i * 33));
  // the tracks
  TRACKS.forEach((t, i) => {
    const y = C + Rr * 0.4 + i * 50;
    x.font = `400 40px ${SERIF}`; const w = x.measureText(t.toUpperCase()).width;
    x.fillText(t.toUpperCase(), C + 12, y);
    x.font = `400 19px ${MONO}`; x.textAlign = 'right'; x.fillText(String(i + 1).padStart(2, '0'), C + 12 - w / 2 - 8, y - 9); x.textAlign = 'center';
  });
  // a word at each side
  x.font = `400 26px ${MONO}`;
  ['THE END', 'CREDITS'].forEach((t, i) => x.fillText(t, C - Rr * 0.66, C - 16 + i * 34));
  ['PULL UP', 'TO PLAY'].forEach((t, i) => x.fillText(t, C + Rr * 0.66, C - 16 + i * 34));
  return cv;
}

export default function CdDiscGL({ host, onReady }: { host: React.RefObject<HTMLElement | null>; onReady?: (ok: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current, el = host.current;
    if (!c || !el) return;
    const gl = c.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) { onReady?.(false); return; }
    const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { onReady?.(false); return; }
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uL = gl.getUniformLocation(pr, 'uL'), uTilt = gl.getUniformLocation(pr, 'uTilt'), uSpin = gl.getUniformLocation(pr, 'uSpin'), uPx = gl.getUniformLocation(pr, 'uPx');
    // the print, drawn once its fonts are in (and again when they come)
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.uniform1i(gl.getUniformLocation(pr, 'uInk'), 0);
    let gone = false;
    const upload = () => {
      if (gone) return;
      const ink = printCanvas();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ink);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    upload();
    Promise.all(['72px "Season Mix"', '24px "IBM Plex Mono"', '24px Inter'].map((f) => document.fonts.load(f))).then(upload, () => {});
    onReady?.(true);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let px = NaN, py = NaN, lx = -0.6, ly = 1.1, tx = 0, ty = 0, spin = 0, last = performance.now(), raf = 0, seen = true, size = 0;
    const onMove = (e: PointerEvent) => { px = e.clientX; py = e.clientY; };
    window.addEventListener('pointermove', onMove, { passive: true });

    const draw = (now: number) => {
      raf = 0;
      if (!seen) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const rc = el.getBoundingClientRect();
      if (rc.width > 4 && rc.bottom > 0 && rc.top < innerHeight) {
        // the backing store: the disc's size on the screen, by steps (not every frame as it shrinks), at most 2048
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const want = Math.min(2048, Math.max(128, Math.ceil((rc.width * dpr) / 128) * 128));
        if (want !== size) { size = want; c.width = c.height = size; gl.viewport(0, 0, size, size); }
        const R = rc.width / 2, cx = rc.left + R, cy = rc.top + R;
        const pull = parseFloat(getComputedStyle(el).getPropertyValue('--pull')) || 0;
        // the light: at the pointer, in disc units; none yet, drifting up and to the left
        const t = now / 1000;
        const wx = Number.isNaN(px) ? -0.6 + Math.sin(t * 0.4) * 0.35 : (px - cx) / R;
        const wy = Number.isNaN(py) ? 1.1 + Math.sin(t * 0.27) * 0.2 : (cy - py) / R;
        const k = still ? 1 : 1 - Math.exp(-dt * 7);
        lx += (wx - lx) * k; ly += (wy - ly) * k;
        // the tilt: toward the pointer, a little, and more as it is pulled
        const tw = Math.max(-1, Math.min(1, lx * 0.6)), th = Math.max(-1, Math.min(1, ly * 0.4));
        tx += (tw * 0.12 - tx) * k; ty += (th * 0.1 + pull * 0.08 - ty) * k;
        el.style.setProperty('--tx', `${(tx * 40).toFixed(2)}deg`); el.style.setProperty('--ty', `${(-ty * 40).toFixed(2)}deg`);
        if (!still) spin += dt * ((Math.PI * 2) / 14) * (1 + pull * 3);
        gl.uniform3f(uL, lx, ly, 1.5); gl.uniform2f(uTilt, tx, ty); gl.uniform1f(uSpin, spin + pull * 2.8); gl.uniform1f(uPx, 2 / size);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([en]) => { seen = en.isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(draw); } });
    io.observe(el);
    raf = requestAnimationFrame(draw);
    const onLost = (e: Event) => { e.preventDefault(); onReady?.(false); };
    c.addEventListener('webglcontextlost', onLost);
    return () => { gone = true; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('pointermove', onMove); c.removeEventListener('webglcontextlost', onLost); };
  }, [host, onReady]);
  return <canvas ref={ref} className="cd12-cd-gl" aria-hidden="true" />;
}
