import { shapeRect, shapeBlob, shapeOp, shapeFn, shapeFields, shapeHas, shapeEllipse, shapePoly, shapeCurve, paintSurface, formFlat, formHeight, formRound, formRelief, formBevel, patternOf, bakeOcclusion, OCC_CAST, hash2, valueNoise } from './engine/pixelcore.js';
import { C } from './look.js';

const LIGHT = [-0.7, -0.7];

function pad(P, cx, cy, r, a, flower) {
  const disc = shapeEllipse(cx, cy, r, r * 0.9), ca = Math.cos(a), sa = Math.sin(a), w = 0.3;
  const notch = shapePoly([cx, cy, cx + Math.cos(a - w) * r * 1.4, cy + Math.sin(a - w) * r * 1.4, cx + ca * r * 1.5, cy + sa * r * 1.5, cx + Math.cos(a + w) * r * 1.4, cy + Math.sin(a + w) * r * 1.4]);
  const s = shapeOp(disc, notch, 'sub');
  paintSurface(P, s, formRound({ of: 'sphere', box: [cx - r, cy - r, r * 2, r * 1.8], light: LIGHT, tilt: [0.55, -0.35], depth: 1 }), { ramp: C.PAD, body: 3, wear: 0.15, light: { gloss: 0.35 }, occ: 0, seed: cx }, { z: 0.535 });
  if (!flower) return;
  const fx = Math.round(cx - ca * r * 0.3), fy = Math.round(cy - sa * r * 0.3);
  let petals = shapeEllipse(fx, fy, 1.5, 1.5);
  for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2 + a; petals = shapeOp(petals, shapeEllipse(fx + Math.cos(t) * 2.2, fy + Math.sin(t) * 2.2, 1.6, 1.6), 'or'); }
  paintSurface(P, petals, formRound({ of: 'sphere', box: [fx - 4, fy - 4, 8, 8], light: LIGHT, tilt: [0.6, -0.3] }), { ramp: C.FLOWER, body: 3, occ: OCC_CAST }, { z: 0.52 });
  paintSurface(P, shapeRect(fx - 1, fy - 1, 2, 2), formRound({ of: 'sphere', box: [fx - 1, fy - 1, 2, 2], light: LIGHT }), { ramp: C.BEE, body: 4, occ: 0 }, { z: 0.515 });
}

function reeds(P, cx, cy, n, seed) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash2(i, 1, seed) * 0.6, len = 9 + hash2(i, 2, seed) * 12, bend = (hash2(i, 4, seed) - 0.5) * 0.5;
    const x0 = cx + Math.cos(a) * 1.5, y0 = cy + Math.sin(a) * 1.5, x1 = cx + Math.cos(a + bend) * len, y1 = cy + Math.sin(a + bend) * len * 0.8;
    const s = shapeCurve([[x0, y0], [cx + Math.cos(a) * len * 0.5, cy + Math.sin(a) * len * 0.4], [x1, y1]], { width: (t) => 2.4 - t * 1.4 });
    paintSurface(P, s, formRelief({ shape: s, round: 1 }), { ramp: C.REED, body: 3 + (i % 2), occ: OCC_CAST }, { z: 0.47 + (i % 3) * 0.01 });
    if (hash2(i, 3, seed) < 0.35) {
      const h = shapeCurve([[x1 - Math.cos(a) * 3, y1 - Math.sin(a) * 2.4], [x1, y1]], { width: 2.6 });
      paintSurface(P, h, formRelief({ shape: h, round: 1 }), { ramp: C.CAT, body: 2, occ: OCC_CAST }, { z: 0.46 });
    }
  }
}

function stone(P, cx, cy, rx, ry, seed) {
  const s = shapeBlob(cx, cy, rx, ry, { amp: 0.12, seed });
  paintSurface(P, s, formRound({ of: 'sphere', box: [cx - rx, cy - ry, rx * 2, ry * 2], light: LIGHT }), { ramp: C.STONE, body: 2, wear: 0.2, light: { gloss: 0.2 }, occ: OCC_CAST, seed }, { z: 0.5 });
}

export function pondStage(W, H) {
  return {
    name: 'pond',
    paint(ctx) {
      const P = ctx.layers.pond;
      const pond = shapeBlob(W * 0.5, H * 0.5, W * 0.45, H * 0.42, { amp: 0.14, lobes: 7, seed: 3 });
      const bank = shapeOp(shapeRect(-12, -12, W + 24, H + 24), pond, 'sub');
      const bf = shapeFields(bank), pf = shapeFields(pond);
      const rim = shapeFn(bank.x, bank.y, bank.w, bank.h, (x, y) => { const d = bf.dist[(y - bank.y) * bank.w + x - bank.x]; return d > 0 && d <= 3 ? 1 : 0; });
      const grass = shapeOp(bank, rim, 'sub');
      paintSurface(P, grass, formRelief({ shape: grass, round: 5, bumps: [[0.09, 2.2], [0.22, 0.9]], seed: 4 }), { ramp: C.GRASS, body: 3, pattern: patternOf('grain', { align: 'none', seed: 5 }), occ: 0, seed: 6 }, { z: 0.545 });
      paintSurface(P, rim, formBevel(bank, { width: 4, profile: 'round' }), { ramp: C.MUD, body: 2, pattern: patternOf('grain', { seed: 7 }), occ: 0 }, { z: 0.55 });
      const deep = shapeBlob(W * 0.5, H * 0.5, W * 0.31, H * 0.28, { amp: 0.12, seed: 9 }), deeper = shapeBlob(W * 0.52, H * 0.47, W * 0.17, H * 0.15, { amp: 0.16, seed: 11 });
      const depth = (F) => {
        const x = Math.round(F.u), y = Math.round(F.v), i = (y - pond.y) * pond.w + x - pond.x, d = i >= 0 && i < pf.dist.length ? pf.dist[i] : 9;
        return (d <= 4 ? 1 : 0) + (d <= 2 ? 1 : 0) - (shapeHas(deep, x, y) ? 1 : 0) - (shapeHas(deeper, x, y) ? 1 : 0);
      };
      const swell = (u, v) => 5 * valueNoise(u * 0.022, v * 0.16, 41) + 1.5 * valueNoise(u * 0.06, v * 0.33, 42) + 1.4 * valueNoise(u * 0.1, v * 0.7, 43);
      paintSurface(P, pond, formHeight(formFlat({ origin: [0, 0] }), { height: swell, gain: 0.65 }), { ramp: C.WATER, body: 3, pattern: depth, light: { receive: 0.8 }, occ: 0 }, { z: 0.56, origin: [0, 0] });
      pad(P, 96, 236, 8, 0.6, true); pad(P, 110, 250, 5, 2.4, false); pad(P, 84, 252, 6, 4.1, false);
      pad(P, 404, 70, 9, 1.2, true); pad(P, 422, 84, 6, 3.3, false); pad(P, 390, 88, 5, 5.2, false);
      pad(P, 560, 160, 7, 2.2, false); pad(P, 548, 176, 5, 0.4, true);
      pad(P, 250, 300, 8, 4.6, true); pad(P, 268, 292, 5, 1.7, false); pad(P, 236, 286, 4, 3.0, false);
      reeds(P, 34, 216, 13, 21); reeds(P, 600, 96, 12, 22); reeds(P, 206, 30, 10, 23); reeds(P, 520, 334, 11, 24);
      stone(P, 56, 116, 6, 4, 31); stone(P, 66, 122, 3, 3, 32); stone(P, 586, 286, 7, 5, 33); stone(P, 330, 340, 5, 4, 34);
      bakeOcclusion(P);
    },
  };
}
