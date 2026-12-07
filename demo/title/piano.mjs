import OPENINGS from './openings.mjs'

const { f, f2, ...parts } = OPENINGS[2].parts, keys = { ...parts.r, opts: { pedal: .35 }, eq: [['pk', 1800, .9, -4], ['lp', 2600, .7]] }
const hook = `
| o5 f+4. e4. d4
| o5 e4. c+4. <a b
| o5 c+4. f+4. e4
| o5 d2. f+ a`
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
const tail = `
| o5 b4. a4. g4
| o5 a4. g4. e f+
| o5 g4. f+4. e4
| o5 d1`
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
    t: { ...keys, mml: `q8 l8
v7 ${hook.replace('| o5 c+4.', 'v8 | o5 c+4.')}
v9 ${verse} ${rise}
v8 ${sung}
[| r1]8
v10 ${hook} ${tail}
[| r1]4 |` },
    u: { ...keys, pan: -.14, mml: `v5 q8 l8
[| r1]3 ${under('f+ a b a')}
| r1 | r8 o4 a >c+ <a r2
| r1 | r4 o4 a f+ a b >c+ <a
| r1 | r8 o4 a >d <a r2
| r1 | r4 o4 b g b >d <b a
[| r1]3 | r8 o5 e d <b r2
[| r1]3 ${under('a b a f+')}
[| r1]3 | r8 o4 a f+ a b4 a4
[| r1]11 ${under('a b a f+')}
[| r1]3 | r8 o4 a f+ a b4 a4
[| r1]4 |` },
  },
}
