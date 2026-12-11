import { hold, SH, SW } from './hold'
import { LOOKS } from './looks'

const CALM = 8, grid = document.querySelector('main')!, scenes = LOOKS.map((look, i) => {
  const sec = grid.appendChild(document.createElement('section')), h = hold(look, i * .5)
  sec.innerHTML = `<h2><b>${i + 1}</b>${look.name}</h2>`
  Object.assign(sec.appendChild(h.canvas).style, { width: SW * 3 + 'px', height: SH * 3 + 'px' })
  return h
})
let last = performance.now(), calm = 0

addEventListener('keydown', e => {
  if (e.code !== 'KeyD' || e.repeat) return
  calm = CALM
  scenes.forEach(s => s.press())
})
requestAnimationFrame(function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000)
  calm -= dt
  scenes.forEach(s => s.frame(dt, calm <= 0))
  last = now
  requestAnimationFrame(loop)
})
