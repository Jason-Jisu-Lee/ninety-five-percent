import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { disc } from '../ui/parts/disc'
import { box } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { wear } from '../world/dragonfly/sprite/sheet'

const main = document.querySelector('main')!, fly = wear(COLOR), EVO = UI.rare, OWN = UI.gold, OFF = UI.line, INK = [OFF, EVO, OWN], BG = '#0c1211'
const P = (g: Ctx, x: number, y: number, w: number, h: number, edge = OFF, fill = UI.panel) => box(g, x, y, w, h, edge, fill)
const R = (g: Ctx, x: number, y: number, w: number, h: number, col: string, a = 1) => (g.globalAlpha = a, g.fillStyle = col, g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)), g.globalAlpha = 1)

function line(g: Ctx, x0: number, y0: number, x1: number, y1: number, col: string) {
  g.fillStyle = col
  for (let i = 0, k = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)); i <= k; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / k), Math.round(y0 + (y1 - y0) * i / k), 1, 1)
}

function node(g: Ctx, x: number, y: number, s: number, r = 7) {
  disc(g, x, y, r, INK[s])
  if (s) R(g, x - 1, y - 1, 3, 3, INK[s])
}

function icon(g: Ctx, x: number, y: number, s: number, k = 14) {
  P(g, x, y, k, k, INK[s])
  text(g, s ? '?' : '', x + k / 2, y + k / 2 + 4, INK[s], 'c')
}

