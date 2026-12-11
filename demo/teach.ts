import { shake } from '../core/math/shake'
import { save } from '../core/save/save'
import { ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { W } from '../data/look/screen'
import { shop } from './teachBar'
import { hunt } from './teachHunt'
import { OPTIONS } from './teachOptions'

save.fx = 0
const g = ctx(document.querySelector('canvas')!), say = document.querySelector('span')!, cap = document.querySelector('kbd')!, at = (e: MouseEvent) => [e.offsetX * W / g.canvas.clientWidth, e.offsetY * W / g.canvas.clientWidth] as const
let pick = 0, s = hunt(), run = OPTIONS[0].make(s), r = 0, idle = 0, last = performance.now(), hit = -1e9
const tabs = OPTIONS.map((o, i) => {
  const b = document.querySelector('nav')!.appendChild(document.createElement('button'))
  b.innerHTML = `<b>${i + 1}</b>${o.name}`
  b.onclick = () => start(i)
  return b
})

function start(i: number) {
  ;[pick, s, r, idle] = [i, hunt(), 0, 0]
  run = OPTIONS[i].make(s)
  say.textContent = OPTIONS[i].say
  tabs.forEach((b, j) => b.classList.toggle('on', i === j))
}

function press() {
  hit = performance.now()
  run.press()
}

addEventListener('keydown', e => (e.code === 'Digit1' || e.code === 'Numpad1') && !e.repeat && press())
g.canvas.onmousemove = e => run.hover?.(...at(e))
g.canvas.onclick = e => run.click?.(...at(e))
start(0)
requestAnimationFrame(function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000), w = run.wait()
  last = now
  r += dt
  idle = w < Infinity ? idle + dt : 0
  if (idle >= w) idle = 0, press()
  run.step(r)
  s.step(dt, run.rate())
  s.draw(g)
  shop(g, s.part(), run.edge?.(r) ?? UI.line, shake(s.knock(), .24))
  run.draw(g, r)
  cap.classList.toggle('down', now - hit < 150)
  if (r >= OPTIONS[pick].len) start(pick)
  requestAnimationFrame(loop)
})
