const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['lp', 3600, .7], ['hp', 70, .7]]

export default {
  title: 'Passed Down',
  bpm: 96,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .095,
  rt: 2.4,
  parts: {
    g: {
      inst: 'nylon', gain: 2.9, pan: .2, rev: .32, del: .1, late: .004, eq: guitarEq, mml: `v9 q8 l8
| o4 d1
| r2 o4 d2
| o4 d1
| r2 v8 o4 e2
v10
| o4 f+2 ^8 e f+ g
| o4 a1
v7
| r4 o4 b >d f+4 r4
| r1
| r1
| r2 v8 o4 b-2
v10
| o4 a2 ^8 g f+ e
| ^1
v8
| r4 o5 a4 f+4 d4
| o5 c+2 e4 c+4
| r1
| r2 o4 d2
v10
| o4 b2 ^8 a g a
| o4 b-1
v8
| r4 o5 d4 f+4 a4
| o5 g4 f+4 e2
| r2 r8 o3 b >c+ d
| o4 e1
| r1
v9
| r2 r8 o4 f+ g b
| o4 a1
| r1
v10
| r2 r8 o5 d c+ d
v11
| o5 e1
v5
| o3 d a >f+ a >d <a f+ <a
| o3 c+ f+ a >c+ f+ c+ <a f+
| o2 b >f+ b >d f+ d <b f+
| o2 a >f+ a >d f+ d <a f+
v6
| o3 g b >d g b g d <b
| o3 g b- >d g b- g d <b-
v5
| o3 f+ a >d f+ a f+ d <a
| o3 a >d e a o3 a >c+ e a
| r1
| r2 v8 o4 a2
v10
| o4 f+2 ^8 e d c+
| o4 d1
v7
| r4 o4 g >d g4 r4
| r1 |`,
    },
    v: {
      inst: 'vibes', gain: .62, pan: -.22, rev: .42, del: .08, eq: [['lp', 4000, .7]], mml: `v9 q8 l8
[| r1]5
| r2 v7 o4 a2
v10
| o4 f+2 ^8 e d c+
| o4 d1
v7
| r4. o5 d g4 r4
| r1
| r1
| r2 o4 e2
v10
| o4 f+2 ^8 e f+ g
| o4 a1
v8
| r4 o4 b4 >d4 f+4
| o5 f+2 e4 d4
| r1
| r2 v7 o4 b-2
v10
| o4 a2 ^8 g f+ e
| ^1
| r1
v9
| r2 r8 o4 a g4
| o4 f+1
| r1
v10
| r2 r8 o4 a >d c+
| o4 b1
| r1
| r1
v7
| r4 o4 a4 >d4 r4
| r2 o5 e4 c+4
| r4. o5 d <b4 r4
| r4 o4 f+4 a4 f+4
| r2 o5 d4 g4
| r4 o5 g4 d4 <b-4
| r4 o4 a >f+ r2
| r4 o5 d4 c+2
[| r1]3
| r2 o4 d2
v9
| o4 b2 ^8 a g a
| o4 b-1 |`,
    },
    f: {
      inst: 'flute', gain: .42, pan: .02, rev: .46, del: .06, late: .012, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `v7 q8 l8
| r2 o4 d2
| ^1
| r2 o4 d2
| o4 e1
v7
| r4 o5 d f+ a4 r4
| r1
| r1
| r2 v8 o4 d2
v10
| o4 b2 ^8 a g a
| o4 b-1
v7
| r4 o5 f+ a f+4 r4
| r1
| r1
| r2 v8 o4 a2
v10
| o4 f+2 ^8 e d c+
| o4 d1
v8
| o4 d2. e4
| o4 g2 f2
| o4 f+4 r2.
| r2 o4 e2
v9
| o4 d2 ^8 r4.
| r1
| r2 r8 o4 d f+ a
| o4 g2 ^8 r4.
| r1
v10
| r2 r8 o4 g b >c+
| o5 d2 ^8 r4.
| r1
v5
| o4 a1
| o5 c+1
| o4 a1
| o4 f+1
| o5 d1
| ^1
| o5 c+1
| o4 g2 v8 e2
v9
| o4 f+2 ^8 e f+ g
| o4 a1
v7
| r4 o4 b >d f+4 r4
[| r1]3 |`,
    },
    a: {
      inst: 'pulse', gain: .8, pan: .06, rev: .36, del: .14, eq: [['lp', 3400, .7]], mml: `v8 q8 l8
[| r1]27
| r2 o5 e2
v9
| o5 f+2 ^8 e f+ g
| o5 a1
| o5 f+2 ^8 e d c+
| o5 d1
v10
| o5 b2 ^8 a g a
v9
| o5 b-1
| o5 a2 ^8 g f+ e
| ^1
[| r1]6 |`,
    },
    m: {
      inst: 'marimba', gain: .45, pan: -.08, rev: .22, human: [.007, .12], mml: `q8 l8
| o2 v5 g4 >v4 d4 <v5 g4 >v4 d4
| o2 v5 g4 >v4 d4 r4 v4 d4
| o2 v5 f+4 >v4 d4 <v4 f+4 r4
| o2 v5 a4 >v4 d4 <v5 a4 >v4 e4
| o3 v6 d4 v5 a4 v6 d4 v5 a4
| o3 v6 c+4 v5 a4 r4 v5 a4
| o2 v6 b4 >v5 f+4 <v5 b4 >v5 f+4
| o2 v6 a4 r4 >v5 f+4 <v5 a4
| o2 v6 g4 >v5 d4 <v6 g4 r4
| o2 v6 g4 >v5 d4 v4 d4 <v5 g4
| o2 v6 f+4 >v5 d4 <v5 f+4 >v5 d4
| o2 v6 a4 >v5 d4 <v6 a4 >v5 e4
| o3 v7 d4 v5 a4 r4 v5 a4
| o3 v6 c+4 v5 a4 v6 c+4 v5 a4
| o2 v7 b4 r4 >v5 f+4 <v5 b4
| o2 v6 a4 >v5 f+4 <v6 a4 >v5 f+4
| o2 v7 g4 >v5 d4 v5 d4 <v5 g4
| o2 v6 g4 >v5 d4 <v6 g4 r4
| o2 v7 f+4 r4 >v5 d4 v5 d4
| o2 v6 a4 >v5 d4 <v6 a4 >v6 e4
| o2 v6 b4 >v5 f+4 <v6 b4 >v5 f+4
| o3 v6 c+4 v5 a4 r4 v6 a4
| o3 v7 d4 v6 a4 v7 d4 v6 a4
| o3 v7 e4 r4 v6 b4 v7 e4
| o3 v8 f+4 >v6 d4 <v7 f+4 >v6 d4
| o3 v8 g4 >v7 d4 v6 d4 <v7 g4
| o3 v8 a4 >v7 d4 <v8 a4 >v7 d4
| o2 v9 a4 >v7 e4 <v8 a4 >v7 e4
| o3 v7 d4 v6 a4 v7 d4 r4
| o3 v7 c+4 r4 v6 a4 v6 c+4
| o2 v7 b4 >v6 f+4 <v7 b4 >v6 f+4
| o2 v7 a4 >v6 f+4 r4 v6 f+4
| o2 v8 g4 >v6 d4 <v7 g4 >v6 d4
| o2 v7 g4 >v6 d4 v6 d4 r4
| o2 v7 f+4 >v6 d4 <v7 f+4 r4
| o2 v7 a4 >v6 d4 <v7 a4 >v6 e4
| o3 v6 d4 v5 a4 v6 d4 v5 a4
| o3 v6 c+4 v5 a4 r4 v5 a4
| o2 v6 b4 r4 >v5 f+4 r4
| o2 v5 a4 >v5 f+4 <v5 a4 r4
| o2 v5 g4 r4 >v4 d4 r4
| o2 v5 g4 >v4 d4 r2 |`,
    },
    w: {
      inst: 'bass', gain: .45, rev: .04, human: [.004, .05], mml: `v9 q8 l8
| o2 g1 | o2 g1 | o2 f+1 | o2 a2. c+4
v10
| o2 d1 | o2 c+4 f+4 e4 c+4 | o1 b1 | o1 a4 >d4 f+4 a4
| o2 g1 | o2 g4 b-4 >d4 <g4 | o2 f+1 | o2 a4 e4 g4 c+4
| o2 d1 | o2 c+4 a4 f+4 c+4 | o1 b1 | o1 a4 >d4 e4 f+4
| o2 g1 | o2 g4 d4 b-4 g4 | o2 f+2. f+4 | o2 a4 a4 g4 e4
| o1 b2. b4 | o2 c+2 e4 c+4 | o2 d2. d4 | o2 e4 e4 g4 e4
v11
| o2 f+2 a4 f+4 | o2 g4 g4 b4 g4 | o2 a2 a4 a4 | o2 a4 a4 e4 c+4
| o2 d2. f+4 | o2 c+4 f+4 e4 c+4 | o1 b2. >d4 | o1 a4 >d4 f+4 a4
| o2 g2. d4 | o2 g4 d4 b-4 g4 | o2 f+2. a4 | o2 a4 e4 g4 c+4
v10
| o2 d1 | o2 c+4 a4 f+4 c+4 | o1 b1 | o1 a4 >d4 e4 f+4
| o2 g1 | o2 g1 |`,
    },
    n: {
      inst: 'kit', gain: 1.3, rev: .16, human: [.006, .14], mml: `l8
[| r1]20
v5 | r4 s4 r4 s4 | r4 s4 r s s4
v6 | r4 s4 r4 s4 | r4 s4 r4 s s
v7 | r4 s4 r4 s4 | r4 s s r4 s4
v8 | r4 s4 r s s4 | r4 s4 r4 s s
v7 | k4 s4 k4 s4 | k4 s4 r k s4 | k4 s k r4 s4 | k4 s4 k4 t u
| k4 s4 r k s4 | k4 s4 k4 s4 | k4 s k r4 s4 | k4 s4 k4 s s
[| r1]6 |`,
    },
  },
}
