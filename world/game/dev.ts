import { morph, shed } from '../../core/save/molt'
import { adopt, own, save, strain } from '../../core/save/save'
import { view } from '../../core/screen/display'
import type { Tool } from '../../ui/dev/console'
import { skip } from '../../ui/quest/quest'
import { PLACES } from '../../data/game/map'
import { QUESTS } from '../../data/game/quests'
import { UI } from '../../data/look/palette'
import { settle, where } from '../place/place'
import { lair } from './notices'
import { restart, run } from './run'

const SLOT = 'raising-a-dragonfly-objectives', SKIP = [2, 3, 5, 6, 8, 10, 12, 13, 15], said = { word: '', until: 0 }
const book: Record<number, Record<string, any>> = import.meta.env.DEV ? JSON.parse(localStorage.getItem(SLOT) ?? Object.entries(localStorage).find(([k]) => k.endsWith('-objectives'))?.[1] ?? '{}') : {}
let pick = -1

function load() {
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
}

const slots: Tool[] = QUESTS.map((_, i) => i).filter(i => !SKIP.includes(i + 1)).map(i => [() => 'Obj ' + (i + 1), () => {
  pick = i
  if (book[i]) load()
}, () => i === pick ? UI.accent : book[i] ? UI.text : UI.dim])
const say = (word: string) => Object.assign(said, { word, until: performance.now() + 900 })
const label = (name: string, words: string[]) => () => performance.now() < said.until && words.includes(said.word) ? said.word : name

export const tools: (Tool | null)[] = import.meta.env.DEV ? [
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
  [label('Save', ['Saved', 'No obj']), () => {
    if (pick < 0) return void say('No obj')
    book[pick] = JSON.parse(JSON.stringify({ ...save, morph, strain }))
    localStorage.setItem(SLOT, JSON.stringify(book))
    say('Saved')
  }],
  [label('Load', ['Loaded', 'Empty']), load],
  [() => 'Play test', () => {
    const n = tools.indexOf(slots[0])
    n < 0 ? tools.push(null, null, null, ...slots) : tools.splice(n - 3)
  }, () => tools.includes(slots[0]) ? UI.accent : UI.text],
] : []

if (import.meta.env.DEV) Object.assign(globalThis, { peek: () => run.sim })
