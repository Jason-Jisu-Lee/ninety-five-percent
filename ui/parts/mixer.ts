import { mix, toggle } from '../../audio/player/music'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text } from '../text/text'
import { box } from './panel'

const ROWS = [['Music', 'vol'], ['Effects', 'fx']] as const, BAR = 44, PITCH = 13, STEP = 8, DOTS = 10
let drag = -1, start = 0
addEventListener('pointerup', () => drag = -1)
addEventListener('pointermove', e => void (e.buttons || (drag = -1)), true)
addEventListener('blur', () => drag = -1)

const level = (x: number, left: number) => Math.max(1, Math.min(DOTS, Math.floor((x - left - BAR) / STEP) + 1))

export const mixer = {
  w: BAR + 80, h: PITCH * 2 + 9,
  held: () => drag >= 0,
  on: (x: number, y: number, left: number, top: number) => drag >= 0 || x >= left - 2 && x < left + mixer.w && y >= top - 2 && y < top + mixer.h + 2,
  click(x: number, y: number, left: number, top: number) {
    const row = Math.floor((y - top + 2) / PITCH)
    if (!mixer.on(x, y, left, top)) return false
    if (ROWS[row] && x >= left + BAR && x < left + BAR + DOTS * STEP) {
      const key = ROWS[row][1], v = level(x, left)
      ;[drag, start] = [row, v]
      mix(key, v === 1 && save[key] === 1 && !save.mute ? 0 : v)
    } else if (row === 2) toggle()
    return true
  },
  slide(x: number, left: number) {
    const v = level(x, left)
    if (drag < 0 || v === start) return
    start = 0
    if (v !== save[ROWS[drag][1]]) mix(ROWS[drag][1], v)
  },
  draw(g: Ctx, left: number, top: number) {
    ROWS.forEach(([label, key], i) => {
      text(g, label, left, top + i * PITCH + 8, UI.text)
      for (let j = 0; j < DOTS; j++) box(g, left + BAR + j * STEP, top + i * PITCH, 6, 9, !save.mute && j < save[key] ? UI.accent : UI.dim, !save.mute && j < save[key] ? UI.accent : UI.panel)
    })
    box(g, left, top + PITCH * 2, 9, 9, UI.border, save.mute ? UI.accent : UI.panel)
    text(g, 'Mute all', left + 14, top + PITCH * 2 + 8, UI.text)
  },
}
