const now = import.meta.glob<string>('../assets/audio/effects/*.wav', { eager: true, import: 'default' })
const alt = import.meta.glob<string>('./sounds/*.wav', { eager: true, import: 'default' })

const ROWS: [string, string, number, string, string[]][] = [
  ['crunch', 'Clamp: the jaws crunch a beetle', 1, 'A real crab shell cracking, the closest thing to beetle chitin.', ['Bluezone Crab Creature: carapace crack squishy 003', 'Fox Audio Vegetable Murder: Celery Crunch 13', '3maze Snacks: chewing nuts 002']],
  ['buy', 'Buying an upgrade', 1, 'Coins landing on coins: the classic paid sound, quick and crisp.', ['The Sound Pack Tree Money: Drop Couple of Gold Coins on Coins 03', 'Chris Logsdon Ambient Puzzle: Menu Confirm', 'Hzandbits Money: Coins Drop In Cash Register']],
  ['hover', 'Pointer moves onto a button', 1, 'A soft mechanical tick made for menu movement.', ['InspectorJ UI Mechanical: Move 40', 'SoundFxwizard Textrobot: Mouse press', '3maze Buttons and Switches: light switch 019']],
  ['tap', 'Switching a tab or a toggle', 2, 'A 20 ms UI click with the softest transient of the three.', ['3maze Buttons and Switches: button on off 064', 'Glitchedtones User Interface: Click Button 25', '3maze Buttons and Switches: vintage radio button 006']],
  ['tired', 'Refusal: cannot afford, not ready', 1, 'One knock on a heavy door: dull and low, never harsh.', ['344 Audio Practical Doors: Knocking On Heavy Door 1', 'Airborne Sound Household: Door Wood Bathroom Pound', 'Shapeforms Hit and Punch: Impact Low Thud 10']],
  ['cork', 'A panel pops in, the run returns', 1, 'The lightest pop of the three, near the current length.', ['Sounds Visual Flat Design: Mouth Pop 2', 'Airborne Sound Variety 2: Cork Pop Strong Classic', 'SpillAudio Bar and Coffee Shop: bottle pop 003']],
  ['quest', 'An objective is completed', 1, 'Made as a casual game level unlock jingle, 1.3 s long.', ['G4F Casual Games: unlock level 02', 'Chris Logsdon Ambient Puzzle: Success 2a', 'Sounds Visual Flat Design: Ascending Harp Glissando, sped up']],
  ['flight', 'The Dragonflies leave for the Lair', 1, 'A real insect taking off and flying away: wings, not wind.', ['Audionym The Fly: take off, flying away 12', 'SoundHolder Cormorants: nest take off', 'Airborne Sound Airy Whooshes: Airy Full Forceful Soft']],
  ['fall', 'The swarm is lost, a Dragonfly falls', 2, 'A small sad voice that slides down in pitch: it deflates.', ['Airborne Sound Airy Whooshes: Soft Shudder, reversed', 'Gamemaster Fun Character Voices: small character sad 02', 'fascinatedsound Video Game SFX: Game Over 01']],
  ['cry', 'A bird passes over the pond', 1, 'Three eagle calls with real distance: a predator overhead.', ['Soundmind Predatory Birds: Bald Eagle and Tawny Eagle calls', 'Gamemaster Animal Sounds: crow call caw close 01', 'SoundBits Collected Animals: Flamingos 05']],
  ['mist', 'Nectar Mist cast', 1, 'The only one with both parts: chime sparkle over a real spray.', ['MatiasMacSD wind chime keys 003 layered with Gage Freeman Aerosol Spray Short', 'Sound Spark Magic Spells: Ice Spell Buff Positive 02', 'Gage Freeman Bathroom Sounds: Aerosol Spray Short']]
]

const main = document.querySelector('main')!
const add = <K extends keyof HTMLElementTagNameMap>(p: HTMLElement, tag: K, text = '', cls = '') => {
  const e = p.appendChild(document.createElement(tag))
  e.textContent = text
  if (cls) e.className = cls
  return e
}
const button = (p: HTMLElement, label: string, url: string, cls: string, title: string) => {
  const b = add(p, 'button', label, cls), a = new Audio(url)
  a.preload = 'auto'
  b.title = title
  b.onclick = () => {
    a.currentTime = 0
    a.play()
    b.classList.add('on')
    setTimeout(() => b.classList.remove('on'), 150)
  }
}

for (const [name, where, pick, why, src] of ROWS) {
  const row = add(main, 'div', '', 'row'), label = add(row, 'div'), btns = add(row, 'div', '', 'btns'), note = add(row, 'div')
  add(label, 'b', name)
  add(label, 'span', where)
  button(btns, 'Now', now[`../assets/audio/effects/${name}.wav`], 'now', 'Current game file')
  for (let i = 1; i <= 3; i++) button(btns, String(i), alt[`./sounds/${name}-${i}.wav`], i === pick ? 'pick' : '', src[i - 1])
  add(note, 'i', why)
}
