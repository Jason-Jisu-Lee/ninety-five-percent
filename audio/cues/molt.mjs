const hall = { rt: 2.6, damp: .45, tone: 5200, fade: 1.2, curve: 1.3, own: true }
const bowed = (eq, opts) => ({ inst: 'strings', rev: .34, human: [.004, .03], eq, opts: { att: .12, rel: .4, ...opts } })
const vln = (o = {}) => bowed([['pk', 2900, 1, -6], ['lp', 5500, .7], ['hp', 160, .7]], { players: 8, lo: 800, hi: 1700, vib: .0045, bow: .012, ...o })
const vla = (o = {}) => bowed([['pk', 2600, 1, -4], ['lp', 4200, .7], ['hp', 110, .7]], { players: 6, lo: 600, hi: 1500, vib: .004, bow: .01, att: .16, ...o })
const low = (o = {}) => bowed([['pk', 200, 1, 2], ['lp', 3000, .7], ['hp', 30, .7]], { players: 6, lo: 400, hi: 1100, vib: .003, bow: .008, att: .18, rel: .5, ...o })
const horn = o => ({ inst: 'horn', rev: .38, human: [.006, .03], eq: [['pk', 420, .9, 2], ['lp', 2400, .7], ['hp', 60, .7]], opts: { att: .14, rel: .35, ...o } })
const choir = vowel => ({ inst: 'choir', rev: .45, human: [.004, .03], opts: { vowel, singers: 8, att: .3, rel: .5 } })
const harp = { inst: 'harp', rev: .38, human: [.005, .05], eq: [['pk', 2800, 1, -3], ['lp', 4500, .7]] }
const bone = eq => ({ inst: 'trombone', rev: .38, human: [.006, .03], eq, opts: { att: .15, rel: .35 } })

const evolution = {
  name: 'Evolution', bpm: 120, ...hall,
  parts: {
    melody: { ...vln({ players: 10 }), pan: -.15, gain: 1, mml: 'o4 v6 a > d e2 v7 < b > e f+2. v8 c f g4 v10 < b- > g a4^4 v12 e a b > c+4. v14 d2 v12 c4 < v10 a2' },
    harp: { ...harp, pan: .35, gain: 3.2, mml: 'l8 v5 o3 d a > d f a d v6 o3 c g > d e b e d < g v7 o2 b- > f > c d v8 o2 g > d b- > g v10 o2 a > e b > c+ e g e < a v11 o2 b- > f > c d a f v7 a2' },
    pizz: { inst: 'pizz', rev: .3, pan: .1, gain: 3.5, human: [.004, .05], eq: [['pk', 250, 1, 3], ['lp', 2400, .7]], mml: 'l4 o3 v5 d r r v6 c r < g r v7 b- r v8 g r v10 a r > e r v10 < b- r r r r' },
    violins2: { ...vln({ players: 6 }), pan: -.35, gain: .5, mml: 'o4 v4 f2. v5 e1 v7 d2 v8 d2 v10 c+1 v12 d1^4' },
    violas: { ...vla(), pan: .25, gain: .5, mml: 'o4 v4 d2. v5 < b1 v7 b-2 v8 b-2 v10 a1 v12 f1^4' },
    cellos: { ...low({ lo: 500, hi: 1300 }), pan: .3, gain: .45, mml: 'o3 v4 d2. v5 e1 v7 f2 v9 f2 v11 e1 v12 d1^4' },
    bass: { ...low(), pan: .1, gain: .55, mml: 'o2 v5 {d>d}2. v6 {c>c}1 v7 {<b->b-}2 v9 {<g>g}2 v11 {<a>a}1 v13 {<b->b-}1^4' },
  },
}

