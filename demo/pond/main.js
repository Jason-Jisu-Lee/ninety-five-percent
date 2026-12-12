import plan from './plan.json' with { type: 'json' };
import { createApp, setFrame, withUrlEnv, blockoutScene, bakeScene, buildPalette, registerPalette, mixRamps,
  shapeFn, shapeBlob, formFlat, formHeight, formPlane, formRound, formRelief, patternOf, paintSurface,
  bakeOcclusion, bakeReflection, hash2, valueNoise, OCC_CAST, PAT } from './engine/pixelcore.js';

const OPT = new URLSearchParams(globalThis.location?.search ?? '').get('opt') === '2' ? 2 : 1;
const P = structuredClone(plan);
if (OPT === 2) P.light = { ...P.light, key: { azimuth: 140, elevation: 36, behind: false, color: 0xffcf92, intensity: 2.2 },
  fill: { near: 0.27, far: 0.31 }, haze: { color: 0x7f8fd8, from: 0, to: 0 } };
else P.light = { ...P.light, haze: { color: 0x8fb4c8, from: 0, to: 0 } };
const [W, H] = P.size;
setFrame(W, H);
const B = blockoutScene(P, { view: [W, H] });

const WATER = OPT === 2 ? [0x14407a, 0x194c88, 0x205894, 0x28649e, 0x3472a2, 0x4880a0, 0x648c94, 0x849a88]
  : [0x10304a, 0x153a56, 0x1b4562, 0x22526c, 0x2b6074, 0x386f7a, 0x488080, 0x5c9086];
const GRASS = [0x223d1f, 0x2c4f25, 0x38612a, 0x45712f, 0x548036, 0x678f3f, 0x7ea04c];
const EARTH = [0x2a1d16, 0x3b2a1e, 0x4e3826, 0x634a32, 0x7a5d3f, 0x94744f];
const LILY = [0x1e4626, 0x28592d, 0x346c35, 0x427f40, 0x56934b, 0x6fa85a];
const PETAL = [0xa77a8e, 0xcf9fb0, 0xebc7d0, 0xf8eaee];
const GOLD = [0xa8802a, 0xd4ae3e, 0xf0d470];
const REED = [0x283818, 0x364b1f, 0x485f27, 0x5c7430, 0x74893b, 0x8f9d4a];
const CAT = [0x3a2416, 0x55331e, 0x6e4528, 0x8a5a34];
const STONE = [0x3a3e42, 0x52575b, 0x6b7074, 0x85898b, 0xa0a3a3, 0xbcbebb];
const REFL = OPT === 2 ? [0x0f3058, 0x153a64, 0x1c466e, 0x255276] : [0x0d2536, 0x123040, 0x183b48, 0x1f4850];

const ENV = withUrlEnv(B.stack.apply({ ...B.env, sun: { ...B.env.sun, cookie: { contrast: 0 }, shadowStrength: 0.6 }, palette: 'pond', bloom: { halo: 0 }, lights: { dither: 0 } }));
const sun = ENV.sun.color.map((c) => c * ENV.sun.intensity * 1.75);
const near = ENV.ambient.near;
const cut = (r, b, n = 2) => r.slice(Math.max(0, b - n), b + n + 1);
const o = { steps: 6, from: 0, to: 1, litClamp: ENV.litClamp ?? 1, fill: near };
registerPalette('pond', buildPalette({ ramps: [WATER, GRASS, EARTH, LILY, PETAL, GOLD, REED, CAT, STONE, REFL,
  ...mixRamps([cut(WATER, 2, 3), cut(GRASS, 3), cut(EARTH, 2), cut(LILY, 3), cut(REED, 2), cut(STONE, 2), REFL, PETAL, cut(CAT, 2, 1)], [sun], o)] }));

