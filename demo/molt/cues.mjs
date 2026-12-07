const hall = { rt: 2.6, damp: .45, tone: 5200, fade: 1.6, curve: 1.6, own: true }
const bowed = (eq, opts) => ({ inst: 'strings', rev: .34, human: [.004, .03], eq, opts: { att: .12, rel: .4, ...opts } })
const vln = (o = {}) => bowed([['pk', 2900, 1, -4], ['lp', 5500, .7], ['hp', 160, .7]], { players: 8, lo: 800, hi: 1700, vib: .0045, bow: .012, ...o })
const vla = (o = {}) => bowed([['pk', 2600, 1, -4], ['lp', 4200, .7], ['hp', 110, .7]], { players: 6, lo: 600, hi: 1500, vib: .004, bow: .01, att: .16, ...o })
const low = (o = {}) => bowed([['pk', 200, 1, 2], ['lp', 3000, .7], ['hp', 30, .7]], { players: 6, lo: 400, hi: 1100, vib: .003, bow: .008, att: .18, rel: .5, ...o })
const horn = o => ({ inst: 'horn', rev: .38, human: [.006, .03], eq: [['pk', 420, .9, 2], ['lp', 2400, .7], ['hp', 60, .7]], opts: { att: .14, rel: .35, ...o } })
const choir = vowel => ({ inst: 'choir', rev: .45, human: [.004, .03], opts: { vowel, singers: 8, att: .3, rel: .5 } })
const harp = { inst: 'harp', rev: .38, human: [.005, .05], eq: [['pk', 2800, 1, -3], ['lp', 4500, .7]] }

const evolution = {
  name: 'Evolution', bpm: 120, ...hall,
  parts: {
    melody: { ...vln({ players: 10 }), pan: -.15, gain: 1, mml: 'o4 v7 a2 > d4 e2 < v8 b4 > e4 v10 f+2 g4 v11 a4 v12 b2 a4 > v13 c4 v14 d2 v12 c4 < v10 a2' },
    harp: { ...harp, pan: .35, gain: 3.2, mml: 'l8 v5 o3 d a o4 f d o3 d a v6 o4 f d o3 d a o4 f d o3 d a v7 o3 e b o4 d g v8 o3 f o4 c g a v9 o3 g b o4 d a v10 o3 a o4 e g o5 c v11 o2 b- o3 f o4 c d v8 o3 f o4 c d f v6 o4 a4' },
    pizz: { inst: 'pizz', rev: .3, pan: .1, gain: 3.5, human: [.004, .05], eq: [['pk', 250, 1, 3], ['lp', 2400, .7]], mml: 'l4 v5 o3 d < a > d v6 < a > d < a > d v7 e < b v8 > f c v9 g d v10 a e < b- > f v8 < b- r r' },
    violins2: { ...vln({ players: 6 }), pan: -.35, gain: .5, mml: 'v4 o4 f2. v5 f1 v7 g2 v8 a2 v9 b2 v10 > c2 v12 d1^4' },
    violas: { ...vla(), pan: .25, gain: .5, mml: 'v4 o4 c2. v5 c1 v7 < b2 v8 > c2 v9 d2 v10 e2 v12 f1^4' },
    cellos: { ...low({ lo: 500, hi: 1300 }), pan: .3, gain: .45, mml: 'v4 o3 a2. v5 a1 v7 g2 v8 a2 v9 g2 v10 a2 v12 a1^4' },
    bass: { ...low(), pan: .1, gain: .55, mml: 'o2 v5 {d>d}2. v6 {d>d}1 v7 {e>e}2 v8 {f>f}2 v9 {g>g}2 v10 {a>a}2 v12 {<b->b-}1^4' },
  },
}

