import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { RARE } from '../data/game/rare'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { box } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { marsh } from '../world/place/marsh'

type Block = [head: string, lines: string[], ink?: string]
type Page = [cat: string, sub: string, blocks: Block[]]

const main = document.querySelector('main')!, art = marsh(47).art, IX = W - 88, SIDE = 62
const PAGES: Page[] = [
  ['How to Play', '', [
    ['Goal', ['Raise your Dragonflies and take back the sky']],
    ['Hunt', ['Dragonflies catch prey', 'Every kill pays lifeblood (LB)']],
    ['Unlock prey', ['The cards at the bottom right unlock stronger prey and new areas', 'They cost LB and reset every run']],
    ['Lair', ['Hold the Lair button to end the run', 'Returning keeps all your LB', 'Spend LB in the Lair on upgrades', 'Lair upgrades are permanent']],
    ['Death', ['If every Dragonfly dies, the run ends and you lose 50% of your LB']],
  ]],
  ['Dragonflies', '', [
    ['Bite', ['Bites the prey it holds once a second']],
    ['Stamina', ['Flying uses stamina', 'At 0 the Dragonfly lets go of its prey and flies to a rest spot', 'It hunts again when stamina is full']],
    ['Health', ['A Dragonfly at 0 health dies', 'It returns on the next run']],
    ['Stats', ['Click a Dragonfly to see its stats']],
  ]],
  ['Prey', 'General', [['', ['Stronger prey have more health and pay more LB', 'Stronger prey fight back', 'A prey left alone for 8 seconds starts to heal', 'Click a prey to see its stats']]]],
  ['Prey', 'Rare', [['', ['Only your two newest prey can be rare', 'Auto Target never picks them', "Mark them with 'A'", 'Kill bonus multiplies the damage and health of every Dragonfly until the run ends']]]],
  ['Prey', 'Golden', [['Golden prey', ['Pays x2 LB', 'Needs Golden Luck from the Lair', 'Golden Blood from the Lair raises the pay'], '#f2cf47']]],
  ['Prey', 'Ghost', [['Ghost prey', ['Pays x10 LB', 'Needs Ghost Prey from the Lair', 'One comes every 25 seconds', 'It leaves after 10 seconds', '20% faster than the real prey', 'Auto Target never picks it', "Mark it with 'A'", 'A ghost prey can be golden too'], '#c4d4ff']]],
  ['Lair', '', [
    ['Anatomy', ['Damage, health, speed, turning, stamina and rest']],
    ['Instinct', ['Abilities, such as Dart and Auto Target']],
    ['Swarm', ['More Dragonflies and teamwork upgrades']],
    ['Appetite', ['More LB from kills']],
    ['Wildlife', ['Permanent prey unlocks and more prey']],
    ['', ['Hold the Lair button to return and buy', 'Click it to look without ending the run', 'Some objectives expand the Lair with more upgrades']],
  ]],
  ['Lifeblood', '', [
    ['Earn', ['Kills and objectives pay LB', 'Stronger prey pay more']],
    ['Spend', ['Upgrades in the Lair', 'Cards during a run']],
    ['Keep', ['Returning to the Lair keeps all your LB']],
    ['Lose', ['If every Dragonfly dies, you lose 50% of your LB']],
  ]],
  ['Glossary', '', [
    ['LB', ['Lifeblood']],
    ['Run', ['One hunt, from leaving the Lair until you return or every Dragonfly dies']],
    ['Additive', ['Value gained is added to the total']],
    ['Multiplicative', ['Value gained is multiplied to the total']],
    ['Flat', ['Added after modification']],
    ['Of base', ['Counted from the starting stat, before upgrades']],
  ]],
]
const CATS = [...new Set(PAGES.map(p => p[0]))], RAREPAGE = PAGES[3], SUBS = PAGES.filter(p => p[1]).map(p => p[1])
const HEAD = ['Kind', 'Chance', 'Health', 'Damage', 'LB', 'Kill bonus']
const ROWS = RARE.kinds.map(k => [k.name, '1 in ' + k.odds, 'x' + k.hp, 'x' + k.power, 'x' + k.pay, 'x' + k.gift])
const tri = (g: Ctx, x: number, y: number, way: number, col: string) => [0, 1, 2].forEach(i => (g.fillStyle = col, way ? g.fillRect(way > 0 ? x + i : x + 2 - i, y + i, 1, 5 - 2 * i) : g.fillRect(x + i, y + i, 5 - 2 * i, 1)))
const P = (g: Ctx, x: number, y: number, w: number, h: number, edge: string = UI.line) => box(g, x, y, w, h, edge, UI.panel)