const SEED = 7;
const h = (a, b, s = 0) => hash2(a, b, SEED * 977 + s);
const wet = new Uint8Array(W * H);
const cx = W / 2, cy = 184, ax = 296, by = 150;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const r = 1 + (valueNoise(x / 38, y / 38, 11) - 0.5) * 0.09 + (valueNoise(x / 12, y / 12, 12) - 0.5) * 0.025;
  const dx = Math.abs(x + 0.5 - cx) / ax, dy = Math.abs(y + 0.5 - cy) / by;
  if (dx ** 4 + dy ** 4 <= r ** 4) wet[y * W + x] = 1;
}
const chamfer = (seedOf) => {
  const d = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) d[i] = seedOf(i) ? 0 : 1e9;
  const pass = (x, y, ks) => {
    const i = y * W + x;
    for (const [ox, oy, c] of ks) { const X = x + ox, Y = y + oy; if (X >= 0 && Y >= 0 && X < W && Y < H) d[i] = Math.min(d[i], d[Y * W + X] + c); }
  };
  const A = [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.414], [1, -1, 1.414]], Bk = [[1, 0, 1], [0, 1, 1], [1, 1, 1.414], [-1, 1, 1.414]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) pass(x, y, A);
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) pass(x, y, Bk);
  return d;
};
const toDry = chamfer((i) => !wet[i]), toWet = chamfer((i) => !!wet[i]);
const FACE = 5;
const face = new Uint8Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (wet[y * W + x]) continue;
  const fh = FACE - 1 + Math.floor(valueNoise(x / 34, 0.5, 13) * 4);
  for (let k = 1; k <= fh && y + k < H; k++) if (wet[(y + k) * W + x]) { face[y * W + x] = 1; break; }
}
const isWet = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !!wet[(y | 0) * W + (x | 0)];

const turf = (F) => {
  const x = F.u | 0, y = F.v | 0, p = valueNoise(x / 26, y / 20, 31);
  const c = h(x >> 1, y / 3 | 0, 32), b = p > 0.66 ? 1 : p < 0.3 ? -1 : 0;
  return b + (c > 0.86 ? 1 : c < 0.1 ? -1 : 0);
};

function paintBanks(L) {
  const grass = shapeFn(0, 0, W, H, (x, y) => (!wet[y * W + x] && !face[y * W + x] ? 1 : 0));
  const lift = (u, v) => {
    const x = Math.max(0, Math.min(W - 1, u | 0)), y = Math.max(0, Math.min(H - 1, v | 0));
    return Math.min(toWet[y * W + x], 7) * 0.9 + valueNoise(u / 9, v / 7, 21) * 4;
  };
  paintSurface(L, grass, formHeight(formFlat({ origin: [0, 0] }), { height: lift, gain: 0.7, depth: 0.5 }),
    { ramp: GRASS, body: 3, vary: 0.25, pattern: turf }, { z: 0.5 });
  const earth = shapeFn(0, 0, W, H, (x, y) => face[y * W + x]);
  paintSurface(L, earth, formPlane({ origin: [0, 0], pitch: -55 }),
    { ramp: EARTH, body: 2, vary: 0.3, occ: OCC_CAST, pattern: patternOf('streaks', { along: 'u', cell: 2, seed: 5 }) }, { z: 0.52 });
}

function paintWater(L) {
  const water = shapeFn(0, 0, W, H, (x, y) => wet[y * W + x]);
  const steps = (F) => {
    const x = Math.max(0, Math.min(W - 1, F.u | 0)), y = Math.max(0, Math.min(H - 1, F.v | 0)), d = toDry[y * W + x];
    const j = (h(x >> 2, y / 3 | 0, 1) - 0.5) * 6;
    PAT.ny = 0; PAT.nx = 0;
    if (d > 7 && d < 44) {
      const gx = Math.floor(x / 13), gy = Math.floor(y / 7);
      if (h(gx, gy, 90) < 0.32) {
        const wx = gx * 13 + Math.floor(h(gx, gy, 91) * 6), wy = gy * 7 + 2 + Math.floor(h(gx, gy, 92) * 3), wl = 3 + Math.floor(h(gx, gy, 93) * 4);
        if (x >= wx && x < wx + wl) { if (y === wy) { PAT.ny = -0.9; PAT.nx = -0.5; } else if (y === wy + 1 && x > wx && x < wx + wl - 1) PAT.ny = 0.35; }
      }
    }
    if (d <= 2.5) return 2;
    if (d + j <= 13) return 1;
    return 0;
  };
  paintSurface(L, water, formFlat({ origin: [0, 0] }),
    { ramp: WATER, body: 3, vary: 0, pattern: steps, light: { reflect: 0.55, receive: OPT === 2 ? 0.9 : 0.45 } }, { z: 0.56 });
}

