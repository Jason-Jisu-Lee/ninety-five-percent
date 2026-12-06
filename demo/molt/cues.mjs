const brass = { rev: .3, human: [.004, .04] }, str = { rev: .36, human: [.004, .03] }, perc = { rev: .28, human: [.002, .02] }, voice = { rev: .45, human: [.003, .03], spread: .5 }
const hornEq = [['pk', 420, .9, 3], ['lp', 2600, .7], ['hp', 60, .7]]
const boneEq = [['pk', 560, 1, 2.5], ['lp', 4500, .7], ['hp', 50, .7]]
const tubaEq = [['lp', 1800, .7], ['hp', 28, .7]]
const vlnEq = [['pk', 2600, 1, 2], ['lp', 7000, .7], ['hp', 180, .7]]
const buzzEq = [['pk', 2600, 1, -3], ['lp', 4200, .7], ['hp', 180, .7]]
const lowEq = [['pk', 220, 1, 2], ['lp', 3500, .7], ['hp', 30, .7]]
const room = { bpm: 60, rt: 3, damp: .4, tone: 10000, fade: 1.5, curve: 2 }

const head = {
  taiko: { inst: 'taiko', ...perc, gain: 1.2, mml: 'o2 v15 d4' },
  bd: { inst: 'bass', ...perc, gain: 1.1, mml: 'o1 v15 g4' },
  timp: { inst: 'timp', ...perc, gain: .7, mml: 'o2 v15 d4 v11 f8.' },
  tbn: { inst: 'trombone', ...brass, pan: .3, gain: .7, eq: boneEq, opts: { sfz: .55 }, mml: 'o2 v15 {da>d}4 v12 {fb->d}8.' },
  tba: { inst: 'tuba', ...brass, pan: .4, gain: .8, eq: tubaEq, opts: { sfz: .5 }, mml: 'o2 v15 d4 v12 <b-8.' },
  hn: { inst: 'horn', ...brass, pan: -.3, spread: .3, gain: .55, eq: hornEq, opts: { sfz: .25 }, mml: 'o4 v14 {dfa}4 v12 {dfb-}8.' },
  ch: { inst: 'choir', ...voice, gain: 1.3, opts: { vowel: 'a', att: .04, sfz: .45 }, mml: 'o3 v14 {d>dfa}4 v12 {d>dfb-}8.' },
  low: { inst: 'strings', ...str, pan: .3, gain: .45, eq: lowEq, opts: { att: .03, players: 6 }, mml: 'o2 v12 {d>d}4 v10 {<b->b-}8.' },
  crash: { inst: 'crash', ...perc, gain: 1.2, mml: 'v12 c4' },
}
const climb = (a, b, both = 1) => `r2 r16 ${both ? `k1 v10 ${a}4 v9 ${b}8.` : 'r4 r8.'} r16 k2 v12 ${a}8. v11 ${b}8. r16 k3 v15 ${a}2^4^8`
const hang = [[0, 1], [.8, .9], [3.3, 0]], rise = [[0, .3], [1.5, .55], [4.5, 1], [8.2, 0]]
const sway = [[0, 0], [1.55, 0], [1.95, 1], [3.55, 1], [3.95, 0], [5.55, 0], [5.95, 1]], rock = [[0, .9], [5.75, .7], [8, 0]]
const swell = [[0, 0], [1, 1], [6, .8], [7.8, 0]], creep = [[0, 0], [1, 0], [1.8, -1], [3.4, -1], [4.2, -2], [5.8, -2], [6.6, -3]]
const cluster = (pan, mml, slide, gain = 1.25) => ({ inst: 'choir', ...voice, pan, gain, opts: { vowel: 'o', singers: 6, att: .8, slide, env: swell }, mml: `r4r8 ${mml}1^2^4^8` })
const grid = (o, s) => `l32 o${o} ${[...s.replace(/ /g, '')].map(c => c === '.' ? 'r' : c < 'a' ? `v9 ${c.toLowerCase()}` : `v6 ${c}`).join(' ')}`

