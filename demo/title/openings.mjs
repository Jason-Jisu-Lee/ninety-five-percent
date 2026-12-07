import song from './song.mjs'

const { f, g, r, p, w, k, s, h } = song.parts
const hush = { g: [['v10 q8', 'v0 q8']], p: [['v6 q8', 'v0 q8']], w: [['v8 q8', 'v0 q8']], h: [['[v3 H r v2 H r]4]4', '[v0 H r v0 H r]4]4']] }
const only = (...keys) => Object.fromEntries(keys.map(x => [x, hush[x]])), felt = { ...r, eq: [['pk', 1800, .9, -4], ['lp', 2200, .7]] }
const build = ({ swap = {}, parts = {} }) => ({
  ...song,
  parts: { ...Object.fromEntries(Object.entries(song.parts).map(([key, part]) => [key, { ...part, mml: (swap[key] ?? []).reduce((mml, pair) => mml.replace(...pair), part.mml) }])), ...parts },
})
const hats = `l16
[| [v4 H r v2 H r]4]2
| [v5 H r v3 H r]4
| [v5 H r v3 H r]3 v5 H r v4 O r |`
const groove = `q8 l16
v8 | o2 g4 ^8. g16 r8 g4 g8
v9 | o2 a4 ^8. a16 r8 a4 a8
v10 | o2 f+4 ^8. f+16 r8 f+4 f+8
| o1 b4 ^8. b16 r8 b4 a8 |`

export default [
  {},
  {
    swap: { ...only('p', 'w', 'h'), g: [['v10 q8', 'v8 q8'], ['| o4 c+4.', 'v10 | o4 c+4.']] },
    parts: {
      p1: { ...p, mml: `q8 l8 o3
v6 | {gb>df+}2 ^8 {gb>df+}8 ^4
| {eab>c+}2 ^8 {eab>c+}8 ^4
v7 | {a>c+e}2 ^8 {a>c+e}8 ^4
| {a>df+}2 ^8 {a>df+}8 ^4 |` },
      w1: { ...w, mml: groove },
      k1: { ...k, mml: `l16
v7 | K r r r r r K r r r K r r r r r
v8 | K r r r r r r K r K r r r r r K
v9 | K r r r r r K r r r K r r r r r
v10 | K r r r r r r K r K r r r r r K |` },
      s1: { ...s, mml: `l16
v6 | r4 S4 r4 S4
v7 | r4 S4 r4 S4
v8 | r4 S4 r4 S4
v9 | r4 S4 r4 S8 r8 |` },
      h1: { ...h, mml: hats },
    },
  },
  {
    swap: only('g', 'p', 'w', 'h'),
    parts: {
      f2: { ...f, mml: `q8 l8
v7 | o5 f+4. e4. d4
| o5 e4. c+4. <a b
v8 | o5 c+4. f+4. e4
| o5 d2. f+ a |` },
      g2: { ...g, gain: 1.6, strum: .018, mml: `q8 l8 o3
v6 | {gb>df+}4 {>df+}4. {gb>df+}4.
| {eab>c+}4 {ab>c+}4. {eab>c+}4.
v7 | {a>c+e}4 {>c+e}4. {a>c+e}4.
| {a>df+}4 {>df+}4. {a>df+}4. |` },
      w2: { ...w, mml: groove },
      k2: { ...k, mml: `l16
v7 | K r r r r r r r r r r r r r r r
v8 | K r r r r r r K r K r r r r r K
v9 | K r r r r r K r r r K r r r r r
v10 | K r r r r r r K r K r r r r r K |` },
      s2: { ...s, mml: `l16
| r1
| r1
v7 | r4 S4 r4 S4
v8 | r4 S4 r4 S8 r8 |` },
      h2: { ...h, mml: hats },
    },
  },
  {
    swap: only('g', 'p', 'w', 'h'),
    parts: {
      r3: { ...felt, mml: `q8 l8
v7 | o5 f+4. e4. d4
| o5 e4. c+4. <a b
v8 | o5 c+4. f+4. e4
| o5 d2. f+ a |` },
      v3: { ...felt, gain: 2, pan: -.12, mml: `q8 l8
v5 | o4 a4. g4. f+4
| o4 g4. e4. c+ e
v6 | o4 e4. a4. >c+4
| o4 f+4 g4 a b >c+4 |` },
      c3: { ...felt, gain: 1.6, pan: -.2, mml: `v4 q8 l1 o3
| {b>d} | {g>c+} | {ea} | {a>d} |` },
      w3: { ...w, mml: `q7 l4
v7 | o2 g b >d <b
| o2 a >c+ <b g
v8 | o2 f+ e d c+
v9 | o1 b >d e <a |` },
      k3: { ...k, mml: `l16
v6 [| K r r r r r K r r r r r r r r r]2
v7 | K r r r r r K r r r r r r r r r
v8 | K r r r r r K r r r r r r r r r |` },
      s3: { ...s, mml: `l16
v4 [| r4 S4 r4 S4]2
v5 | r4 S4 r4 S4
v6 | r4 S4 r4 S8 r8 |` },
      h3: { ...h, mml: `l16
[| v4 H4 v3 H8. v2 H16 v4 H4 v3 H8. v2 H16]4 |` },
    },
  },
].map(build)
