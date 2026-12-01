const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['lp', 3600, .7], ['hp', 70, .7]]
const hook = `
| o5 e4. e ^4 d c
| o5 d4. d ^4 <b >d
| o5 g4. e ^4 d4
| ^4 c4 r c d e
| o5 a4. a ^4 g e`
const last = `${hook}
| o5 g4. g ^4 a b
| o6 c2 ^8 <g e d
| o5 c1`
const fade = `${hook}
| o5 g4. g ^4 f d |`
const comp = `
| {a>ce}4. {a>ce}4. {a>ce}4
| {gb>d}4. {gb>d}4. {gb>d}4
| {gb>e}4. {gb>e}4. {gb>e}4
| {a>ce}4. {a>ce}^2
| {a>cf}4. {a>cf}4. {a>ce}4
| {gb>d}4. {gb>d}4. {fb>d}4`
const under = `
| o4 a2. >c4
| o4 b2. g4
| o4 b2 g2
| r2 o4 e4 a4
| o5 c2. <a4
| o4 b2. >d4`
const drive = `
| o2 f4. f4. >c <a
| o2 g4. g4. >d <b
| o2 e4. e4. b g
| o2 a4. a4. e g
| o2 f4. f4. a >c
| o2 g4. g4. b >d`
const beat = '| k4 s k r4 s4 | k4 s k r k s4 | k4 s k r4 s4 | k4 s k r s s4 | k4 s k r4 s4 | k4 s k r k s4'
const hats = '| v5 h v3 h v4 h v3 h v5 h v3 h v4 h v3 h'
const soft = '| v3 h v2 h v3 h v2 h v3 h v2 h v3 h v2 h'

