import { DF } from '../data/dragonfly/body'
import { COLORS, JAW, WING } from '../data/dragonfly/colors'
import { FLY } from '../data/dragonfly/flight'
import { gap, mix, raster, type Place, type Pt } from '../world/dragonfly/sprite/raster'
import { size } from '../world/dragonfly/sprite/sprite'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'

type Style = { name: string; about: string; long: number; wide: number; eye: number; fill: string; vein: string; base: string; tip: string; ring: string; stripe: boolean; spine: boolean; cross: number }
const K = DF.scale, S = size(K), BLUE = COLORS.azure
const tone = (hex: string, k: number) => '#' + [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).map(v => Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k).toString(16).padStart(2, '0')).join('')

const STYLES: Style[] = [
  { name: 'Banded', about: 'Closest to your picture. Thin abdomen in clear blue segments with dark joints, dark thorax with two blue stripes, big dark eyes, clear wings with fine cross veins', long: 11, wide: .42, eye: 1.25, fill: '#dcefee', vein: '#7fb4b4', base: '', tip: '', ring: tone(BLUE, .3), stripe: true, spine: false, cross: 5 },
  { name: 'Dark back', about: 'Bolder at game size. Blue abdomen with a dark line down the back and a pale tail tip, wings tinted amber at the root and smoky at the tips', long: 10.6, wide: .55, eye: 1.1, fill: '#d6e9e6', vein: '#86b8b6', base: '#e6d6a0', tip: '#a9c0bd', ring: tone(BLUE, .36), stripe: false, spine: true, cross: 3 },
]

function draw(st: Style, a: number, phF: number, phH: number, still: boolean) {
  const r = raster(S), c = S / 2, ca = Math.cos(a), sa = Math.sin(a), { put, line } = r
  const T: Place = (x, y, z = 0) => [c + K * (x * ca - y * sa), c + K * (x * sa + y * ca - z * DF.lift)]
  for (const kind of ['hind', 'fore'] as const) for (const s of [-1, 1]) {
    const w = DF[kind], L = w.L * 1.06, ph = kind === 'fore' ? phF : phH, dx = s * Math.cos(w.sweep), dy = Math.sin(w.sweep), flip = dx > 0 ? -1 : 1, nx = -dy * flip, ny = dx * flip
    const span = Math.cos(ph), rise = Math.sin(ph), lead: Pt[] = [], trail: Pt[] = []
    for (let k = 0; k <= 8; k++) {
      const u = k / 8, bx = s * .7 + dx * L * u * span, by = w.ry + dy * L * u * span, z = L * u * rise
      const cw = (kind === 'fore' ? w.chord * Math.pow(Math.sin(Math.PI * (.1 + .9 * u)), .7) : w.chord * Math.pow(Math.sin(Math.PI * (.24 + .76 * u)), .7) * (1 - .2 * u)) * .9 + .2
      lead.push(T(bx + nx * cw * .3, by + ny * cw * .3, z))
      trail.push(T(bx - nx * cw * .7, by - ny * cw * .7, z))
    }
    for (let k = 0; k < 8; k++) {
      const n = Math.ceil(Math.max(gap(lead[k], lead[k + 1]), gap(trail[k], trail[k + 1])) * 2) || 1
      for (let i = 0; i < n; i++) {
        const f = i / n, A = mix(lead[k], lead[k + 1], f), Z = mix(trail[k], trail[k + 1], f), u = (k + f) / 8, m = Math.ceil(gap(A, Z) * 2) || 1
        for (let j = 0; j <= m; j++) put(mix(A, Z, j / m), st.base && u < .22 ? st.base : st.tip && u > .84 ? st.tip : u * st.cross % 1 < .09 && u > .12 ? st.vein : st.fill, 1)
      }
    }
    line(lead.map((q, k) => mix(q, trail[k], .45)), st.vein, 1)
    line(trail, st.vein, 1)
    line(lead, WING.costa, 1)
    for (const d of [0, .22]) line([mix(mix(lead[6], lead[7], .4), mix(trail[6], trail[7], .4), d), mix(lead[7], trail[7], d)], WING.stigma, 1)
  }
  const B = { ...DF.abdomen, to: st.long }, TH = DF.thorax, HD = DF.head, E = DF.eyes, side = ca * -.6 + sa * -.8
  const col = { abd: BLUE, hi: tone(BLUE, 1.35), thorax: st.stripe ? tone(BLUE, .34) : tone(BLUE, .7), thHi: tone(BLUE, 1.25), thDk: tone(BLUE, .4), head: tone(BLUE, .6), eye: tone(BLUE, .28), tip: st.spine ? tone(BLUE, 1.5) : tone(BLUE, .26) }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const sx = x + .5 - c, sy = y + .5 - c, bx = (sx * ca + sy * sa) / K, by = (-sx * sa + sy * ca) / K, ax = Math.abs(bx)
    if (((ax - E.x) / (E.rx * st.eye)) ** 2 + ((by - E.y) / (E.ry * st.eye)) ** 2 <= 1) put([x, y], col.eye, 2, 1)
    else if ((bx / HD.rx) ** 2 + ((by - HD.y) / HD.ry) ** 2 <= 1) put([x, y], col.head, 2, 1)
    else if ((bx / TH.rx) ** 2 + (by / TH.ry) ** 2 <= 1) {
      const l = (sx * -.6 + sy * -.8) / (1.6 * K)
      put([x, y], st.stripe ? ax > .45 && ax < 1 ? col.thHi : col.thorax : l > .45 ? col.thHi : l < -.5 ? col.thDk : col.thorax, 2, 1)
    } else if (by >= B.from && by <= B.to) {
      const u = (by - B.from) / (B.to - B.from), hw = by < B.from + 1.6 ? B.baseWidth : st.wide * (u > .86 && !st.spine ? 1.25 : 1)
      if (ax > hw) continue
      put([x, y], u > .9 ? col.tip : st.spine ? ax < .2 ? st.ring : bx * side / hw > .3 ? col.hi : col.abd : (by - B.from) % 1.7 / 1.7 < .2 ? st.ring : bx * side / hw > .3 ? col.hi : col.abd, 2, 1)
    }
  }
  const ring: number[] = []
  for (let i = 0; i < S * S; i++) if (!r.body[i] && (i % S > 0 && r.body[i - 1] || i % S < S - 1 && r.body[i + 1] || r.body[i - S] || r.body[i + S])) ring.push(i)
  for (const i of ring) put([i % S, i / S | 0], WING.outline, 2)
  for (const s of [-1, 1]) put(T(s * E.x - .2 * (ca + sa), E.y - .2 * (ca - sa)), WING.fill, 0)
  if (still) put(T(0, DF.jaw.y), JAW, 0)
  return r.p.done()
}

