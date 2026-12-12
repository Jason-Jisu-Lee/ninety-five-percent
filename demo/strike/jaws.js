import { makeStyle, materialId, hexToLinear } from './engine/pixelcore.js';
import { C } from './look.js';
import { pt } from './frame.js';

const LX = -Math.SQRT1_2, LY = -Math.SQRT1_2, N = 56, FX = C.FX, INK = C.INK[0];
const LIT = makeStyle({ z: 0.37, occ: 255, shade: 'flat', outline: null, emis: 0, mat: materialId({ gloss: 0.5 }) });
const FLAT = { blend: 'alpha', lit: false, z: 0 };
const GOLD = [FX[11], FX[4], FX[3], FX[3], FX[2], FX[1], FX[0]];
const LIGHT = { x: 0, y: 0, color: hexToLinear(0xffdc96), intensity: 1, radius: 20, kind: 'point', gi: 0, name: 'jaws' };
const GLARE = [0.5, 0.7, 0.9, 0.9, 1, 1, 1, 0.6, 2.2, 1.8, 1.4, 0.9, 0.6, 0.5, 0.4];

export const HIT = 8, CYCLE = 44;

export const JAWS = [
  { name: 'Hook jaws', I: [[-1, -1.6], [3.8, -6], [8.2, 1.6]], O: [[-2, -4.2], [4.4, -9.2], [8.2, 1.6]], teeth: [[0.42, 1.5], [0.64, 1.2]], rake: 0.7, open: 55, cross: 2, ramp: C.JAW, tooth: 5, tip: 1 },
  { name: 'Saw jaws', I: [[-1, -1], [5, -0.6], [11.5, -0.2]], O: [[-2, -4.8], [4, -10.5], [11.5, -0.2]], teeth: [0.18, 0.34, 0.5, 0.66, 0.82].map((s) => [s, 1.5]), shift: 0.08, rake: 0.3, open: 45, cross: 2, ramp: C.CHITIN, tooth: 5 },
  { name: 'Scissor pincers', I: [[-1, -1.4], [5, -2.6], [12, 5]], O: [[-2, -4], [6, -5.8], [12, 5]], teeth: [[0.42, 2.2]], rake: 0.5, open: 65, cross: 4, ramp: C.RUST, tooth: 5 },
  { name: 'Spirit jaws', I: [[-1, -1.5], [6, -0.4], [15, 0]], O: [[-2.5, -6], [5, -16], [15, 0]], teeth: [[0.3, 2.8], [0.55, 2.6], [0.78, 2.2]], shift: 0.11, rake: 0.9, open: 50, cross: 2, glow: true },
];

const TL = [[0.45, 0.35], [0.75, 0.8], [1, 1], [1, 1.08], [1, 1.12], [1, 1.12], [1, 1.12], [1, 0.35], [1, -1], [1, -1], [1, -1], [1, 0], [1, 0.07], [1, 0], [1, 0.07], [1, 0.35], [0.8, 0.45], [0.55, 0.4], [0.3, 0.3]];

const SPARK = [
  [[0, -1, 0], [0, 0, 0], [1, -1, 0], [1, 0, 0], [-1, -2, 1], [2, -2, 1], [-1, 1, 1], [2, 1, 1]],
  [[-2, -3, 0], [3, -3, 0], [-2, 2, 0], [3, 2, 0], [3, -1, 1], [3, 0, 1], [-1, -2, 2], [2, 1, 2]],
  [[-3, -4, 1], [4, -4, 1], [-3, 3, 1], [4, 3, 1], [5, -1, 2], [5, 0, 2]],
  [[-4, -5, 2], [5, -5, 2], [-4, 4, 2], [5, 4, 2]],
];

