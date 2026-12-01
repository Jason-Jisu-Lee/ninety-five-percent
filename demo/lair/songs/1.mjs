const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['lp', 3600, .7], ['hp', 70, .7]]

export default {
  title: 'Electric piano and guitar',
  bpm: 80,
  parts: {
    g: {
      inst: 'nylon', gain: 2.9, pan: .12, rev: .3, del: .1, eq: guitarEq, mml: `k-3 v10 q8 l8
| o5 e4. d c4 <a4
| o4 b4. >c d2
| o5 d4 e d <b4 g4
| o4 a2. r >c
| o5 f4. e d4 c4
| o5 d4. c <a4 b4
| o5 c2 ^8 <g >e4
| o5 d4 <b-4 >c4 d4
v11
| o5 e4. d c <a >c4
| o4 b4 >c d ^4 g4
| o5 g4. e d4 <b4
| o5 c4 <a2 r >c
| o5 f4. e d c d4
| o5 e4. c d4 <b4
| o5 c2. r4
| r4 o4 b >d e4 g+4
v12
| o5 a4. g e4 c4
| o5 d4 e g ^4 d4
| o5 e4. g a4 >c4
| o5 b4. g e2
| o5 f4. e d4 a4
| o5 g4. e d4 b4
| o6 c4. <a f4 a4
| o5 g2 ^8 a b4
v10
| o5 e4. d c4 <a4
| o4 b4. >c d2
| o5 d4 e d <b4 g4
| o4 a2. r >c
| o5 f4. e d4 c4
| o5 d4. c <a4 b4
v9
| o5 c2. <g4
| o5 d1 |`,
    },
    p: {
      inst: 'ep', gain: 0.32, pan: -.1, spread: .25, rev: .25, strum: .009, trem: .14, eq: [['lp', 3800, .7]], mml: `k-3 v8 q8 l8 o3
| {a>ce}4. {a>ce}^2
| {gb>de}4. {gb>de}^2
| {b>deg}4. {b>deg}^2
| {g>ce}4. {g>ce}^2
| {fa>c}4. {fa>ce}^2
| {fa>cd}2 {fb>d}2
| {ega>d}4. {ega>d}^2
| {fb->d}2 {eb->d}2
v9
| {a>ce}4. {a>ce}4. {a>ce}4
| {gb>de}4. {gb>de}^2
| {b>deg}4. {b>deg}4. {b>deg}4
| {g>ce}4. {g>ce}^2
| {fa>c}4. {fa>ce}4. {fa>ce}4
| {fa>cd}2 {fb>d}2
| {ega>d}4. {ega>d}^2
| {g+b>de}4. {g+b>de}^2
v10
| {g>ce}4. {g>ce}4. {g>ce}4
| {gb>d}4. {gb>d}^2
| {a>ce}4. {a>ce}4. {a>ce}4
| {g>ce}4. {g>de}^2
| {fa>c}4. {fa>ce}4. {fa>ce}4
| {gb>d}4. {gb>de}^2
| {a>ce}4. {a>cg}4. {a>cg}4
| {fa>cd}2 {fb>d}2
v8
| {a>ce}4. {a>ce}^2
| {gb>de}4. {gb>de}^2
| {b>deg}4. {b>deg}^2
| {g>ce}4. {g>ce}^2
| {fa>c}4. {fa>ce}^2
| {fa>cd}2 {fb>d}2
| {ega>d}4. {ega>d}^2
v7
| {ega>d}1 |`,
    },
    c: {
      inst: 'vibes', gain: 0.53, pan: .3, rev: .4, eq: [['lp', 4000, .7]], mml: `k-3 v7 q8 l8
[| r1]8
| o4 a1
| o4 g2 b2
| o4 b2 g2
| r4 o4 e4 g4 e4
| o4 a1
| o4 a2 g2
| o4 e4 g4 a4 >d4
| o4 g+2 b2
v8
| o4 e2 g2
| o4 g2 b2
| o4 a2 >c2
| o5 c2 <g4 >d4
| o4 a2 >c2
| o4 b2 >d2
| o5 c2 <a2
| o5 c2 <b2
v7
| o4 a1
| o4 g2 b2
| o4 b2 g2
| r4 o4 e4 g4 e4
| o4 a1
| o4 a2 g2
| o4 e4 g4 a4 >d4
| o4 g1 |`,
    },
    w: {
      inst: 'bass', gain: 0.5, rev: .04, human: [.004, .05], mml: `k-3 v11 q8 l8
| o2 f2. a4
| o2 g2. f4
| o2 e2. g4
| o2 a2 ^8 g e4
| o2 d2. f4
| o2 g2. b4
| o3 c2. <a4
| o2 g2 >c4 e4
| o2 f2. a4
| o2 g2. f4
| o2 e2. g4
| o2 a2 ^8 g e4
| o2 d2. f4
| o2 g2. b4
| o3 c2. <b4
| o2 e2. g+4
| o2 a2. g4
| o2 e2. g4
| o2 f2. g4
| o2 e2. c4
| o2 d2 f4 d4
| o2 e2 g4 e4
| o2 f2 a4 f4
| o2 g2. g4
| o2 f2. a4
| o2 g2. f4
| o2 e2. g4
| o2 a2 ^8 g e4
| o2 d2. f4
| o2 g2. b4
| o3 c2. <g4
| o2 c1 |`,
    },
    n: {
      inst: 'kit', gain: 1.35, rev: .12, human: [.004, .1], mml: `v9 l8
[| r1]8
| k4 i4 r k i4 | k4 i4 k4 i4 | k4 i4 r k i4 | k4 i4 k k i i
| k4 i4 r k i4 | k4 i4 k4 i4 | k4 i4 r k i4 | k4 i4 k4 i i
| k4 s4 r k s4 | k4 s4 k4 s4 | k4 s4 r k s4 | k4 s4 k k s4
| k4 s4 r k s4 | k4 s4 k4 s4 | k4 s4 r k s4 | k4 s4 k s s s
| k4 i4 r k i4 | k4 i4 k4 i4 | k4 i4 r k i4 | k4 i4 k4 i4
| k4 i4 r k i4 | k4 i4 r2 | r1 | r1 |`,
    },
    h: {
      inst: 'kit', gain: 2.7, pan: .2, rev: .1, human: [.005, .15], mml: `l8
[| r1]8 [| v5 h v3 h v4 h v3 h v5 h v3 h v4 h v3 h]22 [| r1]2 |`,
    },
  },
}
