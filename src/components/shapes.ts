// Point-cloud shapes the background mesh morphs between.
// Each shape is built from simple parts; points are spread across parts by surface area.
// Every point carries a surface normal, so the dots can be lit like a solid object, and a
// tone from 0 to 1 that blends between the two colours of its scene.

type Vec3 = [number, number, number];
type Sample = [x: number, y: number, z: number, nx: number, ny: number, nz: number];

interface Part {
  area: number;
  tone: number;
  sample: () => Sample;
}

export interface Shape {
  points: Float32Array; // x, y, z, tone
  normals: Float32Array; // x, y, z
}

const TAU = Math.PI * 2;
const rand = (min: number, max: number) => min + Math.random() * (max - min);

function box(c: Vec3, s: Vec3, weight = 1, tone = 0): Part {
  const [sx, sy, sz] = s;
  const faces = [sx * sy, sy * sz, sx * sz];
  const total = faces[0] + faces[1] + faces[2];
  return {
    area: 2 * total * weight,
    tone,
    sample: () => {
      const r = Math.random() * total;
      const side = Math.random() < 0.5 ? -0.5 : 0.5;
      let x = rand(-0.5, 0.5) * sx;
      let y = rand(-0.5, 0.5) * sy;
      let z = rand(-0.5, 0.5) * sz;
      const n: Vec3 = [0, 0, 0];
      if (r < faces[0]) {
        z = side * sz;
        n[2] = sz === 0 ? 1 : side * 2; // flat panels face the viewer
      } else if (r < faces[0] + faces[1]) {
        x = side * sx;
        n[0] = side * 2;
      } else {
        y = side * sy;
        n[1] = side * 2;
      }
      return [c[0] + x, c[1] + y, c[2] + z, ...n];
    },
  };
}

// Torus around an axis
function torus(c: Vec3, R: number, r: number, axis: "x" | "y" | "z", weight = 1, tone = 0): Part {
  return {
    area: TAU * R * TAU * r * weight,
    tone,
    sample: () => {
      const u = Math.random() * TAU;
      const v = Math.random() * TAU;
      const radial = R + r * Math.cos(v);
      const a = radial * Math.cos(u);
      const b = radial * Math.sin(u);
      const h = r * Math.sin(v);
      const na = Math.cos(v) * Math.cos(u);
      const nb = Math.cos(v) * Math.sin(u);
      const nh = Math.sin(v);
      if (axis === "z") return [c[0] + a, c[1] + b, c[2] + h, na, nb, nh];
      if (axis === "x") return [c[0] + h, c[1] + a, c[2] + b, nh, na, nb];
      return [c[0] + a, c[1] + h, c[2] + b, na, nh, nb];
    },
  };
}

function build(parts: Part[], count: number, offset: Vec3 = [0, 0, 0], scale = 1): Shape {
  const total = parts.reduce((sum, p) => sum + p.area, 0);
  const points = new Float32Array(count * 4);
  const normals = new Float32Array(count * 3);
  let k = 0;
  parts.forEach((part, i) => {
    const n = i === parts.length - 1 ? count - k : Math.round((part.area / total) * count);
    for (let j = 0; j < n && k < count; j++, k++) {
      const [x, y, z, nx, ny, nz] = part.sample();
      points.set([(x + offset[0]) * scale, (y + offset[1]) * scale, (z + offset[2]) * scale, part.tone], k * 4);
      normals.set([nx, ny, nz], k * 3);
    }
  });
  return { points, normals };
}

// Evenly spread points on a sphere, in random order so that drawing only the first
// part of the buffer thins the whole cloud evenly
export function fibonacciSphere(count: number, radius: number) {
  const out = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const slots = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    out.set([Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius], slots[i] * 3);
  }
  return out;
}

// TenantTool's logo, taken from its SVG: a page with three lines cut through it
const MARK = { x: 12, y: 6, w: 40, h: 52, depth: 8 };
const MARK_LINES = [
  { x: 20, y: 20, w: 24, h: 4.5 },
  { x: 20, y: 30, w: 16, h: 4.5 },
  { x: 20, y: 40, w: 20, h: 4.5 },
];
const MARK_UNIT = 1 / 26;
const MARK_GRID = 0.4;

