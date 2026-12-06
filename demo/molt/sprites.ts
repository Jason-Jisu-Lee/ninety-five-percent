import { ctx, mk, rgb } from '../../core/screen/canvas'

type Ink = Record<string, string>
type Part = [rows: string[], ink: Ink, x: number, y: number, n?: number]

const half = (rows: string[]) => rows.map(r => r + '.' + [...r].reverse().join(''))
const TAIL = [...'baabaabaabaaapp']
const BODY = ['.ehe.', 'fehfe', 'eehee', '.LhL.', 'LLLtt', 'Ltttt', 'ttttt', 'ttttD', 'ttDDD', '.DDD.', '.Laa.', '.Laa.', ...TAIL.map(c => `..${c}..`)]
const SPREAD = half(['........cccccc..', '..sscccccfffvv..', 'ccssvvvvvvvvvv..', '.vvfffffffvvvv..', '...vvvvvvvvfvv..', '......cccfvvvfv.', '....sscvvvvffvv.', '..ccsvvvffvvvvv.', '..vvvvvvvvvv....'])
const FOLD = half(['.............c..', '............cf..', '............cf..', ...Array(8).fill('...........cffv.'), '...........sffv.', '...........sfv..', '............cv..', '............c...'])
const CRUMPLE = half(['.............v..', '............vf..', '...........vfg..', '...........fcf..', '..........vfgfv.', '..........fcfv..', '...........vf...', '............v...'])
const SHELL = ['qu...uq', 'uu...uu', 'uok.kou', 'uuk.kuu', '.uk.ku.', '.ok.ko.', '..u.u..', '..u.u..', ...TAIL.map(c => `...${c}...`)]
const SPLIT = Array(6).fill('x')

const BASE: Ink = { e: '#2e4c57', f: '#cfe6e4', h: '#5690a5', L: '#a5e1f6', t: '#61a1b8', D: '#385d6a', a: '#7fd4f2', b: '#355966', p: '#243b44', v: '#8fc4c2', c: '#344244', s: '#181e1e' }
const tone = (s: number, w: number): Ink => ({
  ...Object.fromEntries(Object.entries(BASE).map(([k, h]) => {
    const c = rgb(h), l = .299 * c[0] + .587 * c[1] + .114 * c[2]
    return [k, `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round((m => w < 0 ? m * (1 + w) : m + (255 - m) * w)(l + (v - l) * s)))))})`]
  })),
  g: '#ffffff', x: '#eaf7f4',
})
const DULL = tone(.4, -.22), BRIGHT = tone(1.1, .12)
const HUSK: Ink = { q: '#e0c690', u: '#c8a66a', a: '#c8a66a', o: '#8f6c3e', b: '#8f6c3e', p: '#8f6c3e', k: '#4a3520' }

const LAYERS: Part[][] = [
  [[SPREAD, BASE, 0, 10], [BODY, BASE, 14, 6]],
  [[FOLD, DULL, 0, 12], [BODY, DULL, 14, 6], [SPLIT, DULL, 16, 10]],
  [[SHELL, HUSK, 13, 10], [CRUMPLE, BRIGHT, 0, 5], [BODY, BRIGHT, 14, 0, 18]],
  [[SPREAD, BRIGHT, 0, 4], [BODY, BRIGHT, 14, 0]],
]

export const F = 33, Z = 4

function paint(layers: Part[], flat?: string) {
  const g = ctx(mk(F, F))
  for (const [rows, ink, x, y, n] of layers) rows.slice(0, n).forEach((r, j) => [...r].forEach((ch, i) => {
    if (!ink[ch]) return
    g.fillStyle = flat ?? ink[ch]
    g.fillRect(x + i, y + j, 1, 1)
  }))
  return g.canvas
}

export const STAGES = LAYERS.map(l => paint(l)), GHOSTS = LAYERS.map(l => paint(l, BASE.f))
