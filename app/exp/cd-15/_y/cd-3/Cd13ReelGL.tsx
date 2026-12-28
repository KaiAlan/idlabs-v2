'use client';

import { useEffect, useRef } from 'react';

/* /exp/cd-13 (2026-12-19, the user, after a picture of a chrome film reel: "shiny metal and 3d, with real time lighting"):
   the pull's film reel drawn by the GPU. One full-size quad; the fragment shader builds the reel as a height field (the
   rolled outer lip, a groove inside it, six windows each with a rolled lip, a raised rib between each two, the raised
   hub with its ring and five small holes round a centre one, the dark film wound behind the windows), takes its normal
   from the field, and shades it as polished chrome: a studio round it reflected (a bright sky, softboxes, a dark floor
   and horizon), a key light that follows the pointer (a tight highlight and a broad sheen), fine lathe lines, the
   crevices darker. It turns as the SVG reel did (18s a turn while it waits; with the film let out, Cd12Pull's
   --reel-turn), so the light moves over it as it does; it tilts a little toward the pointer (CSS, and the view in the
   shader). Drawn only while on screen; still for reduced motion; the SVG reel stays where WebGL2 is missing. */

const VERT = `#version 300 es
in vec2 a; out vec2 v;
void main() { v = a; gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform float uAng, uPx;
uniform vec2 uLight, uTilt;
const float PI = 3.14159265;

// (2026-12-19, the user: "the bulges thinner, it looks off", after reading how reels are made: stamped from thin sheet
// steel, the face offset in steps, its rings and ribs pressed in shallow for stiffness, the windows punched with a
// drawn lip, the edge a thin rolled hem; patents US2097778, US2468767) every shape low, flat-topped, soft-shouldered
float plateau(float d, float w, float f) { return 1.0 - smoothstep(w - f, w + f, abs(d)); }
float bump(float d, float w) { float t = clamp(d / w, -1.0, 1.0); return 0.5 + 0.5 * cos(t * PI); } // a soft cosine ridge
vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }

// the reel's height at p (its own frame, its edge at r 1, heights in its radius), and whether p is in a hole
float field(vec2 p, out float hole, out float hub) {
  float r = length(p), a = atan(p.y, p.x);
  hole = 0.0;
  // the sheet, offset in steps: the middle (r < 0.3) up a little, the margin (r > 0.9) up a little
  float h = 0.006 * smoothstep(0.31, 0.29, r) + 0.007 * smoothstep(0.885, 0.905, r);
  h += 0.006 * bump(r - 0.978, 0.022);                 // the rolled hem at the edge, thin
  h += 0.004 * bump(r - 0.858, 0.01);                  // a pressed ring inside the margin
  h += 0.003 * bump(r - 0.345, 0.01);                  // and one round the middle
  // the ribs pressed between the windows: flat-topped, soft at their sides, tapering out
  float sa = mod(a + PI / 6.0, PI / 3.0) - PI / 6.0;
  float dp = r * sin(abs(sa));
  float along = smoothstep(0.33, 0.39, r) * (1.0 - smoothstep(0.8, 0.85, r));
  h += 0.007 * plateau(dp, 0.018 + 0.01 * (0.85 - r), 0.008) * along;
  // the windows, punched, their lip drawn down into them
  for (int k = 0; k < 6; k++) {
    float ak = PI * 0.5 + float(k) * PI / 3.0;
    float d = length(p - 0.585 * vec2(cos(ak), sin(ak))) - 0.2;
    if (d < 0.0) hole = 1.0;
    h -= 0.008 * smoothstep(0.03, 0.0, d);             // the drawn lip, turning down
    h += 0.003 * bump(d - 0.038, 0.012);               // the slight crown round it
  }
  // the hub: a turned boss, a chamfer at its edge, a fine ring, five small holes round a centre one
  hub = smoothstep(0.215, 0.205, r);
  h += 0.012 * smoothstep(0.215, 0.19, r);
  h += 0.002 * bump(r - 0.14, 0.008);
  for (int k = 0; k < 5; k++) {
    float ak = float(k) * 2.0 * PI / 5.0 + 0.3;
    float d = length(p - 0.098 * vec2(cos(ak), sin(ak))) - 0.022;
    if (d < 0.0) hole = 1.0;
    h -= 0.004 * smoothstep(0.008, 0.0, d);
  }
  if (r < 0.032) hole = 1.0;
  return h;
}

float H(vec2 s, out float hole, out float hub) { return field(rot(s, uAng), hole, hub); }

// the studio, as the chrome sees it: a bright sky, two softboxes, a strip light, a dark horizon band and floor
float env(vec3 d) {
  // (the flat plate, facing us, sees the studio's front: a mid-bright grey, brighter up; the dark band only at a glance)
  float e = mix(0.46, 1.06, smoothstep(-0.7, 0.9, d.y)); // (the user, twice: less shine)
  e *= 1.0 - 0.6 * exp(-pow((d.y + 0.1) * 4.0, 2.0)) * (1.0 - 0.65 * max(d.z, 0.0));
  e *= mix(0.35, 1.0, smoothstep(-0.9, -0.2, d.y)); // the floor, dark
  e += 1.3 * smoothstep(0.86, 0.95, dot(d, normalize(vec3(-0.55, 0.65, 0.55))));
  e += 0.9 * smoothstep(0.9, 0.97, dot(d, normalize(vec3(0.7, 0.35, 0.6))));
  e += 0.7 * smoothstep(0.12, 0.0, abs(d.x - 0.35)) * smoothstep(-0.1, 0.4, d.y);
  return e;
}

float hash(float n) { return fract(sin(n * 91.3458) * 47453.5453); }

void main() {
  vec2 s = v;
  float r = length(s);
  float aa = 1.5 * uPx;
  float alpha = 1.0 - smoothstep(1.0 - aa, 1.0, r);
  if (alpha <= 0.0) { o = vec4(0.0); return; }
  float hole, hub, t1, t2, e = uPx;
  float h0 = H(s, hole, hub);
  float h1 = H(s + vec2(e, 0.0), t1, t2), h2 = H(s + vec2(0.0, e), t1, t2);
  // the view: a camera a little way off (the face shading across), turned by the tilt
  vec3 V = normalize(vec3(-s * 0.3 - uTilt, 1.0));
  vec2 q = rot(s, uAng);
  if (hole > 0.5) {
    // (the user: the rolled film seen through the windows) the film wound on the hub, out to FILM_R: near-black brown
    // acetate in fine turns, a few darker and lighter bands where the winding changed, its cut edges catching the key
    // light as a streak across the turns (as the metal's), the roll's outer edge a pale line; past it the far flange,
    // dim; in the hub's small holes, the spindle's dark. Shadowed under each window's lip.
    float rr = length(q);
    vec3 col;
    if (rr < 0.21) col = vec3(0.015);
    else if (rr < 0.815) {
      float turn = 0.5 + 0.5 * sin(rr * 1400.0);
      float band = hash(floor(rr * 46.0));
      col = vec3(0.2, 0.16, 0.13) * (0.7 + 0.45 * band) * (0.78 + 0.22 * turn);
      vec3 L = normalize(vec3(uLight, 0.9));
      vec3 Hh = normalize(L + V);
      vec2 rad = s / max(r, 1e-3);
      float th = dot(vec3(-rad.y, rad.x, 0.0), Hh);
      col += vec3(0.85, 0.78, 0.7) * pow(sqrt(max(1.0 - th * th, 0.0)), 40.0) * (0.55 + 0.45 * turn);
      col += vec3(0.45, 0.42, 0.38) * smoothstep(0.007, 0.0, abs(rr - 0.812)); // the roll's edge
    } else col = vec3(0.11, 0.115, 0.12) * env(reflect(-V, vec3(0.0, 0.0, 1.0))) * 0.6; // the far flange, in shadow
    // the lip's shadow: darker near a window's edge
    float dmin = 1.0;
    for (int k = 0; k < 6; k++) {
      float ak = PI * 0.5 + float(k) * PI / 3.0;
      dmin = min(dmin, -(length(q - 0.585 * vec2(cos(ak), sin(ak))) - 0.2));
    }
    col *= mix(0.45, 1.0, smoothstep(0.0, 0.03, dmin));
    o = vec4(col * alpha, alpha);
    return;
  }
  // the normal from the field (heights are in the reel's radius; slopes gentle, as pressed sheet's are)
  vec3 n = normalize(vec3(-(h1 - h0) / e * 6.0, -(h2 - h0) / e * 6.0, 1.0));
  // spun metal: the lathe's fine rings, tipping the normal a hair, finer on the turned hub
  float rings = hash(floor(length(q) * mix(380.0, 900.0, hub))) - 0.5;
  vec2 radial = s / max(r, 1e-3);
  n = normalize(n + vec3(radial * rings * mix(0.02, 0.012, hub), 0.0));
  vec3 R = reflect(-V, n);
  float nv = max(dot(n, V), 0.0);
  float fres = 0.7 + 0.3 * pow(1.0 - nv, 4.0);
  vec3 tint = mix(vec3(0.88, 0.9, 0.93), vec3(0.93, 0.93, 0.94), hub);
  // a little rough: the studio seen through a slight blur (three reads, a hair apart)
  vec3 b1 = normalize(cross(R, vec3(0.0, 0.0, 1.0)) + 1e-4), b2 = cross(R, b1);
  float en = (env(R) * 2.0 + env(normalize(R + b1 * 0.06)) + env(normalize(R - b2 * 0.06))) / 4.0;
  vec3 col = en * tint * fres;
  // the key light from the pointer's side: spun metal's highlight drawn out across the rings (Kajiya-Kay, the
  // tangent round the reel), a radial streak toward the light, plus a small tight one
  vec3 L = normalize(vec3(uLight, 0.9));
  vec3 Hh = normalize(L + V);
  vec3 T = normalize(vec3(-radial.y, radial.x, 0.0));
  float th = dot(T, Hh), aniso = pow(sqrt(max(1.0 - th * th, 0.0)), 90.0);
  float nh = max(dot(n, Hh), 0.0);
  // (the user: the shine down slightly: the streak, the glint and the softboxes about a quarter less)
  col += vec3(1.0, 0.98, 0.95) * (aniso * mix(0.5, 0.3, hub) + pow(nh, 220.0) * 0.45 + pow(nh, 18.0) * 0.07);
  // pressed-in hollows a shade darker
  col *= mix(0.82, 1.0, smoothstep(-0.008, 0.004, h0));
  // the outer edge turning away
  col *= 1.0 - 0.55 * smoothstep(0.988 - aa, 1.0, r);
  col = col / (1.0 + col * 0.3);
  o = vec4(col * alpha, alpha);
}`;