const spirit = {
  name: 'Spirit', bpm: 80, ...hall,
  parts: {
    melody: { inst: 'flute', rev: .4, pan: -.1, gain: 1, human: [.006, .04], eq: [['lp', 4200, .7]], mml: 'l8 o4 v8 b4 > e f+ v9 g4. f+ e4. d v10 a4. b > v11 c4. < b > v12 d4 c < v11 b v9 g2' },
    harp: { ...harp, pan: .3, gain: 3.2, strum: .03, mml: 'l8 v5 o3 e b o4 e g v6 o3 c g b o4 e v7 o2 b o3 g o4 d g v8 o2 a o3 e g o4 c v9 o3 d a o4 c f+ v11 o2 {cg>c} o3 g o4 d e v7 o3 g b o4 d g' },
    violins1: { ...vln(), pan: -.3, gain: .4, mml: 'l8 r1^2 v6 o5 e2 v8 d2 v10 e2 v8 d2' },
    violins2: { ...vln({ players: 6 }), pan: -.35, gain: .45, mml: 'l8 v4 o4 g1^2 v6 g2^4 v8 f+4 v10 e2 v7 d2' },
    violas: { ...vla(), pan: .25, gain: .45, mml: 'l8 v4 o4 d2 e2 v5 d2 v6 e2 v8 c2 v10 d2 v7 < b2' },
    cellos: { ...low({ lo: 500, hi: 1300 }), pan: .3, gain: .3, mml: 'l8 v4 o3 b1^2 v6 > c2 v8 < a2 v9 g1' },
    bass: { ...low(), pan: .1, gain: .35, mml: 'l8 v5 o2 {e>e}2 v6 {c>c}2 v7 {<b>b}2 v8 {<a>a}2 v9 {d>d}2 v11 {c>c}2 v8 {<g>g}2' },
  },
}

const chorale = {
  melody: 'o4 v7 g2 a-4 b-4 v8 > c2 v9 < b-4 > e-4 v11 d4 e-4 v13 f2 v10 e-2',
  alto: 'o4 v7 e-1 v8 a-2 v9 g2 v11 f2 v13 a-2 v10 g2',
  tenor: 'o4 v7 c1 v8 c2 v9 e-2 v11 < b-2 v13 > f2 v10 c2',
  bass: 'o3 v7 c2 < a-2 v8 f2 v9 g2 v11 b-2 v13 > d-2 v10 c2',
}
const solemn = {
  name: 'Solemn', bpm: 80, ...hall, rt: 3.2,
  parts: {
    melody: { ...horn(), pan: -.2, gain: 1.1, mml: chorale.melody },
    choirMelody: { ...choir('a'), pan: -.1, gain: .7, mml: chorale.melody },
    hornAlto: { ...horn(), pan: -.3, gain: .4, mml: chorale.alto },
    hornTenor: { ...horn(), pan: -.4, gain: .35, mml: chorale.tenor },
    choirAlto: { ...choir('o'), pan: .1, gain: .55, mml: chorale.alto },
    choirTenor: { ...choir('o'), pan: .2, gain: .5, mml: chorale.tenor },
    choirBass: { ...choir('o'), pan: .15, gain: .55, mml: chorale.bass },
    trombones: { inst: 'trombone', rev: .38, human: [.006, .03], pan: .35, gain: .45, eq: [['pk', 560, 1, 2], ['lp', 2400, .7], ['hp', 50, .7]], opts: { att: .15, rel: .35 }, mml: 'r1 o4 v6 c2 v8 e-2 v10 < b-2 v12 > f2 v9 c2' },
    bassTrombone: { inst: 'trombone', rev: .38, human: [.006, .03], pan: .4, gain: .45, eq: [['lp', 1800, .7], ['hp', 35, .7]], opts: { att: .15, rel: .35 }, mml: 'r1 o2 v6 f2 v8 g2 v10 b-2 v12 > d-2 v9 c2' },
    bass: { ...low(), pan: .1, gain: .4, mml: 'o2 v7 {c>c}2 {<a->a-}2 v8 {<f>f}2 v9 {<g>g}2 v11 {<b->b-}2 v13 {d->d-}2 v10 {c>c}2' },
  },
}