// Rolling ground, left flat where the logo stands
function landHeight(x: number, z: number) {
  const hills =
    Math.sin(x * 0.9 + z * 0.55 + 0.6) * 0.34 +
    Math.sin(x * 0.42 - z * 1.05 + 2.1) * 0.36 +
    Math.sin(x * 1.7 + z * 1.3 + 4.0) * 0.12 +
    Math.sin(z * 2.1 - x * 1.15) * 0.1;
  const away = Math.min(1, Math.max(0, (Math.hypot(x, z * 1.2) - 0.7) / 2.4));
  return (0.45 + hills) * away * away * (3 - 2 * away) * 1.25;
}

// The logo standing on a contour map, as on TenantTool's own site.
// Contour points have no normal, which is how the shader tells them apart.
export function markShape(count: number): Shape {
  const points = new Float32Array(count * 4);
  const normals = new Float32Array(count * 3);
  const logo = Math.floor(count * 0.55);

  const inLine = (x: number, y: number) =>
    MARK_LINES.some((l) => x > l.x && x < l.x + l.w && y > l.y && y < l.y + l.h);
  // SVG units, y down, to scene units, y up
  const put = (i: number, x: number, y: number, z: number, n: Vec3, tone: number) => {
    points.set([(x - 32) * MARK_UNIT, (32 - y) * MARK_UNIT, z * MARK_UNIT, tone], i * 4);
    normals.set(n, i * 3);
  };
  // The face is a fine grid, so it looks printed rather than noisy
  const cells: [number, number][] = [];
  for (let y = MARK.y + MARK_GRID / 2; y < MARK.y + MARK.h; y += MARK_GRID) {
    for (let x = MARK.x + MARK_GRID / 2; x < MARK.x + MARK.w; x += MARK_GRID) {
      if (!inLine(x, y)) cells.push([x, y]);
    }
  }
  let dealt = 0;
  const edges = [MARK, ...MARK_LINES].flatMap((r, i) => {
    const out = i === 0 ? 1 : -1; // the walls of a cut face inwards
    return [
      { x: r.x, y: r.y, dx: r.w, dy: 0, n: [0, out, 0] as Vec3 },
      { x: r.x, y: r.y + r.h, dx: r.w, dy: 0, n: [0, -out, 0] as Vec3 },
      { x: r.x, y: r.y, dx: 0, dy: r.h, n: [-out, 0, 0] as Vec3 },
      { x: r.x + r.w, y: r.y, dx: 0, dy: r.h, n: [out, 0, 0] as Vec3 },
    ];
  });
  const perimeter = edges.reduce((sum, e) => sum + e.dx + e.dy, 0);
  for (let i = 0; i < logo; i++) {
    const pick = Math.random();
    if (pick < 0.72) {
      // Front face, with a sparser back. Dots are dealt out evenly so no gaps are left.
      const [x, y] = cells[dealt++ % cells.length];
      const front = pick < 0.64;
      put(i, x, y, (front ? 0.5 : -0.5) * MARK.depth, [0, 0, front ? 1 : -1], front ? 1 : 0.2);
    } else {
      let along = Math.random() * perimeter;
      let e = edges[0];
      for (e of edges) {
        if (along <= e.dx + e.dy) break;
        along -= e.dx + e.dy;
      }
      // Gather some of the dots on the front rim, so the outline is crisp
      const z = pick < 0.82 ? 0.5 : Math.random() - 0.5;
      put(i, e.x + (e.dx ? along : 0), e.y + (e.dy ? along : 0), z * MARK.depth, e.n, z === 0.5 ? 1 : 0.15);
    }
  }

  // Slide random points up or down the slope until they sit on the nearest contour
  const step = 0.085;
  for (let i = logo; i < count; i++) {
    for (let attempt = 0; attempt < 12; attempt++) {
      let x = rand(-6.5, 6.5);
      let z = rand(-5.5, 1.9);
      const level = Math.max(1, Math.round(landHeight(x, z) / step));
      let miss = 1;
      for (let k = 0; k < 4; k++) {
        const h = landHeight(x, z);
        const gx = (landHeight(x + 0.01, z) - h) / 0.01;
        const gz = (landHeight(x, z + 0.01) - h) / 0.01;
        miss = h - level * step;
        const slope = gx * gx + gz * gz;
        if (slope < 0.004) break;
        x -= (miss * gx) / slope;
        z -= (miss * gz) / slope;
      }
      if (Math.abs(miss) > 0.004 && attempt < 11) continue;
      points.set([x, -1.02 + level * step, z, level % 4 === 0 ? 1 : 0], i * 4);
      break;
    }
  }
  return { points, normals };
}

