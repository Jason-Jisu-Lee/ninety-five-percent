import { createApp, setFrame, withUrlEnv, bakeScene, Z, buildPalette, registerPalette, sheetEnv,
  makeStyle, actorBoxFrom, actorBoxes } from './engine/pixelcore.js';
import { SPECIES, KEY } from './dragonfly.js';
import { WATER, GRASS, HEADS, COLORS, sprite, bodyOf } from './sprite.js';

const W = 640, H = 300;
setFrame(W, H);
const PAGE = [0x0a1312];
const S_FIG = makeStyle({ z: Z.HERO, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
const S_GHO = makeStyle({ z: Z.HERO + 0.01, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
const NAMES = ['E', 'NE', 'N', 'NW', 'W', 'SW', 'S', 'SE'];
const CW = 213, TILES = [], LABELS = document.getElementById('labels');
const tile = (o, x, y, w, h, surf, label) => {
  const t = { x: o * CW + 1 + x, y, w, h, surf, label, name: `${o + 1}-${label}${surf ? '-grass' : ''}` };
  const d = LABELS.appendChild(document.createElement('div'));
  d.textContent = label; d.style.left = `${((t.x + 2) / W) * 100}%`; d.style.top = `${((y + 2) / H) * 100}%`;
  TILES.push(t); return t;
};
const BOXES = () => TILES.map((t) => t.box ?? { name: t.name, x: t.x, y: t.y, w: t.w, h: t.h, t: 0 });
const COLS = SPECIES.map((_, o) => ({
  zoom: tile(o, 2, 2, 104, 98, 0, '4x hover'),
  hw: tile(o, 108, 2, 103, 48, 0, '1x hover'),
  hg: tile(o, 108, 52, 103, 48, 1, '1x hover'),
  glide: tile(o, 2, 104, 52, 60, 0, 'glide'),
  bite: tile(o, 55, 104, 51, 60, 0, 'bite'),
  dart: tile(o, 108, 104, 103, 60, 1, 'dart'),
  heads: NAMES.map((n, j) => tile(o, 2 + (j & 3) * 52, j < 4 ? 168 : 234, 51, 64, j < 4 ? 0 : 1, n)),
}));
const HOVER = (o, h, k, surf, br) => sprite(o, h, 'hover', k, surf, 5, 6 + br);
const GHOSTS = [[8, 0.16], [4, 0.3]];
const dartAt = (tk) => {
  const q = ((tk % 240) + 240) % 240, back = q >= 120, p = q % 120, u = (p - 49) / 10;
  const m = p < 46 ? 0 : p < 50 ? -0.03 : p < 60 ? 1 - (1 - u) * (1 - u) : p < 64 ? 1.05 : 1;
  const turn = Math.min(4, p >> 1);
  return { back, p, dash: p >= 50 && p < 60, ox: Math.round((back ? 1 - m : m) * 44) - 22, h: back ? turn : (4 + turn) & 7 };
};
for (let o = 0; o < 3; o++) {
  for (let h = 0; h < 8; h++) for (let k = 0; k < 4; k++) for (let b = 0; b < 2; b++) { HOVER(o, h, k, 0, b); HOVER(o, h, k, 1, b); }
  sprite(o, 2, 'glide', 0, 0, 8, 10);
  for (let k = 0; k < 8; k++) for (let b = 0; b < 2; b++) sprite(o, 2, 'bite', k, 0, 7, 8 + b);
  for (const h of [0, 4]) {
    for (let k = 0; k < 2; k++) sprite(o, h, 'dart', k, 1, 3, 4);
    for (const [, a] of GHOSTS) sprite(o, h, 'dart', 0, 1, 3, 4, a);
  }
}
registerPalette('pond', buildPalette({ ramps: [WATER, GRASS, PAGE], colors: [...COLORS] }));
const ENV = withUrlEnv({ palette: 'pond', ...sheetEnv({ key: KEY, ambient: 0.5, intensity: 0.55, warm: 0 }) });

const rootX = (t, h, k, sx, ox) => t.x + (t.w >> 1) + ox - Math.round(k * (-8.25 * Math.cos(HEADS[h]) + sx / 2));
const rootY = (t, h, k, sy) => t.y + (t.h >> 1) - Math.round(k * (8.25 * Math.sin(HEADS[h]) + sy / 2));

function put(r, s, t, h, k, sx, sy, ox = 0) {
  const b = r.batch, x = rootX(t, h, k, sx, ox), y = rootY(t, h, k, sy);
  let bx = W, by = H, ex = 0, ey = 0;
  for (let i = 0; i < s.length; i += 4) {
    const py = y + s[i + 1] * k;
    if (py < t.y || py + k > t.y + t.h) continue;
    const x0 = Math.max(t.x, x + s[i] * k), x1 = Math.min(t.x + t.w, x + (s[i] + s[i + 2]) * k);
    if (x1 <= x0) continue;
    b.rect(x0, py, x1 - x0, k, s[i + 3]);
    bx = Math.min(bx, x0); ex = Math.max(ex, x1); by = Math.min(by, py); ey = Math.max(ey, py + k);
  }
  if (!ex) return;
  const B = t.box ??= { name: t.name, x: 0, y: 0, w: 0, h: 0, t: 0 };
  B.x = Math.max(t.x, bx - 3); B.y = Math.max(t.y, by - 3);
  B.w = Math.min(t.x + t.w, ex + 3) - B.x; B.h = Math.min(t.y + t.h, ey + 3) - B.y;
}

const scene = (app) => ({
  camera: { x: 0, y: 0 },
  enter() {
    const baked = bakeScene({ seed: 1, view: [W, H], size: [W, H], layers: [{ name: 'surface', z: Z.SURFACE, parallax: 1 }],
      stages: [{ name: 'pond', paint(ctx) {
        const P = ctx.layers.surface;
        P.brush({ z: Z.WALL, occ: 0 }); P.rect(0, 0, W, H, PAGE[0]);
        P.brush({ z: Z.SURFACE, occ: 0 });
        for (const t of TILES) P.rect(t.x, t.y, t.w, t.h, (t.surf ? GRASS : WATER)[2]);
      } }] });
    app.renderer.setEnvironment(ENV);
    app.renderer.preloadPalette('pond');
    app.setLayers(baked);
    COLS.forEach(({ bite: t }, o) => actorBoxFrom(t.name, bodyOf(o, 2, 0), rootX(t, 2, 1, 7, 0), rootY(t, 2, 1, 0)));
  },
  render(r) {
    const tick = Math.round(r.time * 60), k = (tick >> 1) & 3, br = (tick % 80) < 40 ? 0 : 1;
    r.batch.style(S_FIG);
    for (let o = 0; o < 3; o++) {
      const C = COLS[o];
      put(r, HOVER(o, 2, k, 0, br), C.zoom, 2, 2, 5, 6);
      put(r, HOVER(o, 2, k, 0, br), C.hw, 2, 1, 5, 6);
      put(r, HOVER(o, 2, k, 1, br), C.hg, 2, 1, 5, 6);
      put(r, sprite(o, 2, 'glide', 0, 0, 8, 10), C.glide, 2, 1, 8, 0);
      put(r, sprite(o, 2, 'bite', k + (((tick / 10) | 0) & 1) * 4, 0, 7, 8 + br), C.bite, 2, 1, 7, 0);
      const D = dartAt(tick), h = D.h;
      r.batch.style(S_GHO);
      for (const [g, a] of GHOSTS) {
        const E = dartAt(tick - g);
        if (E.back === D.back && E.p >= 50 && E.p < 60) put(r, sprite(o, h, 'dart', 0, 1, 3, 4, a), C.dart, h, 1, 5, 6, E.ox);
      }
      r.batch.style(S_FIG);
      put(r, D.dash ? sprite(o, h, 'dart', (tick >> 1) & 1, 1, 3, 4) : HOVER(o, h, k, 1, br), C.dart, h, 1, 5, 6, D.ox);
      C.heads.forEach((t, j) => put(r, HOVER(o, j, k, t.surf, br), t, j, 1, 5, 6));
    }
  },
  time() {},
  inspect: () => ({ warnings: [], options: SPECIES.map((s) => s.name), colors: COLORS.size }),
  boxes: () => [...BOXES().filter((b) => !b.name.endsWith('-bite')), ...actorBoxes()],
});

const app = await createApp({ canvas: document.getElementById('view'), width: W, height: H, seed: 1, scenes: { main: scene }, initial: 'main' });
app.start();