export default {
  title: 'Royal Road',
  bpm: 88,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .097,
  hush: [[5306, 5376, .3]],
  parts: {
    g: {
      inst: 'nylon', gain: 2.9, pan: .12, rev: .3, del: .1, late: .006, eq: guitarEq, mml: `k-4 v8 q8 l8
| o4 c e a2.
| o4 d g b2.
| o4 b >d g2.
| o5 e2 c2
v10
| r4 o4 g4 >c4 e d
| ^2 r4 <b >c
| o5 c4. <b a4 >c4
| o4 g2. r4
| r4 o4 a4 >c4 f e
| ^2 r4 d c
| o5 d4. c <a4 >c4
| o5 d2. r4
v11 ${hook}
| o5 g4. g ^4 f d
| o5 e2. d c
| o5 d2. r4
v5
| o3 f >c f a >c <a f c
| o3 e >c e g >c <g e c
| o3 d a >d f a f d <a
| o3 g >c d g o3 g b >d g
v11
| o5 c4. d e4 c4
| o5 d4. e g4 e4
v12
| o5 e4. f a4 g4
| o5 d e f g a r r4
k-2 v12 ${last}
v11 ${fade}`,
    },
    f: {
      inst: 'flute', gain: .42, pan: -.05, rev: .45, del: .06, late: .01, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `k-4 v8 q8 l8
[| r1]20
| r4 o4 a4 >c4 f e
| ^2 r4 d c
| o5 d4. c <a4 >c4
| o5 d2 e4 g4
| o5 e1
| o5 d1
v9
| o5 e2 f2
| o5 g2 a r r4
k-2 v10 ${last}
v9 ${fade}`,
    },
    p: {
      inst: 'ep', gain: .34, pan: -.12, spread: .25, rev: .25, strum: .009, trem: .14, eq: [['lp', 3800, .7]], mml: `k-4 v7 q8 l8 o3
| {a>ce}4. {a>ce}^2
| {gb>de}4. {gb>de}^2
| {b>deg}4. {b>deg}^2
| {g>ce}4. {g>ce}^2
v8
| {eg>cd}4. {eg>cd}^2
| {gb>d}4. {gb>d}^2
| {g>ce}4. {g>ce}^2
| {g>ce}2. {g>ce}4
| {a>cf}4. {a>cf}^2
| {g>ce}4. {g>ce}^2
| {fa>c}4. {fa>c}^2
| {fa>cd}2 {fb>d}2
v9 ${comp}
| {g>ce}4. {g>ce}4. {g>cd}4
| {fa>cd}2 {fb>d}2
v8
| {a>cf}4. {a>cf}^2
| {g>ce}4. {g>ce}^2
| {fa>c}4. {fa>c}^2
| {fa>cd}2 {fb>d}2
v9
| {g>ce}4. {g>ce}4. {g>ce}4
| {gb>d}4. {gb>d}4. {gb>d}4
v10
| {g>ce}4 {g>ce}4 {fa>c}4 {fa>c}4
v11
| {fa>c}4 {fa>c}4 {g>c+e} r r4
k-2 v10 ${comp}
| {g>ce}4. {g>ce}4. {g>ce}4
| {g>cd}4. {g>ce}^2
v9 ${comp} |`,
    },
    c: {
      inst: 'vibes', gain: .5, pan: .32, rev: .4, eq: [['lp', 4000, .7]], mml: `k-4 v7 q8 l8
[| r1]4
| o4 e2 g2
| o4 d4 g4 b4 r4
| o4 e1
| r4 o5 e4 d4 c4
| o4 f2 a2
| o4 e4 g4 >c4 r4
| o4 f1
| r4 o5 c4 <b4 a4
v8 ${under}
| o4 g2 >c2
| r4 o5 c4 <b4 g4
[| r1]4
| o4 e2 a2
| o4 g2 b2
v9
| o5 c2 d2
| o5 d2 e r r4
k-2 v9 ${under}
| o5 e2. d4
| o5 c2 <g2
v8 ${under} |`,
    },
    a: {
      inst: 'harp', gain: 1.6, pan: -.2, spread: .35, rev: .4, strum: .03, eq: [['pk', 1800, .9, -3], ['lp', 3800, .7], ['hp', 60, .7]], mml: `k-4 v7 q8 l8
[| r1]12
| o2 {f>cfa>ce}1
[| r1]15
k-2 v10
| o2 {f>cfa>cea}1
[| r1]3
v8
| o2 {f>cfa>ca}1
| r1
v9
| o2 {cg>ceg>ce}1
| r1
v8
| o2 {f>cfa>ce}1
[| r1]5 |`,
    },
    w: {
      inst: 'bass', gain: .45, rev: .04, human: [.004, .05], mml: `k-4 v10 q8 l8
| o2 f1
| o2 g1
| o2 e1
| o2 a2. g4
v11
| o3 c4. c ^2
| o2 b4. b ^2
| o2 a4. a ^2
| o2 g4. g ^2
| o2 f4. f ^2
| o2 e4. e ^2
| o2 d4. d ^2
| o2 g4. g ^4 g4
| o2 f4. f4. >c4
| o2 g4. g4. >d4
| o2 e4. e4. b4
| o2 a4. a4. e4
| o2 f4. f4. a4
| o2 g4. g4. b4
| o3 c4. c4. <a4
| o2 g2 g4 g4
v10
| o2 f4. f ^2
| o2 e4. e ^2
| o2 d4. d ^2
| o2 g4. g ^4 g4
v11
| o2 a4. a4. a4
| o2 b4. b4. b4
| o3 c4 c4 d4 d4
v12
| o2 g4 g4 a r r4
k-2 v12 ${drive}
| o3 c4. c4. <g e
| o2 c4. c4. e g
v11 ${drive} |`,
    },
    n: {
      inst: 'kit', gain: 1.05, rev: .12, human: [.004, .1], mml: `v7 l8
[| r1]4
| k4 i k r4 i4 | k4 i k r4 i4 | k4 i k r4 i4 | k4 i k r k i4
| k4 i k r4 i4 | k4 i k r4 i4 | k4 i k r4 i4 | k4 i k r i i i
v9 ${beat} | k4 s k r4 s4 | k4 s k t t u u
v7
| k4 i k r4 i4 | k4 i k r4 i4 | k4 i k r4 i4 | k4 i k r k i4
v9
| k4 s k r4 s4 | k4 s k r k s4
v10
| k4 s4 k4 s s
v11
| k4 t u k r r4
v10 ${beat} | k4 s k r4 s4 | k4 s k t t u u
${beat} |`,
    },
    h: {
      inst: 'kit', gain: 2.5, pan: .2, rev: .1, human: [.005, .15], mml: `l8
[| r1]8
[${soft}]4
[${hats}]8
[${soft}]4
[| v4 h v3 h v4 h v3 h v4 h v3 h v4 h v3 h]2
| v5 h v4 h v5 h v4 h v5 h v4 h v6 h v5 h
| v6 h v5 h v6 h v5 h v9 s r r4
[${hats}]14 |`,
    },
  },
}
