import { createApp, setFrame, bakeScene, Z, font } from './engine/pixelcore.js';
import { ENV } from './look.js';
import { pondStage } from './pond.js';
import { dragonfly, prey, KINDS } from './bugs.js';
import { JAWS, HIT, CYCLE, jaws } from './jaws.js';
import { wire } from './page.js';

const W = 640, H = 360;
setFrame(W, H);

const SLOTS = [[250, 130], [390, 130], [250, 230], [390, 230]];
const CELLS = JAWS.map((m, i) => ({ name: m.name, opt: i + 1, mx: SLOTS[i][0], my: SLOTS[i][1], crop: [SLOTS[i][0] - 24, SLOTS[i][1] - 21, 52, 40] }));
const K = KINDS.junebeetle, TF = { ox: 0, oy: 0, d: 0 }, TP = { ox: 0, oy: 0, d: 0 };
const NUM = { font: font.FONT_BOLD, color: 0xffffff, outline: 0x140e0c, align: 'center' };
const at = { age: 0, t: 0, sx: 0 };

function scene(app) {
  let n = 0;
  const pose = () => {
    const age = n % CYCLE, stop = age >= HIT && age < HIT + 3;
    at.age = age; at.t = stop ? n - age + HIT : n; at.sx = stop ? (age - HIT) % 2 ? 1 : -1 : 0;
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
      if (n % CYCLE === HIT) app.events.emit('clamp');
    },
    render(r) {
      const { age, t, sx } = pose(), white = age >= HIT && age < HIT + 6;
      for (const c of CELLS) {
        TF.ox = c.mx + sx; TF.oy = c.my + ((t >> 4) & 1); TP.ox = TF.ox; TP.oy = TF.oy;
        prey(r, TP, K, 1, 9, 6, white, (t >> 3) & 1, 0);
        dragonfly(r, TF, (t >> 1) & 1, true);
        jaws(r, TF, c.opt - 1, age);
      }
    },
    drawUi(ui) {
      const { age, t } = pose(), a = age - HIT;
      if (a < 0 || a > 30) return;
      for (const c of CELLS) font.draw(ui, '8', c.mx + 5, c.my + ((t >> 4) & 1) - 18 - Math.min(4, a >> 2), NUM);
    },
    inspect() { return { n, age: n % CYCLE, cells: CELLS.map((c) => ({ opt: c.opt, name: c.name, crop: c.crop })) }; },
    boxes() { return CELLS.map((c) => ({ name: 'cell' + c.opt, x: c.crop[0], y: c.crop[1], w: c.crop[2], h: c.crop[3] })); },
  };
}

const canvas = document.getElementById('view');
const app = await createApp({ canvas, width: W, height: H, seed: 1, scenes: { pond: scene }, initial: 'pond' });
wire(app, canvas, CELLS, 2);
app.start();