export default [
  {
    name: 'held', ...room, tail: 1,
    parts: {
      ...head,
      ch2: { inst: 'choir', ...voice, gain: .85, opts: { vowel: 'a', singers: 10, att: .7, rel: .6, env: rise }, mml: 'r4 o3 v13 {d>dfb-}1^1' },
      low2: { inst: 'strings', ...str, pan: .3, gain: .45, eq: lowEq, opts: { att: .6, players: 8, env: rise }, mml: 'r4 o1 v12 {b->b-}1^1' },
      hn2: { inst: 'horn', ...brass, pan: -.3, spread: .3, gain: .34, eq: hornEq, opts: { att: .9, env: [[0, 0], [2.5, 1], [6, 0]] }, mml: 'r2^4 o3 v11 {b->df}1^2' },
      roll: { inst: 'timp', ...perc, gain: .34, opts: { roll: true, from: .45, curve: 8, env: [[0, .1], [3.5, 1], [7, 0]] }, mml: 'r2 o2 v11 d1^2^4' },
      tam: { inst: 'tam', ...perc, rev: .35, gain: .45, mml: 'r1r4 v10 c4' },
    },
  },
  {
    name: 'sway', ...room, tail: .5,
    parts: {
      ...head,
      ch2: { inst: 'choir', ...voice, gain: .8, opts: { vowel: 'o', singers: 10, att: .5, env: [[0, .8], [5.75, .75], [8, 0]] }, mml: 'r4r8. o3 v12 {d>df}1^2^4^8.' },
      top: { inst: 'choir', ...voice, pan: -.1, gain: .4, opts: { vowel: 'o', singers: 8, att: .5, slide: sway, env: rock }, mml: 'r4r8. o4 v12 a1^2^4^8.' },
      vla: { inst: 'strings', ...str, pan: .15, gain: .4, eq: lowEq, opts: { att: .4, slide: sway, env: rock }, mml: 'r4r8. o3 v11 a1^2^4^8.' },
      low2: { inst: 'strings', ...str, pan: .3, gain: .4, eq: lowEq, opts: { att: .3, players: 8 }, mml: 'r4r8. o2 v11 {d>d}4^8. v10 {<b->b-}2 v10 {d>d}2 v9 {<b->b-}2' },
      timp2: { inst: 'timp', ...perc, gain: .56, mml: 'r4r8. o2 v9 d4^8. v8 f2 v8 d2 v7 f2' },
    },
  },
  {
    name: 'climb', ...room, tail: .5,
    parts: {
      ...head,
      ch2: { inst: 'choir', ...voice, gain: 1.2, opts: { vowel: 'a', att: .04, sfz: .45, env: hang }, mml: climb('o3 {d>dfa}', 'o3 {d>dfb-}') },
      hn2: { inst: 'horn', ...brass, pan: -.3, spread: .3, gain: .4, eq: hornEq, opts: { sfz: .25, env: hang }, mml: climb('o4 {dfa}', 'o4 {dfb-}') },
      low2: { inst: 'strings', ...str, pan: .3, gain: .55, eq: lowEq, opts: { att: .03, players: 6, env: hang }, mml: climb('o2 {d>d}', 'o1 {b->b-}') },
      tbn2: { inst: 'trombone', ...brass, pan: .3, gain: .8, eq: boneEq, opts: { sfz: .55, env: hang }, mml: climb('o2 {da>d}', 'o2 {fb->d}', 0) },
      tba2: { inst: 'tuba', ...brass, pan: .4, gain: .9, eq: tubaEq, opts: { sfz: .5, env: hang }, mml: climb('o2 d', 'o1 b-', 0) },
      timp2: { inst: 'timp', ...perc, gain: .8, mml: climb('o2 d', 'o2 f') },
      taiko2: { inst: 'taiko', ...perc, gain: 1.2, mml: 'r1 r16 k2 o2 v12 d8. r8. r16 k3 v15 d4' },
      bd2: { inst: 'bass', ...perc, gain: 1.1, mml: 'r1r2 o1 v14 b-4' },
      crash2: { inst: 'crash', ...perc, gain: 1, mml: 'r1r2 v11 c4' },
      tam: { inst: 'tam', ...perc, rev: .35, gain: .45, mml: 'r1r2 v12 c4' },
    },
  },
  {
    name: 'swarm', ...room, tail: 1,
    parts: {
      ...head,
      ped: { inst: 'strings', ...str, pan: .2, gain: .54, eq: lowEq, opts: { att: 1.2, players: 8, env: [[0, 0], [1.2, 1], [6, .9], [7.8, 0]] }, mml: 'r4r8 o2 v11 {d>d}1^2^4^8' },
      buzz: { inst: 'strings', ...str, pan: -.45, spread: .2, gain: .6, eq: buzzEq, opts: { trem: 17, depth: .75, pont: .5, lo: 1500, hi: 2000, att: .9, players: 6, vib: .006, env: [[0, 0], [1.5, .7], [3.5, 1], [6, .6], [7.8, 0]] }, mml: 'r4r8 o4 v11 {ab->d}1^2^4^8' },
      buzz2: { inst: 'strings', ...str, pan: .45, gain: .62, eq: buzzEq, opts: { trem: 21, depth: .75, pont: .5, lo: 1500, hi: 2000, att: 1.2, players: 6, vib: .006, slide: [[0, 0], [2.5, 0], [3.5, -1], [5, -1], [5.8, 0]], env: [[0, 0], [2, 1], [5, .6], [7.2, 0]] }, mml: 'r2 o5 v10 f1^2^4' },
      harm: { inst: 'strings', ...str, pan: -.1, gain: .36, eq: vlnEq, opts: { lo: 900, hi: 0, bow: .006, vib: .0015, att: .8, rel: .8, players: 3, slide: [[0, 0], [1.6, 0], [2.4, 1], [4.2, 1], [5, 0]], env: [[0, 0], [1, 1], [4.8, 1], [6.2, 0]] }, mml: 'r2^4 o5 v10 a1^2' },
    },
  },
  {
    name: 'creep', ...room, tail: 1,
    parts: {
      ...head,
      top: cluster(-.2, 'o3 v12 d', creep),
      ten: cluster(-.35, 'o4 v10 d', creep, .7),
      mid: cluster(.15, 'o2 v12 b-', [[0, 0], [2.6, 0], [3.4, -1], [5, -1], [5.8, -2]]),
      bot: cluster(.3, 'o2 v12 a', [[0, 0], [1.8, 0], [2.6, -1], [4.2, -1], [5, -2]]),
      timp2: { inst: 'timp', ...perc, gain: .65, mml: 'r2r8 o2 v8 d4 r4r8 v7 d-4 r4r16 v6 c4' },
      tapL: { inst: 'legno', ...str, pan: -.5, gain: 1.5, mml: `r2 ${grid(4, '..Aaa... ........ Aaga.... .....Aa. ........ Ag...... ..aa')}` },
      tapR: { inst: 'legno', ...str, pan: .5, gain: 1.3, mml: `r2 ${grid(4, '........ Ee...... ....F.fe ........ ..Eef... ......F. .e')}` },
      tapLow: { inst: 'legno', ...str, pan: .1, gain: 1.5, mml: `r2 ${grid(2, '........ ....D... ........ ..Dd.... ........ ...D')}` },
    },
  },
]
