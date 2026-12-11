import { hold, SH, SW } from './hold'
import { LOOKS } from './looks'

const CALM = 8, KEYS = ['Digit1', 'Numpad1'], NAMES = ['Silent', 'Crunch', 'Snap', 'Chomp', 'Squelch', 'Double', 'Tear']
const sounds = NAMES.slice(1).map((_, i) => Object.assign(new Audio(`./chomp${i + 1}.wav`), { volume: .6 }))
const play = (a = sounds[pick - 1]) => a && (a.currentTime = 0, a.play().catch(() => {}))
const choose = (i: number) => buttons.forEach((b, j) => b.classList.toggle('on', j === (pick = i)))
const buttons = NAMES.map((name, i) => {
  const b = document.querySelector('nav')!.appendChild(document.createElement('button'))
  b.textContent = `${i} ${name}`
  b.onclick = () => (choose(i), play())
  return b
})
const grid = document.querySelector('main')!, scenes = LOOKS.map((look, i) => {
  const sec = grid.appendChild(document.createElement('section')), h = hold(look, i * .5, () => sec.matches(':hover') && play())
  sec.innerHTML = `<h2><b>${i + 1}</b>${look.name}</h2>`
  Object.assign(sec.appendChild(h.canvas).style, { width: SW * 3 + 'px', height: SH * 3 + 'px' })
  return h
})
let last = performance.now(), calm = 0, pick = 1
choose(1)

addEventListener('keydown', e => {
  if (!KEYS.includes(e.code) || e.repeat) return
  calm = CALM
  if (scenes.map(s => s.press()).includes(true)) play()
})
requestAnimationFrame(function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000)
  calm -= dt
  scenes.forEach(s => s.frame(dt, calm <= 0))
  last = now
  requestAnimationFrame(loop)
})
