const R = `
| o4 e4 a g e4 d e
| o4 a4 e d c4 <a4
| o4 e4 a g e4 g a
| o5 c4 <a g e4 d4`
const R2 = `
| o4 e4 a g e4 d e
| o4 a4 >c <a f+4 e4
| o4 e4 a g e4 g a
| o5 d4 c <a f+4 e4`
const roll = `
| o3 f >c e a >c <a e c
| o3 g >d g b >d <b g d
| o3 a >e a b >e <b a e
| o3 a >e a >c e c <a e
| o3 f >c e a >c <a e c
| o3 g >d g b >d <b g d
| o3 a >e a b >e <b a e
| o3 e b >e g b g e <b`
const vamp = '| {g>ce}2 ^8 {g>ce}8 ^4 | {f+>ce}2 ^8 {f+>ce}8 ^4'
const open = '| o2 a2. r4 | o3 d2. r4'
const bA = '| o2 a4 ^8. a16 r8 a4 e8', bD = '| o2 d4 ^8. d16 r8 d4 g8'
const ka = '| K r r r r r r r r r K r r r r r', kb = '| K r r K r r r r r K K r r r r r', sa = '| r4 S4 r4 S4', sc = '| r4 S4 r4 S8 S16 S16'
const ha = '| [v5 H r v3 H r]4', hb = '| v5 H r v3 H r v5 H r v3 H v2 H v5 H r v3 H r v5 H r v3 H r', hc = '| [v5 H r v3 H r]3 v5 H r v4 O r', hd = '| v8 t r v3 H r [v5 H r v3 H r]3'

export default {
  title: 'Koto and shakuhachi',
  bpm: 86,
  swing: .57,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .095,
  tone: 4800,
  rt: 2.4,
  parts: {
    o: {
      inst: 'koto', gain: 2.4, pan: .14, rev: .34, del: .1, eq: [['pk', 1800, .9, -3], ['pk', 2800, 1, -4], ['lp', 3000, .7], ['hp', 90, .7]], human: [.006, .1], mml: `k-2 v8 q8 l8 ${R}
v10 ${R}
v8 ${R} ${R}
v7 ${roll}
v9 ${R2} ${R}
v8 ${R}
| o4 e4 a g e4 d e
| o4 a4 e d c4 <a4 |`,
    },
    d: {
      inst: 'koto', gain: 2.4, pan: -.2, rev: .3, eq: [['lp', 3000, .7], ['hp', 60, .7]], human: [.006, .1], mml: `k-2 v8 q8 l8
[${open}]8
[| r1]8
[${open}]7 |`,
    },
    f: {
      inst: 'shaku', gain: .4, pan: -.05, rev: .5, del: .1, late: .014, eq: [['lp', 3400, .7]], human: [.01, .06], mml: `k-2 v9 q8 l8
[| r1]8
| o5 e2. d4
| o5 e4 a2 e4
| o5 a2. g4
| o5 e2 d2
| o5 c4 d4 e2
| ^4 f+4 a4 >c4
| o5 a1
| r1
v9
| o5 c2 e2
| o5 d2 b2
| o5 a2. g4
| o5 e2. r4
| o5 c2 e2
| o5 d2 g2
| o5 a2. g4
| o5 e2 r2
v9
| r4 o5 e4 a2
| ^4 f+4 e2
| o5 d4 e4 a2
| ^4 e4 d4 c4
| o5 e2. d4
| o5 e4 a2 e4
| o5 a2. g4
| o5 e1
[| r1]6 |`,
    },
    p: {
      inst: 'ep', gain: .28, pan: -.14, spread: .25, rev: .3, strum: .012, trem: .14, late: .006, eq: [['lp', 3800, .7]], mml: `k-2 v6 q8 l8 o3
[${vamp}]8
| {a>ce}2 ^8 {a>ce}8 ^4
| {gb>de}2 ^8 {gb>de}8 ^4
| {g>ce}2 ^8 {g>ce}8 ^4
| {g>ce}1
| {a>ce}2 ^8 {a>ce}8 ^4
| {gb>de}2 ^8 {gb>de}8 ^4
| {g>ce}2 ^8 {g>ce}8 ^4
| {gb>d}1
[${vamp}]7 |`,
    },
    w: {
      inst: 'bass', gain: .45, rev: .04, late: .004, human: [.004, .06], mml: `k-2 v8 q8 l16
| o2 a1 | o2 d1 | o2 a1 | o2 d2. e4
v10 [${bA} ${bD}]6
| o2 f4 ^8. f16 r8 f4 f8
| o2 g4 ^8. g16 r8 g4 g8
| o2 a4 ^8. a16 r8 a4 a8
| o2 a4 ^8. a16 r8 a4 g8
| o2 f4 ^8. f16 r8 f4 f8
| o2 g4 ^8. g16 r8 g4 g8
| o2 a4 ^8. a16 r8 a4 a8
| o2 e4 ^8. e16 r8 e4 g8
[${bA} ${bD}]7 |`,
    },
    k: {
      inst: 'kit', gain: .8, rev: .06, human: [.003, .08], mml: `v10 l16
[| r1]4
[${ka} ${kb}]17 |`,
    },
    s: {
      inst: 'kit', gain: 1.3, rev: .16, late: .012, human: [.004, .1], mml: `v9 l16
[| r1]3 | r2. r8 v6 S16 S16
v9 [[${sa}]3 ${sc}]7 [${sa}]6 |`,
    },
    h: {
      inst: 'kit', gain: 1.3, pan: .22, rev: .1, human: [.006, .18], mml: `l16
[| [v3 a r v2 a r]4]4
[${ha} ${hb} ${ha} ${hc}]3
${hd} ${hb} ${ha} ${hc} ${hd} ${hb} ${ha} ${hc}
[${ha} ${hb} ${ha} ${hc}]3 ${ha} ${hb} |`,
    },
  },
}
