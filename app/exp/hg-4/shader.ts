/* The folder of /exp/hg-4, one fragment shader. Each layer is a flat sheet at its own depth; a ray per pixel meets them front to back, so a
   tilt moves them against each other as real ones would. Units: pixels of the user's picture (1080 by 1439), y down, z towards us.
   The plastic's colours down the page are in uRamp (Folder.tsx), measured from that picture; what they do across it is here. */

export const VERT = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;

export const DROPS = 19, LEAF = 15, LAYERS = 48; // drops of water; points across the cover; sheets and pictures at once
export const STEEL = { clip: [236, 136, 124, 268], wire: [684, 530, 180, 176] }; // where each wire's map lies (Folder.tsx wireMap): x, y, width, height

/* Three programs from one source: the folder shut, which is all that is needed at first; the folder opening and open; and the sheets and all that lies on
   them, a rectangle each, drawn first on a layer of their own (uSheets) that the second lays in at its place. On Windows the browser
   hands them to Direct3D's compiler, which is slow and lays every loop and call out flat: as one program, with the noise and the wires worked out
   in it, this took 25 seconds there (2026-12-29). So: no loop within a loop, each big part called from one place, and what can be is a texture. */

const frag = (open: boolean, sheet = false) => `#version 300 es
#define OPEN ${open ? 1 : 0}
#define SHEET ${sheet ? 1 : 0}
precision highp float;
precision highp sampler2DArray;
out vec4 outColor;
uniform vec2 uSize, uMid;   // the canvas, and where the folder's middle is on it, in its own pixels
uniform float uScale;       // its pixels to one of ours
uniform vec3 uEye; uniform mat3 uTurn;  // the eye and the turn, in the folder's space
uniform vec2 uLight;        // the pointer, -1 to 1; 0 0 at rest
uniform float uOver, uIn;   // the pointer is on it; it has come up out of the dark
uniform sampler2D uNoise, uClip, uWire; // even noise, 256 by 256; for each wire, from any point the way to its nearest point
uniform vec3 uDrop[${DROPS}];
uniform vec3 uLeaf[${LEAF}]; // the cover from its crease to its free edge as it opens: x, z, and the way it faces there
#if OPEN
uniform float uLift;        // 0 shut; 1 as soon as it is well off the pages
#else
const float uLift = 0.;      // known beforehand, so that all that is only for the open folder falls away
#endif
uniform vec4 uPins;         // how far off the paper clip and the binder clip are: x y, x y
uniform vec3 uTip;          // how each is turned, and whether the paper clip still holds the cover
uniform float uFar;         // how far away the eye is
uniform sampler2D uRamp, uPrint;

uniform sampler2DArray uText, uPics; // the six pages' words; the pictures
uniform sampler2DArray uFilm;            // the two films: the X-ray, and the engine's drawing (scripts/bake-hg4-xray.py)
uniform sampler2D uSheets;   // the sheets and all that lies on them, already drawn
uniform int uWhen;          // 0: the cover lies open, and the sheets may lie on it; 1: it is over them

const vec2 C = vec2(528., 675.);
vec3 V; float W;

vec2 at(float z) { return uEye.xy + V.xy * (z - uEye.z) / V.z + C; }
vec2 about(vec2 p, vec2 m, float a) { p -= m; return m + vec2(p.x * cos(a) + p.y * sin(a), p.y * cos(a) - p.x * sin(a)); }
float cov(float d) { return clamp(.5 - d / W, 0., 1.); }
float soft(float d, float w) { return 1. - smoothstep(-w, w, d); }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return textureLod(uNoise, (i + f + .5) / 256., 0.).r; }

// four corners, going round: how far outside the nearest side
float side(vec2 p, vec2 a, vec2 b) { vec2 g = b - a; return dot(p - a, vec2(g.y, -g.x)) / length(g); }
float quad(vec2 p, vec2 a, vec2 b, vec2 c, vec2 e, float r) {
  vec4 d = vec4(side(p, a, b), side(p, b, c), side(p, c, e), side(p, e, a)) + r;
  vec2 q = vec2(max(d.x, d.z), max(d.y, d.w)); return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
// the cover: its top slants down from x 290, its right side leans in a little
float topOf(float x) { return 191.5 + 22.5 * smoothstep(230., 330., x) * clamp((x - 230.) / 670., 0., 1.); }
float rightOf(float y) { return mix(900., 886., (y - 214.) / 938.); }
float cover(vec2 p, float r) {
  vec2 q = vec2(max(155. - p.x, p.x - rightOf(p.y)), max(topOf(p.x) - p.y, p.y - 1155.5 + 2. * smoothstep(420., 240., p.x) - 1.)) + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
vec3 ramp(int k, float y) { return textureLod(uRamp, vec2((float(k) + .5) / 5., (y - 190.) / 970.), 0.).rgb; }

// the water: how far from its edge, and the slope there; two drops that come near run together
vec3 join(vec3 a, vec3 b, float k) { float h = max(k - abs(a.x - b.x), 0.) / k; float t = step(b.x, a.x) * (1. - h) + h * .5; return vec3(min(a.x, b.x) - h * h * k * .25, mix(a.yz, b.yz, t)); }
vec3 ball(vec2 p, int i) { vec2 g = p - uDrop[i].xy; float d = length(g); return vec3(d - uDrop[i].z, g / max(d, 1e-3)); }
vec3 least(vec3 a, vec3 b) { return a.x < b.x ? a : b; }
// w: 1 for the big ones; the small ones on their own are fainter
vec4 water(vec2 p) {
  vec3 a = join(join(ball(p, 0), ball(p, 1), 34.), join(ball(p, 2), ball(p, 3), 30.), 30.);
  vec3 b = join(join(ball(p, 4), ball(p, 5), 105.), ball(p, 8), 34.);
  b = join(b, join(ball(p, 6), ball(p, 7), 30.), 26.);
  vec3 c = join(ball(p, 9), join(ball(p, 10), ball(p, 11), 26.), 26.), e = join(ball(p, 12), ball(p, 13), 26.);
  vec3 s = least(least(ball(p, 14), ball(p, 15)), least(least(ball(p, 16), ball(p, 17)), ball(p, 18))), l = least(least(a, b), least(c, e));
  return s.x < l.x ? vec4(s, .5) : vec4(l, 1.);
}

// the spine, over what is to its right: two folds, a bright crease after each
vec3 spine(vec3 c, vec2 p) {
  float s2 = 1. - smoothstep(214., 217., p.x), s1 = 1. - smoothstep(181., 184., p.x);
  c = mix(c, ramp(2, p.y) * (1. + .28 * pow(abs(p.x - 200.) / 16., 2.)), s2);
  c = mix(c, ramp(1, p.y) * (1. - .12 * smoothstep(168., 182., p.x)), s1);
  c += vec3(.6, .6, .58) * (exp(-pow((p.x - 183.) / 1.5, 2.)) + .95 * exp(-pow((p.x - 216.5) / 1.4, 2.)));
  c *= 1. - .16 * exp(-pow((p.x - 187.5) / 2.2, 2.)) - .2 * exp(-pow((p.x - 221.) / 2.6, 2.));
  return c;
}
// the plastic itself, at p, with the two sheets inside it where the eye sees them
vec3 plastic(vec2 p, vec2 pa, vec2 pb) {
  float y = p.y;
  vec3 mid = ramp(0, y), grey = ramp(3, y), teal = ramp(4, y);
  // the dark sheet, deep inside; the lighter one just behind the plastic. The deeper, the softer the edge
  float dark = max(max(pb.x - 857., 334. + (pb.x - 300.) * .010 - pb.y), -1e3);
  float pale = max(pa.x - mix(879., 864., (pa.y - 250.) / 900.), 222. + (pa.x - 300.) * .048 - pa.y);
  float inDark = soft(dark, 2.6), inPale = soft(pale, 1.6);
  float in1 = exp(-max(857. - pb.x, 0.) / 62.);
  vec3 c = mix(mid, mix(teal * vec3(.42, .58, .62), grey * .74, in1 * in1), in1 * .96);
  c += vec3(.05, .21, .23) * smoothstep(540., 830., p.x) * smoothstep(1000., 1110., y) * smoothstep(1160., 1120., y);
  c += vec3(-.012, .035, .062) * exp(-pow((p.x - 730.) / 120., 2.) - pow((y - 930.) / 170., 2.));
  c -= vec3(.0, .15, .14) * smoothstep(500., 270., p.x) * smoothstep(1070., 1140., y);
  // the light that comes in along the spine
  float l = exp(-max(p.x - 216., 0.) / 62.);
  c += mix(vec3(.13, .15, .15), vec3(.12, .24, .25), smoothstep(560., 240., y)) * l * (1. - .3 * smoothstep(760., 900., y));
  // over the dark sheet's top edge, and to its right
  vec3 lift = c + mix(vec3(.015, .015, .008), vec3(.043, .05, .05), smoothstep(280., 330., y));
  vec3 band = mix(lift, grey, smoothstep(700., 862., p.x) * smoothstep(225., 420., y) * .55 + .45 * smoothstep(850., 862., p.x));
  band = mix(band, grey, smoothstep(845., 860., pb.x) * smoothstep(240., 300., y));
  c = mix(band, c, inDark);
  c = mix(mix(mix(mid, teal, .25) + vec3(.05, .1, .1) * l, teal, smoothstep(820., 885., p.x)), c, inPale);
  c += .05 * exp(-abs(pale) / 2.5) * inPale;
  return spine(c, p);
}

vec3 sum, T; // what is in front so far, and how much light still comes through it, by colour
void under(vec3 c, float a) { sum += T * c * a; T *= 1. - a; }

// a round steel wire in a dark studio: u is how far out from its middle, 0 to 1, and n which way. One long soft light, up on the left,
// always finds a line along the wire wherever it bends; a weaker one comes back on the far side; between them it is nearly black
vec3 steel(float u, vec2 n, vec2 q) {
  u = min(u, .999);
  float k = -dot(n, vec2(.62, .5) - uLight * .3), a = asin(u) - atan(k, .85), side = smoothstep(0., .4, k);
  float v = .035 + (.82 + .2 * noise(q * .045)) * exp(-a * a / .1) + .2 * exp(-a * a / .6) * side
    + (.66 + .3 * noise(q * .06 + 9.)) * exp(-pow((a - 1.72) / .3, 2.)) * (1. - side) + .34 * smoothstep(.45, 1., a) * side;
  return mix(vec3(.012, .04, .05), vec3(.985, .99, 1.), min(v, 1.)) * smoothstep(1.12, .9, u);
}
// half way between two wires the ways to them cancel out, so the distance is kept on its own as well
vec3 toWire(vec3 m) { vec2 v = m.xy; float d = length(v); if (m.z > 1.5) d = max(d, m.z); return vec3(d, v / max(d, 1e-4)); }
vec3 nearClip(vec2 p) { return toWire(textureLod(uClip, (p - vec2(${STEEL.clip[0]}., ${STEEL.clip[1]}.)) / vec2(${STEEL.clip[2]}., ${STEEL.clip[3]}.), 0.).rgb); }
vec3 nearWire(vec2 p) { return toWire(textureLod(uWire, (p - vec2(${STEEL.wire[0]}., ${STEEL.wire[1]}.)) / vec2(${STEEL.wire[2]}., ${STEEL.wire[3]}.), 0.).rgb); }
// four looks at each pixel: the wire is only a few pixels wide
vec4 look(vec3 n, float R, vec2 q) { float a = clamp(.5 + (R - n.x) * uScale * 1.6, 0., 1.); return vec4(steel(n.x / R, n.yz, q), 1.) * a; }

vec3 paper(vec2 p, vec3 a, vec3 b, float t) { return mix(a, b, clamp(t, 0., 1.)) * (.975 + .05 * noise(p * vec2(.03, .11))); }

// the plastic once it is off the pages: dark in the middle, the light gathering at its edges
vec3 film(vec2 p) {
  float R = max(rightOf(p.y) - p.x, 0.), t = max(p.y - topOf(p.x), 0.), h = max(p.x - 216., 0.);
  return ramp(0, p.y) * 1.05 + ramp(4, p.y) * min(.5 * exp(-R / 58.) + .34 * exp(-t / 52.) + .12 * exp(-h / 44.), .8)
    + vec3(.02, .06, .07) + vec3(.3, .38, .38) * exp(-pow((p.x - 221.) / 2., 2.));
}
float clouds(vec2 r) { return 1. + (noise(r * .018) - .5) * .15 + (noise(r * .09 + 7.) - .5) * .08 + (noise(r * vec2(.5, .34)) - .5) * .09 + (hash(floor(r * 1.4)) - .5) * .045; }
vec3 edges(vec3 c, vec2 p) {
  // the edges, where the light collects: each side its own
  float L = p.x - 155., R = rightOf(p.y) - p.x, T = p.y - topOf(p.x), B = 1156. - p.y;
  vec3 white = vec3(.93, 1., .985);
  c = mix(c, white, clamp(.9 * exp(-L / 6.5) * (1. - uLight.x * .3), 0., 1.));
  c = mix(c, white * vec3(.9, .99, 1.), .75 * exp(-R / 2.4));
  c += vec3(.05, .08, .08) * exp(-R / 9.) * (1. + uLight.x * .6);
  c = mix(c, white, .72 * exp(-T / 2.4));
  c += vec3(.06, .09, .09) * exp(-T / 11.) * (1. - uLight.y * .6);
  c = mix(c, vec3(.76, .97, .97), .7 * exp(-B / 3.2));
  c += vec3(.02, .13, .15) * exp(-B / 30.) * (uLight.y * .6 + uOver * .3);
  return c;
}
// the cover at p, with all that is on it. lift: how far it is off the pages; seen: how well its print shows (less from behind)
vec3 skin(vec2 p, vec2 pa, vec2 pb, float lift, float seen) {
  vec2 g = vec2(0.), r = p; float w = 99., full = 1.;
  if (p.x > 255. && p.x < 830. && p.y > 580. && p.y < 1035.) {
    vec4 ww = water(p); w = ww.x; full = ww.w;
    if (w < 12.) {
      g = ww.yz;
      float up = clamp(1. + w / 17., 0., 1.);
      r = p - g * up * up * cov(w) * 15.;   // the water bends what is under it
    }
  }
  vec3 c = vec3(0.);
  if (lift < 1.) c = plastic(r, pa + r - p, pb + r - p);
  if (lift > 0.) c = mix(c, film(r), lift);
  // the plastic's own skin: clouds, fibres, dust
  c *= clouds(r);
  // light going across it with the tilt, and round the pointer
  vec2 lp = vec2(528., 675.) + uLight * vec2(330., 430.);
  c += vec3(.05, .125, .14) * uOver * exp(-dot(p - lp, p - lp) / 62000.);
  float slant = dot(p - C, normalize(vec2(.32, 1.))) - 60. + uLight.x * 260. - uLight.y * 200.;
  c *= 1. + .07 * smoothstep(-3., 3., slant) * exp(-max(slant, 0.) / 160.) ;

  // paper standing up behind the thin part of the plastic
  float up = quad(at(-40.), vec2(300., 190.), vec2(838., 178.), vec2(852., 420.), vec2(300., 420.), 2.);
  c += (1. - lift) * vec3(.10, .11, .13) * soft(up, 5.) * exp(-max(p.y - topOf(p.x), 0.) / 17.);

  c = mix(edges(c, p), c, lift * .5);

  // what is printed on it
  vec2 u = (r - vec2(216., 380.)) / vec2(680., 760.);
  if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1.) {
    vec2 t = textureLod(uPrint, u, max(log2(3. / uScale) - .3, 0.)).rg;     // r: the words, g: the name
    c = mix(c, vec3(.88, .95, .96), t.r * .95 * seen);
    c = mix(c, mix(vec3(.45, .62, .64), vec3(.62, .77, .77), smoothstep(560., 830., p.x)), t.g * .92 * seen);
  }

  // the water: a thin dark rim, broken by light, and a crescent where the light comes out of it
  if (w < 3.) {
    float bits = noise(p * .11 + 3.) * .65 + noise(p * .5) * .35, face = dot(g, normalize(vec2(.55, .84) + uLight * 1.1));
    float thick = .85 + 2.1 * smoothstep(.5, .75, noise(p * .035 + 11.)) * smoothstep(.1, .8, abs(g.x));
    c *= 1. - .1 * full * cov(w);
    c = mix(c, vec3(.004, .02, .03), exp(-pow((w + 1.6) / thick, 2.)) * (.55 + .45 * smoothstep(.28, .45, bits)) * full);
    c += vec3(.16, .42, .5) * exp(-pow((w + 2.6) / 1.1, 2.)) * smoothstep(.6, .76, bits) * (.35 + .65 * abs(face)) * full;
    c += vec3(.02, .19, .25) * smoothstep(.4, 1., face) * smoothstep(-20., -5., w) * cov(w) * (.4 + .7 * noise(p * .03 + 5.)) * full * full;
    c += vec3(.03, .13, .17) * exp(-pow((w - 1.) / 1.2, 2.)) * smoothstep(.2, 1., -face) * .6 * full;
  }

  // the clips on it: a tight shadow where they touch, a wide one, and the clip's other leg, seen through
  vec2 o = p; p = o - uPins.xy;
  if (p.x < 350. && p.y < 390. && p.y > 150.) {
    float n = nearClip(p - vec2(1.5, 2.)).x, f = nearClip(p - vec2(5., 7.)).x, leg = smoothstep(232., 200., p.y);
    float gap = 1. - smoothstep(276., 290., p.x) * smoothstep(240., 228., p.y);
    c *= 1. - gap * (.42 * exp(-n * n / 34.) + .26 * exp(-f * f / 190.));
    c *= 1. - .34 * leg * exp(-pow((p.x - 296.) / 5., 2.));
  }
  p = o - uPins.zw;
  if (p.x > 690. && p.y > 535. && p.y < 700.) {
    float n = nearWire(p - vec2(1.5, 2.5)).x, f = nearWire(p - vec2(4., 9.)).x, b = quad(p - vec2(-2., 4.), vec2(849., 562.), vec2(912., 562.), vec2(912., 663.), vec2(850., 663.), 2.);
    c *= 1. - .45 * exp(-n * n / 30.) - .26 * exp(-f * f / 170.); c *= 1. - .5 * exp(-max(b, 0.) / 4.) - .25 * exp(-max(b, 0.) / 16.);
  }
  return c;
}

// paper, lying in an even light: flat, as good paper is. What makes it paper is small: the fibres, a bend so slow that it is only a change of tone, all
// one way (a sheet bends in one direction at a time), and the cut edge, a hair lighter towards the light and darker away from it
vec3 stock(vec2 p, float e, vec3 tone, float seed) {
  if (e > 2. || uLift <= 0.) return tone;
  vec2 o = p + seed * 91.;
  float a = seed * 2.4, bend = sin(dot(o, vec2(cos(a), sin(a))) * .0058) * .016 + (.5 - (p.y - 230.) / 920.) * .045;
  float grain = (noise(o * vec2(.62, .5)) - .5) * .016 + (noise(o * vec2(.09, .42)) - .5) * .010 + (hash(floor(o * 1.6)) - .5) * .014;
  float side = smoothstep(.1, -.1, (p.x - 550.) / 640. + (p.y - 690.) / 900.);
  return tone * (1. + bend + grain) * (1. + mix(-.16, .07, side) * exp(-max(-e, 0.) / 1.1));
}
float box(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
// the shade one sheet leaves on what is under it: thin where it lies, wide and faint where it is lifted (up, 0 to 1)
float shadeOf(float touch, float far, float up) { float b = 5. + 40. * up; return (1. - .13 * exp(-max(touch, 0.) / 2.)) * (1. - (.13 + .05 * up) * (1. - smoothstep(-b, b, far))); }

// what reaches the pages from above while the cover swings over them: a soft edge of shade, blue from the plastic
vec3 lit(vec2 q) {
  if (uLift <= 0.) return vec3(1.);
  float tip = uLeaf[${LEAF - 1}].x, high = uLeaf[${LEAF - 1}].y;
  float shade = (1. - smoothstep(-30. - high * .35, 20. + high * .25, q.x - tip)) * smoothstep(0., 8., -cover(q, 13.)) * smoothstep(150., 330., tip);
  return mix(vec3(1.), mix(vec3(.10, .30, .35), vec3(.42, .74, .78), clamp(high / 684., 0., 1.)), shade) * mix(vec3(1.), vec3(1. - .20 * exp(-abs(q.x - 220.) / 14.) - .07 * exp(-abs(q.x - 220.) / 70.)), uLift);
}

#if SHEET
flat in vec4 vLie, vKind;   // middle, turn, depth; half its size, which one (KINDS in Folder.tsx), how far off the rest
void main() {
  vec2 s = (vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y) - uMid) / uScale;
  W = 1.25 / uScale; V = uTurn * vec3(s, -uFar);
  vec4 S = vLie, Z = vKind; vec2 q = at(S.w), k = about(q, S.xy, S.z) - S.xy, u = k / (Z.xy * 2.) + .5;
  if (Z.z > 15.5) {                   // a print, a sticker, a ticket: it has its own outline and its own light, and no shade under it (the user)
    vec4 t = textureLod(uPics, vec3(u, Z.z - 16.), max(log2(320. / Z.x / uScale) - .5, 0.));
    outColor = max(abs(k.x) - Z.x, abs(k.y) - Z.y) < 0. ? t * vec4(lit(q), 1.) : vec4(0.); return;
  }
  bool film = Z.z < 1.5; float e = box(k, Z.xy, film ? 11. : 1.5), up = Z.w, curl = 0.; vec3 c = vec3(0.);
  if (!film) {
    e = max(e, 7.5 - length(vec2(k.x + Z.x - 25., abs(k.y) - 118.)));   // two holes, punched for the binder
    // a page lifts a little from the rest near its foot, on the right
    curl = (.25 + .75 * hash(vec2(Z.z - 1., 4.))) * smoothstep(.62, 1., (k.x / Z.x + k.y / Z.y) * .5);
  }
  vec3 sheet = stock(k + vec2(548., 690.), e, vec3(1.), Z.z - 1.);
  if (film) {                         // clear blue where nothing stopped the rays, white where metal did
    float dark = textureLod(uFilm, vec3(u, Z.z), max(log2(2. / uScale) - .35, 0.)).r;
    vec2 l = (q - vec2(528. + uLight.x * 736., 675. + uLight.y * 540.)) / vec2(330., 360.), g = (k - vec2(-145., -300.)) / vec2(330., 250.);
    c = mix(vec3(.022, .066, .086), vec3(.10, .34, .41), smoothstep(.0, .40, dark));
    c = mix(c, vec3(.86, .97, .985), smoothstep(.22, .92, dark)) * (1. + .22 * uOver * exp(-dot(l, l)));
    c = c * 1.02 * sheet + vec3(.016, .042, .050) * exp(-dot(g, g));   // it is glossy: the light lies on it
  } else {
    c = vec3(.940, .952, .966) * sheet * (1. + .045 * smoothstep(0., .5, curl) - .10 * smoothstep(.35, 1., curl) + up * .05 * sin(k.x / Z.x * 2.6 + .6));
    c = mix(c, vec3(.045, .075, .085), textureLod(uText, vec3(k / vec2(644., 904.) + .5, Z.z - 2.), max(log2(2. / uScale) - .55, 0.)).r * .95);
  }
  c *= mix(lit(q), vec3(1.), min(up * 4., 1.));   // off the table, the fold's shade is not on it
  float a = cov(e), high = up + curl * .30;
  float shade = shadeOf(e, box(about(q - vec2(2., 3.5) - vec2(12., 26.) * high, S.xy, S.z) - S.xy, Z.xy, 3.), high);
  outColor = vec4(c * a, a + (1. - a) * (1. - shade));
}
#else
float sh = 1.;                      // the shade of what lies over the next thing
void main() {
  vec2 s = (vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y) - uMid) / uScale;
  W = 1.25 / uScale;
  V = uTurn * vec3(s, -uFar);
  sum = vec3(0.); T = vec3(1.);
  vec2 p = at(0.);
  float out1 = uOver * 9., glow = 1. + .22 * uOver;

  {
    float d = cover(p, 13.);

    // ── the paper clip and the binder clip ──
    vec2 q = about(at(5.) - uPins.xy, vec2(282., 264.), uTip.x);
    if (q.x > 260. && q.x < 306. && q.y > 172. && q.y < 358.) {
      float in1 = uTip.z > 0. ? cov(q.y + uPins.y - topOf(q.x + uPins.x)) : 1., front = q.x < 289. || q.y > 228. ? 1. : in1; // over the top edge and in behind
      vec4 t = vec4(0.); float o = .25 / uScale;
      for (int i = 0; i < 4; i++) { vec2 k = q + vec2(i & 1, i >> 1) * o * 2. - o; t += look(nearClip(k), 3.9, k); }
      if (t.a > 0.) under(t.rgb / t.a, t.a * .25 * front);
      // the leg behind the cover: it comes into sight as the clip is drawn off
      vec2 k = q - vec2(296.3, 206.), leg = vec2(-7.2, 92.), n = k - leg * clamp(dot(k, leg) / dot(leg, leg), 0., 1.); float far = length(n);
      under(steel(far / 3.9, n / max(far, 1e-4), q), cov(far - 3.9) * in1 * step(200., q.y));
    }
    // the clip's body, black lacquer over steel; on its left the two barrels the wire turns in
    q = about(at(9.) - uPins.zw, vec2(826., 612.), uTip.y);
    if (q.x > 840. && q.x < 925. && q.y > 550. && q.y < 675.) {
      float bow = 6. * sin(clamp((q.y - 590.) / 46., 0., 1.) * 3.1416), left = 857.5 - bow * .55;
      float b = max(quad(q, vec2(850., 562.5), vec2(911.5, 561.), vec2(913., 663.), vec2(850., 662.5), 1.6), left - q.x);
      float x = (q.x - 857.) / 55., y = (q.y - 561.) / 102.;
      vec3 m = vec3(.026, .025, .025) + vec3(.155, .128, .112) * exp(-pow((x - .47 - uLight.x * .3 - .06 * y) / .27, 2.)) * (.3 + .7 * smoothstep(.1, 1., y));
      m += vec3(.05, .055, .06) * exp(-y * 7.) + vec3(.035, .05, .055) * exp(-max(x, 0.) * 9.);
      m += (noise(q * .8) - .5) * .014 + (noise(q * vec2(.12, 1.3)) - .5) * .012;
      m *= 1. - .55 * smoothstep(.83, .87, x);                              // where it folds round to the back
      m += vec3(.16, .15, .14) * exp(-pow((x - .845) / .014, 2.)) * (.4 + .6 * y);
      float edge = exp(-pow((b + .95) / .85, 2.)), right = smoothstep(.9, 1., x);
      m += vec3(.80, .82, .80) * edge * mix(.42 + .35 * noise(vec2(q.x * .07, y * 9.)), .95, right) * smoothstep(-.02, .08, x);
      m += vec3(.40, .47, .48) * exp(-pow((q.x - left - .9) / .8, 2.)) * (.35 + .65 * noise(q * .09));
      under(m, cov(b));
      float hole = abs(q.y - 613.), rod = max(abs(q.x - 853.2) - 4.3, max(24.5 - hole, hole - 50.));
      float t = clamp((q.x - 853.2) / 4.3, -1., 1.), v = .05 + .78 * exp(-pow((t + .42) / .2, 2.)) + .4 * exp(-pow((t - .8) / .18, 2.)) + .1 * smoothstep(.3, -1., t);
      under(mix(vec3(.02, .05, .06), vec3(.93, .97, .97), v * (.75 + .25 * noise(q * .12))) * (1. - .45 * smoothstep(27., 24.5, hole)), cov(rod));
    }
    // and its depth: the same shape, further and further back
    for (int i = 1; i < 6; i++) {
      vec2 k = about(at(9. - 9. * float(i)) - uPins.zw, vec2(826., 612.), uTip.y);
      under(vec3(.03, .032, .034) + .05 * smoothstep(908., 913., k.x), cov(max(abs(k.x - 884.5) - 27.5, abs(k.y - 612.) - 50.3)));
    }
    q = about(at(10.) - uPins.zw, vec2(826., 612.), uTip.y);
    if (q.x > 730. && q.x < 858. && q.y > 582. && q.y < 648.) {
      vec4 t = vec4(0.); float o = .25 / uScale;
      for (int i = 0; i < 4; i++) { vec2 k = q + vec2(i & 1, i >> 1) * o * 2. - o; t += look(nearWire(k), 3.5, k); }
      if (t.a > 0.) under(t.rgb / t.a, t.a * .25 * cov(q.x - 852.5));
    }

    // ── the cover ──
    vec2 h = p; float hit = 1., see = 1., face = 0., thin = 1.;
#if OPEN
    {
      // where the ray meets the cover, which is bent: the nearest of its strips
      vec2 o = vec2(uEye.x + C.x, uEye.z), v = V.xz; float near = 1e9, u = 0.;
      for (int i = 0; i < ${LEAF - 1}; i++) {
        vec2 a = uLeaf[i].xy, e = uLeaf[i + 1].xy - a, w = a - o; float k = v.x * e.y - v.y * e.x;
        if (abs(k) < 1e-4) continue;
        float t = (w.x * e.y - w.y * e.x) / k, m = (w.x * v.y - w.y * v.x) / k;
        if (m >= 0. && m <= 1. && t < near) { near = t; u = float(i) + m; }
      }
      hit = near < 1e8 ? 1. : 0.;
      h = vec2(216. + u * 50., uEye.y + C.y + V.y * near);
      int i = int(min(u, ${LEAF - 2}.)); face = mix(uLeaf[i].z, uLeaf[i + 1].z, u - float(i));
      see = dot(vec2(-sin(face), cos(face)), -normalize(V).xz); thin = max(abs(see), .06);
    }
#endif
#if OPEN
    vec3 lay = vec3(0.), pass = vec3(1.);   // the cover's own light, and what comes through it
    if (hit > 0.) {
      float W0 = W; if (rightOf(h.y) - h.x < 14.) W = W0 / thin;
      float a = cov(cover(h, 13.)); W = W0;
      if (a > 0.) {
        vec3 c = skin(h, at(-24.) + h - p, at(-14.) + h - p, uLift, see > 0. ? 1. : .5);
        // side on, it shows its own colour more; and a long light runs over the bend
        c += uLift * (vec3(.07, .25, .28) * pow(1. - thin, 3.) + vec3(.34, .5, .52) * exp(-pow((face - 1.02 - h.y * .00022) / .13, 2.)) * .55 + vec3(.2, .36, .38) * exp(-pow((face - 2.25 + h.y * .0002) / .16, 2.)) * .5);
        lay = c * a; pass = mix(vec3(1.), vec3(.15, .36, .40) * uLift * (.45 + .55 * thin), a);
      }
    }
    if (d < 1.5 && p.x < 218.) { float a = cov(d) * cov(p.x - 216.); lay += pass * edges(spine(vec3(0.), p) * clouds(p), p) * a; pass *= 1. - a; }
    if (uWhen == 1) { sum += T * lay; T *= pass; }
    vec4 on = texelFetch(uSheets, ivec2(gl_FragCoord.xy), 0); sum += T * on.rgb; T *= 1. - on.a;
    if (uWhen == 0) { sum += T * lay; T *= pass; }
#else
    if (d < 1.5) under(skin(h, at(-24.), at(-14.), 0., 1.) * mix(1., glow, .5), cov(d));
#endif

    if (max(T.r, max(T.g, T.b)) > .004 && p.x > 120. && p.x < 970. && p.y > 130. && p.y < 1230.) { // nothing below shows through the cover itself: what does is in plastic()
    // the spine has a thickness: seen when it is turned
    for (int i = 1; i < 7; i++) {
      q = at(-8. * float(i));
      if (q.x < 222.) { float b = cover(q, 13.); under(mix(vec3(.62, .75, .74), vec3(.3, .45, .47), float(i) / 6.) + .3 * exp(-abs(b) / 1.5), cov(b)); }
    }

    // ── the pages, as they lie and as they showed through the cover: a dark one, short, on top; a pale one behind it, longer; and those
    // that stick out at the top, the right and the foot, which come out a little under the pointer ──
    float e; vec2 off = vec2(3., 5.); vec3 c;
    {
    vec3 open; float two, flat1 = 1. - uLift;
    q = at(-24.); q.y += 3. * sin(q.x * .013 + 1.) * smoothstep(600., 840., q.x) * flat1 + out1;
    e = quad(q, vec2(238., 237.5), vec2(839.5, 177.), vec2(872., 600.), vec2(238., 640.), 1.); two = quad(q - off, vec2(238., 237.5), vec2(839.5, 177.), vec2(872., 600.), vec2(238., 640.), 1.);
    if (uLift < 1. && e < 2.) c = paper(q, vec3(.70, .75, .90), vec3(.93, .95, 1.), (q.x - 560.) / 190. + (q.y - 200.) * .01) + .3 * exp(-abs(e) / 2.);
    open = stock(q, e, vec3(.900, .913, .930), 3.) * sh;
    under(mix(c, open, uLift) * lit(q), cov(e));
    sh = min(sh, mix(1., shadeOf(e, two, .05), uLift));
    q = at(-30.); q.y += 2.5 * sin(q.x * .016) * smoothstep(240., 380., q.x) * flat1 + out1 * 1.5;
    e = quad(q, vec2(234., 196.5), vec2(829., 159.5), vec2(850., 600.), vec2(234., 640.), 1.);
    if (uLift < 1. && e < 2.) c = paper(q, vec3(.60, .70, .82), vec3(.86, .88, .98), (q.x - 330.) / 260.) * (.9 + .16 * noise(vec2(q.x * .035 + q.y * .05, 3.))) * (1. - .16 * smoothstep(12., 0., 192. + (q.x - 600.) * -.045 - q.y)) + .3 * exp(-abs(e) / 2.);
    open = stock(q, e, vec3(.870, .884, .903), 4.) * sh;
    under(mix(c, open, uLift) * lit(q), cov(e));
    q = at(-22.); q.y += 1.8 * sin(q.x * .014 + 2.) * flat1 - out1;
    e = quad(q, vec2(231., 900.), vec2(867., 900.), vec2(867.5, 1184.), vec2(232., 1183.), 1.);
    if (uLift < 1. && e < 2.) c = paper(q, vec3(.42, .55, .69), vec3(.78, .89, .97), (q.x - 235.) / 520. + (q.y - 1160.) * .018) + .3 * exp(-abs(e) / 1.6);
    open = stock(q, e, vec3(.870, .884, .903), 5.) * sh;
    under(mix(c, open, uLift) * lit(q), cov(e));
    q = at(-26.); q.x -= out1 * .6;
    e = quad(q, vec2(600., 725.), vec2(896., 725.), vec2(927.5, 1077.), vec2(600., 1080.), 1.);
    float pic = soft(max(q.x - 905. + (1030. - q.y) * .035, q.y - 1030.), 1.) * .75;
    if (uLift < 1. && e < 2.) c = mix(paper(q, vec3(.72, .80, .93), vec3(.90, .96, 1.), (q.y - 760.) / 300.), vec3(.47, .60, .68), pic) * (.72 + .28 * smoothstep(0., 16., q.x - rightOf(q.y))) + .3 * exp(-abs(e) / 1.5);
    open = stock(q, e, mix(vec3(.890, .903, .920), vec3(.30, .42, .47), pic), 6.) * sh;
    under(mix(c, open, uLift) * lit(q), cov(e));

    // ── the back of the folder, and its tab ──
    q = at(-46.);
    float tab = quad(q, vec2(820., 667.), vec2(934., 698.), vec2(921.5, 1109.), vec2(820., 1140.), 7.);
    float back = min(tab, cover(q, 13.));
    vec3 k = mix(vec3(.25, .50, .52), vec3(.13, .42, .46), smoothstep(700., 900., q.y));
    k += vec3(.06, .16, .17) * smoothstep(1000., 1110., q.y) + vec3(.10, .16, .16) * exp(back / 9.) + (noise(q * .3) - .5) * .02;
    k *= mix(.55 + .45 * smoothstep(0., 22., q.x - rightOf(q.y) + 4.), .62 * clouds(q) * sh, uLift);
    under(mix(k, vec3(.70, .93, .93), .8 * exp(-abs(back + 1.) / 1.2)) * lit(q), cov(back));
    }
    }
  }

  // out of the dark: its edges first, then the light goes through it
  vec3 col = sum;
  float lum = dot(col, vec3(.3, .59, .11)), sweep = smoothstep(0., .55, uIn * 1.55 - (p.y - 160.) / 1050. * .55 - .25);
  col = mix(col * smoothstep(.55, 1., lum) * min(uIn * 3., 1.) * .8, col, sweep);
  col = max(col + vec3(.0157, .0118, .0078) * T, vec3(.0157, .0118, .0078)); // never darker than the page: no outline before its time
  col += (hash(gl_FragCoord.xy) - .5) / 255.;
  outColor = vec4(col, 1.);
}
#endif`;
export const FRAG_SHUT = frag(false), FRAG_OPEN = frag(true), FRAG_SHEET = frag(true, true);
// the rectangle that holds a sheet and its shade, where it is seen: the way back of what at() does
export const VERT_SHEET = `#version 300 es
precision highp float;
uniform vec4 uLie[${LAYERS}], uKind[${LAYERS}]; uniform vec2 uSize, uMid; uniform float uScale, uFar; uniform mat3 uTurn;
flat out vec4 vLie, vKind;
void main() {
  vec4 S = vLie = uLie[gl_InstanceID], Z = vKind = uKind[gl_InstanceID];
  vec2 k = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.) * (Z.xy + (Z.z > 15.5 ? 2. : 14. + 70. * Z.w));
  vec3 P = vec3(S.xy + vec2(k.x * cos(S.z) - k.y * sin(S.z), k.y * cos(S.z) + k.x * sin(S.z)) - vec2(528., 675.), S.w) * uTurn;
  vec2 s = P.xy / (1. - P.z / uFar) * uScale + uMid;
  gl_Position = vec4(s.x / uSize.x * 2. - 1., 1. - s.y / uSize.y * 2., 0., 1.);
}`;
