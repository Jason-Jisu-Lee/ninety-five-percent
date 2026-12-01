export default {
  title: 'Harp and flute',
  bpm: 84,
  rt: 2.6,
  parts: {
    f: {
      inst: 'flute', gain: 0.5, pan: .08, rev: .45, del: .08, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `k2 v10 q8 l8
[| r1]2
| o4 g4 >e2 d4
| o5 d2. <b4
| o5 c4 e2 d c
| o4 b2. r4
| o4 a4 >f2 e4
| o5 e2. c4
| o5 d4 f2 e d
| o5 d2 c4 <b4
v11
| o5 c4 f2 e4
| o5 d4 g2 f4
| o5 e4 b2 a g
| o5 a2 ^8 g e4
| o5 f4. e d4 f4
| o5 a-2. f4
| o5 g2. e4
| o5 d2 c4 <b4
v10
| o4 g4 >e2 d4
| o5 d2. <b4
| o5 c4 e2 g4
| o5 g2. e4
| o5 f4 a2 g4
| o5 g2 e4 c4
| o5 d4 f4 e4 d4
| o5 c1
v9
| r4 o4 g4 >e2
| o5 d1 |`,
    },
    a: {
      inst: 'harp', gain: 2.1, pan: -.15, spread: .3, rev: .35, strum: .032, eq: [['pk', 1800, .9, -3], ['lp', 3800, .7], ['hp', 60, .7]], mml: `k2 v9 q8 l8
| o3 c g >d e g e d <g
| o3 c a >c e a e c <a
| o3 c g >d e g e d <g
| o2 b >g >d g b g d <g
| o2 a >e >c e g e c <e
| o2 g >e b >e g e <b e
| o2 f >c a >c f c <a c
| o2 e >c g >c e c <g c
| o2 d a >f a >c <a f <a
| o2 g >d g >c d c <b g
v10
| o3 {f>ca}4 o4 c f o3 {a>cf}4 o4 c a
| o3 {g>db}4 o4 d g o3 {b>dg}4 o4 d b
| o3 {eb>g}4 o4 b >d o3 {gb>e}4 o4 b >e
| o3 {a>eg}4 o4 c e o3 {a>ce}4 o4 e g
| o3 {da>f}4 o4 a >c o3 {fa>d}4 o4 a >d
| o3 {f>ca-}4 o4 d f o3 {a->cf}4 o4 d a-
| o3 {cg>e}4 o4 g >c o3 {eg>c}4 o4 e g
| o3 {g>d>c}4 o4 g >c o4 d c o3 {gb>d}4
v9
| o3 c g >e g >c <g e <g
| o2 b >g >d g b g d <g
| o2 a >e >c e a e c <e
| o2 g >e b >e g e <b e
| o2 f >c a >c f c <a c
| o2 e >c g >c e c <g c
| o2 d a >f a o2 g >d f b
| o3 c g >c e g e c <g
v8
| o3 c a >c e a e c <a
| o3 {cg>deg}1 |`,
    },
    c: {
      inst: 'vibes', gain: 0.45, pan: .3, rev: .45, eq: [['lp', 4000, .7]], mml: `k2 v7 q8 l8
| o4 {eg}1
| o4 {ea}1
| o4 e2 g2
| o4 g2 d2
| o4 a2 g2
| o4 e4 g4 b4 >d4
| o5 c2 <a2
| o4 g2 e2
| o4 f2 a2
| o4 g1
v8
| o4 {a>c}1
| o4 {b>d}1
| o4 {gb}1
| o4 {g>c}1
| o4 {fa}1
| o4 {fa-}1
| o4 {eg}1
| o4 {dg}1
v7
| o4 e2 g2
| o4 g2 d2
| o4 a2 >c2
| o4 e4 g4 b4 g4
| o5 c2 <a2
| o4 g2 e2
| o4 f2 d2
| o4 e2 g2
| o4 {ea}1
| o4 {eg}1 |`,
    },
    w: {
      inst: 'bass', gain: 0.55, rev: .05, human: [.004, .05], mml: `k2 v10 q8 l8
| o3 c1 | o3 c1
| o3 c1 | o2 b1 | o2 a1 | o2 g1 | o2 f1 | o2 e1 | o2 d1 | o2 g1
| o2 f2. a4 | o2 g2. g4 | o2 e2. g4 | o2 a2. e4 | o2 d2. d4 | o2 f2. d4 | o3 c2. <a4 | o2 g1
| o3 c1 | o2 b1 | o2 a1 | o2 g1 | o2 f1 | o2 e1 | o2 d2 g2 | o3 c1
| o3 c1 | o3 c1 |`,
    },
  },
}
