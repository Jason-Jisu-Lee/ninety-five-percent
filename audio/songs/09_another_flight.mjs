const X = `
| r o4 a >c e ^8 d <b4
| o5 c <g e4 ^8 g b-4`
const Y = `
| r o4 a >c e ^8 g e4
| o5 d <b g4 ^8 b- >c+4`
const loop = `${X} ${Y}`
const left = `
| {fa>ce}4 ^16 r16 {fab>e}8 ^2
| {ega>d}4 ^16 r16 {g>c+e}8 ^2`
const walk = `
| o2 d4 ^16 r16 g8 ^4 b4
| o3 c4 ^16 r16 <a8 ^4 >c+4`
const ka = '| K r r r r r K r r r K r r r r r', kb = '| K r r r r r r K r K r r r r r K', sa = '| r4 S4 r4 S4', sc = '| r4 S4 r4 S8 S16 S16'
const ha = '| [v5 H r v3 H r]4', hb = '| v5 H r v3 H r v5 H r v3 H v2 H v5 H r v3 H r v5 H r v3 H r', hc = '| [v5 H r v3 H r]3 v5 H r v4 O r'
const air = `
| o4 a1
| o4 g2 e2
| o4 a2 b2
| o4 g2 e2`

export default {
  title: 'Another Flight',
  bpm: 92,
  swing: .58,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .095,
  tone: 4800,
  rt: 2.2,
  parts: {
    r: {
      inst: 'piano', gain: 1.8, pan: .08, rev: .3, del: .06, opts: { pedal: .2 }, eq: [['pk', 1800, .9, -3], ['lp', 3400, .7]], human: [.006, .1], mml: `k-2 v7 q8 l8 ${loop}
v9 ${loop} ${loop}
v8 ${loop} ${loop}
v9
| o5 a4. g e4 c4
| o5 a-4. g f4 d4
| o5 g4. e d4 <b4
| o5 c+4. e g4 b-4
| o5 a4. f d4 f4
| o5 g4. f d4 <b4
| o5 c2. r4
| r2 o4 e g b- >c+
v8 ${loop} ${loop} ${loop} ${X} |`,
    },
    l: {
      inst: 'piano', gain: .75, pan: -.12, spread: .3, rev: .28, strum: .01, opts: { pedal: .1 }, eq: [['lp', 3400, .7]], human: [.006, .1], mml: `k-2 v7 q8 l16 o3
[${left}]10
v8
| {a>ce}2 ^8 {a>ce}8 ^4
| {a->cd}2 ^8 {a->cd}8 ^4
| {gb>d}2 ^8 {gb>d}8 ^4
| {g>c+e}2 ^8 {g>c+e}8 ^4
| {fa>c}2 ^8 {fa>c}8 ^4
| {fb>d}2 ^8 {fb>d}8 ^4
| {ega>d}2 ^8 {ega>d}8 ^4
| {g>c+e}1
v7 [${left}]7 |`,
    },
    f: {
      inst: 'flute', gain: .44, pan: -.06, rev: .46, del: .1, late: .012, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `k-2 v9 q8 l8
[| r1]12
| r2 o5 a2
| ^4 g e e2
| r2 o5 b2
| ^4 a g g2
| r4 o5 d e a4. g
| o5 e2 r e g b-
| o5 a2 ^8 g e d
| o5 e2. r4
[| r1]8
| r4 o5 d e a4. g
| o5 e2 r e g b-
| o5 a2 ^8 g e d
| o5 e2. r4
| r2 o5 a2
| ^4 g e e2
| r4 o5 e g b4. a
| o5 g2. r4
[| r1]6 |`,
    },
    c: {
      inst: 'vibes', gain: .5, pan: .34, rev: .42, eq: [['lp', 4000, .7]], mml: `k-2 v7 q8 l8
[| r1]28 ${air} ${air}
[| r1]6 |`,
    },
    w: {
      inst: 'bass', gain: .45, rev: .04, late: .004, human: [.004, .06], mml: `k-2 v8 q8 l16
[${walk}]2
v10 [${walk}]8
| o2 f4 ^8. f16 r8 f4 f8
| o2 f4 ^8. f16 r8 f4 f8
| o2 e4 ^8. e16 r8 e4 e8
| o2 a4 ^8. a16 r8 a4 >c+8
| o2 d4 ^8. d16 r8 d4 f8
| o2 g4 ^8. g16 r8 g4 b8
| o3 c4 ^8. c16 r8 c4 <b8
| o2 a2 a4 >c+4
[${walk}]7 |`,
    },
    k: {
      inst: 'kit', gain: .8, rev: .06, human: [.003, .08], mml: `v10 l16
[| r1]4
[${ka} ${kb}]19 |`,
    },
    s: {
      inst: 'kit', gain: 1.3, rev: .16, late: .012, human: [.004, .1], mml: `v9 l16
[| r1]3 | r2. r8 v6 S16 S16
v9 [[${sa}]3 ${sc}]8 [${sa}]6 |`,
    },
    h: {
      inst: 'kit', gain: 1.3, pan: .22, rev: .1, human: [.006, .18], mml: `l16
[| [v3 H r v2 H r]4]4
[${ha} ${hb} ${ha} ${hc}]9 ${ha} ${hb} |`,
    },
  },
}
