import { mood } from '../../audio/player/music'
import { sound } from '../../audio/player/sound'
import { molt } from '../../core/save/molt'
import { afford, fall, progress, save, wipe } from '../../core/save/save'
import { barred, lacks, unlock } from '../../core/save/wild'
import { PREY } from '../../data/enemies/enemies'
import { RECALL } from '../../data/game/map'
import { WILD } from '../../data/shop/wild'
import { front } from '../../ui/front/front'
import { intro } from '../../ui/front/intro'
import { hud } from '../../ui/hud/hud'
import { settings } from '../../ui/settings/settings'
import { tough } from '../hunt/tough'
import { where } from '../place/place'
import { tools } from './dev'
import { ask, card, evos, genes, herald, self } from './notices'
import { restart, run } from './run'
import { G } from './state'

const enter = () => {
  G.fade = 0
  save.started = true
}
const begin = () => {
  enter()
  mood(true)
}
export const story = intro(() => {
  enter()
  G.start = 0
}, () => mood(true))
export const title = front(() => {
  if (save.started) herald(begin, true)
  else story.begin()
}, () => opts.open(false))
const leave = () => {
  fall(false)
  restart()
  G.fade = 1
  run.paused = false
  mood(false)
}
export const opts = settings(leave, () => {
  wipe()
  restart()
  G.fade = 1
  run.paused = false
})
export const layers = [ask, evos, genes, card, self, opts], top = () => layers.find(l => l.shown())
export const halt = () => layers.some(l => l !== card && l !== self && l.shown() && !(l === evos && evos.viewing()))
const flee = () => run.sim.away || (sound('feast'), progress('feast'), run.sim.flock())
const FIRST = 'This will reset the run. Continue?'
export const depart = () => save.fed ? flee() : ask.open([FIRST], [["Let's go!", flee], ["I'll stay a bit longer", () => {}]])
export const ui = hud(() => {
  run.paused = !run.paused
}, () => opts.open(true), () => void (run.sim.away || (G.cast = 0)), () => void (G.cast = -1), () => {
  const w = WILD[save.got]
  const kind = w?.kind
  if (barred(w)) return void sound('tired')
  if (lacks(w) && afford(w?.cost)) return void (sound('tired'), ui.balk())
  if (run.sim.away || !kind || !afford(w.cost) || !PREY[kind].power && !tough(kind)) return grow()
  const hard = () => tough(kind) ? ask.open(['This prey may be too tough for your dragonfly right now.', 'Try growing stronger in the Lair first.'], [['Unlock anyway', grow], ['Cancel', () => {}]]) : grow()
  ui.close()
  PREY[kind].power ? ask.open(['This prey attacks. Continue?'], [['Continue', hard], ['Cancel', () => {}]]) : hard()
}, () => void (run.sim.away || molt() && (sound('buy'), progress('molt'), save.molted || (save.molted = true, ask.open(['Molts', '', 'Fill the molt bar to choose 1 of 3 body changes', 'Molts last until this run ends'], [['Got it', () => {}]])))), tools, () => void (G.cast >= 0 && G.cast < RECALL.tap && save.fed && !run.sim.away && evos.open(0, undefined, true)))

function grow() {
  const w = run.sim.away ? undefined : unlock()
  if (w) sound('buy')
  if (w?.kind) progress('buy ' + w.kind)
  if (w?.kind && PREY[w.kind].stage === where.stage) run.sim.prey.join(w.kind)
  else if (w && !w.kind) progress('marsh'), run.sim.herd.onward = true, flee()
}
