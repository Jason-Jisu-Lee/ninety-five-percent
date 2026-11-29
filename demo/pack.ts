import { grow, save } from '../core/save/save'
import { ctx, mk } from '../core/screen/canvas'
import { PREY } from '../data/enemies/enemies'
import { HOME } from '../data/game/map'
import { H, W } from '../data/look/screen'
import { render } from '../world/game/render'
import { hunt } from '../world/hunt/hunt'

Object.assign(save, { quest: 30, fed: true, started: true, got: 6, levels: { 'Sharp Jaws': 6, Dart: 1, 'Auto Target': 1, 'Auto Dart': 1, 'Pack Hunt': 1 } })
grow()

const GW = 136, GH = 104, ZOOM = 3, KIND = 'junebeetle'
const views = [2, 3, 4].map(n => {
  const lead = hunt(), fig = document.createElement('figure'), show = mk(GW * ZOOM, GH * ZOOM), s = ctx(show), full = mk(W, H)
  for (let i = 1; i < n; i++) hunt(lead)
  fig.append(Object.assign(document.createElement('figcaption'), { textContent: `${n} dragonflies` }), show)
  document.querySelector('main')!.append(fig)
  s.imageSmoothingEnabled = false
  return { lead, s, full, prey: lead.prey.list.find(p => p.kind === KIND) ?? lead.prey.list[0] }
})

let last = performance.now() / 1000, clock = 0
function frame() {
  const now = performance.now() / 1000, dt = Math.min(.05, now - last)
  last = now
  clock += dt
  for (const { lead, s, full, prey } of views) {
    Object.assign(lead.fly, { x: HOME.x - 14, y: HOME.y, ang: 0 })
    prey.hp = PREY[prey.kind].hp
    lead.crew.forEach((m, i) => Object.assign(m, { held: prey, mark: null, rest: null, stamina: 100, hold: 0, took: i }))
    lead.step(dt, clock)
    lead.crew.forEach(m => m.held ??= prey)
    render(ctx(full), lead, clock, true, null, null, false, -1, false, false)
    s.drawImage(full, HOME.x - GW / 2, HOME.y - 14 - GH / 2, GW, GH, 0, 0, GW * ZOOM, GH * ZOOM)
  }
  requestAnimationFrame(frame)
}
frame()
