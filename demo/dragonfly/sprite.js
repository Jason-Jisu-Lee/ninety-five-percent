import { SPECIES, POSES, createDragonfly } from './dragonfly.js';

export const WATER = [0x0e1c30, 0x142a44, 0x1a3554, 0x214166, 0x2a4e78];
export const GRASS = [0x1c3a1e, 0x2a5428, 0x3a6e32, 0x4a873c, 0x5c9e48];
export const HEADS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4);
const G = 64, R0 = 32, DF = SPECIES.map(createDragonfly), FIG = new Map(), OUT = new Map();
export const COLORS = new Set();
export const bodyOf = (o, h, prey) => DF[o].body(HEADS[h], prey);

const mix = (a, b, t) => {
  const m = (s) => Math.round(((a >> s) & 255) * t + ((b >> s) & 255) * (1 - t));
  return (m(16) << 16) | (m(8) << 8) | m(0);
};

function raster(o, h, pose, k) {
  const id = `${o}|${h}|${pose}|${k}`;
  let g = FIG.get(id);
  if (g) return g;
  const sp = SPECIES[o], vein = new Set(sp.vein);
  g = { c: new Int32Array(G * G).fill(-1), a: new Uint8Array(G * G) };
  const lay = (fig, cls) => {
    const L = fig.G.list;
    for (let i = 0; i < L.n; i++) {
      let c = fig.colors[L.key[i]], a = cls(L.key[i], c);
      if (a === 5) c = sp.wing[1];
      for (let y = L.ry[i]; y < L.ry[i] + L.rh[i]; y++) for (let x = L.rx[i]; x < L.rx[i] + L.rw[i]; x++) {
        const j = (y + R0) * G + x + R0; g.c[j] = c; g.a[j] = a;
      }
    }
  };
  const bite = pose === 'bite';
  lay(DF[o].wings(HEADS[h], POSES[bite ? 'hover' : pose](k)), (key, c) => (key === 1 ? 5 : vein.has(c) ? 3 : 2));
  lay(DF[o].body(HEADS[h], bite ? k >> 2 : -1), () => 4);
  FIG.set(id, g);
  return g;
}

const ALPHA = [0, 0, 0.64, 1, 1, 0.7];
export function sprite(o, h, pose, k, surf, sx, sy, ghost = 0) {
  const id = `${o}|${h}|${pose}|${k}|${surf}|${sx}|${sy}|${ghost}`;
  let s = OUT.get(id);
  if (s) return s;
  const g = raster(o, h, pose, k), base = (surf ? GRASS : WATER)[2];
  const shaBody = mix(0x000000, base, 0.36), shaWing = mix(0x000000, base, 0.14), gc = mix(0xf0f4e0, base, ghost);
  const px = new Int32Array(G * G).fill(-1);
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    if (ghost) { px[y * G + x] = g.a[y * G + x] === 4 ? gc : -1; continue; }
    const ys = y - sy, xs = x - sx;
    const sa = ys >= 0 && ys < G && xs >= 0 && xs < G ? g.a[ys * G + xs] : 0;
    const under = sa === 0 ? -1 : sa === 4 ? shaBody : shaWing;
    const j = y * G + x, a = g.a[j];
    if (!a) { px[j] = under; continue; }
    const t = ALPHA[a];
    px[j] = t >= 1 ? g.c[j] : mix(g.c[j], sa === 4 ? shaBody : base, t);
  }
  const runs = [];
  for (let y = 0; y < G; y++) for (let x = 0; x < G;) {
    const c = px[y * G + x];
    if (c < 0) { x++; continue; }
    let e = x + 1;
    while (e < G && px[y * G + e] === c) e++;
    runs.push(x - R0, y - R0, e - x, c); COLORS.add(c); x = e;
  }
  s = Int32Array.from(runs);
  OUT.set(id, s);
  return s;
}