const spirit = {
  name: 'Spirit', bpm: 80, ...hall,
  parts: {
    melody: { inst: 'flute', rev: .4, pan: -.1, gain: 1, human: [.006, .04], eq: [['lp', 4200, .7]], mml: 'l8 o4 v8 b4 > e f+ v9 g4. f+ e4. d v10 a4. b > v11 c4. < b > v12 d4 c < v11 a v9 b2' },
    harp: { ...harp, pan: .3, gain: 3.2, strum: .03, mml: 'l8 v5 o3 e b o4 e g v6 o3 c g b o4 e v7 o2 b o3 g o4 d g v8 o2 a o3 e g o4 c v9 o3 d a o4 f+ c v11 o2 {cg>c} o3 g o4 d e v7 o3 g b o4 d g' },
    violins1: { ...vln(), pan: -.3, gain: .4, mml: 'l8 r1^2 v6 o5 e2 v8 f+2 v10 g2 v8 d2' },
    violins2: { ...vln({ players: 6 }), pan: -.35, gain: .45, mml: 'l8 v4 o4 g1^2 v6 g2^4 v8 f+4 v10 e2 v7 d2' },
    violas: { ...vla(), pan: .25, gain: .45, mml: 'l8 v4 o4 d2 e2 v5 d2 v6 e2 v8 c2 v10 d2 v7 < b2' },
    cellos: { ...low({ lo: 500, hi: 1300 }), pan: .3, gain: .3, mml: 'l8 v4 o3 b1^2 v6 > c2 v8 < a2 v9 g1' },
    bass: { ...low(), pan: .1, gain: .35, mml: 'l8 v5 o2 {e>e}2 v6 {c>c}2 v7 {<b>b}2 v8 {<a>a}2 v9 {d>d}2 v11 {c>c}2 v8 {e>e}2' },
  },
}

const chorale = {
  soprano: 'o4 v7 g4. a-8 > e-4 d4 v8 c2 v9 < b-8 > c8 v10 d4 v11 e-4 < a-4 > v13 f4. v11 e-2.',
  alto: 'o4 v7 e-2. v8 f2. v9 c4. < b8 v11 > c2 v13 f2 v10 e-2',
  tenor: 'o4 v7 c4 < b-4 a-4 b-4 v8 > c4 v9 e-2 d4 v11 < a-1 v10 g2',
  bass: 'o3 v7 c2. v8 < b-4 a-2 v9 g2 v11 f4 e-4 v13 > d-4. v10 c2.',
}
const solemn = {
  name: 'Solemn', bpm: 80, ...hall, rt: 3.2,
  parts: {
    melody: { ...horn(), pan: -.2, gain: 1.1, mml: chorale.soprano },
    choirMelody: { ...choir('a'), pan: -.1, gain: .7, mml: chorale.soprano },
    hornAlto: { ...horn(), pan: -.3, gain: .4, mml: chorale.alto },
    hornTenor: { ...horn(), pan: -.4, gain: .35, mml: chorale.tenor },
    choirAlto: { ...choir('o'), pan: .1, gain: .55, mml: chorale.alto },
    choirTenor: { ...choir('o'), pan: .2, gain: .5, mml: chorale.tenor },
    choirBass: { ...choir('o'), pan: .15, gain: .55, mml: chorale.bass },
    trombones: { ...bone([['pk', 560, 1, 2], ['lp', 2400, .7], ['hp', 50, .7]]), pan: .35, gain: .45, mml: 'r1 o4 v7 c4 v8 e-2 d4 v10 < a-1 v9 g2' },
    bassTrombone: { ...bone([['lp', 1800, .7], ['hp', 35, .7]]), pan: .4, gain: .45, mml: 'r1 o2 v7 a-2 v8 g2 v10 f4 e-4 v12 > d-4. v9 c2.' },
    bass: { ...low(), pan: .1, gain: .4, mml: 'o2 v7 {c>c}2. v8 {<b->b-}4 {<a->a-}2 v9 {<g>g}2 v11 {<f>f}4 {<e->e-}4 v13 {d->d-}4. v10 {c>c}2.' },
  },
}

const theme = {
  name: 'Theme', bpm: 80, ...hall,
  parts: {
    melody: { ...vln({ players: 10 }), pan: -.15, gain: 1, mml: 'l8 o5 v5 f+2 v6 e4. d4 v7 e4. v8 c+4. < a b > v9 c+4. v13 f+4. v9 e2' },
    hornMelody: { ...horn(), pan: -.3, gain: .6, mml: 'l8 r1 r v7 o4 e4. v8 c+4. < a b > v9 c+4. v12 f+4. v8 e2' },
    violas: { ...vla({ att: .05, rel: .25 }), pan: .25, gain: .4, mml: 'l8 v4 o3 b o4 d f+ d o3 b o4 d f+ v5 o4 e f+ v6 o3 g b o4 f+ o3 b g b o4 f+ o3 b v7 o3 f+ a o4 e v9 o3 e g o4 d v7 o3 a o4 d e d' },
    cellos: { ...low({ lo: 500, hi: 1300 }), pan: .3, gain: .4, mml: 'l8 v5 o4 d1^8 v7 < b1 v9 a4. v11 g4. v7 a2' },
    horns: { ...horn(), pan: -.4, gain: .45, mml: 'l8 r1 r v5 o3 {b>f+}1 v8 {a>e}4. v11 {g>d}4. v7 {a>d}2' },
    bass: { ...low(), pan: .1, gain: .55, mml: 'l8 o1 v5 {b>b}2^4^8 v6 {a>a}4 v8 {g>g}1 v9 {f+>f+}4. v12 {e>e}4. v8 {a>a}2' },
  },
}

