import { reshuffle } from '../../audio/player/music'
import { picks } from '../../core/save/migrate'
import { shed } from '../../core/save/molt'
import { claim, own, save, store } from '../../core/save/save'
import { W } from '../../data/look/screen'
import { migratePick } from '../../ui/migrate/pick'
import { hunt } from '../hunt/hunt'
import { rotate, settle } from '../place/place'
import { G } from './state'

const DOOR = 10

export const run = { sim: hunt(), rate: 1, paused: false }
export const roam = migratePick(() => run.sim.crew.forEach(m => m.fly.x = DOOR))

function arrive() {
  if (own('roam')) roam.open()
  run.sim.crew.forEach((m, i) => Object.assign(m.fly, { x: roam.shown() ? -W : DOOR, ang: 0, y: run.sim.fly.y + 22 * i * (i % 2 ? 1 : -1) }))
}

export const resume = () => void (own('roam') && !save.lap && !picks.length && arrive())

export function restart(edge = false, keep = false, crew = own('mates') + 1) {
  if (!keep) Object.assign(save, { got: own('wild'), haul: 0, lap: 0, tally: {}, runs: save.runs + +edge }), settle(), shed(), picks.length = 0
  if (edge && !keep) reshuffle()
  rotate()
  run.sim = hunt()
  for (let i = 1; i < crew; i++) Object.assign(hunt(run.sim).fly, { x: run.sim.fly.x + 18 * i, y: run.sim.fly.y + 22 * (i % 2 ? 1 : -1) })
  claim()
  Object.assign(G, { cast: -1, hale: run.sim.health, bird: -99 })
  if (edge) arrive()
  store()
}

export function onward() {
  const alive = run.sim.crew.map(({ health, stamina }) => ({ health, stamina })), { kills, eggs, mists } = run.sim.herd
  settle()
  restart(true, true, alive.length)
  run.sim.crew.forEach((m, i) => Object.assign(m, alive[i]))
  Object.assign(run.sim.herd, { kills, eggs, mists })
}
