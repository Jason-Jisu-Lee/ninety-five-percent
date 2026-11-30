import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import { text } from '../text/text'

const SAY = ["You've completed the demo version", 'Please wait for further updates in early 2027'], WAIT = .4, STAY = 7, EDGE = .25, FADE = .3, MID = 178, HALF = 31

export function ribbon() {
  let u = STAY, last = 0
  return {
    begin: () => void (u = -WAIT),
    draw(g: Ctx, paused: boolean) {
      const now = performance.now() / 1000
      if (u < STAY && !paused) u += Math.min(.05, now - last)
      last = now
      const k = clamp(Math.min(u, STAY - u) / EDGE), h = Math.round(HALF * k)
      if (!k || paused) return
      g.globalAlpha = .84
      g.fillStyle = UI.night
      g.fillRect(0, MID - h, W, h * 2)
      g.globalAlpha = 1
      g.fillStyle = UI.gold
      for (const y of [MID - h, MID + h - 1]) g.fillRect(0, y, W, 1)
      if (k < 1) return
      g.globalAlpha = clamp(Math.min(u - EDGE, STAY - EDGE - u) / FADE)
      text(g, SAY[0], W / 2, MID - 2, UI.gold, 'c', undefined, 2)
      text(g, SAY[1], W / 2, MID + 15, UI.text, 'c')
      g.globalAlpha = 1
    },
  }
}
