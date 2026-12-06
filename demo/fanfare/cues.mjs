const brass = { rev: .3, human: [.004, .04] }, str = { rev: .36, human: [.004, .03] }, perc = { rev: .28, human: [.002, .02] }
const trumpetEq = [['pk', 1200, .9, 1], ['pk', 3000, .9, -5], ['hp', 140, .7], ['lp', 5200, .7]]
const hornEq = [['pk', 420, .9, 3], ['lp', 2600, .7], ['hp', 60, .7]]
const boneEq = [['pk', 560, 1, 2.5], ['lp', 4500, .7], ['hp', 50, .7]]
const tubaEq = [['lp', 1800, .7], ['hp', 28, .7]]
const vlnEq = [['pk', 2600, 1, 2], ['lp', 7000, .7], ['hp', 180, .7]]
const lowEq = [['pk', 220, 1, 2], ['lp', 3500, .7], ['hp', 30, .7]]

export default [
  {
    name: 'item', bpm: 112, rt: 2.6, damp: .4, tone: 8000, tail: 1.3, fade: 1.1, curve: 1.6,
    parts: {
      tpt: { inst: 'trumpet', ...brass, pan: .18, gain: 1.4, eq: trumpetEq, mml: 'o4 v10 g12 >c12 e12 v13 g1' },
      tpt2: { inst: 'trumpet', ...brass, pan: .28, gain: .7, eq: trumpetEq, opts: { players: 2 }, mml: 'r4 o5 v11 e4. f4^8 e4' },
      hn: { inst: 'horn', ...brass, pan: -.3, spread: .3, gain: .6, eq: hornEq, mml: 'r4 o4 v11 {ceg}4. {cfa}4 {cfg}8 v12 {ceg}4' },
      tbn: { inst: 'trombone', ...brass, pan: .35, gain: .6, eq: boneEq, mml: 'r4 o3 v11 {cg}4. {ca}4 {cg}4.' },
      tba: { inst: 'tuba', ...brass, pan: .4, gain: .7, eq: tubaEq, mml: 'r4 o2 v12 c1' },
      vln: { inst: 'strings', ...str, pan: -.4, spread: .2, gain: .5, eq: vlnEq, opts: { trem: 16, att: .05 }, mml: 'r4 o5 v9 {eg>c}4. {fa>c}4 {eg>c}4.' },
      low: { inst: 'strings', ...str, pan: .3, gain: .55, eq: lowEq, opts: { att: .07, players: 6 }, mml: 'r4 o2 v10 {c>c}1' },
      roll: { inst: 'timp', ...perc, gain: .6, opts: { roll: true, from: .15 }, mml: 'o2 v12 g4' },
      timp: { inst: 'timp', ...perc, gain: .8, mml: 'r4 o2 v15 c4. r4 v10 c4.' },
      sus: { inst: 'sus', ...perc, gain: 2, opts: { from: .04, ring: .05 }, mml: 'v12 c4' },
      crash: { inst: 'crash', ...perc, gain: 1.2, mml: 'r4 v11 c1' },
    },
  },
  {
    name: 'swell', bpm: 75, rt: 3.2, damp: .38, tone: 10000, tail: 1.3, fade: 1.1, curve: 1.6,
    parts: {
      sus: { inst: 'sus', ...perc, gain: 2.2, opts: { from: .02, ring: .08 }, mml: 'v13 c4' },
      roll: { inst: 'timp', ...perc, gain: .7, opts: { roll: true, from: .05, curve: 2.5 }, mml: 'o2 v14 c4' },
      lows: { inst: 'strings', ...str, pan: .25, gain: .5, eq: lowEq, opts: { trem: 15, from: .08, att: .04, players: 6 }, mml: 'o1 v12 {c>c}4' },
      bd: { inst: 'bass', ...perc, gain: .9, mml: 'r4 o1 v15 g4' },
      timp: { inst: 'timp', ...perc, gain: .8, mml: 'r4 o2 v15 c4' },
      tam: { inst: 'tam', ...perc, rev: .35, gain: .5, mml: 'r4 v12 c4' },
      tbn: { inst: 'trombone', ...brass, pan: .3, gain: .7, eq: boneEq, opts: { sfz: .45 }, mml: 'r4 o2 v15 {g>cg}2' },
      tba: { inst: 'tuba', ...brass, pan: .4, gain: .8, eq: tubaEq, opts: { sfz: .4 }, mml: 'r4 o2 v15 c2' },
      hn: { inst: 'horn', ...brass, pan: -.3, spread: .3, gain: .8, eq: hornEq, opts: { sfz: .35 }, mml: 'r4 o3 v14 {g>cg}2' },
      ch: { inst: 'choir', rev: .45, human: [.004, .03], spread: .5, gain: .5, opts: { vowel: 'o', att: .12 }, mml: 'r4 o3 v13 {cg>cg}2^8' },
    },
  },
  {
    name: 'felled', bpm: 60, rt: 3, damp: .4, tone: 10000, tail: 1.2, fade: 1.1, curve: 1.6,
    parts: {
      taiko: { inst: 'taiko', ...perc, gain: 1.2, mml: 'o2 v15 d4 r8. v13 d4.' },
      bd: { inst: 'bass', ...perc, gain: 1.1, mml: 'o1 v15 g4 r8. v12 g4.' },
      timp: { inst: 'timp', ...perc, gain: .7, mml: 'o2 v15 d4 v11 f8. v14 d4.' },
      tbn: { inst: 'trombone', ...brass, pan: .3, gain: .7, eq: boneEq, opts: { sfz: .55 }, mml: 'o2 v15 {da>d}4 v12 {fb->d}8. v14 {a>df+}4.' },
      tba: { inst: 'tuba', ...brass, pan: .4, gain: .8, eq: tubaEq, opts: { sfz: .5 }, mml: 'o2 v15 d4 v12 <b-8. v14 >d4.' },
      hn: { inst: 'horn', ...brass, pan: -.3, spread: .3, gain: .55, eq: hornEq, opts: { sfz: .25 }, mml: 'o4 v14 {dfa}4 v12 {dfb-}8. v14 {df+a}4.' },
      ch: { inst: 'choir', rev: .45, human: [.003, .03], spread: .5, gain: 1.3, opts: { vowel: 'a', att: .04, sfz: .45 }, mml: 'o3 v14 {d>dfa}4 v12 {d>dfb-}8. v14 {d>df+a>d}4.' },
      low: { inst: 'strings', ...str, pan: .3, gain: .45, eq: lowEq, opts: { att: .03, players: 6 }, mml: 'o2 v12 {d>d}4 v10 {<b->b-}8. v12 {d>d}4.' },
      vln: { inst: 'strings', ...str, pan: -.4, spread: .2, gain: .4, eq: vlnEq, opts: { att: .15 }, mml: 'r4 r8. o5 v10 {f+a>d}4.' },
      bell: { inst: 'bell', rev: .45, pan: -.1, gain: .35, mml: 'r4 r8. o5 v11 d4.' },
      crash: { inst: 'crash', ...perc, gain: 1.2, mml: 'v12 c4 r8. v9 c4.' },
    },
  },
  {
    name: 'victory', bpm: 132, rt: 2.4, damp: .42, tone: 8000, tail: 1.3, fade: 1.1, curve: 1.6,
    parts: {
      tpt: { inst: 'trumpet', ...brass, pan: .18, gain: 1.25, eq: trumpetEq, mml: 'o5 v12 c12 c12 c12 v14 f4 v13 f8 g8 v15 a2.' },
      tpt2: { inst: 'trumpet', ...brass, pan: .28, gain: .7, eq: trumpetEq, opts: { players: 2 }, mml: 'o4 v11 g12 g12 g12 v13 a4 v12 a-8 b-8 v14 >c2.' },
      hn: { inst: 'horn', ...brass, pan: -.3, spread: .3, gain: .55, eq: hornEq, mml: 'o4 v11 {eg}4 v13 {fa}4 v12 {d-f}8 {e-g}8 v14 {fa>c}2.' },
      tbn: { inst: 'trombone', ...brass, pan: .35, gain: .45, eq: boneEq, mml: 'o3 v11 c4 v13 {<f>c}4 v12 {<d->d-}8 {<e->e-}8 v14 {<f>cf}2.' },
      tba: { inst: 'tuba', ...brass, pan: .4, gain: .7, eq: tubaEq, mml: 'o2 v11 c4 v13 f4 v12 d-8 e-8 v14 <f2.' },
      vln: { inst: 'strings', ...str, pan: -.4, spread: .2, gain: .45, eq: vlnEq, opts: { trem: 17, att: .03 }, mml: 'r4 o5 v10 {fa}4 {fa-}8 {gb-}8 v12 {a>cf}2.' },
      low: { inst: 'strings', ...str, pan: .3, gain: .5, eq: lowEq, opts: { att: .03, players: 6 }, mml: 'r4 o2 v11 {f>f}4 {d->d-}8 {e->e-}8 {f>f}2.' },
      roll: { inst: 'timp', ...perc, gain: .55, opts: { roll: true, from: .2 }, mml: 'o2 v11 c4 r4 r4 v8 f2.' },
      timp: { inst: 'timp', ...perc, gain: .8, mml: 'r4 o2 v15 f4 v12 d-8 e-8 v15 f2.' },
      crash: { inst: 'crash', ...perc, gain: 1.2, mml: 'r4 v9 c4 r4 v13 c2.' },
    },
  },
  {
    name: 'ability', bpm: 60, rt: 3.4, damp: .36, tone: 10000, tail: 1.3, fade: 1.2, curve: 1.6,
    parts: {
      bell: { inst: 'bell', rev: .5, pan: -.05, gain: 1, mml: 'o4 v14 e2' },
      timp: { inst: 'timp', ...perc, gain: .6, mml: 'o2 v9 e4' },
      low: { inst: 'strings', ...str, pan: .3, gain: .5, eq: lowEq, opts: { att: .1, players: 6 }, mml: 'r16 o2 v10 {e>e}4^8 {c>c}4^8' },
      vla: { inst: 'strings', ...str, pan: .1, gain: .4, eq: lowEq, opts: { att: .12 }, mml: 'r16 o3 v9 {gb}4^8 {gb}4^8' },
      vln: { inst: 'strings', ...str, pan: -.4, spread: .2, gain: .45, eq: vlnEq, opts: { att: .14 }, mml: 'r16 o4 v10 {b>f+}4^8 {b>e}4^8' },
    },
  },
]
