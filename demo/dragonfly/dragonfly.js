import { createFigure, rampFrom } from './engine/pixelcore.js';

export const KEY = [-0.55, -0.83];
const OUT = 0x080b10;
const GNAT = [0x3a2a14, 0x7a5a2a, 0xb88e48, 0xe8c880];
const GNAT_WING = [0x7a868e, 0xaab6bc, 0xd0d8dc];

export const SPECIES = [
  {
    name: 'Blue Darner',
    eye: rampFrom([0x0a2440, 0x1a5c8c, 0x2f92c8, 0x62c4ec, 0xb4ecfc], 5),
    thorax: rampFrom([0x0c1e1c, 0x1c4a3e, 0x2e7a5e, 0x4aa880, 0x8cd8b0], 5),
    abdomen: rampFrom([0x080b10, 0x0e1a2a, 0x18345a, 0x2466a2, 0x3c98d8, 0x84d0f6], 6),
    wing: [0x5c7488, 0x8eaabe, 0xbcd4e4, 0xe8f4fc],
    vein: [0x101820, 0x283848, 0x485c70],
    ab: { len: 23.5, r0: 1.5, r1: 1.05, seg: 2.6, ring: -3, base: 3 },
    th: { ru: 3.6, rv: 3.1, stripe: -2 },
    eyes: { u: 5.6, v: 1.3, ru: 2.1, rv: 2 },
    fore: { L: 16.5, c: 2.7 }, hind: { L: 15, c: 3.5 }, patch: 0,
  },
  {
    name: 'Emerald',
    eye: rampFrom([0x06281a, 0x0e6a3a, 0x1ea85a, 0x52dc88, 0xb4ffd0], 5),
    thorax: rampFrom([0x081a12, 0x123a24, 0x1e5c34, 0x2e8040, 0x5aa848, 0xa8cc5c, 0xe8f0a0], 7),
    abdomen: rampFrom([0x050c08, 0x0e2416, 0x1a4428, 0x2a6a3a, 0x48964e, 0x8cc87a, 0xd4f0b0], 7),
    wing: [0x62665a, 0x9aa088, 0xc8cca8, 0xeef0d4],
    vein: [0x1c1608, 0x3c3218, 0x62522c],
    ab: { len: 21, r0: 1.35, r1: 1.15, seg: 3, ring: -1, base: 3 },
    th: { ru: 3.5, rv: 3.2, stripe: 0 },
    eyes: { u: 5.5, v: 1.3, ru: 2.1, rv: 2 },
    fore: { L: 16, c: 2.8 }, hind: { L: 14.5, c: 3.6 }, patch: 0,
    metal: true,
  },
  {
    name: 'Red Skimmer',
    eye: rampFrom([0x2a0c08, 0x6a1c12, 0xa83a22, 0xdc6a3a, 0xf8b07a], 5),
    thorax: rampFrom([0x1e0a08, 0x4a1810, 0x7e2a18, 0xb4462a, 0xe07a4a, 0xfcb888], 6),
    abdomen: rampFrom([0x2a0806, 0x601410, 0xa02418, 0xdc3c20, 0xf86a3c, 0xffac7c], 6),
    wing: [0x6a625c, 0xa09890, 0xccc4ba, 0xf0eae2],
    vein: [0x1c0c08, 0x3c1c12, 0x64301c],
    patchRamp: [0x8a3a10, 0xc0601c, 0xe48a2e, 0xf8b452],
    ab: { len: 19, r0: 1.6, r1: 1.2, bulge: [-10.5, 7.5, 2.6], seg: 2.8, ring: -2, base: 3 },
    th: { ru: 3.7, rv: 3.4, stripe: 0 },
    eyes: { u: 5.6, v: 1.2, ru: 2.1, rv: 2.1 },
    fore: { L: 15.5, c: 2.8 }, hind: { L: 14.5, c: 3.9 }, patch: 1,
  },
];

const BEAT = [
  { f: 0.6, a: 0.12 }, { f: 0.96, a: 0.02 }, { f: 0.84, a: -0.1 }, { f: 0.96, a: -0.02 },
];
export const POSES = {
  hover: (k) => [BEAT[k & 3], BEAT[(k + 2) & 3]],
  glide: () => [{ f: 1, a: 0 }, { f: 1, a: 0 }],
  dart: (k) => [{ f: k & 1 ? 0.84 : 0.96, a: 0.95 }, { f: k & 1 ? 0.96 : 0.84, a: 0.72 }],
};

const U = new Float64Array(8), V = new Float64Array(8);

