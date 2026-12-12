import { createApp, setFrame, withUrlEnv, bakeScene, blockoutScene, buildPalette, registerPalette, shapeOf, formOf, materialOf, paintSurface } from './engine/pixelcore.js';
import { makeHud } from './hud.js';
import { wire } from './page.js';

const plan = await (await fetch(new URL('./plan.json', import.meta.url))).json();
const [W, H] = plan.size;
setFrame(W, H);
const B = blockoutScene(plan, { view: [W, H], paint: { shapeOf, formOf, materialOf, paintSurface } });
registerPalette('plan', buildPalette({ colors: B.colors }));
const ENV = withUrlEnv(B.stack.apply({ ...B.env, palette: 'plan', bloom: { halo: 0 }, lights: { dither: 0.02 } }));
const hud = makeHud();

const scene = (app) => ({
  camera: { x: B.first[0], y: B.first[1] },
  update() { hud.update(app.input); },
  drawUi(ui) { hud.draw(ui, app.input.pointer); },
  enter() {
    app.renderer.setEnvironment(ENV);
    app.renderer.preloadPalette('plan');
    app.setLayers(bakeScene({ layers: B.stack.layers, stages: B.stages, view: [W, H], size: B.size, seed: B.seed }));
  },
  inspect: () => ({ warnings: B.warnings, opt: hud.st.opt, hover: hud.hits.hover }),
  boxes: () => hud.boxes().map((b) => ({ ...b, x: b.x + B.first[0], y: b.y + B.first[1] })),
});

const canvas = document.getElementById('view');
const app = await createApp({ canvas, width: W, height: H, seed: B.seed, rendererOptions: { depth: B.stack.depth }, scenes: { main: scene }, initial: 'main', input: { preset: 'menu' } });
wire(app, canvas, hud);
app.start();
