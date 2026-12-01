const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['lp', 3600, .7], ['hp', 70, .7]]

export default {
  title: 'The main theme, slowed down',
  bpm: 78,
  rt: 2.4,
  cut: 4224,
  fade: 12,
  curve: 2,
  tail: 1,
  top: .097,
  parts: {
    g: {
      inst: 'nylon', gain: 2.7, pan: .15, rev: .32, del: .1, eq: guitarEq, mml: `k-2 v10 q8 l8
[| r1]2
| o4 f+4. b >d4. c+16 d16
| o5 c+4. <a f+2
| o4 g4. b >d4. e16 d16
| o5 e4 d c+ c+4 <a+ >c+
| o5 d4. f+ b4. a16 b16
| o6 c+4. <a e2
| o5 g4. e <b4 >e g
| o5 f+2. r4
v7
| o3 f+ a >d f+ d <a f+ a
| o3 e a >c+ e c+ <a e a
| o3 f+ b >d f+ d <b f+ b
| o3 g b >d g o3 a >c+ e a
v11
| o4 a4. >d f+4. e16 f+16
| o5 e4. c+ <a4 >c+ e
| o4 b4. >d f+4. g16 f+16
| o5 g4 f+ e e4 f+ g
| o5 b4 a g a4 g e
| o5 f+4 e c+ d4 f+ b
| o5 g4 f+ e c+4 e g
| o5 f+4. d d2
v8
| r1
| o4 {f+a>d}1 |`,
    },
    p: {
      inst: 'piano', gain: 0.93, pan: -.12, spread: .3, rev: .3, strum: .012, opts: { pedal: .7 }, eq: [['lp', 3800, .7]], mml: `k-2 v8 q8 l8
| o2 b4 >f+4 b4 >d4
| o2 g4 >d4 b4 >d4
| o2 b4 >f+4 b4 >d4
| o2 f+4 >c+4 a4 >c+4
| o2 g4 >d4 b4 >d4
| o2 e b >e g o2 f+ >c+ f+ a+
v9
| o2 b >f+ b >d f+ d <b f+
| o2 a >e a >c+ e c+ <a e
| o2 e b >e g b g e <b
| o2 f+ >c+ f+ a+ >c+ <a+ f+ c+
v8
| o2 d2 a2
| o2 c+2 a2
| o1 b2 >f+2
| o2 g2 a2
v10
| o2 d a >f+ a >d <a f+ <a
| o2 c+ a >e a >c+ <a e <a
| o1 b >f+ >d f+ b f+ d <f+
| o2 g >d b >d o2 a >e >c+ e
| o2 g >d b >d o2 a >e >c+ e
| o2 f+ >c+ a >c+ o1 b >f+ >d f+
| o2 e b >g b o2 a >e g >c+
| o2 d a >f+ a >d <a f+ <a
v8
| o2 d b >d g b g d <b
| o2 {da>f+a>e}1 |`,
    },
    m: {
      inst: 'piano', gain: 3, pan: -.05, rev: .35, opts: { pedal: .25 }, eq: [['lp', 3800, .7]], mml: `k-2 v10 q8 l8
[| r1]10
| o4 a4. >d f+4. e16 f+16
| o5 e4. c+ <a2
| o4 b4. >d f+4. g16 f+16
| o5 g4 f+ e e4 c+ e
[| r1]4
v7
| o5 b4 a g a4 g e
| o5 f+4 e c+ d4 f+ b
| o5 g4 f+ e c+4 e g
| o5 f+4. d d2
[| r1]2 |`,
    },
    c: {
      inst: 'vibes', gain: 0.53, pan: .32, rev: .42, eq: [['lp', 4000, .7]], mml: `k-2 v7 q8 l8
| o4 {df+}1 | o4 {dg}1
[| r1]4
| o4 b2 f+2
| o4 e2 a4 >c+4
| o4 b2 g2
| o4 c+4 f+4 a+4 >c+4
[| r1]4
v8
| o4 f+2 a2
| o4 a2 e2
| o4 d2 f+2
| o4 b2 >c+2
| o5 d2 c+2
| o4 a2 b2
| o4 b2 a2
| o4 f+4 a4 b4 a4
v7
| o4 {b>d}1
| o4 {f+a}1 |`,
    },
    w: {
      inst: 'bass', gain: 0.54, rev: .04, human: [.004, .05], mml: `k-2 v10 q8 l8
| o1 b1 | o2 g1
| o1 b1 | o2 f+1 | o2 g1 | o2 e2 f+2
| o1 b2. >f+4 | o2 a2. e4 | o2 e2. g4 | o2 f+2. c+4
| o2 d1 | o2 c+1 | o1 b1 | o2 g2 a2
| o2 d2. a4 | o2 c+2. <a4 | o1 b2. >d4 | o2 g2 a2
| o2 g2 a2 | o2 f+2 <b2 | o2 e2 <a2 | o2 d1
| o2 d1 | o2 d1 |`,
    },
    g2: {
      inst: 'nylon', keep: true, gain: 2.7, pan: .15, rev: .32, del: .1, eq: guitarEq, mml: `k-2 v10 q8 l8
[| r1]22
| o4 a4. >d f+4. e16 f+16
| o5 e4. c+ <a4 >c+ e
| o4 b4. >d f+4. g16 f+16
| o5 g4 f+ e e4 f+ g |`,
    },
    p2: {
      inst: 'piano', keep: true, gain: 0.93, pan: -.12, spread: .3, rev: .3, strum: .012, opts: { pedal: .7 }, eq: [['lp', 3800, .7]], mml: `k-2 v9 q8 l8
[| r1]22
| o2 d a >f+ a >d <a f+ <a
| o2 c+ a >e a >c+ <a e <a
| o1 b >f+ >d f+ b f+ d <f+
| o2 g >d b >d o2 a >e >c+ e |`,
    },
    c2: {
      inst: 'vibes', keep: true, gain: 0.53, pan: .32, rev: .42, eq: [['lp', 4000, .7]], mml: `k-2 v8 q8 l8
[| r1]22
| o4 f+2 a2
| o4 a2 e2
| o4 d2 f+2
| o4 b2 >c+2 |`,
    },
    w2: {
      inst: 'bass', keep: true, gain: 0.54, rev: .04, human: [.004, .05], mml: `k-2 v10 q8 l8
[| r1]22
| o2 d2. a4
| o2 c+2. <a4
| o1 b2. >d4
| o2 g2 a2 |`,
    },
  },
}
