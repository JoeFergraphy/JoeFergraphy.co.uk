// Ashima Arts 3D simplex noise (MIT)
const noiseGLSL = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

// Fades the film out towards the edge of its frame, so no border shows
const filmEdgeGLSL = /* glsl */ `
float filmEdge(vec2 uv) {
  vec2 e = smoothstep(vec2(0.0), vec2(0.18, 0.14), uv) * smoothstep(vec2(0.0), vec2(0.18, 0.14), 1.0 - uv);
  return e.x * e.y;
}`;

// The shapes a scene can use, matched by number in the vertex shader
export const SHAPE = { word: 0, computer: 1, mark: 2, film: 3, orb: 4 } as const;

// Every dot belongs to all five shapes at once. The shader works out where it sits in the
// current scene (A) and the next one (B), then moves it between them as the page scrolls.
export const meshVertex = /* glsl */ `
#define TAU 6.2831853

uniform float uTime;
uniform float uIntro;
uniform float uMix;
uniform float uPixel;
uniform float uCameraZ;
uniform float uHalo;

uniform int uShapeA;
uniform int uShapeB;
uniform mat3 uTurnA;
uniform mat3 uTurnB;
uniform vec3 uOffsetA;
uniform vec3 uOffsetB;
uniform float uScaleA;
uniform float uScaleB;
uniform vec3 uBaseA;
uniform vec3 uBaseB;
uniform vec3 uAccentA;
uniform vec3 uAccentB;

uniform float uMarkTurn;
uniform sampler2D uFilm;
uniform float uFilmAspect;
uniform float uFilmShow;
uniform float uWordShare;

attribute vec4 aSeed;
attribute vec4 aWord;
attribute vec4 aComputer;
attribute vec3 aComputerNormal;
attribute vec4 aMark;
attribute vec3 aMarkNormal;
attribute vec3 aFilm;

varying vec3 vColour;
varying float vAlpha;

${noiseGLSL}

struct Dot {
  vec3 pos;
  vec3 normal;
  float tone;  // blend between the scene's two colours
  float glow;  // brightness before lighting
  float solid; // 1 = lit like a surface, 0 = lights itself
  vec4 ink;    // a colour of its own, used in place of the scene's when alpha is 1
};

Dot wordDot() {
  Dot d;
  d.ink = vec4(0.0);
  d.pos = aWord.xyz;
  // Loose dots wander around the letters
  float loose = step(0.99, aWord.w);
  d.pos.xy += loose * 0.006 * vec2(sin(uTime * 0.5 + aSeed.x * TAU), cos(uTime * 0.4 + aSeed.y * TAU));
  // A slow band of light crosses the name
  float band = sin(aWord.x * 5.0 - uTime * 0.55 + aWord.y * 3.0);
  d.normal = vec3(0.0, 0.0, 1.0);
  d.tone = smoothstep(0.55, 1.0, band) * 0.9 + aSeed.x * 0.15;
  d.glow = mix(0.6 + 0.5 * smoothstep(0.3, 1.0, band), 0.55 * aSeed.x, loose);
  // Small wordmarks need fewer dots, or the grain is lost
  d.glow *= step(fract(aSeed.z * 7.0), mix(uWordShare, 0.6, loose));
  d.solid = 0.0;
  return d;
}

Dot computerDot() {
  Dot d;
  d.ink = vec4(0.0);
  d.pos = aComputer.xyz;
  d.normal = aComputerNormal;
  d.tone = aComputer.w;
  // Lines of code flicker as if being typed
  float line = floor(aComputer.y * 11.8);
  float typing = 0.72 + 0.28 * sin(uTime * 1.6 + line * 1.7 + aComputer.x * 2.0);
  float onScreen = step(0.35, aComputer.w);
  d.glow = mix(0.62, 1.05 * typing, onScreen);
  d.solid = 1.0 - onScreen * 0.75;
  return d;
}

Dot markDot() {
  Dot d;
  d.ink = vec4(0.0);
  d.pos = aMark.xyz;
  d.normal = aMarkNormal;
  d.tone = aMark.w;
  if (dot(aMarkNormal, aMarkNormal) < 0.5) {
    // Contour lines, with a pulse that travels outwards from the logo
    float reach = length(aMark.xz);
    float pulse = pow(0.5 + 0.5 * sin(reach * 1.5 - uTime * 0.8), 8.0);
    float edge = smoothstep(6.4, 3.2, abs(aMark.x)) * smoothstep(-5.6, -3.0, aMark.z) * smoothstep(1.9, 1.2, aMark.z);
    d.glow = (0.5 + 0.35 * aMark.w + 0.5 * pulse) * edge;
    d.tone = aMark.w * 0.3 + pulse * 0.25;
    // The logo hides the ground behind it
    float line = aMark.y - aMark.z * 0.2;
    float hidden = step(aMark.z, 0.0) * step(abs(aMark.x), 0.82 * abs(cos(uMarkTurn)) + 0.1) * step(line, 1.0);
    d.glow *= 1.0 - hidden;
    d.normal = vec3(0.0, 0.0, 1.0);
    d.solid = 0.0;
    return d;
  }
  float c = cos(uMarkTurn), s = sin(uMarkTurn);
  mat3 spin = mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
  d.pos = spin * d.pos;
  d.normal = spin * d.normal;
  // The face is the logo itself, so it shines; the sides are lit to give it depth
  float face = step(0.99, aMark.w);
  d.glow = mix(1.0, 1.75, face);
  d.solid = mix(0.9, 0.35, face);
  return d;
}

${filmEdgeGLSL}

// Each dot takes its colour and brightness from the frame now showing in PerformHub's film
Dot filmDot() {
  Dot d;
  vec3 frame = texture2D(uFilm, aFilm.xy).rgb;
  float bright = max(frame.r, max(frame.g, frame.b));
  d.pos = vec3((aFilm.xy - 0.5) * vec2(uFilmAspect, 1.0), 0.0);
  // Bright parts stand forward, which gives the flat picture some relief
  d.pos.z = bright * (0.015 + aFilm.z * 0.05);
  d.normal = vec3(0.0, 0.0, 1.0);
  d.tone = 0.0;
  d.ink = vec4(frame / max(bright, 0.05), 1.0);
  d.glow = smoothstep(0.05, 0.75, bright) * filmEdge(aFilm.xy) * mix(1.1, 0.16 + 0.5 * step(0.9, aFilm.z), uFilmShow);
  d.solid = 0.0;
  return d;
}

float swell(vec3 dir) {
  return snoise(dir * 1.05 + vec3(0.0, uTime * 0.07, uTime * 0.05)) * 0.75
       + snoise(dir * 2.3 - vec3(uTime * 0.06)) * 0.22;
}

Dot orbDot() {
  Dot d;
  d.ink = vec4(0.0);
  vec3 dir = normalize(position);
  if (aSeed.w > 0.87) {
    // Rings in orbit
    float ring = floor(aSeed.x * 3.0);
    float r = 1.4 + ring * 0.13 + (aSeed.y - 0.5) * (aSeed.y - 0.5) * 0.16;
    float a = aSeed.z * TAU + uTime * (0.16 - ring * 0.035);
    float tilt = 0.98 + ring * 0.1;
    vec3 p = vec3(cos(a) * r, sin(a) * r * sin(tilt), sin(a) * r * cos(tilt));
    float roll = -0.5 + ring * 0.2;
    d.pos = vec3(p.x * cos(roll) - p.y * sin(roll), p.x * sin(roll) + p.y * cos(roll), p.z);
    d.normal = vec3(0.0, 0.0, 1.0);
    d.tone = 1.0;
    d.glow = 0.3 + 0.5 * pow(0.5 + 0.5 * sin(a * 1.0 - uTime * 0.3), 3.0);
    d.solid = 0.0;
    return d;
  }
  float n = swell(dir);
  // Re-derive the normal from two neighbours so the light follows the liquid surface
  vec3 t1 = normalize(cross(dir, abs(dir.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 t2 = cross(dir, t1);
  float e = 0.08;
  float n1 = swell(normalize(dir + t1 * e));
  float n2 = swell(normalize(dir + t2 * e));
  d.pos = dir * (1.0 + n * 0.2);
  d.normal = normalize(dir - (t1 * (n1 - n) + t2 * (n2 - n)) * (0.2 / e) * 1.3);
  d.tone = smoothstep(0.15, 0.85, n) * 0.8;
  // Quieter towards the middle, where the copy sits
  d.glow = 0.4 + 0.5 * smoothstep(0.45, 0.95, length(d.pos.xy));
  d.solid = 1.0;
  return d;
}

Dot shapeDot(int shape) {
  if (shape == ${SHAPE.word}) return wordDot();
  if (shape == ${SHAPE.computer}) return computerDot();
  if (shape == ${SHAPE.mark}) return markDot();
  if (shape == ${SHAPE.film}) return filmDot();
  return orbDot();
}

// Key light from the upper left, a rim that picks out the silhouette, and dots on the far
// side turned right down so shapes read as solid rather than see-through
float light(vec3 n, float glow, float solid) {
  float key = max(dot(n, normalize(vec3(-0.45, 0.65, 0.62))), 0.0);
  float rim = pow(1.0 - abs(n.z), 2.5);
  float front = smoothstep(-0.25, 0.2, n.z);
  float lit = (0.1 + key * 0.85 + rim * 0.55) * mix(0.1, 1.0, front);
  return glow * mix(1.0, lit, solid);
}

void main() {
  Dot a = shapeDot(uShapeA);
  vec3 pos = uTurnA * a.pos * uScaleA + uOffsetA;
  float glow = light(uTurnA * a.normal, a.glow, a.solid);
  vec3 colour = mix(mix(uBaseA, uAccentA, a.tone), a.ink.rgb, a.ink.a);
  float flight = 0.0;

  if (uMix > 0.0) {
    Dot b = shapeDot(uShapeB);
    vec3 posB = uTurnB * b.pos * uScaleB + uOffsetB;
    float glowB = light(uTurnB * b.normal, b.glow, b.solid);
    vec3 colourB = mix(mix(uBaseB, uAccentB, b.tone), b.ink.rgb, b.ink.a);

    // Dots leave in a sweep rather than all together
    float delay = clamp(0.5 + position.x * 0.22 + (aSeed.x - 0.5) * 0.55, 0.0, 1.0);
    float m = clamp(uMix * 1.9 - delay * 0.9, 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);
    flight = sin(m * 3.14159265);

    pos = mix(pos, posB, m);
    glow = mix(glow, glowB, m);
    colour = mix(colour, colourB, m);

    // In between, the swarm coils and is carried by a slow current
    float coil = flight * (0.55 + aSeed.y * 0.7);
    float c = cos(coil), s = sin(coil);
    pos.xz = mat2(c, -s, s, c) * pos.xz;
    vec3 q = pos * 1.25 + vec3(0.0, uTime * 0.12, uMix * 1.5);
    vec3 current = vec3(sin(q.y * 1.7 + q.z) + cos(q.z * 1.3), sin(q.z * 1.6 + q.x) + cos(q.x * 1.4), sin(q.x * 1.8 + q.y) + cos(q.y * 1.2));
    pos += current * flight * (0.14 + aSeed.z * aSeed.z * 0.42);
    glow = mix(glow, max(glow, 0.42), flight);
  }

  // On load the dots fall in from a wide field
  if (uIntro < 1.0) {
    float arrive = clamp(uIntro * 1.8 - (aSeed.y * 0.5 + clamp(position.x * 0.2 + 0.5, 0.0, 1.0) * 0.5) * 0.8, 0.0, 1.0);
    arrive = 1.0 - pow(1.0 - arrive, 4.0);
    vec3 field = vec3((aSeed.x - 0.5) * 13.0, (aSeed.z - 0.5) * 8.0, (aSeed.w - 0.6) * 7.0);
    pos = mix(field, pos, arrive);
    glow *= mix(0.15, 1.0, arrive);
  }

  // A few dots catch the light
  float sparkle = step(0.975, aSeed.z) * pow(0.5 + 0.5 * sin(uTime * 1.3 + aSeed.x * 90.0), 6.0);
  glow += sparkle * 0.8 * min(glow * 2.0, 1.0);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = (1.05 + aSeed.y * 0.75 + sparkle * 1.3 + flight * 0.3) * uPixel * (uCameraZ / max(-mv.z, 0.5));
  size *= 1.0 + 0.55 * clamp(glow - 1.0, 0.0, 1.0);
  gl_PointSize = mix(size, size * 9.0, uHalo);
  vColour = mix(colour, vec3(1.0), clamp(glow - 0.95, 0.0, 0.6));
  vAlpha = glow;
}
`;

export const meshFragment = /* glsl */ `
uniform float uHalo;
uniform float uOpacity;
varying vec3 vColour;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float core = 1.0 - smoothstep(0.45, 1.0, d);
  float halo = (1.0 - d) * (1.0 - d) * 0.09;
  gl_FragColor = vec4(vColour, min(vAlpha, 1.5) * mix(core, halo, uHalo) * uOpacity);
}
`;

// The film itself, which comes into focus behind the dots once they have settled
export const filmVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const filmFragment = /* glsl */ `
uniform sampler2D uFilm;
uniform float uFilmShow;
varying vec2 vUv;
${filmEdgeGLSL}
void main() {
  float show = uFilmShow * filmEdge(vUv);
  // The film's black is very slightly grey, which would show as a faint box
  vec3 frame = max(texture2D(uFilm, vUv).rgb - 0.03, 0.0) * 1.05;
  gl_FragColor = vec4(frame, show);
}
`;
