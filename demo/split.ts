import { UI } from '../data/look/palette'
import { text, width } from '../ui/text/text'

const W = 200, H = 34
type Look = [name: string, about: string, base: string, pct: string, flat: string]
const OPTIONS: Look[] = [
  ['Flat in gold', 'Matches the gold word (flat) in the Thick Skin text, so players link the two.', UI.text, UI.accent, UI.gold],
  ['Flat in light blue', 'Light blue already means automatic upgrades in the Lair.', UI.text, UI.accent, UI.aim],
  ['Base dimmed, flat in white', 'Base sits back in gray, the bonuses stand out.', UI.dim, UI.accent, UI.text],
]
const ROWS: [label: string, parts: [string, 0 | 1 | 2][]][] = [
  ['Damage', [['(', 0], ['1', 0], ['+', 0], ['2.5', 1], [')', 0]]],
  ['Health', [['(', 0], ['1', 0], ['+', 0], ['4', 1], ['+', 0], ['2', 2], [')', 0]]],
]

const main = document.querySelector('main')!
OPTIONS.forEach(([name, about, ...cols], i) => {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2><b>${i + 1}</b>${name}</h2><p>${about}</p>`
  const c = sec.appendChild(document.createElement('canvas'))
  Object.assign(c, { width: W, height: H })
  const g = c.getContext('2d')!
  g.fillStyle = '#0e1719'
  g.fillRect(0, 0, W, H)
  ROWS.forEach(([label, parts], r) => {
    const y = 14 + r * 12
    text(g, label, 8, y, UI.text)
    let x = W - 8 - width(parts.map(p => p[0]).join(''))
    for (const [s, k] of parts) {
      text(g, s, x, y, s === '(' || s === ')' || s === '+' ? UI.text : cols[k])
      x += width(s) + 1
    }
  })
})
