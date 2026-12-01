const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['lp', 3600, .7], ['hp', 70, .7]]
const cell = (hi, lo) => `o4 v${hi} c v${lo} g >d <v${hi} c v${lo} g >d <v${hi - 1} c v${lo} g`
const turn = (hi, lo) => `o4 v${hi} c v${lo} g >d <v${hi} c v${lo} g >d v${hi - 1} e v${lo} d`
const cycle = (hi, lo) => `| ${cell(hi, lo)} | ${cell(hi, lo)} | ${cell(hi, lo)} | ${turn(hi, lo)}`
const three = (o, a, b, c) => `| o${o} ${a} ${b} ${c} o${o} ${a} ${b} ${c} o${o} ${a} ${b}`
const ask = o => `
| r4 o${o} e4 g4 a4
| ^2 g4 e4`
const more = o => `
| r4 o${o} e4 g4 a4
| ^4 >c4 <a4 g4`
const theme = `${ask(5)}
| o5 d2 c4 d4
| o5 e2. r4 ${more(5)}
| o5 a2 g4 e4
| o5 d2. r4`
const peak = o => `
| r4 o${o} e4 g4 a4
| o${o + 1} c2 <a4 >c4
| o${o + 1} d2. c4
| o${o + 1} d1
| o${o + 1} e1
| o${o + 1} d2 <b4 g4
| o${o} a2 >c4 <a4
| o${o} g2. r4`
const under = `
| o5 c1
| o5 d1
| o5 e2 c2
| o4 g2. r4`
const inner = `
| o4 a1
| o5 c1
| o4 g1
| o4 g2 >c4 d4
| o4 a1
| o4 g1
| o4 e2 g2
| o4 g2 >c4 d4`
const pad = `
| {a>ce}1
| {g>cd}1
| {g>ce}1
| {g>de}1`
const ground = '| o2 f1 | o2 g1 | o2 a1 | o2 e1'
const shake = (hi, lo) => `| v${hi} a v${lo} a v${hi} a v${lo} a v${hi} a v${lo} a v${hi} a v${lo} a`

export default {
  title: 'Slow build',
  bpm: 80,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .095,
  rt: 2.6,
  parts: {
    p: {
      inst: 'piano', gain: 1, pan: -.1, spread: .3, rev: .32, opts: { pedal: .35 }, eq: [['lp', 3800, .7]], human: [.005, .1], mml: `k-5 q8 l8
${cycle(5, 4)} ${cycle(6, 4)} ${cycle(6, 5)} ${cycle(7, 5)} ${cycle(8, 6)}
v9 ${three(4, 'a', '>c', 'e')} v8 ${three(4, 'g', '>c', 'd')} v9 ${three(4, 'a', '>c', 'e')} ${three(4, 'b', '>d', 'g')}
v10 ${three(5, 'c', 'e', 'g')} v9 ${three(4, 'b', '>d', 'g')} ${three(4, 'a', '>c', 'e')} v8 ${three(4, 'g', '>c', 'd')}
${cycle(7, 5)} ${cycle(6, 4)} |`,
    },
    g: {
      inst: 'nylon', gain: 3.3, pan: .14, rev: .34, del: .12, late: .006, eq: guitarEq, mml: `k-5 v8 q8 l8
[| r1]4 ${ask(4)}
[| r1]2 ${more(4)}
[| r1]2
v10 ${theme}
v11 ${peak(4)}
v9 ${theme} |`,
    },
    f: {
      inst: 'flute', gain: .42, pan: -.06, rev: .5, del: .08, late: .01, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `k-5 v5 q8 l8
[| r1]16 ${under}
v9 ${peak(5)}
v4
| o5 c1
| o5 d1
| o4 a1
| o4 g2. r4 ${under} |`,
    },
    c: {
      inst: 'vibes', gain: .5, pan: .32, rev: .45, eq: [['lp', 4000, .7]], mml: `k-5 v4 q8 l8
| o4 {a>e}1
| o4 {g>d}1
| o4 {a>e}1
| o4 {g>d}2. r4
v9
[| r1]2
| o5 d2 c4 d4
| o5 e2. r4
[| r1]2
| o5 a2 g4 e4
| o5 d2. r4
v5 ${inner}
v6 ${peak(5)}
v5 ${inner} |`,
    },
    e: {
      inst: 'ep', gain: .3, pan: -.2, spread: .25, rev: .3, strum: .012, trem: .14, eq: [['lp', 3800, .7]], mml: `k-5 v6 q8 l8 o3
[| r1]12 ${pad}
v7
| {a>ce}2 {a>ce}2
| {g>cd}2 {g>cd}2
| {g>ce}2 {g>ce}2
| {g>de}2 {g>de}2
v8
| {a>ce}2 {a>ce}2
| {g>cd}2 {g>cd}2
| {a>ce}2 {a>ce}2
| {gb>d}2 {gb>d}2
| {g>ce}2 {g>ce}2
| {gb>d}2 {gb>d}2
| {g>ce}2 {g>ce}2
| {g>cd}2 {g>cd}4. r
v7 ${pad}
v6 ${pad} |`,
    },
    w: {
      inst: 'bass', gain: .45, rev: .04, human: [.004, .05], mml: `k-5 v8 q8 l8
${ground}
v9 ${ground}
| o2 f1 | o2 g1 | o2 a1 | o2 e2. e4
| o2 f2. f4 | o2 g2. g4 | o2 a2. a4 | o2 e2. g4
v10
| o2 f2 f4 f4 | o2 g2 g4 g4 | o2 a2 a4 a4 | o2 e2 e4 e4
v10
| o2 f4 f4 f4 f4 | o2 g4 g4 g4 g4 | o2 a4 a4 a4 a4 | o2 b4 b4 b4 b4
| o3 c4 c4 c4 c4 | o2 b4 b4 b4 b4 | o2 a4 a4 a4 a4 | o2 g4 g4 g4 g4
v9 ${ground}
v8 ${ground} |`,
    },
    n: {
      inst: 'kit', gain: 1.2, rev: .14, human: [.004, .1], mml: `v6 l8
[| r1]12
| k4 r2. | k4 r2. | k4 r2. | k4 r2.
v7
| k4 r4 i4 r4 | k4 r4 i4 r4 | k4 r4 i4 r4 | k4 r4 i4 t u
v9
| k4 r4 s4 r4 | k4 r4 s4 r k | k4 r4 s4 r4 | k4 r4 s4 t u
| k4 r4 s4 r4 | k4 r4 s4 r k | k4 r4 s4 r4 | k4 r4 s4 r4
v6
[| k4 r2.]8 |`,
    },
    h: {
      inst: 'kit', gain: 1.2, pan: .2, rev: .12, human: [.005, .15], mml: `l8
[| r1]16
[${shake(3, 2)}]4
[${shake(4, 3)}]8
[${shake(3, 2)}]8 |`,
    },
  },
}
