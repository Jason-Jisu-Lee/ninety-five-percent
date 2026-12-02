import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import { text } from '../text/text'

const SAY = ["You've completed the demo version", 'Please wait for further updates in early 2027'], WAIT = .4, STAY = 7, EDGE = .25, FADE = .3, MID = 178, HALF = 31

export function ribbon(say = SAY, ink = UI.gold, stay = STAY, wait = WAIT) {
  let u = stay, last = 0
  return {
    begin: () => void (u = -wait),
    draw(g: Ctx, paused: boolean) {
      const now = performance.now() / 1000
      if (u < stay && !paused) u += Math.min(.05, now - last)
      last = now
      const k = clamp(Math.min(u, stay - u) / EDGE), h = Math.round(HALF * k)
      if (!k || paused) return
      g.globalAlpha = .84
      g.fillStyle = UI.night
      g.fillRect(0, MID - h, W, h * 2)
      g.globalAlpha = 1
      g.fillStyle = ink
      for (const y of [MID - h, MID + h - 1]) g.fillRect(0, y, W, 1)
      if (k < 1) return
      g.globalAlpha = clamp(Math.min(u - EDGE, stay - EDGE - u) / FADE)
      text(g, say[0], W / 2, MID - 2, ink, 'c', undefined, 2)
      text(g, say[1], W / 2, MID + 15, UI.text, 'c')
      g.globalAlpha = 1
    },
  }
}
