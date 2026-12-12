import { createApp, setFrame, bakeScene, Z, font } from './engine/pixelcore.js';
import { ENV } from './look.js';
import { pondStage } from './pond.js';
import { dragonfly, prey } from './bugs.js';
import { hit, clamp } from './fx.js';
import { createPair } from './pair.js';
import { box } from './frame.js';
import { wire } from './page.js';

const W = 640, H = 360, CROP = [246, 140, 128, 90];
setFrame(W, H);

const RING = { blend: 'alpha', lit: true, z: 0.5 };
const NUMS = Array.from({ length: 24 }, () => ({ on: false, x: 0, y: 0, age: 0, gold: false }));
const opt = { hit: 1, clamp: 1 };

function scene(app) {
  const pairs = [createPair(306, 186, 0, 'junebeetle', true, 0), createPair(176, 104, 2, 'ladybug', false, 21), createPair(468, 246, 3, 'bumblebee', false, 42)];
  const main = pairs[0], cam = { x: 0, y: 0, shakeX: 0, shakeY: 0 };
  const TF = { ox: 0, oy: 0, d: 0 }, TP = { ox: 0, oy: 0, d: 0 }, T0 = { ox: 0, oy: 0, d: 0 };
  const PF = { T: TP, x0: 1, len: 9, wide: 6 };
  let shake = 0, want = false;
  opt.hit = app.param('hit', 1); opt.clamp = app.param('clamp', 1);

  const place = (p) => {
    T0.ox = p.mx; T0.oy = p.my; T0.d = p.d;
    let q = box(T0, p.fly.x, p.fly.y, 1, 1); TF.ox = q[0]; TF.oy = q[1]; TF.d = p.d;
    const nudge = opt.hit === 2 && p.hitAge < 4 ? 1 : 0;
    q = box(T0, p.prey.x + nudge, p.prey.y, 1, 1); TP.ox = q[0]; TP.oy = q[1]; TP.d = p.d;
    const sq = opt.hit === 4 && p.hitAge < 3 ? 1 : 0;
    PF.len = p.len - sq; PF.wide = p.wide + sq;
  };

  const spawn = (p, gold) => {
    const n = NUMS.find((m) => !m.on);
    if (!n) return;
    place(p);
    const q = box(TP, 1, -p.wide / 2, p.len, p.wide);
    n.on = true; n.age = 0; n.gold = gold; n.x = q[0] + (q[2] >> 1); n.y = q[1] - (!gold ? 9 : opt.clamp === 4 ? 25 : 16);
  };

  return {
    camera: cam,
    enter() {
      const baked = bakeScene({ seed: 1, view: [W, H], size: [W, H], layers: [{ name: 'pond', z: Z.WALL, parallax: 1, finish: true }], stages: [pondStage(W, H)] });
      app.renderer.setEnvironment(ENV);
      app.renderer.preloadPalette('pond');
      app.setLayers(baked);
    },
    update() {
      if (want && main.ready()) main.clamp(true);
      want = false;
      for (const p of pairs) {
        p.step();
        for (const e of p.events) {
          spawn(p, e === 1);
          if (e === 1 && p === main) { app.events.emit('clamp'); if (opt.clamp === 6) { app.loop.hitstop(3); shake = 3; } }
        }
        p.events.length = 0;
      }
      for (const n of NUMS) if (n.on && ++n.age > (n.gold ? 50 : 40)) n.on = false;
      cam.shakeX = 0;
    },
    frozenUpdate() { cam.shakeX = shake > 0 ? (shake-- % 2 ? -1 : 1) : 0; },
    render(r) {
      for (const p of pairs) {
        place(p);
        const hold = p.phase === 'hold', dead = p.phase === 'drop';
        if (!(dead && p.t > 36)) {
          const white = (opt.hit === 1 || opt.hit === 2) ? p.hitAge < 2 : opt.hit === 4 ? p.hitAge < 1 : false;
          prey(r, TP, p.k, 1, PF.len, PF.wide, hold && white, hold && (p.now >> 3) % 2, hold || dead ? 0 : 1 + ((p.now >> 1) & 1));
        }
        if (dead && p.t < 40) { const q = box(TP, 1 + (p.len >> 1), 0, 1, 1); r.fx.style(RING); r.fx.ring(q[0] + 0.5, q[1] + 0.5, 3 + (p.t >> 3), 1, 0xd6e8f2, 0.5 - p.t / 90); }
        dragonfly(r, TF, p.phase !== 'dart' && (p.now >> 1) % 2, hold);
        if (hold) {
          PF.T = TP;
          if (p.hitAge < 40) hit(r, PF, opt.hit, p.hitAge);
          if (p === main) clamp(r, PF, opt.clamp, p.clampAge);
        }
      }
    },
    drawUi(ui) {
      for (const n of NUMS) {
        if (!n.on) continue;
        const y = n.y - Math.min(4, n.age >> 2);
        font.draw(ui, n.gold ? '8' : '4', n.x, y, { font: n.gold ? font.FONT_BOLD : font.FONT_TINY, color: n.gold ? 0xf6c84c : 0xffffff, outline: 0x140e0c, align: 'center' });
      }
    },
    set(x) {
      if (x.hit) opt.hit = x.hit;
      if (x.clamp) opt.clamp = x.clamp;
      if (x.press) want = true;
      return { ...opt };
    },
    inspect() { return { opt: { ...opt }, main: { phase: main.phase, bites: main.bites, clampAge: main.clampAge, hitAge: main.hitAge, cool: main.cool() } }; },
    boxes() {
      place(main);
      const a = [...box(TF, -30, -15, 31, 31)], b = box(TP, 1, -3, main.len, main.wide);
      return [{ name: 'dragonfly', x: a[0], y: a[1], w: a[2], h: a[3] }, { name: 'prey', x: b[0], y: b[1], w: b[2], h: b[3] }];
    },
    main,
  };
}

const canvas = document.getElementById('view');
let S = null;
const app = await createApp({ canvas, width: W, height: H, seed: 1, scenes: { pond: (a) => (S = scene(a)) }, initial: 'pond' });
wire(app, canvas, () => S, opt, CROP);
app.start();