const awakening = {
  name: 'Awakening', bpm: 80, ...hall, rt: 2.8,
  parts: {
    melody: { ...low({ players: 5, cents: 8, lo: 700, hi: 1500, vib: .005, att: .14, bow: .012 }), eq: [['pk', 2600, 1, -4], ['lp', 4000, .7], ['hp', 60, .7]], pan: -.1, gain: 1, mml: 'l8 o4 v7 e2 v8 d+4. < b+ > c+4 e g+ v9 f+4. a+ v10 b4. v11 > c+ v13 d+2 v10 c+2' },
    piano: { inst: 'piano', rev: .36, pan: .2, gain: 3.2, human: [.006, .06], opts: { pedal: .25 }, eq: [['pk', 1800, .9, -3], ['lp', 3600, .7]], mml: 'l8 v5 o4 b4 g+4 v6 b+4 g+4 v6 g+ > c+ e c+ v8 < a+ > c+ f+ c+ v8 < a > c+ e g+ v9 < g+ b+ > d+ < g+ v6 c+ g+ > d+4' },
    pianoLow: { inst: 'piano', rev: .36, pan: .1, gain: 1.4, human: [.006, .06], eq: [['lp', 2400, .7]], mml: 'l8 v5 o2 c+2 v6 < b+2 b2 v7 a+2 v7 a2 v9 g+2 v6 > {c+>e}2' },
    violas: { ...vla(), pan: .3, gain: .5, mml: 'l8 v5 o3 g+1^2 v7 > c+2 v7 c+2 v10 f+2 v7 e2' },
    bass: { ...low(), pan: .1, gain: .75, mml: 'l8 v5 o2 c+2 < b+2 b2 v7 a+2 v7 a2 v10 g+2 v7 > c+2' },
  },
}

const stillness = {
  name: 'Stillness', bpm: 80, ...hall, rt: 3,
  parts: {
    melody: { inst: 'shaku', rev: .42, pan: -.1, gain: .7, human: [.008, .04], eq: [['pk', 2600, 1, -3], ['lp', 3800, .7]], mml: 'l8 o4 v7 a4. v8 b-16 a16 > v9 c d e4. d < a4 > v10 d4 e4 v11 g2 v13 a4. v11 g v9 e2' },
    koto: { inst: 'koto', rev: .36, pan: .3, gain: 3, strum: .05, human: [.006, .06], eq: [['pk', 2800, 1, -3], ['lp', 4200, .7]], mml: 'l8 v5 o3 a4 o4 e4 v6 o3 a o4 e a e v7 o3 f o4 c e a v8 o3 g o4 d b a v9 o2 b- o3 f b- o4 d v10 o3 {da>dfa>e}4. o4 c v6 o3 a o4 e b r' },
    violas: { ...vla({ hi: 900 }), pan: .25, gain: .4, mml: 'l8 v4 o4 c1 v5 c2 v6 < b2 v8 b-2 v9 a1' },
    cellos: { ...low({ lo: 450, hi: 1000 }), pan: -.25, gain: .45, mml: 'l8 v4 o3 e1 v5 f2 v6 d1 v9 f2 v7 e2' },
    bass: { ...low(), pan: .1, gain: .35, mml: 'l8 v5 o1 {a>a}1 v6 {f>f}2 v7 {g>g}2 v8 {b->b-}2 v10 > {d>d}2 v7 {c>c}2' },
  },
}

const grave = { rt: 3, damp: .5, tone: 5000, fade: .4, curve: 1, own: true }
const soloCello = { ...low({ players: 2, cents: 4, lo: 600, hi: 1400, vib: .006, att: .12, bow: .015 }), eq: [['pk', 2600, 1, -4], ['lp', 4000, .7], ['hp', 60, .7]] }
const reedEq = [['pk', 2800, 1, -3], ['lp', 4200, .7], ['hp', 70, .7]]