export default function Cd13ReelGL() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!;
    const gl = c.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) { return; }
    const sh = (t: number, src: string) => { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) { return; }
    const pr = gl.createProgram()!;
    gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { return; }
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(pr, n);
    const uAng = u('uAng'), uPx = u('uPx'), uLight = u('uLight'), uTilt = u('uTilt');
    // drawn: the SVG reel's metal set aside (cd12-pull.css [data-gl]), its words kept
    c.parentElement?.setAttribute('data-gl', '');

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pull = c.closest<HTMLElement>('.cd12-pull');
    let W = 0, raf = 0, seen = true;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75), w = Math.round(c.clientWidth * dpr);
      if (w && w !== W) { W = w; c.width = c.height = w; gl.viewport(0, 0, w, w); }
    };
    let px = 0.35, py = 0.55, lx = px, ly = py;
    const move = (e: PointerEvent) => {
      const b = c.getBoundingClientRect(), half = b.width / 2 || 1;
      px = Math.max(-1.6, Math.min(1.6, (e.clientX - b.left - half) / half));
      py = Math.max(-1.6, Math.min(1.6, -(e.clientY - b.top - half) / half));
    };
    const t0 = performance.now();
    const draw = (now: number) => {
      raf = 0;
      size();
      lx += (px - lx) * 0.08; ly += (py - ly) * 0.08;
      // as the SVG reel turned: on its own while it waits, with the film let out once pulled (Cd12Pull --reel-turn)
      const held = pull && (pull.hasAttribute('data-dragging') || pull.hasAttribute('data-corner') || pull.hasAttribute('data-rolling'));
      const deg = held ? parseFloat(pull!.style.getPropertyValue('--reel-turn')) || 0 : still ? 0 : ((now - t0) / 18000) * 360;
      gl.uniform1f(uAng, (-deg * Math.PI) / 180);
      gl.uniform1f(uPx, 2 / Math.max(W, 1));
      gl.uniform2f(uLight, lx * 0.9, ly * 0.9 + 0.25);
      const tx = still ? 0 : lx * 0.06, ty = still ? 0 : ly * 0.06;
      gl.uniform2f(uTilt, tx, ty);
      c.style.transform = `perspective(1400px) rotateY(${(tx * 90).toFixed(2)}deg) rotateX(${(ty * 90).toFixed(2)}deg)`;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (seen && !still) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([en]) => { seen = en.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(draw); });
    io.observe(c);
    window.addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('pointermove', move); gl.deleteProgram(pr); gl.deleteBuffer(buf); c.parentElement?.removeAttribute('data-gl'); }; // (the context kept: a canvas gives the same one back, and a lost one would come back dead on a remount)
  }, []);
  return <canvas ref={cv} className="cd13-reel-gl" aria-hidden="true" />;
}
