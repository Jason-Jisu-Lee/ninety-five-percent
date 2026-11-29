import { afford, grow, level, price, save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { ORB, UI } from '../data/look/palette'
import { UPGRADES } from '../data/shop/upgrades'
import { frame } from '../ui/parts/frame'
import { orb } from '../ui/parts/icons'
import { text, width } from '../ui/text/text'

Object.assign(save, { quest: 16, fed: true, started: true, blood: 137, levels: { 'Sharp Jaws': 2, 'Long Wings': 1, Dart: 1, Ambush: 1 } })
grow()

const INK: Record<string, string> = { '#': UI.text, o: UI.dim, r: ORB['#'], p: ORB.o, d: ORB.d, g: UI.gold, k: '#8f7642', b: UI.aim, y: UI.vigor, a: UI.accent }

const JAWS = ['', '.##.......##.', '###.......###', '##.........##', '##.........##', '##.........##', '###.......###', '.###.....###.', '..###...###..', '...##...##...', '....#...#....']
const HEART = ['', '..rrr...rrr..', '.rrrrr.rrrrr.', '.rprrrrrrrrr.', '.rprrrrrrrrr.', '.rrrrrrrrrrr.', '..rrrrrrrrr..', '...rrrrrrr...', '....rrrrr....', '.....rrr.....', '......r......']
const WINGS = ['', '', '.####...####.', '######.######', '######.######', '.####.o.####.', '......o......', '.####.o.####.', '.#####.#####.', '..###...###..']
const SMALL = ['', '', '', '.....rrr.....', '....rprrr....', '...rprrrrr...', '...rrrrrrr...', '...rrrrrdr...', '....rrrdr....', '.....rrr.....']
const LARGE = ['', '....rrrrr....', '..rrrrrrrrr..', '.rrrpprrrrrr.', '.rrpprrrrrrr.', 'rrrprrrrrrrrr', 'rrrrrrrrrrrrr', 'rrrrrrrrrrrrr', '.rrrrrrrrddr.', '.rrrrrrrddrr.', '..rrrrrrrrr..', '....rrrrr....']
const LUNGS = ['......#......', '......#......', '......#......', '..##.###.##..', '.#oo##.##oo#.', '.#ooo#.#ooo#.', '#oooo#.#oooo#', '#oooo#.#oooo#', '#oooo#.#oooo#', '.#ooo#.#ooo#.', '..###...###..']
const BEAD = ['', '', '....rrrrr....', '...rrrrrrr...', '..rrprrrrrr..', '..rprrrrrrr..', '..rrrrrrrrr..', '..rrrrrrdrr..', '..rrrrrddrr..', '...rrrrrrr...', '....rrrrr....']
const DART = ['', '', '', '....####..#..', '..........##.', '.#######..###', '..........##.', '....####..#..']
const MARKS = ['###.......###', '#...........#', '#...........#', '', '.....ooo.....', '.....o#o.....', '.....ooo.....', '', '#...........#', '#...........#', '###.......###']
const tint = (art: string[], from: string, to: string) => art.map(r => r.replaceAll(from, to))
const gold = (art: string[]) => art.map(r => r.replace(/[#orpd]/g, c => ({ '#': 'g', o: 'k', r: 'g', p: '#', d: 'k' })[c]!))

export const ICONS: Record<string, [art: string[]]> = {
  'Sharp Jaws': [JAWS], 'Sharper Jaws': [gold(JAWS)],
  'Strong Heart': [HEART], 'Stronger Heart': [gold(HEART)],
  'Long Wings': [WINGS], 'Longer Wings': [gold(WINGS)],
  'Efficient Lungs': [LUNGS], 'More Efficient Lungs': [gold(LUNGS)],
  'Fast Recovery': [['', '.......yyy...', '......yyy....', '.....yyy.....', '....yyyyyyy..', '.......yyy...', '......yyy....', '.....yyy.....', '....yyy......', '....y........']],
  'Slow Mend': [['', '.....bbb.....', '.....bbb.....', '.....bbb.....', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.....bbb.....', '.....bbb.....', '.....bbb.....']],
  Dart: [DART],
  Ambush: [['', '', '.r...r.......', '..r...r......', '...r...r..##.', '....r...r.##.', '...r...r..##.', '..r...r......', '.r...r.......']],
  'Feeding Rest': [['.....yyy.....', '.....yyy.....', '...yyyyyyy...', '...yyyyyyy...', '.....yyy.....', '.....yyy.....', '', '.ooooooooooo.', '.oyyyyyyy..o.', '.oyyyyyyy..o.', '.ooooooooooo.']],
  'Auto Target': [tint(MARKS, '#', 'b')],
  'Auto Dart': [tint(DART, '#', 'b')],
  'Second Wind': [['', '.......###...', '......#...#..', '..........#..', '.#########...', '', '.#######.....', '........#....', '....#...#....', '.....###.....']],
  'Double Bite': [['', '.#####.#####.', '.#####.#####.', '.#####.#####.', '..###...###..', '..###...###..', '...#.....#...', '...#.....#...', '', '...r.....r...']],
  'Death Grip': [['', '...#######...', '..#########..', '.###########.', '.##..###..##.', '.##..###..##.', '.###########.', '..####.####..', '...#######...', '...#.#.#.#...', '...#.#.#.#...']],
  Dragonfly: [['.....###.....', '.....###.....', '.oooo.#.oooo.', 'oooooo#oooooo', '.ooooo#ooooo.', '......#......', '.ooooo#ooooo.', '..oooo#oooo..', '......#......', '......#......', '......#......', '......#......']],
  'Marked Prey': [tint(MARKS, '#', 'r')],
  'Pack Hunt': [['', '.##..........', '.####........', '.##..........', '......###....', '......######.', '......###....', '.##..........', '.####........', '.##..........']],
  Siphon: [SMALL],
  Drain: [LARGE],
  'Second Helping': [['', '', '.rrrr....rrrr', 'rrrrrr.rrrrrr', 'rprrrr.rprrrr', 'rrrrrr.rrrrrr', 'rrrrdr.rrrrdr', '.rrrr...rrrr.']],
  'Golden Luck': [['', '...gg...gg...', '..gggg.gggg..', '..gggg.gggg..', '...ggg.ggg...', '.....ggg.....', '...ggg.ggg...', '..gggg.gggg..', '..gggg.gggg..', '...gg.g.gg...', '......gg.....', '.......gg....']],
  'Golden Blood': [gold(BEAD)],
  'Fruit Fly Swarm': [['', '..o#o........', '...#....o#o..', '.........#...', '.....o#o.....', '......#......', '.o#o.....o#o.', '..#.......#..', '.....o#o.....', '......#......']],
  'Low Tier Prey': [['', '', '', '', '......#......', '.....###.....', '....##.##....', '...##...##...', '..##.....##..']],
  'Mid Tier Prey': [['', '', '......#......', '.....###.....', '....##.##....', '...##.#.##...', '..##.###.##..', '....##.##....', '...##...##...', '..##.....##..']],
  'High Tier Prey': [['......g......', '.....ggg.....', '....gg.gg....', '...gg.g.gg...', '..gg.ggg.gg..', '....gg.gg....', '...gg.g.gg...', '..gg.ggg.gg..', '....gg.gg....', '...gg...gg...', '..gg.....gg..']],
}

function stamp(g: Ctx, art: string[], x: number, y: number) {
  art.forEach((row, j) => [...row].forEach((ch, i) => {
    if (!INK[ch]) return
    g.fillStyle = INK[ch]
    g.fillRect(x + i, y + j, 1, 1)
  }))
}

export const upgradeIcon = (g: Ctx, name: string, x: number, y: number) => stamp(g, ICONS[name][0], x, y)

const GROUPS: [string, string[]][] = [
  ['Anatomy', ['Sharp Jaws', 'Sharper Jaws', 'Strong Heart', 'Stronger Heart', 'Long Wings', 'Longer Wings', 'Efficient Lungs', 'More Efficient Lungs', 'Fast Recovery', 'Slow Mend']],
  ['Instinct', ['Dart', 'Ambush', 'Feeding Rest', 'Auto Target', 'Auto Dart', 'Second Wind', 'Double Bite', 'Death Grip']],
  ['Swarm', ['Dragonfly', 'Marked Prey', 'Pack Hunt']],
  ['Appetite', ['Siphon', 'Drain', 'Second Helping', 'Golden Luck', 'Golden Blood']],
  ['Wildlife', ['Fruit Fly Swarm', 'Low Tier Prey', 'Mid Tier Prey', 'High Tier Prey']],
]
const main = document.querySelector('main')!, BIG = 6, CELL = 17

for (const [tab, names] of GROUPS) {
  const h = main.appendChild(document.createElement('h2')), wrap = main.appendChild(document.createElement('div'))
  h.textContent = tab
  wrap.className = 'set'
  for (const name of names) {
    const fig = wrap.appendChild(document.createElement('figure')), art = mk(CELL, CELL), show = mk(CELL * BIG, CELL * BIG), g = ctx(art), s = ctx(show)
    g.fillStyle = UI.night
    g.fillRect(0, 0, CELL, CELL)
    upgradeIcon(g, name, 2, 2)
    s.imageSmoothingEnabled = false
    s.drawImage(art, 0, 0, show.width, show.height)
    fig.append(show, Object.assign(document.createElement('figcaption'), { textContent: name }))
  }
}

const strip = mk(430, 140), g = ctx(strip), live = main.appendChild(document.createElement('div')), big = mk(strip.width * 3, strip.height * 3), s = ctx(big)
g.fillStyle = UI.night
g.fillRect(0, 0, strip.width, strip.height)
;[...GROUPS[0][1].slice(0, 6), ...GROUPS[1][1].slice(0, 6)].forEach((name, i) => {
  const x = 8 + (i / 6 | 0) * 212, y = 8 + i % 6 * 22, n = level(name), of = UPGRADES[name][2].length, cost = String(price(name) ?? ''), hot = name === 'Long Wings'
  frame(g, x, y, 204, 19, hot)
  upgradeIcon(g, name, x + 4, y + 3)
  text(g, name, x + 24, y + 13, hot ? UI.gold : UI.text)
  if (n && of > 1) text(g, `${n}/${of}`, x + 29 + width(name), y + 13, UI.dim)
  if (!cost) return
  text(g, cost, x + 197, y + 13, afford(+cost) ? UI.text : UI.dim, 'r')
  orb(g, x + 192 - width(cost), y + 9, afford(+cost) ? '' : UI.dim)
})
s.imageSmoothingEnabled = false
s.drawImage(strip, 0, 0, big.width, big.height)
live.className = 'live'
live.append(Object.assign(document.createElement('h2'), { textContent: 'In the Lair rows, at game size' }), big)