function pad(L, px, py, r, s) {
  const ry = r * 0.78, a = h(s, 1, 30) * Math.PI * 2, wedge = 0.3 + h(s, 2, 30) * 0.2;
  const x0 = Math.floor(px - r - 1), y0 = Math.floor(py - ry - 1), w = Math.ceil(r * 2) + 3, hh = Math.ceil(ry * 2) + 3;
  const shape = shapeFn(x0, y0, w, hh, (x, y) => {
    const dx = (x + 0.5 - px) / r, dy = (y + 0.5 - py) / ry, q = Math.atan2(dy, dx) - a;
    const wq = Math.abs(Math.atan2(Math.sin(q), Math.cos(q)));
    return dx * dx + dy * dy <= 1 && (wq > wedge || dx * dx + dy * dy < 0.04) ? 1 : 0;
  });
  paintSurface(L, shape, formRound({ of: 'sphere', box: [x0, y0, w, hh], tilt: [0.45, -0.2], depth: 1 }),
    { ramp: LILY, body: 2 + (h(s, 3, 30) > 0.6 ? 1 : 0), vary: 0.15 }, { z: 0.535 });
}

function flower(L, px, py, s) {
  const rot = h(s, 4, 40) * Math.PI * 2, n = 5 + (h(s, 5, 40) > 0.5 ? 1 : 0);
  const box = [px - 6, py - 6, 13, 12];
  const petals = shapeFn(box[0], box[1], box[2], box[3], (x, y) => {
    for (let k = 0; k < n; k++) {
      const q = rot + (k * Math.PI * 2) / n, ex = px + Math.cos(q) * 3.3, ey = py + Math.sin(q) * 2.7;
      if ((x + 0.5 - ex) ** 2 + (y + 0.5 - ey) ** 2 <= 3.3) return 1;
    }
    return 0;
  });
  paintSurface(L, petals, formRound({ of: 'sphere', box, tilt: [0.5, -0.2], depth: 2 }), { ramp: PETAL, body: 2, vary: 0 }, { z: 0.505 });
  const core = shapeFn(px - 1, py - 1, 2, 2, () => 1);
  paintSurface(L, core, formFlat(), { ramp: GOLD, body: 1, vary: 0 }, { z: 0.5 });
}

function clump(L, fx, fy, s, k = 1) {
  const n = Math.round((12 + Math.floor(h(s, 1, 50) * 7)) * k);
  for (let b = 0; b < n; b++) {
    const side = h(s, b, 53) - 0.5, x0 = fx + side * 12 * k, len = (12 + h(s, b, 52) * 26) * k, lean = side * 1.1, bend = side * (4 + h(s, b, 54) * 10);
    const lit = (b + s) % 3 !== 0;
    for (let t = 0; t <= len; t++) {
      const f = t / len, x = Math.round(x0 + lean * t + bend * f * f), y = Math.round(fy - t);
      L.brush({ z: 0.47 - f * 0.06, occ: f < 0.55 ? OCC_CAST : 0, nx: lit ? -0.6 : 0.6, ny: lit ? -0.4 : 0.25, mat: null });
      L.put(x, y, REED[(f < 0.45 ? 1 : 3) + (lit ? 1 : 0)]);
      if (f < 0.5 && len > 14) L.put(x + 1, y, REED[1 + (lit ? 1 : 0)]);
    }
  }
  const heads = k < 1 ? (h(s, 9, 55) > 0.6 ? 1 : 0) : 2 + Math.floor(h(s, 9, 55) * 3);
  for (let q = 0; q < heads; q++) {
    const x = Math.round(fx + (h(s, q, 56) - 0.5) * 16 * k), len = Math.round((26 + Math.floor(h(s, q, 57) * 16)) * Math.max(k, 0.6)), top = Math.round(fy - len);
    for (let t = 0; t < len; t++) { L.brush({ z: 0.47 - (t / len) * 0.07, occ: OCC_CAST, nx: -0.3, ny: -0.3 }); L.put(x, fy - t, REED[2]); }
    for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) {
      L.brush({ z: 0.405, occ: OCC_CAST, nx: i ? 0.75 : -0.7, ny: j < 2 ? -0.5 : -0.1 });
      L.put(x + i, top + j - 3, CAT[2]);
    }
    L.brush({ z: 0.4, occ: OCC_CAST, nx: -0.4, ny: -0.6 });
    L.put(x, top - 4, REED[3]); L.put(x, top - 5, REED[3]);
  }
}

