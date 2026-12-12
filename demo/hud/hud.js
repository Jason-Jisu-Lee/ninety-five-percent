import { panel, drawIcon, makeIcon, scaleIcon, measureText, createUiTheme, createUiHits, drawPointer, FONT_UI, FONT_TINY, font } from './engine/pixelcore.js';
import { INK, BADGES, SHOP, GLYPHS } from './icons.js';

const W = 640, H = 360, M = 8, B = 19, G = 3;
const C = { panel: 0x100d0b, plate: 0x16201e, lip: 0x0b1110, frame: 0x6b665c, frameLo: 0x45413a, text: 0xe9e2d4, soft: 0xc9c0b2, dim: 0x8f877b, gold: 0xc9a45c, foe: 0xd8442c, foeLo: 0x4a1a12, vigor: 0xd9c76c, vigorLo: 0x3a3418, faint: 0x59635c, track: 0x33403c, ink: 0x0a0f0e, press: 0x070605, hot: 0x24332f, cell: 0x1a1613, cellLine: 0x2c2722 };
const theme = createUiTheme({ ink: C.ink, text: C.text, textHi: C.text, accent: C.gold });
const ICON = Object.fromEntries(Object.entries(BADGES).map(([k, v]) => [k, makeIcon(Array.from({ length: 13 }, (_, i) => (v[i] || '').padEnd(13, '.')).join('/'), INK)]));
const GL = Object.fromEntries(Object.entries(GLYPHS).map(([k, v]) => [k, makeIcon(v.join('/'), k === 'pearl' ? { '#': 0xc2442c, o: 0xddb09c, d: 0x8c2a22 } : k === 'fly' ? { '#': 0x3a2a22, o: 0xd6dde0 } : { '#': C.text })]));
const DF = scaleIcon(ICON.Dragonfly, 2), FLY = scaleIcon(GL.fly, 2);
const TABS = ['Prey', 'Anatomy', 'Instinct', 'Swarm', 'Appetite', 'Wildlife'];
const TIP = ['Clamp is an active skill', "Press '1' while biting a manually targeted prey", 'It recharges 3 seconds after each use'];
const TIMES = [['Total', '0:00:06'], ['Run', '0:00:05'], ['Being', '0:11:54']];
const GOAL = ['Kill 1 Giant Cicada', '???'];
const tw = (s, f = FONT_UI) => measureText(s, f);
const FH = FONT_UI.height;

const L = {};
L.blood = { x: M, y: M, w: 16 + tw('89.95k') + 6, h: B };
L.menu = { x: L.blood.x + L.blood.w + G, y: M, w: B, h: B };
L.bloodG = { x: M, y: M, w: L.blood.w + G + B, h: B };
L.tip = { x: M, y: M + B + 4, w: Math.max(...TIP.map((s) => tw(s))) + 12, h: 45 };
const RX = W - M - (4 * B + 3 * G);
['music', 'info', 'pause', 'gear'].forEach((k, i) => { L[k] = { x: RX + i * (B + G), y: M, w: B, h: B }; });
L.tools = { x: RX, y: M, w: W - M - RX, h: B };
const VW = Math.max(...TIMES.map(([, v]) => tw(v))), TW = 10 + Math.max(...TIMES.map(([k]) => tw(k))) + 4 + VW;
L.time = { x: W - M - TW, y: M + B + 4, w: TW, h: 37 };
const GW = Math.max(...GOAL.map((s) => tw(s))) + 12;
L.goal = { x: W - M - GW, y: L.time.y + L.time.h + 4, w: GW, h: 27 };
const CW = 26, CH = 28, TRW = 3 + SHOP.length * (CW + 2) - 2 + 3, SLW = 3 + 2 * (CW + 2) - 2 + 3, TRH = CH + 6;
L.tray = { x: (W - (TRW + 4 + SLW)) >> 1, y: H - M - TRH, w: TRW, h: TRH };
L.slots = { x: L.tray.x + TRW + 4, y: L.tray.y, w: SLW, h: TRH };
L.lair = { x: M, y: H - M - 36, w: 36, h: 36 };
SHOP.forEach((_, i) => { L['cell' + i] = { x: L.tray.x + 3 + i * (CW + 2), y: L.tray.y + 3, w: CW, h: CH }; });
['slot1', 'slot2'].forEach((k, i) => { L[k] = { x: L.slots.x + 3 + i * (CW + 2), y: L.slots.y + 3, w: CW, h: CH }; });
let tx = L.tray.x;
TABS.forEach((s, i) => { const w = tw(s) + 10; L['tab' + i] = { x: tx, y: L.tray.y - 15, w, h: 15 }; tx += w + 2; });
L.list = { x: tx + 4, y: L.tray.y - 15, w: 15, h: 15 };
L.drop = { x: tx + 4 + 17, y: L.tray.y - 15, w: 15, h: 15 };
const PREY = { x: 352, y: 132 }, DRAGON = { x: 436, y: 206 };
const BUTTONS = ['menu', 'music', 'info', 'pause', 'gear', 'lair', 'list', 'drop', 'slot1', 'slot2', ...TABS.map((_, i) => 'tab' + i), ...SHOP.map((_, i) => 'cell' + i)];

