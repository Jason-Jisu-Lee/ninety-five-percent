import OPENINGS from './openings.mjs'

const { f2, ...parts } = OPENINGS[2].parts, { f, g2, w2, k2, s2, h2 } = parts, keys = { ...parts.r, opts: { pedal: .35 }, eq: [['pk', 1800, .9, -4], ['lp', 2600, .7]] }
const verse = `
| r4 o5 d4 f+4. e
| o5 e2 r8 c+ e a
| o5 b4. a f+4 d4
| o5 c+2. r4
| r4 o5 d4 g4. f+
| o5 f+2 r8 d f+ a
| o5 b4. a g4 e4
| o5 e2. r4`
const rise = `
| o5 e4 g b4 a g e
| o5 f+4 a >c+4 <b a f+
| o5 g4 b >d4 c+ <b g
| o5 a2 r8 <a b >d`
const sung = `
| o5 {<a>f+}4. {<b>e}4. {<b>d}4
| o5 {c+e}4. {<a>c+}4. <a b
| o5 {<a>c+}4. {<a>f+}4. {c+e}4
| o5 d2. f+ a
| o5 {d b}4. {f+a}4. {<b>g}4
| o5 {c+a}4. {eg}4. e f+
| o5 {<b>g}4. {<a>f+}4. {c+e}4
| o5 d1`
const under = x => `| r4 o4 ${x} r4`

export default {
  ...OPENINGS[2],
  parts: {
    ...parts,
    f: { ...f, mml: f.mml.replace('v9 q8', 'v0 q8').replace('v10 ', 'v0 ').replace('[| r1]8', '[| r1]8 v10') },
    g2: { ...g2, gain: .9, mml: `q8 l8 o3
| v3 {gb>df+}4 {>df+}4. v4 {gb>df+}4.
| {eab>c+}4 v5 {ab>c+}4. {eab>c+}4.
| {a>c+e}4 {>c+e}4. {a>c+e}4.
| {a>df+}4 v7 {>df+}4. {a>df+}4. |` },
    w2: { ...w2, mml: `q7 l8
| o2 v3 g g v4 g g g g g g
| o2 v5 a a a a a a v6 a a
| o2 f+ f+ v7 f+ f+ f+ f+ f+ f+
| o1 b v8 b b b b b b a |` },
    k2: { ...k2, gain: .6, mml: `l16
| r1
| v3 K r r r r r v5 K r r r r r r r r r
| K r r r r r v7 K r r r K r r r r r
| K r r r r r r v8 K r K r r r r r K |` },
    s2: { ...s2, gain: .87, mml: `l16
| r1
| r1
| r4 v3 S4 r4 S4
| r4 v8 S4 r4 S8 r8 |` },
    h2: { ...h2, mml: `l16
| [v2 H r v1 H r]4
| [v3 H r v2 H r]4
| [v4 H r v2 H r]4
| [v5 H r v3 H r]3 v5 H r v4 O r |` },
    t0: { ...keys, mml: `q8 l8
| o5 v4 f+4. e4. d4
| o5 e4. v5 c+4. <a b
| o5 c+4. v8 f+4. e4
| o5 d2. f+ a |` },
    u0: { ...keys, pan: -.14, mml: `q8 l8
[| r1]3 | r4 o4 v5 f+ a v7 b a r4 |` },
    t: { ...keys, mml: `q8 l8
[| r1]4
v9 ${verse} ${rise}
v8 ${sung}
[| r1]20 |` },
    u: { ...keys, pan: -.14, mml: `q8 l8
[| r1]4
v5 | r1 | r8 o4 a >c+ <a r2
| r1 | r4 o4 a f+ a b >c+ <a
| r1 | r8 o4 a >d <a r2
| r1 | r4 o4 b g b >d <b a
[| r1]3 | r8 o5 e d <b r2
[| r1]3 ${under('a b a f+')}
[| r1]3 | r8 o4 a f+ a b4 a4
[| r1]20 |` },
  },
}
