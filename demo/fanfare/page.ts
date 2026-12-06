import { ctx, type Ctx } from '../../core/screen/canvas'
import { H, W } from '../../data/look/screen'
import { ability } from './ability'
import { banner } from './banner'
import { card } from './card'
import { item } from './item'

const LOOP = 7, BOXES: [(g: Ctx, t: number) => void, string, string][] = [
  [banner, 'Banner across the middle', 'Elden Ring, Dark Souls'],
  [item, 'Icon held up, text box below', 'Zelda'],
  [ability, 'Ability screen', 'Hollow Knight'],
  [card, 'Card slides in with a flash', 'Hades'],
]
const SOUNDS = [
  ['Item fanfare', 'Zelda', 'Trumpets, horns, trombones, tuba, string tremolo, timpani roll, cymbal roll and crash'],
  ['Victory swell', 'Dark Souls', 'Cymbal and timpani roll swell into bass drum, tam-tam, low brass, horns and choir'],
  ['Brass and choir hit', 'Elden Ring', 'Taiko, bass drum, timpani, trombones, tuba, horns, choir, strings, tubular bell'],
  ['Victory brass', 'Final Fantasy', 'Trumpet triplets, horns, trombones, tuba, string tremolo, timpani, cymbals'],
  ['Bell and strings', 'Hollow Knight', 'Tubular bell, soft timpani, low strings, violas, violins'],
]

const lair = new Image(), audio = SOUNDS.map((_, i) => new Audio(`fanfare/${i + 1}.ogg`)), starts = BOXES.map(() => performance.now())
lair.src = 'fanfare/lair.png'
let sel = 0

const play = (i: number) => {
  for (const a of audio) a.pause()
  audio[i].currentTime = 0
  audio[i].volume = .7
  audio[i].play().catch(() => {})
}

const row = document.querySelector('.sounds')!, grid = document.querySelector('.grid')!
const keys = SOUNDS.map(([name, game, kit], i) => {
  const b = row.appendChild(document.createElement('button'))
  b.innerHTML = `<b>${i + 1}</b>${game} ${name.toLowerCase()}<small>${kit}</small>`
  b.onclick = () => {
    sel = i
    keys.forEach((k, j) => k.classList.toggle('on', j === i))
    play(i)
  }
  return b
})
keys[0].classList.add('on')

const pads = BOXES.map(([, what, game], i) => {
  const box = grid.appendChild(document.createElement('section')), c = document.createElement('canvas')
  box.innerHTML = `<h2><b>${i + 1}</b>${what}<span>${game}</span></h2>`
  box.appendChild(c)
  c.width = W
  c.height = H
  c.onclick = () => {
    starts[i] = performance.now()
    play(sel)
  }
  return ctx(c)
})

const frame = () => {
  const now = performance.now()
  pads.forEach((g, i) => {
    g.imageSmoothingEnabled = false
    if (lair.complete) g.drawImage(lair, 0, 0)
    BOXES[i][0](g, ((now - starts[i]) / 1000) % LOOP)
  })
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
