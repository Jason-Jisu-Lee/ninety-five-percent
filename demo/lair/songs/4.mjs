const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['lp', 3600, .7], ['hp', 70, .7]]

export default {
  title: 'Game Boy lead over a band',
  bpm: 88,
  parts: {
    a: {
      inst: 'pulse', gain: 0.78, pan: .05, rev: .35, del: .16, eq: [['lp', 3400, .7]], mml: `v9 q8 l8
[| r1]2
| o5 e4. c <a4 >c4
| o5 d4. <b g2
| o4 a4 >c d f4 e d
| o5 e2. r4
| o5 e4. c <a4 >e4
| o5 g4. e d2
| o5 c4 e d c4 <a4
| o5 c2 <b2
v10
| o5 a4. g f4 c4
| o5 d4 g4 ^8 f e d
| o5 g4. e d4 e4
| o5 c2 ^8 <a >c e
| o5 a4. g f4 a4
| o5 b4. a g4 d4
| o5 e2. d c
| o4 b-2 >c4 d4
v9
| o5 e4. c <a4 >c4
| o5 d4. <b g2
| o4 a4 >c d f4 e d
| o5 e2. r4
| o5 e4. f g4 e4
| o5 d2 ^8 c d4
| o5 c1
| r1 |`,
    },
    g: {
      inst: 'nylon', gain: 2.1, pan: .3, rev: .3, eq: guitarEq, mml: `v7 q8 l8
[| r1]2
| o4 c4 e a ^4 e4
| o3 b4 >d g ^4 d4
| o3 a4 >c f ^4 c4
| o3 g b >e g b4 g4
| o4 c4 e a ^4 e4
| o3 b4 >d g ^4 d4
| o4 c4 e g ^4 e4
| o4 d4 g d ^4 g4
v8
| o3 a >c f a f c <a >c
| o3 b >d g b g d <b >d
| o3 b >e g b g e <b >e
| o4 c e a >c <a e c e
| o4 c f a >c <a f c f
| o4 d g b >d <b g d g
| o4 e g >c e c <g e g
| o4 e g b- >c <b- g e g
v7
| o4 c4 e a ^4 e4
| o3 b4 >d g ^4 d4
| o3 a4 >c f ^4 c4
| o3 g b >e g b4 g4
| o4 c4 e a ^4 e4
| o4 d4 f a ^4 f4
| o4 e4 g >d ^2
| r1 |`,
    },
    p: {
      inst: 'ep', gain: 0.38, pan: -.2, spread: .25, rev: .25, strum: .009, trem: .14, eq: [['lp', 3800, .7]], mml: `v8 q8 l8 o3
| {a>ce}4. {a>ce}^2
| {gb>d}4. {gb>d}^2
| {a>ce}4. {a>ce}^2
| {gb>d}4. {gb>d}^2
| {fa>c}4. {fa>c}^2
| {egb}4. {egb}^2
| {a>ce}4. {a>ce}^2
| {gb>d}4. {gb>d}^2
| {g>ce}4. {g>ce}^2
| {g>cd}2 {gb>d}2
v9
| {a>cf}4. {a>cf}4. {a>cf}4
| {b>dg}4. {b>dg}^2
| {gb>d}4. {gb>d}4. {gb>d}4
| {g>ce}4. {g>ce}^2
| {a>cf}4. {a>cf}4. {a>cf}4
| {b>dg}4. {b>dg}^2
| {g>ce}4. {g>ce}4. {g>ce}4
| {gb->e}2 {gb->e}2
v8
| {a>ce}4. {a>ce}^2
| {gb>d}4. {gb>d}^2
| {fa>c}4. {fa>c}^2
| {egb}4. {egb}^2
| {a>ce}4. {a>ce}^2
| {fa>cd}2 {fa>cd}2
| {ega>d}1
| ^1 |`,
    },
    w: {
      inst: 'bass', gain: 0.47, rev: .04, human: [.004, .05], mml: `v11 q8 l8
| o2 f2. f4 | o2 e2. e4
| o2 f2 a4 f4 | o2 e2 g4 e4 | o2 d2 f4 d4 | o2 c2 e4 g4
| o2 f2 a4 >c4 | o2 e2 g4 b4 | o2 a2 g4 e4 | o2 g2. g4
| o2 f2 a4 f4 | o2 g2 b4 g4 | o2 e2 g4 b4 | o2 a2 >c4 <a4
| o2 f2 a4 >c4 | o2 g2 b4 >d4 | o3 c2 <g4 e4 | o2 c2 e4 g4
| o2 f2 a4 f4 | o2 e2 g4 e4 | o2 d2 f4 d4 | o2 c2 e4 g4
| o2 f2 a4 f4 | o2 g2. g4 | o2 c1 | ^1 |`,
    },
    n: {
      inst: 'kit', gain: 1.2, rev: .12, human: [.004, .1], mml: `v9 l8
[| r1]2
| k4 i4 r k i4 | k4 i4 k4 i4 | k4 i4 r k i4 | k4 i4 k4 i i
| k4 i4 r k i4 | k4 i4 k4 i4 | k4 i4 r k i4 | k4 i4 k k i4
| k4 s4 r k s4 | k4 s4 k4 s4 | k4 s4 r k s4 | k4 s4 k k s4
| k4 s4 r k s4 | k4 s4 k4 s4 | k4 s4 r k s4 | k4 s4 k s s s
| k4 i4 r k i4 | k4 i4 k4 i4 | k4 i4 r k i4 | k4 i4 k4 i4
| k4 i4 r k i4 | k4 i4 r2 | r1 | r1 |`,
    },
    h: {
      inst: 'kit', gain: 2.3, pan: .2, rev: .1, human: [.005, .15], mml: `l8
[| v5 h v3 h v4 h v3 h v5 h v3 h v4 h v3 h]24 [| r1]2 |`,
    },
  },
}
