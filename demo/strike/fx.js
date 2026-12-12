import { hexToLinear } from './engine/pixelcore.js';
import { C } from './look.js';
import { fxRect, pt } from './frame.js';

const [WH, CREAM, PALE, , , , , , , IVORY, , , CD, CM, CL, CT] = C.FX;
const INK = C.INK[0], SIDES = [-1, 1];
const MARK = { blend: 'alpha', lit: false, z: 0 };
const PI = [1.7, 1.3, 0.8, 0.4];
const LIGHT = { x: 0, y: 0, color: hexToLinear(0xfff2d8), intensity: 1, radius: 12, kind: 'point', gi: 0, name: 'pulse' };

const SPARK = [
  [[0, -1, WH], [0, 0, WH], [1, -1, WH], [1, 0, WH], [2, -1, WH], [2, 0, CREAM], [1, -2, CREAM], [1, 1, CREAM]],
  [[2, -1, WH], [3, -1, WH], [4, -1, PALE], [2, 0, WH], [3, 0, PALE], [2, -3, WH], [3, -4, PALE], [2, 2, WH], [3, 3, PALE]],
  [[5, -1, PALE], [5, 0, PALE], [4, -5, PALE], [4, 4, PALE]],
];

export function hit(r, P, opt, age) {
  if (opt === 3 && age < 3) {
    r.fx.style(MARK);
    for (const [x, y, c] of SPARK[age]) fxRect(r.fx, P.T, P.x0 + x, y, 1, 1, c, 1);
  }
  if (opt === 5 && age < 4) {
    const p = pt(P.T, P.x0 + 1, 0);
    LIGHT.x = p[0]; LIGHT.y = p[1]; LIGHT.intensity = PI[age];
    r.addLight(LIGHT);
  }
}

const OPEN = [50, 58, 62, 62, 26, -5, -2, 0, 0, 0, 12, 22, 30, 36];
const SIZE = [0.45, 0.75, 1, 1, 1, 1, 1, 1, 1, 1, 0.8, 0.6, 0.45, 0.3];
const HOOK = [[0, 0], [1.5, 1.2], [3, 2.1], [4.5, 2.6], [6, 2.7], [7.5, 2.3], [8.8, 1.4], [9.8, 0.2], [10.3, -1.1], [10.4, -2.3]];
const CHITIN = { out: CD, body: CM, edge: CL, tip: CT };
const WHITE = { out: IVORY, body: IVORY, edge: WH, tip: C.STONE[2] };
export const MANDIBLES = [
  { name: 'Chitin mandibles', k: 0.75, curl: 1, ink: CHITIN, stop: false },
  { name: 'White mandibles', k: 0.75, curl: 1, ink: WHITE, stop: false },
  { name: 'Big hooked mandibles', k: 1.05, curl: 1.6, ink: CHITIN, stop: false },
  { name: 'Mandibles and hit stop', k: 0.75, curl: 1, ink: CHITIN, stop: true },
];

export function clamp(r, P, m, age) {
  if (age > 13) return;
  const f = r.fx, a = (OPEN[age] * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), L = (P.len / 9) * m.k * SIZE[age], n = HOOK.length;
  f.style(MARK);
  for (let pass = 0; pass < 2; pass++) for (const s of SIDES) {
    for (let i = 0; i < (n - 1) * 3; i++) {
      const j = Math.floor(i / 3), t = (i % 3) / 3, u0 = HOOK[j][0] + (HOOK[j + 1][0] - HOOK[j][0]) * t, w0 = HOOK[j][1] + (HOOK[j + 1][1] - HOOK[j][1]) * t;
      const u = u0 * L, w = (w0 < 0 ? w0 * m.curl : w0) * SIZE[age];
      const x = Math.floor(-1 + u * ca - w * sa), y = Math.floor(s * 2 + s * (u * sa + w * ca)) - (s < 0 ? 1 : 0), thick = j < 6;
      if (!pass) { fxRect(f, P.T, x - 1, y - 1, 3, 3, INK, 1); if (thick) fxRect(f, P.T, x - 1, y + s - 1, 3, 3, INK, 1); continue; }
      fxRect(f, P.T, x, y, 1, 1, j >= n - 3 ? m.ink.tip : thick ? m.ink.edge : m.ink.body, 1);
      if (thick) fxRect(f, P.T, x, y + s, 1, 1, j < 3 ? m.ink.out : m.ink.body, 1);
    }
  }
}