function stone(L, px, py, rx, s) {
  const shape = shapeBlob(px, py, rx, rx * 0.72, { amp: 0.14, lobes: 4, seed: s, flat: 0.1 });
  paintSurface(L, shape, formRelief({ shape, round: Math.max(2, rx * 0.6), seed: s }),
    { ramp: STONE, body: 2, vary: 0.2, occ: OCC_CAST, pattern: patternOf('cells', { cell: 4, cracks: 0.2, seed: s }) }, { z: 0.47, origin: [px | 0, py | 0] });
}

function tufts(L) {
  for (let gy = 1; gy < H / 9; gy++) for (let gx = 0; gx < W / 11; gx++) {
    if (h(gx, gy, 60) > 0.72) continue;
    const x = Math.round(gx * 11 + h(gx, gy, 61) * 9), y = Math.round(gy * 9 + h(gx, gy, 62) * 7);
    if (x < 2 || x > W - 3 || y > H - 1 || wet[y * W + x] || face[y * W + x] || isWet(x, y + 3) || isWet(x - 2, y) || isWet(x + 2, y)) continue;
    const dark = h(gx, gy, 63) > 0.55, n = 2 + Math.floor(h(gx, gy, 64) * 3);
    for (let b = 0; b < n; b++) {
      const dx = b - (n >> 1), ht = 2 + Math.floor(h(gx * 7 + b, gy, 65) * 2);
      for (let t = 0; t < ht; t++) {
        L.brush({ z: 0.494, occ: 0, nx: dx < 0 ? -0.5 : 0.5, ny: -0.5, mat: null });
        L.put(x + dx + (t > 1 ? Math.sign(dx) : 0), y - t, GRASS[dark ? 2 : 5 - (t ? 0 : 1)]);
      }
    }
  }
}

function tussocks(L) {
  for (let i = 0, n = 0; i < 400 && n < 16; i++) {
    const x = Math.round(6 + h(i, 1, 100) * (W - 12)), y = Math.round(26 + h(i, 2, 100) * (H - 80)), r = 3 + h(i, 3, 100) * 3;
    if (toWet[y * W + x] < r + 5 || face[y * W + x]) continue;
    n++;
    const shape = shapeBlob(x, y, r * 1.3, r, { amp: 0.25, lobes: 5, seed: 200 + i });
    paintSurface(L, shape, formRound({ of: 'sphere', box: [shape.x, shape.y, shape.w, shape.h], tilt: [0.55, -0.35], depth: 2 }),
      { ramp: GRASS, body: 3, vary: 0.2, occ: OCC_CAST, pattern: patternOf('streaks', { along: 'v', cell: 2, seed: 300 + i }) }, { z: 0.488 });
  }
}

function meadow(L) {
  const spots = [[10, 96], [14, 104], [8, 250], [16, 262], [628, 70], [622, 78], [630, 230], [618, 196], [96, 26], [548, 24], [604, 36], [612, 42], [596, 46], [20, 300], [30, 292], [12, 318], [628, 150], [8, 180]];
  spots.forEach(([x, y], k) => {
    if (wet[y * W + x] || isWet(x + 2, y + 2)) return;
    const ramp = k % 3 ? PETAL : GOLD;
    paintSurface(L, shapeFn(x, y, 2, 2, () => 1), formFlat(), { ramp, body: ramp.length - 2, vary: 0 }, { z: 0.49 });
  });
}

const REEDS = [[46, 170, 1], [586, 118, 3], [510, 306, 5], [262, 318, 7]];
const FRINGE = [];
for (let i = 0, a = 0.3; i < 40 && FRINGE.length < 9; i++, a += 0.55 + h(i, 0, 80) * 0.5) {
  let lx = -1, ly = -1;
  for (let r = 0; r < 400; r++) { const x = Math.round(cx + Math.cos(a) * r * 2), y = Math.round(cy + Math.sin(a) * r); if (!isWet(x, y)) break; lx = x; ly = y; }
  const fy = ly - 1;
  if (lx < 0 || fy < 52 || fy > 300 || REEDS.some(([x, y]) => Math.hypot(x - lx, y - fy) < 64) || FRINGE.some(([x, y]) => Math.hypot(x - lx, y - fy) < 56)) continue;
  FRINGE.push([lx, fy, 20 + i]);
}
const PADS = [[0.64, 0.24, 4, 11], [0.22, 0.70, 4, 12], [0.6, 0.79, 3, 13], [0.86, 0.56, 2, 14], [0.2, 0.23, 2, 15]];

