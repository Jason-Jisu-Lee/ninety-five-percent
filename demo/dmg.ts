import { save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { cast, PREY } from '../data/enemies/enemies'
import { UI } from '../data/look/palette'
import { pair } from '../ui/text/pair'
import { text, width } from '../ui/text/text'
import { drawPrey } from '../world/creatures/draw'
import type { Prey } from '../world/creatures/prey'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place, where } from '../world/place/place'

const BW = 176, BH = 112, S = 3, MID = 60, FX = 70, GAP = .8, START = .5, LOOP = 5
const TINY: Record<string, string[]> = {
  0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'],
  4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '001', '010', '010'],
  8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'], '+': ['000', '010', '111', '010', '000'], '(': ['01', '10', '10', '10', '01'], ')': ['10', '01', '01', '01', '10'],
}
const BITES: { total: string; math: string; special: boolean; now: [string, string] | string; gold?: boolean }[] = [
  { total: '2', math: '1+1', special: true, now: '2', gold: true },
  { total: '2', math: '1+1', special: true, now: ['1', '+1'] },
  { total: '2', math: '1+1', special: false, now: '2' },
  { total: '3', math: '1+2', special: true, now: ['2', '+1'] },
  { total: '3', math: '1+2', special: false, now: '3' },
]

const tinyWidth = (s: string) => [...s].reduce((w, ch) => w + TINY[ch][0].length + 1, -1)
function tiny(g: Ctx, s: string, x: number, top: number) {
  for (const [col, d] of [[UI.panel, 1], [UI.gold, 0]] as const) {
    let at = x
    for (const ch of s) {
      TINY[ch].forEach((row, j) => [...row].forEach((c, i) => {
        if (c !== '1') return
        g.fillStyle = col
        if (d) g.fillRect(at + i - 1, top + j - 1, 3, 3)
        else g.fillRect(at + i, top + j, 1, 1)
      }))
      at += TINY[ch][0].length + 1
    }
  }
}

const beside = (g: Ctx, b: typeof BITES[number], x: number, y: number) => {
  const w = width(b.total) + 2 + tinyWidth('(' + b.math + ')'), left = Math.round(x - w / 2)
  text(g, b.total, left, y, UI.text, undefined, UI.panel)
  tiny(g, '(' + b.math + ')', left + width(b.total) + 2, y - 5)
}
const LOOKS: [string, string, (g: Ctx, b: typeof BITES[number], x: number, y: number) => void][] = [
  ['Now', 'White unless special. Dart is gold, Wing Clip steps show the step in gold.', (g, b, x, y) => typeof b.now === 'string' ? text(g, b.now, x, y, b.gold ? UI.gold : UI.text, 'c', UI.panel) : pair(g, b.now[0], b.now[1], x, y)],
  ['Total white, math on every bite', 'The damage dealt is always white. Small gold math sits beside it whenever a bonus is in it.', beside],
  ['Total white, math only when special', 'The same, but the math shows only on a Dart bite and the Wing Clip steps. Other bites show just the white total.', (g, b, x, y) => b.special ? beside(g, b, x, y) : text(g, b.total, x, y, UI.text, 'c', UI.panel)],
  ['Total white, math under it', 'The damage dealt is always white, with the small gold math centered under it.', (g, b, x, y) => {
    text(g, b.total, x, y, UI.text, 'c', UI.panel)
    tiny(g, b.math, Math.round(x - tinyWidth(b.math) / 2), y + 3)
  }],
]

const main = document.querySelector('main')!, kind = cast(where.stage).find(k => PREY[k].zone !== 'swarm')!, k = PREY[kind], mouth = DF.mouth * DF.scale + k.len / 2
const figures = LOOKS.map(([name, about, draw], i) => {
  const part = main.appendChild(document.createElement('section')), head = part.appendChild(document.createElement('h2')), no = head.appendChild(document.createElement('b'))
  no.textContent = String(i + 1)
  head.append(name)
  part.appendChild(document.createElement('p')).textContent = about
  return { draw, g: ctx(mk(BW, BH)), out: ctx(part.appendChild(mk(BW * S, BH * S))) }
})

function frame(now: number) {
  const t = now / 1000 % LOOP, n = DF.flapFrames, [fly, shade] = wear(save.color)(DF.headings / 4, Math.floor(now / 1000 * FLY.beat * n * 1.3) % n, 1 + +(now / 1000 * 3 % 1 > .5)), half = fly.width >> 1
  const foe = { kind, x: FX + mouth, y: MID + FLY.height * .7, h: FLY.height, ang: 0, hp: k.hp, wings: true, flash: 0, seed: .3 } as Prey
  for (const { draw, g, out } of figures) {
    g.drawImage(place().art, 640 / 2 - BW / 2, 360 / 2 - BH / 2, BW, BH, 0, 0, BW, BH)
    drawPrey(g, foe, t, true)
    g.drawImage(shade, Math.round(FX + FLY.height * .45) - half, Math.round(MID + FLY.height * .7) - half)
    drawPrey(g, foe, t)
    g.drawImage(fly, FX - half, MID - half)
    BITES.forEach((b, i) => {
      const s = t - START - i * GAP
      if (s >= 0 && s < .7) draw(g, b, Math.round(foe.x), Math.round(MID - 12 - s * 22))
    })
    out.imageSmoothingEnabled = false
    out.drawImage(g.canvas, 0, 0, BW * S, BH * S)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