function wrap(s: string, w: number) {
  const out: string[] = []
  let cur = ''
  for (const word of s.split(' ')) {
    const next = cur ? cur + ' ' + word : word
    if (cur && width(next) > w) out.push(cur), cur = word
    else cur = next
  }
  return [...out, cur]
}

function body(g: Ctx | null, blocks: Block[], x: number, y: number, w: number) {
  for (const [head, lines, ink = UI.gold] of blocks) {
    const dx = head ? SIDE : 0
    if (g && head) text(g, head, x, y, ink)
    for (const l of lines) wrap(l, w - dx - 6).forEach((row, k) => (g && text(g, row, x + dx + (k ? 6 : 0), y, UI.text), y += 12))
    y += 5
  }
  return y - 5
}

function table(g: Ctx, x: number, y: number, cols: number[], pick = HEAD.map((_, i) => i)) {
  let cx = x
  pick.forEach((c, j) => {
    text(g, HEAD[c], cx, y, UI.dim)
    ROWS.forEach((r, i) => text(g, r[c], cx, y + 14 + i * 13, c ? (c > 4 ? UI.accent : UI.text) : RARE.kinds[i].ink))
    cx += cols[j]
  })
  return y + 62
}

const COLS = [48, 54, 44, 48, 32, 60], PW = 292, LIST = CATS.length * 16 + SUBS.length * 13
const tall = (p: Page) => body(null, p[2], 0, p === RAREPAGE ? 62 : 0, PW)
const SHEET = Math.max(LIST, ...PAGES.map(tall)) + 16

function sheet(g: Ctx, x: number, y: number, page: Page) {
  P(g, x, y, 400, SHEET, UI.gold)
  let ly = y + 19
  for (const cat of CATS) {
    const on = cat === page[0]
    if (on) g.fillStyle = UI.gold, g.fillRect(x + 6, ly - 10, 2, 12)
    text(g, cat, x + 13, ly, on ? UI.gold : UI.text)
    ly += 16
    for (const [c, sub] of PAGES) if (c === cat && sub) text(g, sub, x + 21, ly - 2, on && sub === page[1] ? UI.gold : UI.dim), ly += 13
  }
  g.fillStyle = UI.line
  g.fillRect(x + 88, y + 6, 1, SHEET - 12)
  body(g, page[2], x + 98, page === RAREPAGE ? table(g, x + 98, y + 19, COLS) : y + 19, PW)
}

function figure(title: string, about: string) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  const c = sec.appendChild(mk(W, H))
  Object.assign(c.style, { width: W * 2 + 'px', height: H * 2 + 'px' })
  const g = ctx(c)
  g.drawImage(art, 0, 0)
  ;['i', '', '', ''].forEach((s, i) => (P(g, IX + i * 21, 8, 17, 17, i ? UI.line : UI.gold), text(g, s, IX + i * 21 + 9, 21, UI.gold, 'c')))
  text(g, 'Kill 1 Giant Cicada', W - 7, 38, UI.text, 'r', UI.panel)
  text(g, '???', W - 7, 51, UI.gold, 'r', UI.panel)
  return g
}