function reflections(L) {
  const still = new Set([...WATER, ...REFL]);
  const tone = (c, under) => {
    if (still.has(c)) return under;
    const l = ((c >> 16 & 255) * 0.3 + (c >> 8 & 255) * 0.59 + (c & 255) * 0.11) / 255;
    return REFL[Math.max(0, Math.min(3, Math.floor(l * 6.5) - 1))];
  };
  for (let x0 = 0; x0 < W; x0 += 3) {
    let line = H;
    for (let x = x0; x < x0 + 3 && x < W; x++) for (let y = 0; y < H / 2; y++) if (wet[y * W + x]) { line = Math.min(line, y); break; }
    if (line >= H / 2) continue;
    bakeReflection(L, L, { axis: 'y', line, x: x0, w: 3, y: line, h: 9, mode: 'tint', onMat: true, tone, gap: 0.3, jitter: 1, seed: x0 });
  }
  for (const [fx, fy, s] of FRINGE) bakeReflection(L, L, { axis: 'y', line: fy + 1, x: fx - 6, w: 13, y: fy + 1, h: 12, mode: 'tint', onMat: true, tone, gap: 0.3, jitter: 0, fade: 0.35, row: 2, seed: s });
  for (const [fx, fy, s] of REEDS) {
    bakeReflection(L, L, { axis: 'y', line: fy + 1, x: fx - 10, w: 22, y: fy + 1, h: 26, mode: 'tint', onMat: true, tone, gap: 0.3, jitter: 0, fade: 0.35, row: 2, seed: s });
  }
}

function pond(ctx) {
  const L = ctx.layers[Object.keys(ctx.layers)[0]];
  paintWater(L);
  paintBanks(L);
  PADS.forEach(([fx, fy, n, s]) => {
    const px = fx * W, py = fy * H;
    for (let k = 0; k < n; k++) {
      const q = h(s, k, 70) * Math.PI * 2, d = k ? 15 + h(s, k, 71) * 9 : 0, r = 7 + h(s, k, 72) * 5;
      const x = px + Math.cos(q) * d * 1.2, y = py + Math.sin(q) * d * 0.8;
      pad(L, x, y, r, s * 10 + k);
      if (h(s, k, 73) > 0.5) flower(L, Math.round(x + (h(s, k, 74) - 0.5) * r * 0.6), Math.round(y - 1), s * 10 + k);
    }
  });
  [[150, 296, 7, 81], [166, 304, 4, 82], [604, 286, 8, 83], [618, 300, 5, 84], [26, 44, 6, 85], [598, 48, 4, 86]].forEach(([x, y, r, s]) => stone(L, x, y, r, s));
  for (const [fx, fy, s] of REEDS) clump(L, fx, fy, s);
  for (const [fx, fy, s] of FRINGE) clump(L, fx, fy, s, 0.5);
  tussocks(L);
  tufts(L);
  meadow(L);
  reflections(L);
  bakeOcclusion(L, { reach: 3 });
}

const scene = (app) => ({
  camera: { x: B.first[0], y: B.first[1] },
  enter() {
    const baked = bakeScene({ layers: B.stack.layers, stages: [{ name: 'pond', paint: pond }], view: [W, H], size: B.size, seed: B.seed });
    app.renderer.setEnvironment(ENV);
    app.renderer.preloadPalette('pond');
    app.setLayers(baked);
  },
  render() {},
  inspect: () => ({ warnings: B.warnings, option: OPT }),
  boxes: () => [],
});

const app = await createApp({ canvas: (document.getElementById('view')), width: W, height: H,
  seed: B.seed, rendererOptions: { depth: B.stack.depth }, scenes: { main: scene }, initial: 'main' });
const px = (globalThis).__px;
if (px) px.lights = () => [];
app.start();
