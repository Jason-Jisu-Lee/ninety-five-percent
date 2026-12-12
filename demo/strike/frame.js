const Q = [0, 0, 0, 0];

export function box(T, lx, ly, w, h) {
  const { ox, oy, d } = T;
  if (d === 0) { Q[0] = ox + lx; Q[1] = oy + ly; Q[2] = w; Q[3] = h; }
  else if (d === 2) { Q[0] = ox - lx - w + 1; Q[1] = oy - ly - h + 1; Q[2] = w; Q[3] = h; }
  else if (d === 1) { Q[0] = ox - ly - h + 1; Q[1] = oy + lx; Q[2] = h; Q[3] = w; }
  else { Q[0] = ox + ly; Q[1] = oy - lx - w + 1; Q[2] = h; Q[3] = w; }
  return Q;
}

const P = [0, 0];

export function pt(T, cx, cy) {
  const { ox, oy, d } = T;
  if (d === 0) { P[0] = ox + cx; P[1] = oy + cy; }
  else if (d === 2) { P[0] = ox + 1 - cx; P[1] = oy + 1 - cy; }
  else if (d === 1) { P[0] = ox + 1 - cy; P[1] = oy + cx; }
  else { P[0] = ox + cy; P[1] = oy + 1 - cx; }
  return P;
}

export const rect = (b, T, lx, ly, w, h, c) => { const q = box(T, lx, ly, w, h); b.rect(q[0], q[1], q[2], q[3], c); };
export const fxRect = (f, T, lx, ly, w, h, c, a) => { const q = box(T, lx, ly, w, h); f.rect(q[0], q[1], q[2], q[3], c, a); };

export function oval(b, T, cx, cy, rx, ry, c) {
  const p = pt(T, cx, cy), s = T.d & 1;
  b.ellipse(p[0], p[1], s ? ry : rx, s ? rx : ry, 0, c);
}

export function line(b, T, x0, y0, x1, y1, c) {
  const a = pt(T, x0, y0), ax = a[0], ay = a[1], e = pt(T, x1, y1);
  b.line(ax, ay, e[0], e[1], 1, c);
}