const theme = {
  name: 'Theme', bpm: 80, ...hall,
  parts: {
    melody: { ...vln({ players: 10 }), pan: -.15, gain: 1, mml: 'l8 o5 v5 f+2 v6 e4. d4 v7 e4. v8 c+4. < a b > v9 c+4. v13 f+4. v9 e2' },
    hornMelody: { ...horn(), pan: -.3, gain: .6, mml: 'l8 r1 r v7 o4 e4. v8 c+4. < a b > v9 c+4. v12 f+4. v8 e2' },
    violas: { ...vla({ att: .05, rel: .25 }), pan: .25, gain: .4, mml: 'l8 v4 o3 b o4 d f+ d o3 b o4 d f+ v5 o3 a o4 d v6 o3 g b o4 f+ o3 b g b o4 f+ o3 b v7 o3 f+ a o4 e v9 o3 e g o4 d v7 o3 a o4 d e d' },
    cellos: { ...low({ lo: 500, hi: 1300 }), pan: .3, gain: .4, mml: 'l8 v5 o4 d1^8 v7 < b1 v9 a4. v11 g4. v7 a2' },
    horns: { ...horn(), pan: -.4, gain: .45, mml: 'l8 r1 r v7 o3 {b>f+}1 v8 {a>e}4. v11 {g>d}4. v7 {a>d}2' },
    bass: { ...low(), pan: .1, gain: .55, mml: 'l8 o1 v5 {b>b}2^4^8 v6 {a>a}4 v8 {g>g}1 v9 {f+>f+}4. v12 {e>e}4. v8 {a>a}2' },
  },
}

const awakening = {
  name: 'Awakening', bpm: 80, ...hall, rt: 2.8,
  parts: {
    melody: { ...low({ players: 5, cents: 8, lo: 700, hi: 1500, vib: .005, att: .14, bow: .012 }), eq: [['pk', 2600, 1, -4], ['lp', 4000, .7], ['hp', 60, .7]], pan: -.1, gain: 1, mml: 'l8 o4 v7 e2 v8 d+4. < b+ > c+4 e g+ v9 f+4. a+ v10 b4. v11 > c+ v13 d+2 v10 < b+2' },
    piano: { inst: 'piano', rev: .36, pan: .2, gain: 3.2, human: [.006, .06], opts: { pedal: .25 }, eq: [['pk', 1800, .9, -3], ['lp', 3600, .7]], mml: 'l8 v5 o5 e4 < g+4 v6 > d+4 < g+4 v6 g+ > c+ e c+ v8 < a+ > c+ f+ c+ v8 < a > c+ e g+ v9 < g+ > c+ d+ < b+ v6 c+ g+ > d+4' },
    pianoLow: { inst: 'piano', rev: .36, pan: .1, gain: 1.4, human: [.006, .06], eq: [['lp', 2400, .7]], mml: 'l8 v5 o2 c+2 v6 < b+2 b2 v7 a+2 v7 a2 v9 g+2 v6 > {c+>e}2' },
    violas: { ...vla(), pan: .3, gain: .5, mml: 'l8 v5 o3 g+1^2 v7 > c+2 v7 c+2 v10 d+2 v7 < g+2' },
    bass: { ...low(), pan: .1, gain: .75, mml: 'l8 v5 o2 c+2 < b+2 b2 v7 a+2 v7 a2 v10 g+2 v7 > c+2' },
  },
}

const stillness = {
  name: 'Stillness', bpm: 80, ...hall, rt: 3,
  parts: {
    melody: { inst: 'shaku', rev: .42, pan: -.1, gain: .7, human: [.008, .04], eq: [['pk', 2600, 1, -3], ['lp', 3800, .7]], mml: 'l8 o4 v7 a4. v8 b-16 a16 > v9 c d e4. d c4 v10 d4 e4 v11 g2 v13 a4. v11 g v9 e2' },
    koto: { inst: 'koto', rev: .36, pan: .3, gain: 3, strum: .05, human: [.006, .06], eq: [['pk', 2800, 1, -3], ['lp', 4200, .7]], mml: 'l8 v5 o3 a4 o4 e4 v6 o3 a o4 e a e v7 o3 f o4 c e a v8 o3 g o4 d b a v9 o2 b- o3 f b- o4 d v10 o3 {da>dfa>e}4. o4 c v6 o3 a o4 e b r' },
    violas: { ...vla({ hi: 900 }), pan: .25, gain: .4, mml: 'l8 v4 o4 c1 v5 c2 v6 < b2 v8 b-2 v9 a1' },
    cellos: { ...low({ lo: 450, hi: 1000 }), pan: -.25, gain: .45, mml: 'l8 v4 o3 e1 v5 f2 v6 d1 v9 f2 v7 e2' },
    bass: { ...low(), pan: .1, gain: .35, mml: 'l8 v5 o1 {a>a}1 v6 {f>f}2 v7 {g>g}2 v8 {b->b-}2 v10 > {d>d}2 v7 < {a>a}2' },
  },
}

export default [evolution, spirit, solemn, theme, awakening, stillness]
