import { ctx } from '../../core/screen/canvas'
import { BLENDS } from './blends'
import { DONE, END, moment } from './moment'
import { SOUNDS } from './sounds'

const lair = new Image(), audio = SOUNDS.map((_, i) => new Audio(`molt/${i + 1}.ogg`)), runs = BLENDS.map(() => ({ at: performance.now(), shut: Infinity }))
lair.src = 'molt/lair.png'
let sel = 0, cur = audio[0], owner = -1, fade = 0

const play = (who: number) => {
  for (const a of audio) a.pause()
  cur = audio[sel]
  cur.currentTime = 0
  cur.volume = .7
  cur.play().catch(() => {})
  owner = who
  fade = 0
}

const keys = SOUNDS.map(([name, game, kit], i) => {
  const b = document.querySelector('.sounds')!.appendChild(document.createElement('button'))
  b.innerHTML = `<b>${i + 1}</b>${game} ${name.toLowerCase()}<small>${kit}</small>`
  b.onclick = () => {
    sel = i
    keys.forEach((k, j) => k.classList.toggle('on', j === i))
    play(-1)
  }
  return b
})
keys[0].classList.add('on')

const grid = document.querySelector('.grid')!
const pads = BLENDS.map(([name, say], i) => {
  const box = grid.appendChild(document.createElement('section')), c = document.createElement('canvas'), run = runs[i]
  box.innerHTML = `<div class="bar"><h2><b>${i + 1}</b>${name}<span>${say}</span></h2><button>Replay</button></div>`
  box.appendChild(c)
  c.width = 640
  c.height = 360
  box.querySelector('button')!.onclick = () => {
    run.at = performance.now()
    run.shut = Infinity
    play(i)
  }
  c.onclick = () => {
    const t = (performance.now() - run.at) / 1000
    if (t < END || t >= DONE || run.shut < t) return
    run.shut = t
    if (owner === i) fade = performance.now()
  }
  const g = ctx(c)
  g.imageSmoothingEnabled = false
  return g
})

const frame = (now: number) => {
  pads.forEach((g, i) => {
    const run = runs[i], t = (now - run.at) / 1000, open = t >= END && t < DONE && run.shut > t ? 'pointer' : 'default'
    if (lair.complete) g.drawImage(lair, 0, 0)
    moment(g, t, run.shut, BLENDS[i][2])
    if (g.canvas.style.cursor !== open) g.canvas.style.cursor = open
  })
  if (fade) {
    cur.volume = .7 * Math.max(0, 1 - (now - fade) / 500)
    if (!cur.volume) {
      cur.pause()
      fade = 0
    }
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