function bugAt(g: Ctx, x: number, y: number, k: number, ang = -Math.PI / 2) {
  const head = ((Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings, [spr] = fly(head, 0), w = spr.width * k
  g.imageSmoothingEnabled = false
  g.drawImage(spr, Math.round(x - w / 2), Math.round(y - w / 2), w, w)
}

function chrome(g: Ctx, bg = BG, ink = EVO) {
  R(g, 0, 0, W, H, bg)
  text(g, 'Evolution', 12, 18, ink, undefined, undefined, 2)
  text(g, '1,250 EP', W - 12, 16, ink, 'r')
  next(g)
}

function next(g: Ctx) {
  P(g, W - 86, H - 26, 74, 18, UI.border)
  text(g, 'Continue', W - 49, H - 13, UI.text, 'c')
}

const price = (g: Ctx, x: number, y: number, s: number, n = '100 EP') => (P(g, x, y, 54, 15, INK[s]), text(g, s > 1 ? 'Owned' : n, x + 27, y + 11, INK[s] === OFF ? UI.dim : INK[s], 'c'))
const st = (i: number) => i % 5 === 0 ? 2 : i % 3 === 0 ? 0 : 1

const LAYOUTS: [name: string, group: string, about: string, draw: (g: Ctx) => void][] = [
  ['Side tabs and rows', 'Standard', 'The Lair layout again: categories down the left, upgrade rows with a price button. Zero learning for the player.', g => {
    chrome(g)
    ;['Body', 'Wings', 'Senses', 'Swarm', 'Instinct'].forEach((n, i) => (P(g, 12, 40 + i * 26, 110, 22, i ? OFF : EVO), text(g, n, 67, 55 + i * 26, i ? UI.dim : EVO, 'c')))
    for (let i = 0; i < 7; i++) {
      const y = 40 + i * 38
      P(g, 134, y, 494, 34, i === 1 ? EVO : OFF)
      icon(g, 144, y + 10, st(i + 1))
      text(g, 'Upgrade name', 168, y + 15, UI.text)
      text(g, 'What it does, in one line', 168, y + 27, UI.dim)
      price(g, 564, y + 10, st(i + 1))
    }
  }],
  ['Card grid', 'Standard', 'Big cards in a grid, each with art, name, effect and price. Best when there are few, big upgrades.', g => {
    chrome(g)
    for (let i = 0; i < 8; i++) {
      const x = 22 + i % 4 * 152, y = 38 + (i / 4 | 0) * 142, s = st(i + 1)
      P(g, x, y, 140, 132, INK[s])
      P(g, x + 40, y + 10, 60, 48, INK[s], BG)
      text(g, '?', x + 70, y + 42, INK[s], 'c', undefined, 2)
      text(g, 'Upgrade name', x + 70, y + 76, s ? UI.text : UI.dim, 'c')
      text(g, 'One line effect', x + 70, y + 90, UI.dim, 'c')
      price(g, x + 43, y + 106, s)
    }
  }],
  ['Skill tree', 'Standard', 'The classic branching tree: buy a node to open the ones under it. Shows the whole road ahead at a glance.', g => {
    chrome(g)
    const lv = [[320], [200, 320, 440], [140, 230, 320, 410, 500], [110, 170, 230, 290, 350, 410, 470, 530]]
    lv.forEach((xs, j) => xs.forEach((x, i) => {
      const up = lv[j - 1], px = up?.[Math.min(up.length - 1, Math.floor(i * up.length / xs.length))]
      if (up) line(g, px!, 60 + (j - 1) * 72 + 8, x, 60 + j * 72 - 8, j < 2 ? OWN : OFF)
    }))
    lv.forEach((xs, j) => xs.forEach((x, i) => node(g, x, 60 + j * 72, j < 1 ? 2 : j < 2 ? (i ? 1 : 2) : j < 3 && i < 2 ? 1 : 0, 9)))
    P(g, 452, 96, 150, 58, EVO)
    text(g, 'Upgrade name', 460, 111, UI.text)
    text(g, 'What it does', 460, 124, UI.dim)
    text(g, '100 EP', 460, 143, EVO)
  }],
  ['Three paths', 'Standard', 'Three columns, three play styles, each a ladder to a big final upgrade. Easy to read, gives a build identity.', g => {
    chrome(g)
    ;['Hunter', 'Swarm', 'Survivor'].forEach((n, c) => {
      const x = 24 + c * 204
      P(g, x, 36, 188, 290, c === 1 ? EVO : OFF)
      text(g, n, x + 94, 52, c === 1 ? EVO : UI.text, 'c')
      for (let i = 0; i < 5; i++) {
        const y = 300 - i * 46, s = i < 2 - c % 2 ? 2 : i < 3 - c % 2 ? 1 : 0
        if (i) line(g, x + 94, y + 10, x + 94, y + 36, i <= 2 - c % 2 ? OWN : OFF)
        node(g, x + 94, y, s, i > 3 ? 12 : 8)
        text(g, i > 3 ? 'Final upgrade' : 'Upgrade', x + 112, y + 4, s ? UI.text : UI.dim)
      }
    })
  }],
  ['List and detail', 'Standard', 'Short list on the left, one big panel on the right with art, numbers before and after, and Buy. Room for long descriptions.', g => {
    chrome(g)
    for (let i = 0; i < 9; i++) (P(g, 12, 38 + i * 30, 200, 26, i === 2 ? EVO : OFF), icon(g, 18, 44 + i * 30, st(i)), text(g, 'Upgrade name', 40, 55 + i * 30, i === 2 ? EVO : st(i) ? UI.text : UI.dim))
    P(g, 224, 38, 404, 262, EVO)
    P(g, 240, 54, 100, 80, EVO, BG)
    text(g, '?', 290, 104, EVO, 'c', undefined, 2)
    text(g, 'Upgrade name', 356, 70, UI.text, undefined, undefined, 2)
    ;['A longer description of what this upgrade', 'changes, with room for two or three lines.'].forEach((l, i) => text(g, l, 356, 92 + i * 13, UI.dim))
    ;['Damage', 'Health', 'Speed'].forEach((n, i) => (text(g, n, 240, 166 + i * 18, UI.text), text(g, '10', 360, 166 + i * 18, UI.dim), text(g, '>', 390, 166 + i * 18, UI.dim), text(g, String(15 + i * 5), 410, 166 + i * 18, UI.accent)))
    P(g, 520, 270, 96, 20, EVO)
    text(g, 'Buy  100 EP', 568, 284, EVO, 'c')
  }],
  ['Wing', 'Theme', 'One huge Dragonfly wing; every cell between the veins is an upgrade. Bought cells light up, so the wing fills in as you evolve.', g => {
    chrome(g)
    for (let y = -70; y <= 70; y++) for (let x = -280; x <= 280; x++) {
      const u = (x + 280) / 560, half = 70 * Math.sin(Math.PI * u ** .6) * (.55 + .45 * u)
      if (Math.abs(y) > half) continue
      const cw = 34 - u * 10, cx = Math.floor((x + (Math.floor((y + 70) / 28) % 2) * cw / 2) / cw), cy = Math.floor((y + 70) / 28), edge = Math.abs(y) > half - 1.5 || (y + 70) % 28 < 1 || ((x + (cy % 2) * cw / 2) % cw + cw) % cw < 1, s = cx < -3 ? 2 : cx < 0 ? 1 : 0
      R(g, 320 + x, 180 + y, 1, 1, edge ? (s ? INK[s] : '#4c5a55') : s > 1 ? '#3a3220' : s ? '#33200c' : '#141c1a')
    }
    R(g, 20, 176, 22, 9, UI.text)
    P(g, 250, 268, 150, 44, EVO)
    text(g, 'Upgrade name', 258, 283, UI.text)
    text(g, '100 EP', 258, 300, EVO)
    line(g, 300, 268, 290, 200, EVO)
  }],
  ['Body map', 'Theme', 'The Dragonfly itself, big, seen from above. Upgrades hang off the body part they change: eyes, jaws, wings, heart, tail.', g => {
    chrome(g)
    bugAt(g, 320, 170, 6)
    ;[['Eyes', 120, 50, 315, 134], ['Jaws', 400, 50, 323, 128], ['Fore wings', 60, 130, 244, 168], ['Hind wings', 470, 130, 396, 178], ['Heart', 60, 220, 318, 162], ['Tail', 470, 250, 322, 262]].forEach(([n, x, y, tx, ty], i) => {
      line(g, +x + 55, +y + 20, +tx, +ty, i === 1 ? EVO : '#4c5a55')
      P(g, +x, +y, 110, 40, i === 1 ? EVO : OFF)
      text(g, n as string, +x + 8, +y + 14, i === 1 ? EVO : UI.text)
      for (let j = 0; j < 4; j++) node(g, +x + 14 + j * 18, +y + 28, j < (i + 1) % 3 ? 2 : j === (i + 1) % 3 ? 1 : 0, 5)
    })
  }],
  ['Bloodline', 'Theme', 'A family tree. Each Evolution adds a generation, and you pick one of three heirs to carry on. The chosen line glows down the middle.', g => {
    chrome(g)
    const pick = [1, 0, 2, 1]
    pick.forEach((p, j) => {
      const y = 62 + j * 68, px = 200 + (pick[j - 1] ?? 1) * 120
      text(g, 'Generation ' + (j + 1), 20, y + 4, j < 3 ? UI.dim : EVO)
      for (let i = 0; i < 3; i++) {
        const x = 200 + i * 120, s = j < 3 ? (i === p ? 2 : 0) : 1
        if (j) line(g, px, y - 68 + 12, x, y - 12, s > 1 || j === 3 ? (j === 3 ? EVO : OWN) : OFF)
        node(g, x, y, s, 11)
        text(g, 'Heir trait', x + 16, y + 4, s ? UI.text : UI.dim)
      }
    })
  }],
  ['Life cycle', 'Theme', 'A ring through the four stages of a Dragonfly life: egg, nymph, molt, adult. Each stage holds its own upgrades.', g => {
    chrome(g)
    for (let a = 0; a < 6.283; a += .008) R(g, 320 + Math.cos(a) * 150, 186 + Math.sin(a) * 110, 1, 1, a < 3.3 ? OWN : '#4c5a55')
    bugAt(g, 320, 186, 3)
    ;['Egg', 'Nymph', 'Molt', 'Adult'].forEach((n, i) => {
      const a = -Math.PI / 2 + i * Math.PI / 2, x = 320 + Math.cos(a) * 150, y = 186 + Math.sin(a) * 110
      node(g, x, y, i < 2 ? 2 : i < 3 ? 1 : 0, 13)
      text(g, n, x - Math.cos(a) * 44, y - Math.sin(a) * 28 + 4, i < 3 ? UI.text : UI.dim, 'c')
      for (let j = -1; j <= 1; j++) node(g, x + Math.cos(a + j * .6) * 32, y + Math.sin(a + j * .6) * 32, i < 2 ? (j < 1 ? 2 : 1) : 0, 6)
    })
  }],
  ['Compound eye', 'Theme', 'A honeycomb of cells like a Dragonfly eye. You start in the middle and buy outward; a cell opens its neighbors.', g => {
    chrome(g)
    for (let q = -4; q <= 4; q++) for (let r = -3; r <= 3; r++) {
      const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)), x = 320 + q * 40 + r * 20, y = 184 + r * 34, s = d < 2 ? 2 : d < 3 ? 1 : 0
      if (d > 4) continue
      for (let dy = -17; dy <= 17; dy++) {
        const hw = Math.round(18 - Math.max(0, Math.abs(dy) - 8) * 1.9)
        R(g, x - hw, y + dy, hw * 2 + 1, 1, INK[s])
        if (Math.abs(dy) < 16) R(g, x - hw + 1, y + dy, hw * 2 - 1, 1, s > 1 ? '#2c2618' : s ? '#26180a' : UI.panel)
      }
      text(g, s ? '?' : '', x, y + 4, INK[s], 'c')
    }
  }],
  ['Gene strand', 'Creative', 'A DNA helix across the screen. Each rung is a gene you can switch on; the strand scrolls on as you go deeper.', g => {
    chrome(g)
    for (let x = 20; x < 620; x++) for (const k of [1, -1]) R(g, x, 180 + k * Math.sin(x / 48) * 70, 1, 2, Math.cos(x / 48) * k > 0 ? '#7a8a84' : '#3a4642')
    for (let i = 0; i < 12; i++) {
      const x = 44 + i * 48, h = Math.sin(x / 48) * 70, s = i < 4 ? 2 : i < 6 ? 1 : 0
      line(g, x, 180 - h, x, 180 + h, INK[s])
      node(g, x, 180, s, 8)
      if (i % 2 === 0) text(g, 'Gene', x, 280 + (i % 4 ? 12 : 0), s ? UI.text : UI.dim, 'c')
    }
    text(g, '<', 10, 184, UI.dim)
    text(g, '>', 626, 184, UI.dim)
  }],
  ['Fossil layers', 'Creative', 'Layers of rock, the oldest ancestors deepest. You dig down: finishing a layer breaks through to the next, older and stronger one.', g => {
    chrome(g)
    ;['#6b5a3c', '#5a4a34', '#4a3c2c', '#3a3026', '#2a2420'].forEach((c, j) => {
      const y = 36 + j * 58
      R(g, 12, y, 616, 56, c)
      for (let i = 0; i < 40; i++) R(g, 12 + (i * 97 + j * 31) % 610, y + (i * 13) % 54, 2, 1, '#000', .25)
      text(g, 'Layer ' + (j + 1), 22, y + 16, j < 2 ? UI.text : UI.dim)
      if (j > 1) return text(g, j > 2 ? 'Buried' : 'Break through: 500 EP', 320, y + 32, j > 2 ? UI.dim : EVO, 'c')
      for (let i = 0; i < 6; i++) (icon(g, 110 + i * 84, y + 20, j ? (i < 2 ? 2 : 1) : 2, 22), text(g, 'Fossil', 138 + i * 84, y + 35, UI.text))
    })
  }],
  ['Specimen case', 'Creative', 'A collector\'s display case. Every upgrade is a pinned insect with a paper label; empty pins show what is still missing.', g => {
    chrome(g, '#2a1d12', OWN)
    P(g, 14, 34, 612, 292, '#7a5a34', '#e6dcc4')
    for (let i = 0; i < 15; i++) {
      const x = 44 + i % 5 * 118, y = 52 + (i / 5 | 0) * 90, s = [2, 2, 1, 2, 0, 2, 1, 1, 0, 1, 1, 0, 2, 1, 0][i]
      if (s > 1) (g.globalAlpha = 1, bugAt(g, x + 40, y + 26, 2))
      else for (let a = 0; a < 6.283; a += .2) R(g, x + 40 + Math.cos(a) * 16, y + 26 + Math.sin(a) * 16, 1, 1, '#9a8c70')
      R(g, x + 40, y + 4, 1, 6, '#55483a')
      R(g, x + 6, y + 56, 68, 14, '#f6efdc')
      text(g, s > 1 ? 'Trait name' : s ? '100 EP' : '???', x + 40, y + 67, s === 1 ? '#a04a00' : '#55483a', 'c')
    }
  }],
  ['Night sky', 'Creative', 'The night sky over the pond. Upgrades are stars; buying them draws constellations shaped like insects.', g => {
    chrome(g, '#070b14', '#c4d4ff')
    for (let i = 0; i < 160; i++) R(g, (i * 211) % 640, 30 + (i * 137) % 300, 1, 1, '#c4d4ff', .2 + (i % 5) * .12)
    const pts = [[320, 70], [320, 120], [320, 170], [320, 220], [320, 280], [240, 100], [170, 90], [400, 100], [470, 90], [250, 150], [190, 170], [390, 150], [450, 170]], link = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [1, 7], [7, 8], [2, 9], [9, 10], [2, 11], [11, 12]]
    link.forEach(([a, b]) => line(g, pts[a][0], pts[a][1], pts[b][0], pts[b][1], b < 6 ? OWN : '#2c3a5a'))
    pts.forEach(([x, y], i) => node(g, x, y, i < 6 ? 2 : i < 8 || i === 9 ? 1 : 0, i < 5 ? 7 : 5))
    text(g, 'The Dragonfly', 320, 316, '#c4d4ff', 'c')
    text(g, '<  2 of 6  >', 320, 330, UI.dim, 'c')
  }],
  ['Growing reed', 'Creative', 'A cattail that grows taller with every purchase. Each leaf is an upgrade; the screen scrolls up as the reed climbs.', g => {
    chrome(g)
    R(g, 0, 318, W, 42, '#1c3440')
    next(g)
    R(g, 319, 40, 3, 280, '#4f7a3a')
    R(g, 316, 30, 9, 30, '#6b4a2a')
    for (let i = 0; i < 7; i++) {
      const y = 292 - i * 38, k = i % 2 ? 1 : -1, s = i < 3 ? 2 : i < 4 ? 1 : 0
      for (let j = 0; j < 70; j++) R(g, 320 + k * j, y - j * .25 - Math.sin(j / 70 * 3.14) * 6, 1, 3 - j / 30, s ? '#5f9a44' : '#2c4030')
      P(g, k > 0 ? 400 : 120, y - 14, 120, 22, INK[s])
      text(g, s > 1 ? 'Upgrade name' : s ? 'Upgrade  100 EP' : '???', k > 0 ? 460 : 180, y + 1, s ? UI.text : UI.dim, 'c')
    }
  }],
  ['Radial web', 'More', 'The Dragonfly in the center and rings of upgrades around it, like the big web trees in action RPGs. Feels vast, costs readability.', g => {
    chrome(g)
    for (let r = 1; r <= 3; r++) for (let a = 0; a < 6.283; a += .01) R(g, 320 + Math.cos(a) * r * 60, 186 + Math.sin(a) * r * 45, 1, 1, '#26302c')
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.283
      for (let r = 1; r <= 3; r++) {
        if (r === 2 && i % 2 || r === 1 && i % 3) continue
        const x = 320 + Math.cos(a) * r * 60, y = 186 + Math.sin(a) * r * 45, s = r < 2 ? 2 : r < 3 && i < 6 ? 1 : 0
        line(g, 320 + Math.cos(a) * (r - 1) * 60, 186 + Math.sin(a) * (r - 1) * 45, x, y, s ? INK[s] : OFF)
        node(g, x, y, s, r < 2 ? 8 : 6)
      }
    }
    bugAt(g, 320, 186, 2)
  }],
  ['Timeline', 'More', 'A road through time, left to right. Each Evolution is a milestone with the upgrades it opened; you scroll back to see your history.', g => {
    chrome(g)
    R(g, 0, 184, W, 3, '#4c5a55')
    R(g, 0, 184, 330, 3, OWN)
    for (let i = 0; i < 5; i++) {
      const x = 70 + i * 126, up = i % 2 === 0, s = i < 2 ? 2 : i < 3 ? 1 : 0, y = up ? 62 : 206
      node(g, x, 185, s, 9)
      line(g, x, up ? 150 : 196, x, up ? 174 : 206, INK[s])
      P(g, x - 56, y, 112, 88, INK[s])
      text(g, 'Evolution ' + (i + 1), x, y + 14, s ? UI.text : UI.dim, 'c')
      for (let j = 0; j < 3; j++) (icon(g, x - 48, y + 22 + j * 21, s > 1 ? 2 : s ? (j ? 1 : 2) : 0), text(g, s ? 'Upgrade' : '???', x - 28, y + 33 + j * 21, s ? UI.text : UI.dim))
    }
  }],
  ['Pick one of three', 'More', 'No shop at all: each Evolution deals three big cards and you keep one, like your Molts but permanent. Your kept cards line up below.', g => {
    chrome(g)
    text(g, 'Choose one', 320, 50, UI.text, 'c')
    for (let i = 0; i < 3; i++) {
      const x = 92 + i * 160
      P(g, x, 62, 140, 180, i === 1 ? EVO : UI.border)
      P(g, x + 30, 76, 80, 64, i === 1 ? EVO : OFF, BG)
      text(g, '?', x + 70, 118, i === 1 ? EVO : UI.dim, 'c', undefined, 2)
      text(g, 'Big upgrade', x + 70, 162, UI.text, 'c')
      text(g, 'What it changes', x + 70, 178, UI.dim, 'c')
      text(g, 'for good', x + 70, 191, UI.dim, 'c')
    }
    P(g, 284, 252, 72, 16, OFF)
    text(g, 'Redraw 50 EP', 320, 264, UI.dim, 'c')
    text(g, 'Kept so far', 20, 300, UI.dim)
    for (let i = 0; i < 9; i++) icon(g, 100 + i * 22, 288, i < 5 ? 2 : 0, 16)
  }],
  ['Before and after', 'More', 'Half the screen is your Dragonfly and its numbers; pointing at an upgrade shows the change on it before you pay. Makes each buy feel big.', g => {
    chrome(g)
    P(g, 12, 36, 250, 290, OFF)
    bugAt(g, 137, 120, 5)
    ;['Damage', 'Health', 'Stamina', 'Speed'].forEach((n, i) => {
      const y = 222 + i * 24
      text(g, n, 24, y + 8, UI.text)
      R(g, 96, y, 150, 8, OFF)
      R(g, 96, y, 60 + i * 14, 8, UI.text)
      if (i < 2) R(g, 156 + i * 14, y, 26, 8, UI.accent)
    })
    for (let i = 0; i < 7; i++) {
      const y = 36 + i * 38
      P(g, 274, y, 354, 34, i === 2 ? EVO : OFF)
      icon(g, 284, y + 10, st(i))
      text(g, 'Upgrade name', 308, y + 15, UI.text)
      text(g, 'What it does, in one line', 308, y + 27, UI.dim)
      price(g, 564, y + 10, st(i))
    }
  }],
  ['Field notebook', 'More', 'A naturalist\'s notebook. Left page: a sketch of your Dragonfly with notes; right page: discoveries to study. Bookmarks are the categories.', g => {
    chrome(g, '#2a1d12', OWN)
    P(g, 20, 34, 300, 292, '#7a5a34', '#e6dcc4')
    P(g, 320, 34, 300, 292, '#7a5a34', '#e6dcc4')
    ;['#a04a00', '#4f7a3a', '#3a5a8a', '#7a3a6a'].forEach((c, i) => R(g, 620, 50 + i * 40, 12, 30, c))
    bugAt(g, 170, 150, 5)
    ;[['wings longer', 40, 70, 120, 120], ['jaws wider', 220, 80, 176, 96], ['tail heavier', 210, 250, 172, 216]].forEach(([n, x, y, tx, ty]) => (line(g, +x + 30, +y + 4, +tx, +ty, '#55483a'), text(g, n as string, +x, +y, '#55483a')))
    text(g, 'Generation 4', 170, 310, '#55483a', 'c')
    for (let i = 0; i < 7; i++) {
      const y = 60 + i * 36, s = st(i + 1)
      R(g, 338, y - 8, 10, 10, '#55483a')
      R(g, 339, y - 7, 8, 8, s > 1 ? '#a04a00' : '#e6dcc4')
      text(g, 'Discovery name', 356, y, '#2a1d12')
      text(g, s > 1 ? 'studied' : '100 EP', 600 - width(s > 1 ? 'studied' : '100 EP'), y, s > 1 ? '#55483a' : '#a04a00')
      R(g, 338, y + 12, 264, 1, '#b8ac90')
    }
  }],
]

let group = ''
LAYOUTS.forEach(([name, kind, about, draw], i) => {
  if (kind !== group) main.insertAdjacentHTML('beforeend', `<h3>${group = kind}</h3>`)
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2><b>${i + 1}</b>${name}</h2><p>${about}</p>`
  const c = sec.appendChild(mk(W, H))
  Object.assign(c.style, { width: W * 2 + 'px', height: H * 2 + 'px' })
  draw(ctx(c))
})
