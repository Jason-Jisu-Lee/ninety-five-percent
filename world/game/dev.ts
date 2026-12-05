import { morph, shed } from '../../core/save/molt'
import { adopt, own, save, strain } from '../../core/save/save'
import { view } from '../../core/screen/display'
import type { Tool } from '../../ui/dev/console'
import { skip } from '../../ui/quest/quest'
import { PLACES } from '../../data/game/map'
import { settle, where } from '../place/place'
import { lair } from './notices'
import { restart, run } from './run'

const SLOT = 'ninety-five-percent-objectives', said = { word: '', until: 0 }
const book: Record<number, Record<string, any>> = import.meta.env.DEV ? JSON.parse(localStorage.getItem(SLOT) ?? '{}') : {}
let pick = +(Object.keys(book)[0] ?? -1)
const say = (word: string) => Object.assign(said, { word, until: performance.now() + 900 })
const label = (name: string, words: string[]) => () => performance.now() < said.until && words.includes(said.word) ? said.word : name

export const tools: Tool[] = import.meta.env.DEV ? [
  [() => 'x' + run.rate, () => {
    run.rate = run.rate % 8 * 2 || 1
  }],
  [() => '+500', () => {
    save.blood += 500
  }],
  [() => '+50k', () => {
    save.blood += 50000
  }],
  [() => '+5k EP', () => {
    save.points += 5000
  }],
  [() => 'Refill', () => Object.assign(run.sim, { stamina: 100, health: own('health') })],
  [() => 'Shop', () => lair.open(0)],
  [() => 'Evo', () => lair.open(1)],
  [() => 'Die', () => run.sim.die()],
  [() => PLACES[where.stage - 1], () => {
    where.stage = where.stage % PLACES.length + 1
    restart(false, true)
  }],
  [view.name, view.next],
  [label('Save', ['Saved']), () => {
    book[pick = save.quest] = JSON.parse(JSON.stringify({ ...save, morph, strain }))
    localStorage.setItem(SLOT, JSON.stringify(book))
    say('Saved')
  }],
  [label('Load', ['Loaded', 'Empty']), () => {
    if (!book[pick]) return void say('Empty')
    const { got = 0, morph: grown, strain: adds, ...kept } = structuredClone(book[pick])
    shed()
    Object.assign(morph, grown)
    Object.assign(strain, adds)
    adopt(kept)
    skip()
    save.got = got
    settle()
    restart(false, true)
    say('Loaded')
  }],
  [() => pick < 0 ? 'Obj -' : 'Obj ' + (pick + 1), () => {
    const all = Object.keys(book).map(Number)
    pick = all[(all.indexOf(pick) + 1) % all.length] ?? -1
  }],
] : []

if (import.meta.env.DEV) Object.assign(globalThis, { peek: () => run.sim })