const STYLE = {
  1: { box: { fill: C.panel, frame: C.frame, frameLo: C.frameLo, inner: null, cut: 1 } },
  2: { box: { fill: C.plate, frame: C.plate, frameLo: C.lip, inner: null, cut: 2 } },
  3: { box: null },
};

export function makeHud() {
  const hits = createUiHits({ theme, keys: false });
  for (const id of BUTTONS) { const r = L[id]; hits.add(id, r.x, r.y, r.w, r.h); }
  const st = { opt: 1, tab: 2 };
  for (const id of (new URLSearchParams(location.search).get('off') || '').split(',')) if (L[id]) hits.setDisabled(id, true);
  const text = (ui, s, x, y, color, align = 'left', f = FONT_UI) => font.draw(ui, s, x, y, { font: f, color: st.opt === 3 && color === C.dim ? C.soft : color, align, shadow: null, outline: st.opt === 3 ? C.ink : undefined });
  const glyph = (ui, ic, x, y, tint = -1) => {
    if (st.opt === 3) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) drawIcon(ui, ic, x + dx, y + dy, 1, C.ink, 1);
    drawIcon(ui, ic, x, y, 1, tint, 1);
  };
  const box = (ui, r) => { const s = STYLE[st.opt].box; if (s) panel(ui, r.x, r.y, r.w, r.h, s); };
  const ring = (ui, x, y, w, h, c) => { ui.rect(x + 1, y, w - 2, 1, c); ui.rect(x + 1, y + h - 1, w - 2, 1, c); ui.rect(x, y + 1, 1, h - 2, c); ui.rect(x + w - 1, y + 1, 1, h - 2, c); };
  const button = (ui, id, f1 = C.panel, fr1 = C.frame, lo1 = C.frameLo) => {
    const r = L[id], s = hits.state(id), dy = s === 'press' ? 1 : 0, hot = s === 'hover' || s === 'press', o = st.opt;
    if (o === 1) panel(ui, r.x, r.y + dy, r.w, r.h, { fill: s === 'press' ? C.press : f1, frame: hot ? C.gold : fr1, frameLo: hot ? C.gold : lo1, inner: null, cut: 1 });
    else if (o === 2 && hot) panel(ui, r.x, r.y + dy, r.w, r.h, { fill: s === 'press' ? C.press : C.hot, frame: C.gold, frameLo: C.gold, inner: null, cut: 1 });
    else if (hot) ring(ui, r.x, r.y + dy, r.w, r.h, C.gold);
    return dy;
  };
  const disc = (ui, cx, cy, rad, c) => { for (let dy = -rad; dy < rad; dy++) { const h = Math.floor(Math.sqrt(rad * rad - (dy + 0.5) ** 2) + 0.5); ui.rect(cx - h, cy + dy, 2 * h, 1, c); } };
  const bar = (ui, x, y, w, h, f, c, lo) => { ui.rect(x, y, w, h, lo); ui.rect(x, y, Math.round(w * f), h, c); };

  function draw(ui, pointer) {
    const o = st.opt;
    if (o === 2) box(ui, L.bloodG), box(ui, L.tools);
    else box(ui, L.blood);
    glyph(ui, GL.pearl, L.blood.x + 5, L.blood.y + 6);
    text(ui, '89.95k', L.blood.x + 16, L.blood.y + ((B - FH + 1) >> 1), C.text);
    for (const id of ['menu', 'music', 'info', 'pause', 'gear', 'list', 'drop']) {
      const r = L[id], dy = button(ui, id), ic = GL[id], s = hits.state(id);
      glyph(ui, ic, r.x + ((r.w - ic.w) >> 1), r.y + dy + ((r.h - ic.h) >> 1), s === 'hover' || s === 'press' ? C.gold : s === 'disabled' ? C.faint : -1);
    }
    box(ui, L.tip);
    TIP.forEach((s, i) => text(ui, s, L.tip.x + 6, L.tip.y + 6 + i * 10, i ? C.soft : C.text));
    if (o === 3) ui.rect(L.tip.x + 5, L.tip.y + 38, L.tip.w - 10, 4, C.ink);
    bar(ui, L.tip.x + 6, L.tip.y + 39, L.tip.w - 12, 2, 0.62, C.soft, C.track);
    box(ui, L.time);
    TIMES.forEach(([k, v], i) => { text(ui, k, L.time.x + L.time.w - 9 - VW, L.time.y + 5 + i * 10, C.dim, 'right'); text(ui, v, L.time.x + L.time.w - 5, L.time.y + 5 + i * 10, C.text, 'right'); });
    box(ui, L.goal);
    text(ui, GOAL[0], L.goal.x + L.goal.w - 6, L.goal.y + 5, C.text, 'right');
    text(ui, GOAL[1], L.goal.x + L.goal.w - 6, L.goal.y + 15, C.dim, 'right');

    const lr = L.lair, ls = hits.state('lair'), ldy = ls === 'press' ? 1 : 0, cx = lr.x + 18, cy = lr.y + 18 + ldy;
    disc(ui, cx, cy, 18, ls === 'hover' || ls === 'press' ? C.gold : o === 1 ? C.frame : o === 2 ? C.plate : C.ink);
    disc(ui, cx, cy, 17, ls === 'press' ? C.press : o === 2 ? C.plate : C.panel);
    drawIcon(ui, DF, cx - 13, cy - 13);

    for (const r of [L.tray, L.slots]) panel(ui, r.x, r.y, r.w, r.h, STYLE[o === 1 ? 1 : 2].box);
    TABS.forEach((s, i) => {
      const id = 'tab' + i, r = L[id], on = i === st.tab, hs = hits.state(id), dy = hs === 'press' ? 1 : 0;
      if (o === 1) {
        panel(ui, r.x, r.y + dy, r.w, r.h + (on ? 1 : -1), { ...STYLE[1].box, frame: on || hs !== 'idle' ? C.gold : C.frame, frameLo: on ? C.panel : C.frameLo, fill: hs === 'press' ? C.press : C.panel });
      } else if (o === 2 && on) {
        panel(ui, r.x, r.y, r.w, r.h + 1, { ...STYLE[2].box, frameLo: C.plate, cut: 1 });
        if (hs !== 'idle') ring(ui, r.x, r.y + dy, r.w, r.h - 1, C.gold);
      } else {
        if (on) ui.rect(r.x + 2, r.y + r.h - 2, r.w - 4, 1, C.gold);
        if (hs === 'hover' || hs === 'press') ring(ui, r.x, r.y + dy, r.w, r.h - 1, C.gold);
      }
      text(ui, s, r.x + (r.w >> 1), r.y + dy + 4, on ? C.gold : hs === 'idle' ? (o === 1 ? C.soft : C.dim) : C.text, 'center');
    });
    SHOP.forEach(([name, cost], i) => {
      const id = 'cell' + i, r = L[id], s = hits.state(id), dy = button(ui, id, C.cell, C.cellLine, C.cellLine);
      const off = s === 'disabled';
      drawIcon(ui, ICON[name], r.x + 7, r.y + dy + 3, 1, off ? C.faint : -1, 0.75);
      text(ui, String(cost), r.x + (r.w >> 1), r.y + dy + 19, off ? C.faint : s === 'idle' ? C.soft : C.text, 'center');
    });
    [['slot1', 'Clamp', '1'], ['slot2', 'Nectar Mist', '2']].forEach(([id, name, key]) => {
      const r = L[id], dy = button(ui, id, C.cell);
      drawIcon(ui, ICON[name], r.x + 7, r.y + dy + 3);
      const kx = r.x + 9, ky = r.y + dy + 18;
      ui.rect(kx, ky, 9, 8, o === 2 ? C.lip : C.track);
      ui.rect(kx, ky + 8, 9, 1, C.ink);
      text(ui, key, kx + 5, ky + 2, C.text, 'center', FONT_TINY);
    });

    const p = PREY;
    drawIcon(ui, FLY, p.x - 5, p.y - 3);
    const mk = [p.x - 9, p.y - 9, 18, 18];
    for (const [x, y, sx, sy] of [[mk[0], mk[1], 1, 1], [mk[0] + mk[2] - 1, mk[1], -1, 1], [mk[0], mk[1] + mk[3] - 1, 1, -1], [mk[0] + mk[2] - 1, mk[1] + mk[3] - 1, -1, -1]]) {
      ui.rect(sx > 0 ? x : x - 3, y, 4, 1, C.foe); ui.rect(x, sy > 0 ? y : y - 3, 1, 4, C.foe);
    }
    const nw = tw('Fruit Fly') + 10, tg = { x: p.x - (nw >> 1), y: p.y - 9 - 4 - 18, w: nw, h: 18 };
    if (o === 3) ui.rect(tg.x + 4, tg.y + 12, tg.w - 8, 4, C.ink);
    else panel(ui, tg.x, tg.y, tg.w, tg.h, STYLE[o].box);
    text(ui, 'Fruit Fly', p.x, tg.y + 3, C.text, 'center');
    bar(ui, tg.x + 5, tg.y + 13, tg.w - 10, 2, 0.4, C.foe, C.foeLo);
    font.draw(ui, '12', p.x + 20, p.y + 6, { color: C.text, outline: C.ink, shadow: null });
    font.draw(ui, '6', p.x + 14, p.y - 4, { color: C.text, outline: C.ink, shadow: null });

    const d = DRAGON;
    drawIcon(ui, DF, d.x - 13, d.y - 13);
    ui.rect(d.x - 12, d.y - 20, 24, 5, C.ink);
    bar(ui, d.x - 11, d.y - 19, 22, 3, 0.7, C.vigor, C.vigorLo);

    if (pointer && pointer.inside !== false && pointer.x >= 0) drawPointer(ui, pointer, theme);
  }

  const boxes = () => [
    ...BUTTONS.map((id) => ({ name: id, state: hits.state(id), ...L[id] })),
    { name: 'tip', ...L.tip }, { name: 'timers', ...L.time }, { name: 'goal', ...L.goal }, { name: 'blood', ...L.blood },
    { name: 'prey', x: PREY.x - 30, y: PREY.y - 34, w: 60, h: 46 }, { name: 'dragonfly', role: 'actor', x: DRAGON.x - 13, y: DRAGON.y - 20, w: 26, h: 33 },
  ];
  return {
    st,
    update(input) { const id = hits.update(input); if (id && id.startsWith('tab')) st.tab = +id.slice(3); return id; },
    draw, boxes, hits,
  };
}
