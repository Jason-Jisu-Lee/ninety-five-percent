import { Z, makeStyle, materialId } from './engine/pixelcore.js';
import { C } from './look.js';
import { rect, oval, line, pt } from './frame.js';

const BODY = makeStyle({ z: Z.HERO, occ: 255, shade: 'round', outline: null, emis: 0, mat: materialId({ gloss: 0.45 }) });
const EYES = makeStyle({ z: Z.HERO - 0.004, occ: 255, shade: 'round', outline: null, emis: 0, mat: materialId({ gloss: 0.7 }) });
const PREY = makeStyle({ z: Z.ACTOR, occ: 255, shade: 'round', outline: null, emis: 0, mat: materialId({ gloss: 0.5 }) });
const WHITE = makeStyle({ z: Z.ACTOR, occ: 255, shade: 'flat', outline: null, emis: 0, mat: materialId({ unlit: true }) });
const WING = { blend: 'alpha', lit: true, z: Z.HERO + 0.008 };
const W = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

function wing(f, T, rx, ry, tx, ty, hw) {
  const dx = tx - rx, dy = ty - ry, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, mx = rx + dx * 0.55, my = ry + dy * 0.55;
  const P = [[rx + nx, ry + ny], [mx + nx * hw, my + ny * hw], [tx + nx * 0.7, ty + ny * 0.7], [tx - nx * 0.7, ty - ny * 0.7], [mx - nx * hw, my - ny * hw], [rx - nx, ry - ny]];
  for (let i = 0; i < 6; i++) { const p = pt(T, P[i][0], P[i][1]); W[i * 2] = p[0]; W[i * 2 + 1] = p[1]; }
  f.poly(W, C.WING[2], 0.42, 6);
  const a = pt(T, rx + nx, ry + ny), ax = a[0], ay = a[1], b = pt(T, tx + nx * 0.7, ty + ny * 0.7);
  f.line(ax, ay, b[0], b[1], 1, C.CHITIN[1], 0.7);
  const s = pt(T, rx + dx * 0.86 + nx * 0.6, ry + dy * 0.86 + ny * 0.6);
  f.rect(Math.floor(s[0]), Math.floor(s[1]), 1, 1, C.INK[1], 0.9);
}

export function dragonfly(r, T, flap, hold) {
  const b = r.batch, f = r.fx;
  b.style(BODY);
  for (let i = 0; i < 19; i++) rect(b, T, -28 + i, -1, 1, 2, (i + 1) % 3 ? C.CHITIN[3] : C.CHITIN[1]);
  rect(b, T, -12, -2, 3, 4, C.CHITIN[3]);
  rect(b, T, -29, -1, 1, 2, C.INK[1]); rect(b, T, -30, -2, 1, 1, C.INK[1]); rect(b, T, -30, 1, 1, 1, C.INK[1]);
  oval(b, T, -6, 0, 3.4, 2.4, C.CHITIN[4]);
  rect(b, T, -8, -1, 3, 2, C.EYE[2]);
  b.style(EYES);
  oval(b, T, -1.6, -1.5, 1.8, 1.6, C.EYE[3]); oval(b, T, -1.6, 1.5, 1.8, 1.6, C.EYE[3]);
  rect(b, T, 0, -1, 1, 2, C.INK[2]);
  b.style(BODY);
  if (hold) { line(b, T, -4, -2.5, -1, -3.5, C.INK[0]); line(b, T, -1, -3.5, 2.5, -3.5, C.INK[0]); line(b, T, -4, 2.5, -1, 3.5, C.INK[0]); line(b, T, -1, 3.5, 2.5, 3.5, C.INK[0]); }
  else { line(b, T, -5, -2.5, -3, -3.5, C.INK[0]); line(b, T, -5, 2.5, -3, 3.5, C.INK[0]); }
  f.style(WING);
  for (const s of [-1, 1]) {
    if (flap) { wing(f, T, -5, 2 * s, 0.5, 13.5 * s, 1.6); wing(f, T, -8, 2 * s, -14, 13 * s, 2); }
    else { wing(f, T, -5, 2 * s, -3.5, 15 * s, 1.6); wing(f, T, -8, 2 * s, -10, 15 * s, 2.1); }
  }
}

export const KINDS = {
  junebeetle: { len: 9, wide: 6, ramp: C.BEETLE, head: C.BEETLE[1], spots: 0, bands: 0 },
  ladybug: { len: 6, wide: 5, ramp: C.LADY, head: C.INK[1], spots: 1, bands: 0 },
  bumblebee: { len: 8, wide: 5, ramp: C.BEE, head: C.INK[1], spots: 0, bands: 1 },
};

export function prey(r, T, k, x0, len, wide, white, legs, buzz) {
  const b = r.batch, o = (wide & 1) * 0.5, hw = wide / 2, c = (v) => (white ? 0xffffff : v);
  b.style(white ? WHITE : PREY);
  const pl = Math.max(1, Math.round(len * 0.22)), el = len - 2 - pl, ex = x0 + 2 + pl;
  for (let i = 0; i < 3; i++) {
    const lx = x0 + 2 + Math.round(((i + 0.5) * (len - 3)) / 3) + (legs && i !== 1 ? 1 : 0);
    rect(b, T, lx, Math.floor(o - hw) - 1, 1, 1, c(C.INK[0])); rect(b, T, lx, Math.floor(o + hw), 1, 1, c(C.INK[0]));
  }
  oval(b, T, x0 + 1, o, 1.1, Math.min(1.6, hw - 0.8), c(k.head));
  oval(b, T, x0 + 2 + pl / 2, o, pl / 2 + 0.3, hw - 0.5, c(k.ramp[2]));
  oval(b, T, ex + el / 2 - 0.2, o, el / 2 + 0.5, hw + 0.05, c(k.ramp[3]));
  if (!white && !k.bands) rect(b, T, ex + 1, Math.floor(o) - 1 + (wide & 1), el - 2, 1, k.ramp[1]);
  if (!white && k.spots) { rect(b, T, ex + 1, Math.round(o - hw / 2) - 1, 1, 1, C.INK[1]); rect(b, T, ex + 1, Math.round(o + hw / 2), 1, 1, C.INK[1]); rect(b, T, ex + el - 2, Math.round(o) - 1, 1, 2, C.INK[1]); }
  if (!white && k.bands) { rect(b, T, ex + 1, Math.floor(o - hw) + 1, 1, wide - 2, C.INK[1]); rect(b, T, ex + el - 2, Math.floor(o - hw) + 1, 1, wide - 2, C.INK[1]); }
  if (buzz) {
    const f = r.fx;
    f.style(WING);
    for (const s of [-1, 1]) { const q = pt(T, ex + (buzz & 1 ? 1 : 3), o + s * (hw + 1.5)); f.ellipse(q[0], q[1], 2.2, 2.2, C.WING[2], 0.4); }
  }
}
