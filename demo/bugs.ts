import { WING } from '../data/dragonfly/colors'
import { FOREST as C } from '../data/look/palette'
import { bands, INK, line, oval, pair, type Dot } from '../world/creatures/strokes'

const AMBER = '#d9952f'
type Shape = (dot: Dot, f: number, t: number, k?: number, g?: number, side?: number) => void

function wing(dot: Dot, s: number, f: number, a0: number, c0: number, long: number, back: number, chord: number, col: string, edge = col) {
  for (let j = chord; j >= 0; j -= .5) line(dot, a0 - j * .3, s * c0, a0 - back * f - j, s * (c0 + (long - j * .45) * f), j < .5 ? edge : col, true)
}

const legs = (dot: Dot, g: number, col: string, list: number[][]) => list.forEach(([a0, c0, a1, c1], i) => pair(s => {
  const step = g * (i % 2 ? 1 : -1) * s * .9
  line(dot, a0, s * c0, a1 + step, s * c1, col, true)
}))

const flight = (dot: Dot, f: number, c0: number, long: number, chord: number) => pair(s => {
  wing(dot, s, f, -.5, c0, long, 3, chord, '#ecd9a4', '#a8823e')
  for (const [back, far] of [[1.6, .78], [chord * .75, .5]]) line(dot, -.5, s * c0, -.5 - 3 * f - back, s * (c0 + long * far * f), '#b8944e', true)
})

const shell = (dot: Dot, a0: number, c0: number, a1: number, c1: number, wide: number, col: string, lit: string) => pair(s => {
  for (let j = 0; j < wide; j += .5) line(dot, a0 - j * .35, s * (c0 + j * .9), a1 - j * .2, s * (c1 + j * .9), j > wide - 1 ? lit : col)
})

const reach = (k: number, rest: number[], open: number[], shut: number[]) => rest.map((v, i) => v + ((k < 0 ? open : shut)[i] - v) * Math.abs(k))

const small = (shape: Shape, by: number): Shape => (dot, ...rest) => shape((a, c, col, thin) => dot(a * by, c * by, col, thin), ...rest)

const locust: Shape = (dot, f) => {
  const fly = f > .35
  if (fly) pair(s => {
    wing(dot, s, f, -.5, 1.2, 6, 2.5, 3.5, '#e6dc9c', '#b4a45c')
    wing(dot, s, f, 1.8, 1.2, 5.5, 4, 1, '#77703a')
  })
  pair(s => {
    line(dot, 1, s * 1.3, -4, s * 2.3, '#a29a48')
    line(dot, .6, s * 1.7, -3.6, s * 2.7, '#8a8238')
    line(dot, -4, s * 2.3, -.5, s * 3, '#5e5828', true)
    line(dot, 2.2, s * 1.2, 3.4, s * 2.4, '#5e5828', true)
  })
  oval(dot, -2.6, 0, 3.6, 1.2, bands('#9a9644', '#7e7a36', 1.2))
  if (!fly) pair(s => {
    line(dot, 2, s * .7, -6.2, s * .5, '#6f6a34')
    line(dot, 1.6, s * .2, -6, s * .1, '#857e3e')
    for (const a of [-1, -3.5]) dot(a, s * .6, '#4a4626')
  })
  oval(dot, 1.6, 0, 1.6, 1.5, '#7e7a36')
  line(dot, .2, 0, 3, 0, '#a8a24e')
  oval(dot, 3.6, 0, 1, 1.1, '#9a9644')
  pair(s => {
    dot(3.9, s * 1.1, INK)
    line(dot, 4.4, s * .5, 6, s * 1.4, '#5e5828', true)
  })
}

const mantis: Shape = (dot, f, _t, k = 0, g = 0, side = 0) => {
  const fly = f > .35
  if (fly) pair(s => {
    wing(dot, s, f, -1.5, 1, 7.5, 2.5, 5.5, '#dcecc4', '#a6c48a')
    wing(dot, s, f, .2, 1, 6.5, 3.5, 1.5, '#5fae42', '#3f8a30')
  })
  legs(dot, fly ? 0 : g, '#3f7a34', fly ? [[0, .8, -3.5, 2.8], [-1.5, .8, -6.5, 3]] : [[0, .8, .5, 4.2], [-1.5, .8, -5, 4.4]])
  oval(dot, -5, 0, 4.2, 1.4, bands('#6cbf4a', '#62b244', 1.5))
  if (!fly) pair(s => {
    line(dot, -1, s * .6, -9, s * .3, '#4d9a3a')
    line(dot, -1, s * 1.1, -8.5, s * .8, '#78c858')
  })
  for (const c of [-.5, 0, .5]) line(dot, -.5, c, 4.5, c, c ? '#4d9a3a' : '#6cbf4a')
  pair(s => {
    const [ex, ey, tx, ty] = reach(side && s !== side ? 0 : k, [5.4, 2.4, 7.6, 1], [5.6, 6.4, 8.6, 8.6], [7.8, 1.4, 11.8, -1.6])
    line(dot, 4.2, s * .7, ex, s * ey, '#6cbf4a')
    line(dot, ex, s * ey, tx, s * ty, '#a6e07a')
    dot(tx - .6, s * (ty - .5), '#c8f09a')
  })
  oval(dot, 5.8, 0, .7, 1.6, '#6cbf4a')
  pair(s => {
    dot(6, s * 1.8, '#e6ff7a')
    line(dot, 6.4, s * .4, 8.4, s * 1.6, '#4d9a3a', true)
  })
}

