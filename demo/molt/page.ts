import { ctx } from '../../core/screen/canvas'
import { BLENDS } from './blends'
import { moment } from './moment'
import { SOUNDS } from './sounds'
import { NAMES, strip } from './strip'

const LOOP = 11, X0 = 120, Y0 = 60, lair = new Image(), audio = SOUNDS.map((_, i) => new Audio(`molt/${i + 1}.ogg`)), starts = BLENDS.map(() => performance.now())
lair.src = 'molt/lair.png'
let sel = 0, secs = 5

const play = (i: number) => {
  for (const a of audio) a.pause()
  audio[i].currentTime = 0
  audio[i].volume = .7
  audio[i].play().catch(() => {})
}

function pick(at: string, labels: string[], on: number, click: (i: number) => void) {
  const row = document.querySelector(at)!, keys = labels.map((html, i) => {
    const b = row.appendChild(document.createElement('button'))
    b.innerHTML = html
    b.onclick = () => {
      keys.forEach((k, j) => k.classList.toggle('on', j === i))
      click(i)
    }
    return b
  })
  keys[on].classList.add('on')
}

pick('.sounds', SOUNDS.map(([name, game, kit], i) => `<b>${i + 1}</b>${game} ${name.toLowerCase()}<small>${kit}</small>`), 0, i => play(sel = i))
pick('.secs', ['4 s', '5 s', '6 s'], 1, i => {
  secs = 4 + i
  starts.fill(performance.now())
})

const grid = document.querySelector('.grid')!
const pads = BLENDS.map(([name, say], i) => {
  const box = grid.appendChild(document.createElement('section')), c = document.createElement('canvas')
  box.innerHTML = `<h2><b>${i + 1}</b>${name}<span>${say}</span></h2>`
  box.appendChild(c)
  c.width = 400
  c.height = 225
  c.onclick = () => {
    starts[i] = performance.now()
    play(sel)
  }
  const g = ctx(c)
  g.imageSmoothingEnabled = false
  g.translate(-X0, -Y0)
  return g
})

const list = grid.appendChild(document.createElement('section'))
list.innerHTML = '<h2>Molts row in the Lair<span>name color for upgrades that play an animation</span></h2>'
NAMES.forEach(([hex, name, games], i) => {
  list.insertAdjacentHTML('beforeend', `<h3>${i ? `<b>${i}</b>` : ''}${name}<i style="color:${hex}">${hex}</i><span>${games}</span></h3>`)
  list.appendChild(strip(hex)).className = 'row'
})

const frame = () => {
  const now = performance.now()
  pads.forEach((g, i) => {
    if (lair.complete) g.drawImage(lair, 0, 0)
    moment(g, ((now - starts[i]) / 1000) % LOOP, secs, BLENDS[i][2])
  })
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