const lead = (W) => (u, v) => {
  const s = v >= 0 ? 1 : -1, du = u - W.ru, dv = v - s * 1.3;
  return W.f < 0.7 || du * Math.cos(W.a) + dv * s * Math.sin(W.a) > W.c * 0.02 ? 1 : 0;
};

function wing(fig, P, patch, ru, s, L, c, a, hind, W, f) {
  W.ru = ru; W.a = a; W.c = c; W.f = f;
  const du = -Math.sin(a), dv = s * Math.cos(a), nu = Math.cos(a), nv = s * Math.sin(a), rv = s * 1.3;
  const pt = (i, l, n) => { U[i] = ru + du * l + nu * n; V[i] = rv + dv * l + nv * n; };
  pt(0, 0, c * 0.35); pt(1, L * 0.55, c * 0.42); pt(2, L * 0.95, c * 0.22); pt(3, L, -c * 0.3);
  pt(4, L * 0.82, -c * 0.85); pt(5, L * 0.4, -c * (hind ? 1.15 : 0.85)); pt(6, 0, -c * (hind ? 0.95 : 0.55));
  fig.poly(U, V, 7, hind ? P.hind : P.fore);
  if (patch) { pt(0, L * 0.12, -c * 0.1); fig.ellipse(U[0], V[0], 2.6, 2, P.patch, -s * (Math.PI / 2 - a)); }
  pt(0, L * 0.8, c * 0.1); pt(1, L * 0.9, c * 0.05);
  fig.line(U[0], V[0], U[1], V[1], P.stigma);
}

export function createDragonfly(sp) {
  const A = sp.ab, Th = sp.th, E = sp.eyes;
  const ring = (u) => { const q = (-u - Th.ru + 0.4) / A.seg; return q > 0.2 && q - Math.floor(q) < 0.34 ? A.ring : 0; };
  const make = (parts) => createFigure({ size: [64, 64], root: [32, 32], outline: OUT, light: KEY, selout: false, parts });
  const HW = { ru: 0, a: 0, c: 1, f: 1 }, FW = { ru: 0, a: 0, c: 1, f: 1 };
  const WF = make({
    hind: { ramp: sp.wing, finish: 'gloss', pattern: lead(HW) },
    fore: { ramp: sp.wing, finish: 'gloss', pattern: lead(FW) },
    patch: { ramp: sp.patchRamp ?? sp.wing, flat: true },
    stigma: { ramp: sp.vein, flat: true, base: 0 },
  });
  const BF = make({
    abdomen: { ramp: sp.abdomen, base: A.base, finish: sp.metal ? 'gloss' : 'matte', pattern: ring },
    thorax: { ramp: sp.thorax, base: 2, finish: sp.metal ? 'gloss' : 'matte', pattern: (u, v) => (Th.stripe && Math.abs(Math.abs(v) - 1.6) < 0.55 && u < 2 ? Th.stripe : 0) },
    eyes: { ramp: sp.eye, finish: 'gloss' },
    gnatWing: { ramp: GNAT_WING, flat: true },
    gnat: { ramp: GNAT },
  });
  const POSE = { rot: 0, turn: 1, dy: -0.5 };
  function wings(heading, [fw, hw]) {
    const P = WF.part;
    POSE.rot = -heading; WF.begin(POSE);
    for (const s of [1, -1]) wing(WF, P, sp.patch, -1.9, s, sp.hind.L * hw.f, sp.hind.c, 0.24 + hw.a, true, HW, hw.f);
    for (const s of [1, -1]) wing(WF, P, 0, 1.1, s, sp.fore.L * fw.f, sp.fore.c, -0.17 + fw.a, false, FW, fw.f);
    WF.finish();
    return WF;
  }
  function body(heading, prey) {
    const P = BF.part;
    POSE.rot = -heading; BF.begin(POSE);
    BF.capsule(-Th.ru + 0.6, 0, -A.len, 0, A.r0, A.r1, P.abdomen);
    if (A.bulge) BF.ellipse(A.bulge[0], 0, A.bulge[1], A.bulge[2], P.abdomen);
    BF.ellipse(0, 0, Th.ru, Th.rv, P.thorax);
    if (prey >= 0) {
      const u = E.u + E.ru + 2.2 - prey;
      for (const s of [1, -1]) BF.ellipse(u + 0.2, s * (1.9 + prey * 0.9), 1.6, 1.1, P.gnatWing, s * (0.4 + prey * 0.5));
      BF.ellipse(u, 0, 2.2, 1.4, P.gnat);
    }
    for (const s of [1, -1]) BF.ellipse(E.u, s * E.v, E.ru, E.rv, P.eyes);
    BF.finish();
    return BF;
  }
  return { wings, body };
}
