import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import { own, save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { CLAMP } from '../../data/dragonfly/fight'
import { MIST } from '../../data/game/mist'
import TABS from '../../data/lair/list.json'
import { UI } from '../../data/look/palette'
import { ring } from '../../world/creatures/mist'
import type { Sim } from '../../world/hunt/sim'
import { badge } from '../parts/badge'
import { sweep } from '../parts/disc'
import { box } from '../parts/panel'
import { tiny } from '../text/tiny'
import { upgradeCard } from './card'

const NAMES = ['Clamp', 'Nectar Mist'], SIZE = 17, STEP = 21, ITEMS = NAMES.map(n => TABS.flatMap(t => t.items).find(i => i.name === n)!)

export function skills() {
  let sim: Sim | null = null, aim = false, hot = -1, mx = -1, my = -1, x0 = -99, y0 = 0
  const has = [() => own('clamp') > 0, () => own('mist') > 0 && !own('spray')]
  const cool = [() => clamp(Math.min(...sim!.crew.map(m => m.pinch)) / CLAMP.cool), () => Math.max(0, sim!.herd.mists - sim!.prey.now) / MIST.cool]
  const shown = () => sim ? NAMES.map((_, i) => i).filter(i => has[i]()) : []
  const at = (x: number, y: number) => y >= y0 && y < y0 + SIZE ? shown().find((_, j) => x >= x0 + j * STEP && x < x0 + j * STEP + SIZE) ?? -1 : -1
  const cast = (i: number) => {
    if (!shown().includes(i) || sim!.away) return
    if (!i) return void (sim!.chomp() ? (sound('crunch'), save.tips.includes('clamp') || (save.tips.push('clamp'), store())) : sound('tired'))
    if (cool[1]()) return void sound('tired')
    aim = !aim
    sound('tap')
  }
  const watch = (now: Sim) => void (now !== sim && ([sim, aim] = [now, false]))
  return {
    cast,
    watch,
    spot: () => [x0 + 8, y0 + 11],
    wide: () => shown().length && shown().length * STEP + SIZE + 12 - STEP,
    cancel() {
      const was = aim
      aim = false
      return was
    },
    hover(x: number, y: number) {
      const was = hot
      ;[mx, my, hot] = [x, y, at(x, y)]
      if (hot >= 0 && hot !== was) sound('tap')
      return hot >= 0
    },
    click(x: number, y: number, b: number) {
      const i = at(x, y)
      if (i >= 0) return cast(i), true
      if (!aim) return false
      aim = false
      if (b === 2) return true
      sim!.prey.fog(x, y)
      sim!.herd.mists = sim!.prey.now + MIST.cool
      sound('mist')
      return true
    },
    draw(g: Ctx, now: Sim, x: number, y: number) {
      watch(now)
      if (!has[1]()) aim = false
      ;[x0, y0] = [x + 6, y + 6]
      shown().forEach((i, j) => {
        const sx = x0 + j * STEP, part = cool[i]()
        box(g, sx, y0, SIZE, SIZE, i && aim ? UI.gold : hot === i ? UI.border : UI.line, UI.panel)
        g.globalAlpha = part ? .45 : 1
        badge(g, NAMES[i], sx + 2, y0 + 2)
        g.globalAlpha = 1
        if (part) sweep(g, sx + 8, y0 + 8, 7, 1, UI.text, 1 - part, false)
        tiny(g, String(i + 1), sx + 7, y0 + 21, part ? UI.dim : UI.text)
      })
    },
    over(g: Ctx) {
      if (aim) ring(g, mx, my, performance.now() / 1000, MIST.reach)
      else if (hot >= 0) upgradeCard(g, ITEMS[hot], false, x0 + shown().indexOf(hot) * STEP + 8, y0 - 6, undefined, true, '')
    },
  }
}