const a = figure('<b>1</b>Dropdown with tabs', 'A box drops from the icon. Categories are tabs across its top; Prey has a second row for General, Rare, Golden and Ghost.')
const TW = CATS.reduce((s, n) => s + width(n) + 11, 9), AX = W - 6 - TW
P(a, AX, 28, TW, body(null, RAREPAGE[2], 0, 150, TW - 20) - 28, UI.gold)
CATS.reduce((x, n) => {
  const w = width(n) + 8, on = n === 'Prey'
  P(a, x, 34, w, 16, on ? UI.gold : UI.line)
  text(a, n, x + w / 2, 46, on ? UI.gold : UI.dim, 'c')
  return x + w + 3
}, AX + 6)
SUBS.reduce((x, n) => {
  const on = n === 'Rare'
  text(a, n, x, 66, on ? UI.gold : UI.dim)
  if (on) a.fillStyle = UI.gold, a.fillRect(x, 69, width(n), 1)
  return x + width(n) + 14
}, AX + 10)
body(a, RAREPAGE[2], AX + 10, table(a, AX + 10, 88, COLS), TW - 20)

const b = figure('<b>2</b>Side drawer', 'A tall panel down the right edge. Categories fold open and shut; Prey folds open into its own four. It covers the cards at the bottom right.')
P(b, 420, 28, 214, 326, UI.gold)
let by = 44
for (const cat of CATS) {
  const on = cat === 'Prey'
  if (by > 44) b.fillStyle = UI.line, b.fillRect(426, by - 12, 202, 1)
  tri(b, 428, by - 6, on ? 0 : 1, on ? UI.gold : UI.dim)
  text(b, cat, 438, by, on ? UI.gold : UI.text)
  by += 16
  if (on) for (const sub of SUBS) {
    const open = sub === 'Rare'
    tri(b, 438, by - 6, open ? 0 : 1, open ? UI.gold : UI.dim)
    text(b, sub, 448, by, open ? UI.gold : UI.dim)
    by += 14
    if (!open) continue
    ROWS.forEach((r, i) => {
      text(b, r[0], 438, by, RARE.kinds[i].ink)
      text(b, r[1], 438 + 44, by, UI.text)
      text(b, 'Kill bonus ' + r[5], 626, by, UI.accent, 'r')
      text(b, `Health ${r[2]}  Damage ${r[3]}  LB ${r[4]}`, 438, by + 12, UI.dim)
      by += 26
    })
    by = body(b, RAREPAGE[2], 438, by + 1, 190) + 14
  }
}

const c = figure('<b>3</b>Small card with pages', 'The smallest box: one short page at a time, arrows to turn pages. Hides the least of the hunt, shows the least at once.')
P(c, 400, 28, 234, 124, UI.gold)
text(c, 'Prey: Rare', 408, 43, UI.gold)
text(c, '4 / 10', 612, 43, UI.dim, 'r')
tri(c, 574, 37, -1, UI.text)
tri(c, 620, 37, 1, UI.text)
body(c, [['', RAREPAGE[2][0][1].slice(3)]], 408, table(c, 408, 60, [70, 76, 60], [0, 1, 5]) + 2, 218)

const d = figure('<b>4</b>List and page', 'Categories listed down the left of the box with the four kinds of prey under Prey, the page on the right. The usual help-menu shape; room for more categories later.')
sheet(d, 234, 28, RAREPAGE)

main.insertAdjacentHTML('beforeend', '<h3>Every page</h3><p>All nine pages in the shape of design 4, only so the words can be read. This is not a pick of design 4.</p>')
for (const page of PAGES) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${page[0]}${page[1] ? ': ' + page[1] : ''}</h2>`
  const cv = sec.appendChild(mk(408, SHEET + 8))
  Object.assign(cv.style, { width: '816px', height: (SHEET + 8) * 2 + 'px' })
  const g = ctx(cv)
  g.drawImage(art, -230, -24)
  sheet(g, 4, 4, page)
}
