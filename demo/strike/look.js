import { rampFrom, buildPalette, registerPalette, hexToLinear, mixRamps, mergeEnv, keyLight, withUrlEnv } from './engine/pixelcore.js';

export const C = {
  WATER: rampFrom([0x081820, 0x10303c, 0x1a4652, 0x285e68, 0x3c7a80, 0x5c989a], 7),
  DEEP: rampFrom([0x06161a, 0x0a2026, 0x0d272e, 0x102e36], 6),
  MUD: rampFrom([0x1c140e, 0x3a2a1c, 0x5c442e, 0x806244, 0xa08060], 6),
  GRASS: rampFrom([0x101c0c, 0x203816, 0x34541e, 0x4e7228, 0x6e9036, 0x94ac50], 7),
  PAD: rampFrom([0x0e2410, 0x1a4018, 0x2a5c22, 0x40782e, 0x5e963c, 0x88b45a], 7),
  FLOWER: rampFrom([0x7a5a68, 0xb8909e, 0xe2c4cc, 0xfaeef0], 5),
  STONE: rampFrom([0x24262a, 0x404348, 0x5e6266, 0x7e8286, 0xa4a6a8], 6),
  REED: rampFrom([0x1e2410, 0x3a421a, 0x5a6226, 0x7e8236, 0xa2a24e], 6),
  CAT: rampFrom([0x24140a, 0x4a2a14, 0x6e4220, 0x925e30], 5),
  CHITIN: rampFrom([0x081628, 0x123458, 0x1c5686, 0x3480b0, 0x66b0d4, 0xa6dcee], 7),
  EYE: rampFrom([0x0a221e, 0x16503e, 0x28825e, 0x50b486, 0x96e0b6], 6),
  WING: rampFrom([0x6e8494, 0xa4bccc, 0xd6e8f2], 4),
  BEETLE: rampFrom([0x1a0e06, 0x3a2010, 0x5c381a, 0x825426, 0xa8763a, 0xcc9c58], 7),
  LADY: rampFrom([0x260806, 0x581410, 0x8e2216, 0xc0402c, 0xe27458], 6),
  BEE: rampFrom([0x281c06, 0x5a4010, 0x987418, 0xcca22a, 0xeec85c], 6),
  JAW: rampFrom([0x140a04, 0x341a08, 0x5e3410, 0x8a5418, 0xb8802c, 0xe8bc66], 7),
  RUST: rampFrom([0x1a0606, 0x3e0e0a, 0x6e1c12, 0x9e3018, 0xc8562a, 0xf0905a], 7),
  INK: [0x0a0808, 0x1a1412, 0x2c2420, 0x3e3430],
  FX: [0xffffff, 0xfff6e2, 0xffeaa8, 0xf6c84c, 0xb07a1c, 0x5a1010, 0x8e2020, 0xe8a8a0, 0x3a0a0a, 0xf2e6c8, 0xc8a46a, 0x6a4a22, 0x4a2a10, 0x8a5520, 0xe2b46e, 0x1e0e06],
};

const SUN = hexToLinear(0xfff0d6), KEY = 1.45, NEAR = [0.07, 0.085, 0.1];

export const ENV = withUrlEnv(mergeEnv({
  palette: 'pond', litClamp: 0.9,
  ambient: { near: NEAR, far: [0.2, 0.22, 0.25] },
  sun: { color: SUN, intensity: KEY },
  gi: { sky: [0.045, 0.05, 0.06] },
  bloom: { threshold: 0.92, halo: 0, glow: { gain: 0.5, radius: 4 } },
  lights: { arrive: 0, dither: 0.02 },
}, keyLight({ azimuth: 135, elevation: 40, actor: 5 })));

const sunMax = SUN.map((c) => c * KEY * 1.75), pulse = hexToLinear(0xfff2d8).map((c) => c * 6);
const big = [C.WATER, C.GRASS, C.PAD, C.MUD, C.CHITIN, C.BEETLE, C.STONE, C.REED, C.JAW, C.RUST];
const lit = mixRamps(big, [sunMax], { fill: NEAR, steps: 6, litClamp: 0.9 });
const hot = mixRamps([C.BEETLE, C.CHITIN, C.EYE, C.WATER, C.WING], [pulse], { fill: sunMax.map((c, i) => NEAR[i] + c * 0.5), steps: 5, litClamp: 0.9 });
const small = mixRamps([C.EYE, C.LADY, C.BEE, C.FLOWER, C.CAT, C.WING], [sunMax], { fill: NEAR, steps: 4, litClamp: 0.9 });

const shade = mixRamps([C.WATER, C.GRASS], [sunMax.map((c) => c * 0.35)], { fill: NEAR, steps: 5, from: 0, to: 0.6, litClamp: 0.9 });

registerPalette('pond', buildPalette({ ramps: [...Object.values(C), ...lit, ...hot, ...small, ...shade] }));