const inTri = (x, y, t) => {
  const d1 = (x - t[2]) * (t[1] - t[3]) - (t[0] - t[2]) * (y - t[3]), d2 = (x - t[4]) * (t[3] - t[5]) - (t[2] - t[4]) * (y - t[5]), d3 = (x - t[0]) * (t[5] - t[1]) - (t[4] - t[0]) * (y - t[1]);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

const bz = (q, s) => { const u = 1 - s; return [u * u * q[0][0] + 2 * u * s * q[1][0] + s * s * q[2][0], u * u * q[0][1] + 2 * u * s * q[1][1] + s * s * q[2][1]]; };

function shape(m, sgn, deg, k) {
  const a = (-deg * sgn * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), px = (m.I[0][0] + m.O[0][0]) / 2, py = ((m.I[0][1] + m.O[0][1]) / 2) * sgn;
  const tf = (p) => { const x = (p[0] - px) * k, y = (p[1] * sgn - py) * k; return [px + x * ca - y * sa, py + x * sa + y * ca]; };
  const I = m.I.map(tf), O = m.O.map(tf);
  const cv = (s) => { const i = bz(I, s), o = bz(O, s), h = Math.hypot(i[0] - o[0], i[1] - o[1]) || 1; return { s, i, x: (i[0] + o[0]) / 2, y: (i[1] + o[1]) / 2, h: Math.max(0.35 * k, h / 2), nx: (i[0] - o[0]) / h, ny: (i[1] - o[1]) / h }; };
  const S = Array.from({ length: N }, (_, j) => cv(j / (N - 1)));
  const tris = m.teeth.map(([s0, ht]) => {
    const st = Math.min(0.95, s0 + (sgn < 0 ? m.shift || 0 : 0)), p = cv(Math.max(0, st - 0.05)), q = cv(Math.min(1, st + 0.05)), e = cv(st), o = cv(Math.min(1, st + m.rake * 0.07));
    return [p.i[0], p.i[1], q.i[0], q.i[1], o.i[0] + e.nx * ht * k, o.i[1] + e.ny * ht * k];
  });
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of S) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
  const pad = k * 9, got = new Map();
  let glint = null, best = -9;
  for (let y = Math.floor(y0 - pad); y <= Math.ceil(y1 + pad); y++) for (let x = Math.floor(x0 - pad); x <= Math.ceil(x1 + pad); x++) {
    const cx = x + 0.5, cy = y + 0.5;
    let near = S[0], bd = Infinity;
    for (const p of S) { const d = (cx - p.x) ** 2 + (cy - p.y) ** 2; if (d < bd) { bd = d; near = p; } }
    const d = Math.sqrt(bd);
    if (d <= near.h + 0.05) {
      const lam = d > 0.01 ? (((cx - near.x) * LX + (cy - near.y) * LY) / d) * Math.min(1, d / near.h) + 0.12 : 0.12;
      let tone = lam > 0.55 ? 5 : lam > 0.22 ? 4 : lam > -0.15 ? 3 : lam > -0.5 ? 2 : 1;
      if (m.tip && near.s > 0.86) tone = Math.max(1, tone - 2);
      got.set(x + ',' + y, [x, y, tone]);
      if (near.s > 0.15 && near.s < 0.45 && lam > best) { best = lam; glint = x + ',' + y; }
    } else if (tris.some((t) => inTri(cx, cy, t))) got.set(x + ',' + y, [x, y, m.glow ? 5 : m.tooth]);
  }
  if (glint && k > 0.7) got.get(glint)[2] = 6;
  const out = new Map();
  for (const [x, y] of got.values()) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const key = x + dx + ',' + (y + dy);
    if (got.has(key)) continue;
    const o = out.get(key) || [x + dx, y + dy, 0, 0];
    o[2] += dx; o[3] += dy; out.set(key, o);
  }
  for (const [x, y, dx, dy] of out.values()) got.set(x + ',' + y, [x, y, (dx * LX + dy * LY) / (Math.hypot(dx, dy) || 1) > 0.3 ? 7 : 0]);
  return [...got.values()];
}

const pose = (m, k, f) => [...shape(m, 1, f < 0 ? -m.cross : f * m.open, k), ...shape(m, -1, f < 0 ? -m.cross : f * m.open, k)];
const body = (list, skip) => list.filter((p) => p[2] > 0 && p[2] < 7 && !skip.has(p[0] + ',' + p[1]));

const FR = JAWS.map((m) => TL.map(([k, f], age) => {
  const px = pose(m, k, f);
  if (age !== HIT - 1) return { px };
  const on = new Set(px.map((p) => p[0] + ',' + p[1])), far = body(pose(m, 1, 1.12), on), mid = body(pose(m, 1, 0.75), on);
  return { px, ghost: [mid, far.filter((p) => !mid.some((q) => q[0] === p[0] && q[1] === p[1]))] };
}));

const dot = (f, T, x, y, c, a) => { const q = pt(T, x, y); f.rect(q[0], q[1], 1, 1, c, a); };

export function jaws(r, T, i, age) {
  const fr = FR[i][age], m = JAWS[i];
  if (!fr) return;
  const f = r.fx, b = r.batch, cx = Math.round(Math.max(m.I[2][0], 9) - 3);
  if (fr.ghost) {
    f.style(FLAT);
    for (const [x, y] of fr.ghost[0]) dot(f, T, x, y, m.glow ? FX[2] : FX[9], 0.4);
    for (const [x, y] of fr.ghost[1]) dot(f, T, x, y, m.glow ? FX[2] : FX[9], 0.18);
  }
  if (m.glow) {
    f.style(FLAT);
    for (const [x, y, t] of fr.px) dot(f, T, x, y, t === 0 || t === 7 ? GOLD[0] : GOLD[t], 0.94);
    const p = pt(T, cx, 0);
    LIGHT.x = p[0]; LIGHT.y = p[1]; LIGHT.intensity = GLARE[age] ?? 0.3;
    r.addLight(LIGHT);
  } else {
    b.style(LIT);
    for (const [x, y, t] of fr.px) { const q = pt(T, x, y); b.pixel(q[0], q[1], t === 0 ? INK : t === 7 ? m.ramp[1] : m.ramp[t]); }
  }
  const s = SPARK[age - HIT];
  if (!s) return;
  f.style(FLAT);
  for (const [x, y, c] of s) dot(f, T, cx + x, y, FX[c === 0 ? 0 : c === 1 ? 1 : 9], c === 2 ? 0.7 : 1);
}
