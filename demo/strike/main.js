import { createApp, setFrame, bakeScene, Z, font } from './engine/pixelcore.js';
import { ENV } from './look.js';
import { pondStage } from './pond.js';
import { dragonfly, prey, KINDS } from './bugs.js';
import { hit, clamp, MANDIBLES } from './fx.js';
import { wire } from './page.js';

const W = 640, H = 360, CLAMP = document.body.dataset.mode === 'clamp';
setFrame(W, H);

const HITS = ['White flash', 'Flash and nudge', 'Contact spark', 'Squash', 'Light pulse'];
const NAMES = CLAMP ? MANDIBLES.map((m) => m.name) : HITS, PERIOD = CLAMP ? 72 : 36, COLS = CLAMP ? 2 : 3;
const SLOTS = CLAMP ? [[250, 130], [390, 130], [250, 230], [390, 230]] : [[180, 130], [320, 130], [460, 130], [180, 230], [320, 230]];
const CELLS = NAMES.map((name, i) => ({ name, opt: i + 1, mx: SLOTS[i][0], my: SLOTS[i][1], crop: [SLOTS[i][0] - 36, SLOTS[i][1] - 24, 64, 44] }));
const K = KINDS.junebeetle, TF = { ox: 0, oy: 0, d: 0 }, TP = { ox: 0, oy: 0, d: 0 }, PF = { T: TP, x0: 1, len: 9, wide: 6 };
const NUM = { font: CLAMP ? font.FONT_BOLD : font.FONT_TINY, color: 0xffffff, outline: 0x140e0c, align: 'center' };
const at = { age: 0, t: 0, sx: 0 };

function scene(app) {
  let n = 0;
  const pose = (c) => {
    let age = n % PERIOD, t = n, sx = 0;
    if (CLAMP && MANDIBLES[c.opt - 1].stop && age >= 5) {
      if (age <= 8) { t = n - age + 5; sx = age % 2 ? 1 : -1; age = 5; } else age -= 3;
    }
    at.age = age; at.t = t; at.sx = sx;
    return at;
  };
  return {
    camera: { x: 0, y: 0 },
    enter() {
      const baked = bakeScene({ seed: 1, view: [W, H], size: [W, H], layers: [{ name: 'pond', z: Z.WALL, parallax: 1, finish: true }], stages: [pondStage(W, H)] });
      app.renderer.setEnvironment(ENV);
      app.renderer.preloadPalette('pond');
      app.setLayers(baked);
    },
    update() {
      n++;
      if (CLAMP && n % PERIOD === 5) app.events.emit('clamp');
    },
    render(r) {
      for (const c of CELLS) {
        const { age, t, sx } = pose(c), bob = (t >> 4) & 1;
        const nudge = !CLAMP && c.opt === 2 && age < 4 ? 1 : 0, sq = !CLAMP && c.opt === 4 && age < 3 ? 1 : 0;
        TF.ox = c.mx + sx; TF.oy = c.my + bob; TP.ox = TF.ox + nudge; TP.oy = TF.oy;
        PF.len = 9 - sq; PF.wide = 6 + sq;
        const white = !CLAMP && ((c.opt <= 2 && age < 2) || (c.opt === 4 && age < 1));
        prey(r, TP, K, 1, PF.len, PF.wide, white, (t >> 3) & 1, 0);
        dragonfly(r, TF, (t >> 1) & 1, true);
        if (CLAMP) clamp(r, PF, MANDIBLES[c.opt - 1], age);
        else hit(r, PF, c.opt, age);
      }
    },
    drawUi(ui) {
      for (const c of CELLS) {
        const { age, t } = pose(c), a = CLAMP ? age - 5 : age;
        if (a < 0 || a > (CLAMP ? 50 : 30)) continue;
        font.draw(ui, CLAMP ? '8' : '4', c.mx + 5, c.my + ((t >> 4) & 1) - (CLAMP ? 16 : 12) - Math.min(4, a >> 2), NUM);
      }
    },
    inspect() { return { n, age: n % PERIOD, cells: CELLS.map((c) => ({ opt: c.opt, name: c.name, crop: c.crop })) }; },
    boxes() { return CELLS.map((c) => ({ name: 'cell' + c.opt, x: c.crop[0], y: c.crop[1], w: c.crop[2], h: c.crop[3] })); },
  };
}

const canvas = document.getElementById('view');
const app = await createApp({ canvas, width: W, height: H, seed: 1, scenes: { pond: scene }, initial: 'pond' });
wire(app, canvas, CELLS, COLS);
app.start();