// Points across a film frame, gathered where the film is brightest over its length.
// `density` is a small greyscale picture of that; without it the points are spread evenly.
// Each point holds its place in the frame, from 0 to 1, and a random value.
export function filmShape(count: number, density?: ImageData) {
  const points = new Float32Array(count * 3);
  const totals: number[] = [];
  let sum = 0;
  if (density) {
    for (let i = 0; i < density.data.length; i += 4) totals.push((sum += density.data[i]));
  }
  for (let i = 0; i < count; i++) {
    let u = Math.random();
    let v = Math.random();
    if (density && Math.random() < 0.8) {
      const goal = Math.random() * sum;
      let lo = 0;
      let hi = totals.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (totals[mid] < goal) lo = mid + 1;
        else hi = mid;
      }
      u = ((lo % density.width) + u) / density.width;
      v = 1 - (Math.floor(lo / density.width) + v) / density.height;
    }
    points.set([u, v, Math.random()], i * 3);
  }
  return points;
}

// Monitor showing code, on a stand, with a keyboard and mouse in front
export function computerShape(count: number) {
  const parts: Part[] = [];
  const my = 0.35; // monitor centre
  const W = 2.6;
  const H = 1.7;
  // Bezel
  parts.push(box([0, my + H / 2 - 0.06, 0], [W, 0.12, 0.14], 1.2));
  parts.push(box([0, my - H / 2 + 0.06, 0], [W, 0.12, 0.14], 1.2));
  parts.push(box([-W / 2 + 0.06, my, 0], [0.12, H - 0.24, 0.14], 1.2));
  parts.push(box([W / 2 - 0.06, my, 0], [0.12, H - 0.24, 0.14], 1.2));
  // Rear casing, kept sparse
  parts.push(box([0, my, -0.13], [W - 0.2, H - 0.2, 0.1], 0.25));

  // Screen contents sit just in front of the glass
  const z = 0.03;
  const top = my + H / 2 - 0.2;
  const left = -W / 2 + 0.22;
  parts.push(box([0, top, z], [W - 0.36, 0.05, 0], 2, 0.4));
  [0, 1, 2].forEach((i) => parts.push(torus([left + 0.04 + i * 0.08, top + 0.07, z], 0.022, 0.008, "z", 4, 1)));
  // Sidebar
  parts.push(box([left + 0.22, my - 0.08, z], [0.42, 0.012, 0], 3, 0.4));
  for (let i = 0; i < 7; i++) parts.push(box([left + 0.2, top - 0.17 - i * 0.12, z], [rand(0.18, 0.34), 0.03, 0], 5, 0.55));
  // Code lines with indentation
  const indents = [0, 1, 1, 2, 2, 2, 1, 2, 3, 3, 2, 1, 0];
  indents.forEach((indent, i) => {
    let x = left + 0.56 + indent * 0.12;
    const y = top - 0.15 - i * 0.085;
    const tokens = 1 + Math.floor(Math.random() * 4);
    for (let t = 0; t < tokens && x < 0.75; t++) {
      const w = rand(0.08, 0.32);
      parts.push(box([x + w / 2, y, z], [w, 0.03, 0], 6, rand(0.65, 1)));
      x += w + 0.05;
    }
  });
  // Small bar chart in the corner
  [0.18, 0.32, 0.24, 0.44, 0.38].forEach((h, i) =>
    parts.push(box([0.86 + i * 0.07, my - H / 2 + 0.3 + h / 2, z], [0.045, h, 0], 5, 1))
  );
  parts.push(box([1.0, my - H / 2 + 0.28, z], [0.4, 0.01, 0], 5, 0.7));

  // Stand
  parts.push(box([0, my - H / 2 - 0.22, -0.15], [0.2, 0.44, 0.1]));
  parts.push(box([0, -0.97, -0.15], [0.9, 0.04, 0.45]));

  // Keyboard
  const ky = -1.0;
  const kz = 0.85;
  parts.push(box([0, ky, kz], [2.3, 0.06, 0.72], 0.7));
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 14; col++) {
      parts.push(box([-1.04 + col * 0.16, ky + 0.06, kz - 0.25 + row * 0.15], [0.12, 0.04, 0.11], 1.3, 0.3));
    }
  }
  parts.push(box([0, ky + 0.06, kz + 0.33], [0.9, 0.04, 0.1], 1.3, 0.3));
  // Mouse
  parts.push(box([1.5, ky + 0.01, kz + 0.05], [0.18, 0.07, 0.28]));

  return build(parts, count, [0, 0.05, -0.3], 0.92);
}

