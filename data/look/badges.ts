import { ORB, UI } from './palette'

export const INK: Record<string, string> = { '#': UI.text, o: UI.dim, r: ORB['#'], p: ORB.o, d: ORB.d, g: UI.gold, k: '#8f7642', b: UI.aim, c: '#7fd4f2', t: '#4f9bb8', y: UI.vigor }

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
  'Long Wings': WINGS, 'Longer Wings': gold(WINGS),
  'Efficient Lungs': LUNGS, 'More Efficient Lungs': gold(LUNGS),
  'Fast Recovery': ['', '.......yyy...', '......yyy....', '.....yyy.....', '....yyyyyyy..', '.......yyy...', '......yyy....', '.....yyy.....', '....yyy......', '....y........'],
  'Slow Mend': ['', '.....bbb.....', '.....bbb.....', '.....bbb.....', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.....bbb.....', '.....bbb.....', '.....bbb.....'],
  Dart: DART,
  Ambush: ['', '', '.r...r.......', '..r...r......', '...r...r..##.', '....r...r.##.', '...r...r..##.', '..r...r......', '.r...r.......'],
  'Perch Hunter': ['......#......', '.....###.....', '....#####....', '......#......', '......#......', '......#......', '', '..ooooooooo..', '.ooooooooooo.', '..ooooooooo..'],
  Refuel: ['.....yyy.....', '.....yyy.....', '...yyyyyyy...', '...yyyyyyy...', '.....yyy.....', '.....yyy.....', '', '.ooooooooooo.', '.oyyyyyyy..o.', '.oyyyyyyy..o.', '.ooooooooooo.'],
  'Auto Target': tint(MARKS, 'b'),
  'Auto Dart': tint(DART, 'b'),
  'Second Wind': ['', '.......###...', '......#...#..', '..........#..', '.#########...', '', '.#######.....', '........#....', '....#...#....', '.....###.....'],
  'Double Bite': ['', '.#####.#####.', '.#####.#####.', '.#####.#####.', '..###...###..', '..###...###..', '...#.....#...', '...#.....#...', '', '...r.....r...'],
  'Death Grip': ['.#...#.#...#.', '.#...#.#...#.', '.#..#...#..#.', '.#..#...#..#.', '..#.#...#.#..', '..#..rrr..#..', '..#.rprrr.#..', '...#rrrrr#...', '....#rrr#....', '.....###.....'],
  Bleed: ['', '.........##..', '.......###...', '.....###.....', '...###.......', '..##.........', '', '...r.....r...', '...r..r..r...', '......r......'],
  Dragonfly: ['.....ccc.....', '###..ccc..###', '.####ccc####.', '...##ccc##...', '......c......', '...###t###...', '.####.c.####.', '###...t...###', '......c......', '......t......', '......c......', '......t......', '......c......'],
  'Marked Prey': tint(MARKS, 'r'),
  'Pack Hunt': ['', '.##..........', '.####........', '.##..........', '......###....', '......######.', '......###....', '.##..........', '.####........', '.##..........'],
  Siphon: SMALL,
  Drain: LARGE,
  'Second Helping': ['', '', '.rrrr....rrrr', 'rrrrrr.rrrrrr', 'rprrrr.rprrrr', 'rrrrrr.rrrrrr', 'rrrrdr.rrrrdr', '.rrrr...rrrr.'],
  'Golden Luck': ['', '...gg...gg...', '..gggg.gggg..', '..gggg.gggg..', '...ggg.ggg...', '.....ggg.....', '...ggg.ggg...', '..gggg.gggg..', '..gggg.gggg..', '...gg.g.gg...', '......gg.....', '.......gg....'],
  'Golden Blood': gold(BEAD),
  'Fruit Fly Swarm': ['', '..o#o........', '...#....o#o..', '.........#...', '.....o#o.....', '......#......', '.o#o.....o#o.', '..#.......#..', '.....o#o.....', '......#......'],
  'More Moths': ['', '.....#.#.....', '......o......', '.###..o..###.', '#####.o.#####', '######o######', '.#####o#####.', '..####o####..', '...###.###...', '....#...#....'],
  'More Mayflies': ['......o......', '.##...o...##.', '####..o..####', '.#####o#####.', '......o......', '......o......', '.....o.o.....', '....o...o....', '...o.....o...', '..o.......o..'],
  'More Ladybugs': ['', '....ooooo....', '...rrrorrr...', '..rrrrorrrr..', '.rrorrorrorr.', '.rrrrrorrrrr.', '.rrorrorrorr.', '..rrrrorrrr..', '...rrrorrr...', '....rrrrr....'],
  'More Butterflies': ['', '.yy.......yy.', 'yyyy.....yyyy', 'yyyyy.o.yyyyy', '.yyyyyoyyyyy.', '..yyyyoyyyy..', '..yyyyoyyyy..', '.yyyy.o.yyyy.', '.yyy.....yyy.', '..y.......y..'],
  'More June Beetles': ['', '.....ooo.....', '....ooooo....', '.o.kkkgkkk.o.', '..kkkkgkkkk..', '.okkkkgkkkko.', '..kkkkgkkkk..', '..kkkkgkkkk..', '.o.kkkgkkk.o.', '....kkgkk....'],
  'More Bumblebees': ['', '..##.....##..', '.####...####.', '..##yyyyy##..', '...ooooooo...', '...yyyyyyy...', '...ooooooo...', '....yyyyy....', '.....ooo.....', '......o......'],
  'Low Tier Prey': ['', '', '', '', '......#......', '.....###.....', '....##.##....', '...##...##...', '..##.....##..'],
  'Mid Tier Prey': ['', '', '......#......', '.....###.....', '....##.##....', '...##.#.##...', '..##.###.##..', '....##.##....', '...##...##...', '..##.....##..'],
  'High Tier Prey': ['......g......', '.....ggg.....', '....gg.gg....', '...gg.g.gg...', '..gg.ggg.gg..', '....gg.gg....', '...gg.g.gg...', '..gg.ggg.gg..', '....gg.gg....', '...gg...gg...', '..gg.....gg..'],
}