export const MARSH: Record<string, Shape> = {
  cicada(dot, f) {
    if (f > .35) pair(s => {
      wing(dot, s, f, 0, 2, 4.5, 2.5, 2, WING.fill)
      wing(dot, s, f, 2.2, 2, 7.5, 2, 2.6, WING.fill, AMBER)
    })
    oval(dot, -2.6, 0, 3.4, 2.2, bands('#2a3222', '#55683a', 1.2))
    oval(dot, 1.4, 0, 2, 2.6, '#2a3222')
    pair(s => line(dot, .4, s * 1.2, 2.6, s * 1.2, '#9cc24a'))
    line(dot, 3.6, -2.4, 3.6, 2.4, '#3a4630')
    pair(s => dot(3.8, s * 2.6, C.red))
    if (f && f <= .35) pair(s => {
      line(dot, 1.5, s * 2.4, -7, s * 1.6, WING.fill, true)
      line(dot, 1.5, s * 1.6, -7, s * .8, WING.fill, true)
      line(dot, 2, s * 2.8, -3, s * 2.6, AMBER, true)
    })
  },
  locust: small(locust, .8),
  mantis,
  waterbug(dot, f, _t, k = 0) {
    if (f > .35) pair(s => wing(dot, s, f, 0, 3, 6.5, 2.5, 3.5, WING.fill, '#a08a62'))
    pair(s => {
      line(dot, -1, s * 3, -4.5, s * 5.5, '#4a3524', true)
      line(dot, 1, s * 3, 1.5, s * 5.2, '#4a3524', true)
      const ex = 6.6 + k, ey = 3.6 - .8 * k
      line(dot, 3.4, s * 2, ex, s * ey, '#5c432c')
      line(dot, ex, s * ey, 8 + 1.8 * k, s * (1.4 - 1.2 * k), '#8a6a44')
    })
    oval(dot, -1.5, 0, 5, 3.5, (a, c) => Math.abs(c) > 2.6 || a < -5.4 ? '#a08a62' : '#6e5236')
    line(dot, -6, 0, 0, 0, '#4a3524')
    pair(s => line(dot, 0, 0, 2.6, s * 2.6, '#4a3524'))
    oval(dot, 4, 0, 1, 1.7, '#4a3524')
    if (k) line(dot, 4.6, 0, 5.4 + k, 0, '#8a6a44')
    pair(s => dot(4.4, s * 1.6, INK))
  },
  hornet(dot, f) {
    if (f) pair(s => {
      wing(dot, s, f, 1.4, 1.4, 5.5, 5, 1.6, C.husk)
      wing(dot, s, f, 2.4, 1.4, 7, 4.5, 1.6, C.husk, AMBER)
    })
    oval(dot, -4, 0, 3.6, 2.1, bands(C.yellow, '#6a2c16', 1.4))
    dot(-8, 0, INK)
    dot(-.2, 0, INK)
    oval(dot, 1.8, 0, 1.9, 1.9, '#6a2c16')
    oval(dot, 4.5, 0, 1.2, 1.7, '#e8843a')
    pair(s => dot(4.8, s * 1.6, INK))
  },
  stagbeetle(dot, f, _t, k = 0, g = 0) {
    const open = f > .35
    if (open) flight(dot, f, 2.2, 8.5, 4.5)
    legs(dot, open ? 0 : g, '#33180f', [[1.5, 2.6, 2.5, 4.4], [-1, 2.8, -1.5, 4.6], [-3.5, 2.6, -5.5, 4.2]])
    if (open) {
      oval(dot, -3, 0, 3.4, 2, bands('#a05c30', '#6a341c', 1.2))
      shell(dot, 1.2, 1.8, -3.6, 5.2, 3, '#6a2e1e', '#94482a')
    } else {
      oval(dot, -2.6, 0, 4, 2.9, '#6a2e1e')
      line(dot, -6.4, 0, 1, 0, '#33180f')
    }
    oval(dot, 2.2, 0, 1.4, 2.7, '#4a2016')
    oval(dot, 4, 0, 1, 2.2, '#33180f')
    pair(s => {
      const [mx, my, tx, ty] = reach(k, [7.6, 3, 9.4, 1.2], [7.8, 4.8, 10.2, 4], [8, 2, 10.4, .3])
      line(dot, 4.6, s * 1.8, mx, s * my, '#c4532f')
      line(dot, mx, s * my, tx, s * ty, '#c4532f')
      dot(mx - .8, s * (my - 1.4), '#c4532f')
    })
  },
  rhinobeetle(dot, f, _t, k = 0, g = 0) {
    const open = f > .35
    if (open) flight(dot, f, 3, 10.5, 5.5)
    legs(dot, open ? 0 : g, '#1c1210', [[2.5, 3.4, 4, 5.6], [-1, 4, -1.5, 6], [-4.5, 3.6, -7, 5.4]])
    if (open) {
      oval(dot, -3.6, 0, 4.4, 2.9, bands('#84492a', '#4e2816', 1.4))
      shell(dot, 1.6, 2.6, -4.8, 7, 4, '#472618', '#7a4426')
    } else {
      oval(dot, -3.2, 0, 5, 4.1, (a, c) => Math.abs(c) > 1.2 && Math.abs(c) < 2.4 && a > -6.5 && a < -.5 ? '#7a4426' : '#472618')
      line(dot, -8, 0, 1.5, 0, '#1c1210')
    }
    oval(dot, 3, 0, 2, 3.5, '#2e1810')
    line(dot, 2.4, 0, 4.6, 0, '#7a4426')
    oval(dot, 5.4, 0, 1, 1.5, '#1c1210')
    const tip = 9.5 + 2 * Math.max(0, k)
    for (const c of [-.5, 0, .5]) line(dot, 5.5, c, tip, c, '#2e1810')
    pair(s => line(dot, tip, 0, tip + 1.5, s * 1.5, '#2e1810'))
  },
}
