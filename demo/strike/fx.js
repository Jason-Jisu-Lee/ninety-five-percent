import { hexToLinear } from './engine/pixelcore.js';
import { C } from './look.js';
import { fxRect, pt } from './frame.js';

const [WH, CREAM, PALE, , , GUM, RED, PINK, DARK, IVORY, AMBER, BROWN] = C.FX;
const INK = C.INK[0], SIDES = [-1, 1], FANGS = [0.3, 0.5, 0.7];
const MARK = { blend: 'alpha', lit: false, z: 0 };
const PULSE = hexToLinear(0xfff2d8), PI = [1.7, 1.3, 0.8, 0.4];
const LIGHT = { x: 0, y: 0, color: PULSE, intensity: 1, radius: 12, kind: 'point', gi: 0, name: 'pulse' };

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

const TOP = ['###########', '###.###.###', '.#...#...#.'];
const BOT = ['...#...#...', '..###.###..', '###########'];
const ROWG = [8, 7, 6, 6, 3, 0, 0, 0, 0, 0, 1, 3, 5, 7];

function rows(f, P, age) {
  const g = ROWG[age], cx = Math.round(P.x0 + P.len / 2) - 5, tips = age < 12;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 11; i++) {
    if (TOP[j][i] === '#' && (tips || j === 0)) fxRect(f, P.T, cx + i, -3 - g + j, 1, 1, j ? WH : RED, 1);
    if (BOT[j][i] === '#' && (tips || j === 2)) fxRect(f, P.T, cx + i, g + j, 1, 1, j < 2 ? WH : RED, 1);
  }
}

const ARC = [34, 40, 40, 40, 18, 0, 0, 0, 0, 0, 8, 16, 24, 32];

function arcs(f, P, age) {
  const a = (ARC[age] * Math.PI) / 180, hx = P.x0 - 1, L = P.len + 4, h = P.wide / 2 + 1.5, n = L * 3;
  for (const s of SIDES) {
    const ca = Math.cos(a), sa = Math.sin(a) * s;
    const put = (u, v, c, k) => {
      if ((age === 12 && k % 2) || (age === 13 && k % 4)) return;
      fxRect(f, P.T, Math.floor(hx + u * ca - v * sa), Math.floor(u * sa + v * ca), 1, 1, c, 1);
    };
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = t * L, v = s * h * Math.sin(Math.PI * t);
      put(u, v + s, GUM, k); put(u, v, WH, k);
    }
    for (const t of FANGS) {
      const u = t * L, v = s * h * Math.sin(Math.PI * t);
      put(u, v - s, WH, 0); put(u, v - 2 * s, WH, 0);
    }
  }
}

const MAN = [58, 68, 68, 68, 30, -6, -3, -2, -1, 0, 12, 26, 40, 54];
const CURVE = [[0, 0], [1, 0.8], [2, 1.6], [3, 2.2], [4, 2.5], [5, 2.5], [6, 2.2], [7, 1.5], [8, 0.5], [8.6, -0.8], [9, -2]];

function mandibles(f, P, age) {
  const a = (MAN[age] * Math.PI) / 180, bx = P.x0 - 1, h = P.wide / 2, ca = Math.cos(a), sa = Math.sin(a), k9 = P.len / 9;
  for (let pass = 0; pass < 2; pass++) for (const s of SIDES) {
    const by = s * (h - 1);
    for (let k = 0; k < CURVE.length; k++) {
      if ((age === 12 && k % 2) || (age === 13 && k % 3)) continue;
      const u = CURVE[k][0] * k9, w = CURVE[k][1] < 0 ? CURVE[k][1] * (h - 1) / 2 : CURVE[k][1];
      const X = Math.floor(bx + u * ca - w * sa), Y = Math.floor(by + s * (u * sa + w * ca)), thick = k < 8;
      if (!pass) { fxRect(f, P.T, X - 1, Y - 1, 3, 3, INK, 1); if (thick) fxRect(f, P.T, X - 1, Y + s - 1, 3, 3, INK, 1); continue; }
      fxRect(f, P.T, X, Y, 1, 1, k >= CURVE.length - 2 ? WH : IVORY, 1);
      if (thick) fxRect(f, P.T, X, Y + s, 1, 1, k < 5 ? AMBER : BROWN, 1);
    }
  }
}

const UP = ['..rrrrrrr..', '.rrrrrrrrr.', 'rrrrrrrrrrr', 'www.www.www', '.w...w...w.'];
const LO = ['...w...w...', '..www.www..', 'rrrrrrrrrrr', '.rrrrrrrrr.', '..rrrrrrr..'];
const POPG = [2, 5, 4, 4, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const POPY = [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, -1, -2, -3, -4];

function pop(f, P, age) {
  const c = pt(P.T, P.x0 + P.len / 2, 0), g = POPG[age], x0 = Math.round(c[0]) - 5, y1 = Math.round(c[1]) - P.wide / 2 - 4 + POPY[age], y0 = y1 - 10 - g;
  for (let pass = 0; pass < 2; pass++) {
    const cell = (x, y, ch, k) => {
      if ((age === 12 && k % 2) || (age === 13 && k % 3)) return;
      if (pass) f.rect(x0 + x, y0 + y, 1, 1, ch === 'r' ? RED : ch === 'm' ? DARK : WH, 1);
      else f.rect(x0 + x - 1, y0 + y - 1, 3, 3, INK, 1);
    };
    for (let y = 0; y < g; y++) for (let x = 2; x < 9; x++) cell(x, 5 + y, 'm', x + y);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 11; x++) {
      if (UP[y][x] !== '.') cell(x, y, UP[y][x], x + y);
      if (LO[y][x] !== '.') cell(x, 5 + g + y, LO[y][x], x + y);
    }
  }
}

const BITE = [-2, -1, -1, -1, -2];

function marks(f, P, age) {
  if (age > 30 && age % 2) return;
  const cx = Math.round(P.x0 + P.len / 2) - 4;
  for (let i = 0; i < 5; i++) {
    fxRect(f, P.T, cx + i * 2, BITE[i], 1, 1, PINK, 1);
    fxRect(f, P.T, cx + i * 2, BITE[i] + 1, 1, 1, GUM, 1);
  }
}

export function clamp(r, P, opt, age) {
  const f = r.fx;
  f.style(MARK);
  if (age < 14) {
    if (opt === 1 || opt === 5 || opt === 6) rows(f, P, age);
    else if (opt === 2) arcs(f, P, age);
    else if (opt === 3) mandibles(f, P, age);
    else if (opt === 4) pop(f, P, age);
  }
  if (opt === 5 && age >= 6 && age < 36) marks(f, P, age);
}