// Order points into vertical bands, then by height, so two clouds can be paired up
// and points travel short, coherent paths when morphing between them.
export function spatialOrder(points: Float32Array, stride: number) {
  const n = points.length / stride;
  const byX = Array.from({ length: n }, (_, i) => i).sort((a, b) => points[a * stride] - points[b * stride]);
  const bands = Math.round(Math.sqrt(n) / 2);
  const size = Math.ceil(n / bands);
  const out: number[] = [];
  for (let b = 0; b < bands; b++) {
    const band = byX.slice(b * size, (b + 1) * size);
    band.sort((i, j) => points[i * stride + 1] - points[j * stride + 1]);
    out.push(...band);
  }
  return out;
}

// Reorder `values` so that its k-th point in `targetOrder` lines up with the source's
export function pairWith(sourceOrder: number[], targetOrder: number[], values: Float32Array, stride: number) {
  const out = new Float32Array(values.length);
  for (let k = 0; k < sourceOrder.length; k++) {
    const t = targetOrder[k] * stride;
    out.set(values.subarray(t, t + stride), sourceOrder[k] * stride);
  }
  return out;
}

// A word drawn in the given font, as a shallow extruded cloud one unit wide.
// A share of points (tone 1) drifts loose around the letters so the edges read as dissolving.
// `widthPerEm` is the inked width divided by the font size, for matching it to real text.
export function wordShape(text: string, weight: string, family: string, letterSpacingEm: number, count: number) {
  const size = 200;
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 400;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.font = `${weight} ${size}px ${family}`;
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${letterSpacingEm * size}px`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const filled: number[] = [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      if (data[(y * canvas.width + x) * 4 + 3] > 128) {
        filled.push(x, y);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (!filled.length) return null;

  const width = maxX - minX;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const depth = 0.012;
  const out = new Float32Array(count * 4);
  const pixels = filled.length / 2;
  for (let i = 0; i < count; i++) {
    const p = Math.floor(Math.random() * pixels) * 2;
    let x = (filled[p] + Math.random() - cx) / width;
    let y = -(filled[p + 1] + Math.random() - cy) / width;
    let z = rand(-depth, depth);
    let tone = Math.random() * 0.6;
    if (i % 11 === 0) {
      // Loose particles around the glyphs
      const spread = Math.random() ** 2 * 0.07;
      const a = Math.random() * TAU;
      x += Math.cos(a) * spread;
      y += Math.sin(a) * spread * 0.7;
      z = rand(-0.12, 0.12);
      tone = 1;
    }
    out.set([x, y, z, tone], i * 4);
  }
  return { points: out, widthPerEm: width / size };
}
