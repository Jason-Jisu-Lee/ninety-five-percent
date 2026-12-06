import { GHOST } from '../game/ghost'
import { MIST } from '../game/mist'
import { ORB, UI } from './palette'

export const INK: Record<string, string> = { '#': UI.text, o: UI.dim, r: ORB['#'], p: ORB.o, d: ORB.d, g: UI.gold, k: '#8f7642', b: UI.aim, c: '#7fd4f2', t: '#4f9bb8', y: UI.vigor, m: MIST.ink[1], w: MIST.ink[2], v: GHOST.ink, u: '#7f8fb8' }

const MIST_ART = ['', '....w..g.....', '..g....m..w..', '.....g...g...', '.m..w.g.w..m.', '...g.m.m.g...', '.w.g.wgw.g.w.', '...g.m.m.g...', '.m..w.g.w..m.', '.....g...g...', '..w....m..g..', '.....g..w....']
const JAWS = ['', '.##.......##.', '###.......###', '##.........##', '##.........##', '##.........##', '###.......###', '.###.....###.', '..###...###..', '...##...##...', '....#...#....']
const HEART = ['', '..rrr...rrr..', '.rrrrr.rrrrr.', '.rprrrrrrrrr.', '.rprrrrrrrrr.', '.rrrrrrrrrrr.', '..rrrrrrrrr..', '...rrrrrrr...', '....rrrrr....', '.....rrr.....', '......r......']
const WINGS = ['', '......o......', '###...o...###', '.#####o#####.', '....##o##....', '......o......', '....##o##....', '.#####o#####.', '###...o...###', '......o......', '......o......']
const LUNGS = ['......#......', '......#......', '......#......', '..##.###.##..', '.#oo##.##oo#.', '.#ooo#.#ooo#.', '#oooo#.#oooo#', '#oooo#.#oooo#', '#oooo#.#oooo#', '.#ooo#.#ooo#.', '..###...###..']
const SMALL = ['', '', '', '.....rrr.....', '....rprrr....', '...rprrrrr...', '...rrrrrrr...', '...rrrrrdr...', '....rrrdr....', '.....rrr.....']
const LARGE = ['', '....rrrrr....', '..rrrrrrrrr..', '.rrrpprrrrrr.', '.rrpprrrrrrr.', 'rrrprrrrrrrrr', 'rrrrrrrrrrrrr', 'rrrrrrrrrrrrr', '.rrrrrrrrddr.', '.rrrrrrrddrr.', '..rrrrrrrrr..', '....rrrrr....']
const BEAD = ['', '', '....rrrrr....', '...rrrrrrr...', '..rrprrrrrr..', '..rprrrrrrr..', '..rrrrrrrrr..', '..rrrrrrdrr..', '..rrrrrddrr..', '...rrrrrrr...', '....rrrrr....']
const DART = ['', '', '', '....####..#..', '..........##.', '.#######..###', '..........##.', '....####..#..']
const MARKS = ['###.......###', '#...........#', '#...........#', '', '.....ooo.....', '.....o#o.....', '.....ooo.....', '', '#...........#', '#...........#', '###.......###']
const tint = (art: string[], to: string) => art.map(r => r.replaceAll('#', to))
const gold = (art: string[]) => art.map(r => r.replace(/[#orpd]/g, c => ({ '#': 'g', o: 'k', r: 'g', p: '#', d: 'k' })[c]!))

export const BADGES: Record<string, string[]> = {
  'Sharp Jaws': JAWS, 'Sharper Jaws': gold(JAWS),
  'Strong Heart': HEART, 'Stronger Heart': gold(HEART),
  'Thick Skin': ['..ooo...ooo..', '.ooooo.ooooo.', 'oorrrooorrroo', 'orrprrorrrrro', 'orprrrrrrrrro', 'orrrrrrrrrrro', '.orrrrrrrrro.', '..orrrrrrro..', '...orrrrro...', '....orrro....', '.....ooo.....'],
  'Long Wings': WINGS, 'Longer Wings': gold(WINGS),
  'Efficient Lungs': LUNGS, 'More Efficient Lungs': gold(LUNGS),
  'Fast Recovery': ['', '.......yyy...', '......yyy....', '.....yyy.....', '....yyyyyyy..', '.......yyy...', '......yyy....', '.....yyy.....', '....yyy......', '....y........'],
  'Slow Mend': ['', '.....bbb.....', '.....bbb.....', '.....bbb.....', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.....bbb.....', '.....bbb.....', '.....bbb.....'],
  Molts: ['', '...ooo.......', '..o...o......', '..o...o.###..', '..o...o#####.', '..o...o#####.', '..o...o#####.', '..o...o#####.', '..o...o.###..', '...ooo.......'],
  Dart: DART,
  Ambush: ['', '', '.r...r.......', '..r...r......', '...r...r..##.', '....r...r.##.', '...r...r..##.', '..r...r......', '.r...r.......'],
  'Perch Hunter': ['......#......', '.....###.....', '....#####....', '......#......', '......#......', '......#......', '', '..ooooooooo..', '.ooooooooooo.', '..ooooooooo..'],
  'Wing Clip': ['', '........####.', '......######.', '....######...', '..######.....', '.#####...g...', '####....ggg..', '.........g...'],
  'Chain Dart': ['', '....####..#..', '..........##.', '.#######..###', '..........##.', '....####..#..', '', '......gg..g..', '...ggggg..gg.', '......gg..g..'],
  Refuel: ['.....yyy.....', '.....yyy.....', '...yyyyyyy...', '...yyyyyyy...', '.....yyy.....', '.....yyy.....', '', '.ooooooooooo.', '.oyyyyyyy..o.', '.oyyyyyyy..o.', '.ooooooooooo.'],
  'Auto Target': tint(MARKS, 'b'),
  'Quick Target': gold(MARKS),
  'Auto Dart': tint(DART, 'b'),
  'Second Wind': ['', '.......###...', '......#...#..', '..........#..', '.#########...', '', '.#######.....', '........#....', '....#...#....', '.....###.....'],
  'Double Bite': ['', '.#####.#####.', '.#####.#####.', '.#####.#####.', '..###...###..', '..###...###..', '...#.....#...', '...#.....#...', '', '...r.....r...'],
  'Death Grip': ['.#...#.#...#.', '.#...#.#...#.', '.#..#...#..#.', '.#..#...#..#.', '..#.#...#.#..', '..#..rrr..#..', '..#.rprrr.#..', '...#rrrrr#...', '....#rrr#....', '.....###.....'],
  Bleed: ['', '.........##..', '.......###...', '.....###.....', '...###.......', '..##.........', '', '...r.....r...', '...r..r..r...', '......r......'],
  'Sixth Sense': ['', '', '', '....#####....', '..##.....##..', '.#...ggg...#.', '#...gg#gg...#', '.#...ggg...#.', '..##.....##..', '....#####....'],
  Dragonfly: ['.....ccc.....', '###..ccc..###', '.####ccc####.', '...##ccc##...', '......c......', '...###t###...', '.####.c.####.', '###...t...###', '......c......', '......t......', '......c......', '......t......', '......c......'],
  'Marked Prey': tint(MARKS, 'r'),
  'Pack Hunt': ['', '.##..........', '.####........', '.##..........', '......###....', '......######.', '......###....', '.##..........', '.####........', '.##..........'],
  Siphon: SMALL,
  Drain: LARGE,
  'Clean Kill': ['', '..........#..', '.........#...', '........#....', '.......#.....', '......#......', '.....#...r...', '....#...rrr..', '...#...rprrr.', '..#....rrrdr.', '.#......rrr..'],
  Greed: ['..........g..', '.........ggg.', '........g.g.g', '....r.....g..', '...rrr....g..', '..rrrrr...g..', '.rprrrrr.....', '.rprrrrr.....', '.rrrrrdr.....', '..rrrdr......', '...rrr.......'],
  'Second Helping': ['', '', '.rrrr....rrrr', 'rrrrrr.rrrrrr', 'rprrrr.rprrrr', 'rrrrrr.rrrrrr', 'rrrrdr.rrrrdr', '.rrrr...rrrr.'],
  'First Blood': ['', '..g..........', '.ggg.........', '..g....r.....', '......rrr....', '.....rrrrr...', '....rprrrrr..', '....rprrrrr..', '....rrrrrdr..', '.....rrrdr...', '......rrr....'],
  'Golden Luck': ['', '...gg...gg...', '..gggg.gggg..', '..gggg.gggg..', '...ggg.ggg...', '.....ggg.....', '...ggg.ggg...', '..gggg.gggg..', '..gggg.gggg..', '...gg.g.gg...', '......gg.....', '.......gg....'],
  'Golden Blood': gold(BEAD),
  'Fruit Fly Swarm': ['', '..o#o........', '...#....o#o..', '.........#...', '.....o#o.....', '......#......', '.o#o.....o#o.', '..#.......#..', '.....o#o.....', '......#......'],
  'Nectar Mist': MIST_ART,
  'Nectar Mist Spray': MIST_ART.map(row => row.replaceAll('g', 'b')),
  Abundance: ['..........g..', '.........ggg.', '..#.#.....g..', '...o.........', '##.o.##......', '###o###......', '.##o##...#.#.', '..#.#.....o..', '........##o##', '........##o##', '.........#.#.'],
  'Ghost Prey': ['.....v...v...', '..v.....v....', '.....vvv.....', '....vvvvv....', '..v.vuvuv.v..', '.v..vvvvv..v.', '..v.vuvuv.v..', '....vvvvv....', '.....vvv.....', '......v......'],
  'Low Tier Pond Prey': ['', '', '', '', '......#......', '.....###.....', '....##.##....', '...##...##...', '..##.....##..'],
  'Mid Tier Pond Prey': ['', '', '......#......', '.....###.....', '....##.##....', '...##.#.##...', '..##.###.##..', '....##.##....', '...##...##...', '..##.....##..'],
  'High Tier Pond Prey': ['......g......', '.....ggg.....', '....gg.gg....', '...gg.g.gg...', '..gg.ggg.gg..', '....gg.gg....', '...gg.g.gg...', '..gg.ggg.gg..', '....gg.gg....', '...gg...gg...', '..gg.....gg..'],
}
