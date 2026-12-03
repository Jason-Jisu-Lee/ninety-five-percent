import { marsh } from '../world/place/marsh'
import { build, PLANS } from './maps'

const main = document.querySelector('main')!

function show(title: string, about: string, art: HTMLCanvasElement) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  const c = sec.appendChild(document.createElement('canvas'))
  Object.assign(c, { width: art.width, height: art.height })
  c.getContext('2d')!.drawImage(art, 0, 0)
}

PLANS.forEach((p, i) => {
  const { place, ground } = build(p)
  show(`<b>${i + 1}</b>${p.name}`, `${p.about}. Ground: ${ground}% of the screen`, place.art)
})
show('Now in the game', 'For comparison', marsh(5).art)
