import { morph, shed } from '../../core/save/molt'
import { adopt, own, save, strain } from '../../core/save/save'
import { view } from '../../core/screen/display'
import type { Tool } from '../../ui/dev/console'
import { skip } from '../../ui/quest/quest'
import { PLACES } from '../../data/game/map'
import { settle, where } from '../place/place'
import { lair } from './notices'
import { restart, run } from './run'

const SLOT = 'ninety-five-percent-dev', said = { word: '', until: 0 }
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
    localStorage.setItem(SLOT, JSON.stringify({ ...save, morph, strain }))
    say('Saved')
  }],
  [label('Load', ['Loaded', 'Empty']), () => {
    const { got = 0, morph: grown, strain: adds, ...kept } = JSON.parse(localStorage.getItem(SLOT) ?? '{}')
    if (!kept.started) return void say('Empty')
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
] : []

if (import.meta.env.DEV) Object.assign(globalThis, { peek: () => run.sim })