const vigil = {
  name: 'Vigil', bpm: 60, ...grave,
  parts: {
    melody: { ...soloCello, pan: -.1, gain: 1.1, mml: 'o4 v6 c4. d-8 v7 f4 v8 g8 b-8 v10 a-4. v11 g8 v12 > d-4 v10 c8 v9 < a-8 v8 d-8. v6 c8.' },
    choirSoprano: { ...choir('o'), pan: .2, gain: .6, mml: 'o4 v5 a-2. v6 g4 v8 a-4 v9 f8 e8 v10 g-4 v8 f4^8^16 v6 e-8.' },
    choirAlto: { ...choir('o'), pan: .3, gain: .6, mml: 'o4 v5 f2.^8 v6 e-8 v8 f4 v9 c4 v10 d-4 v8 d-4^8^16 v6 c8.' },
    choirTenor: { ...choir('o'), pan: -.3, gain: .6, mml: 'o3 v5 a-4. v6 a-4. v7 b-4 > v8 d-4 < v9 b-4 v10 b-4 v8 b-4^8^16 v6 a-8.' },
    choirBass: { ...choir('o'), pan: -.2, gain: .6, mml: 'o3 v5 f2. v6 e-4 v8 d-4 v9 c4 v10 < b-4 v8 b-4^8^16 v6 f8.' },
    bass: { ...low(), pan: .1, gain: .5, mml: 'o1 v5 {f>f}2. v6 {e->e-}4 v8 > d-4 v9 c4 v10 < {b->b-}4 v8 {b->b-}4^8^16 v6 {f>f}8.' },
  },
}

const fallen = {
  name: 'Fallen', bpm: 72, ...grave,
  parts: {
    melody: { inst: 'englishHorn', rev: .36, pan: -.1, gain: .9, human: [.006, .03], eq: reedEq, mml: 'o4 r8 v6 f4. e-8 f8 v8 > d-4 < b-4 v9 g-8 > d-8 v10 e-4 v11 d-8 c8 v12 g-4 v9 f8' },
    melodyEnd: { inst: 'bassClarinet', rev: .4, pan: -.05, gain: 1.5, human: [.006, .03], eq: reedEq, mml: 'r1 r2. o2 v5 f2 v6 f8 > v9 g-8 v8 f4.' },
    pulse: { ...low({ lo: 500, hi: 1000, att: .03, rel: .18 }), pan: .25, gain: .4, mml: 'l8 o2 v5 b- v4 b- v5 b- v4 b- v5 b- v4 b- v6 a- v5 a- v6 g- v5 g- v7 e- v6 e- v8 > c v7 c v9 < f v8 f v9 f v8 f v7 f v6 f' },
    violas: { ...vla(), pan: .3, gain: .45, mml: 'o4 v4 d-1 v6 d-2 v8 c4 < b-4 v8 a4 v7 a4' },
    violas2: { ...vla(), pan: -.3, gain: .4, mml: 'o3 v4 f1^4 v6 g-2 v8 f4 v8 e-4 v7 e-4' },
    violins: { ...vln(), pan: -.35, gain: .35, mml: 'r1 r2 o5 v6 c4 < v8 b-4 v8 a4 v7 a4' },
    bass: { ...low(), pan: .1, gain: .5, mml: 'o1 v5 b-2. v6 a-4 v7 g-4 v8 e-4 > v9 c4 < v10 f2 v7 f4' },
  },
}

const lament = {
  name: 'Lament', bpm: 60, ...grave,
  parts: {
    melody: { ...vla({ players: 2, cents: 4, lo: 700, hi: 1500, vib: .0055, att: .1, bow: .014 }), pan: -.1, gain: 1.1, mml: 'o3 v6 g4. > d8 g8 v7 a8 v8 b-4 f+8. a16 v10 g8 > d8 v11 e-4 c8 < v10 a8 v8 d8.' },
    harp: { ...harp, pan: .3, gain: 2.4, mml: 'l12 o2 v5 g > d b- > d < b- d v6 o2 f a > c v8 o2 e- > g < b- v8 o2 d > f+ a v10 o2 b- > d g v10 o2 c g > e- v10 o2 a > e- g v8 o2 g > d b- r4' },
    cellos: { ...low({ lo: 500, hi: 1200 }), pan: .3, gain: .4, mml: 'o3 v5 d2 v6 a4 g4 v8 f+4 v9 g4 v10 g4 v9 g4 v7 g8.' },
    bass: { ...low(), pan: .1, gain: .5, mml: 'o1 v5 {g>g}2 v6 {f>f}4 {e->e-}4 v7 {d>d}4 v9 {b->b-}4 v10 > {c>c}4 < v9 {a>a}4 v7 {g>g}4.' },
  },
}

export default [evolution, spirit, solemn, theme, awakening, stillness, vigil, fallen, lament]