const art = marsh(47).art, main = document.querySelector('main')!, n = DF.flapFrames, cache = new Map<string, HTMLCanvasElement>()
const frameOf = (st: Style | null, head: number, f: number) => {
  if (!st) return wear('azure')(head, f)[0]
  const key = st.name + head + '/' + f
  if (!cache.has(key)) cache.set(key, draw(st, head * 2 * Math.PI / DF.headings, Math.sin(2 * Math.PI * f / n), Math.sin(2 * Math.PI * f / n + DF.hindLead), false))
  return cache.get(key)!
}

const cards = [null, ...STYLES].map((st, i) => {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${st ? `<b>${i}</b>${st.name}` : 'Now in the game'}</h2><p>${st ? st.about : 'For comparison'}</p>`
  const mk = (w: number, h: number, zoom: number) => {
    const c = sec.appendChild(document.createElement('canvas'))
    Object.assign(c, { width: w, height: h })
    Object.assign(c.style, { width: w * zoom + 'px', height: h * zoom + 'px' })
    return c.getContext('2d')!
  }
  return { st, big: mk(S + 4, S + 4, 6), game: mk(132, 80, 3) }
})

function frame(ms: number) {
  const t = ms / 1000, f = Math.floor(t * FLY.beat * n) % n, a = t * .5, head = (Math.round((a + Math.PI) / (2 * Math.PI) * DF.headings) % DF.headings + DF.headings) % DF.headings
  for (const { st, big, game } of cards) {
    big.fillStyle = '#66702e'
    big.fillRect(0, 0, S + 4, S + 4)
    big.fillStyle = '#1d4152'
    big.fillRect(S + 4 >> 1, 0, S + 4, S + 4)
    big.drawImage(frameOf(st, 0, f), 2, 2)
    game.drawImage(art, 250, 150, 132, 80, 0, 0, 132, 80)
    game.drawImage(frameOf(st, head, f), Math.round(66 + Math.cos(a) * 40) - (S >> 1), Math.round(40 + Math.sin(a) * 20) - (S >> 1))
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
