import { hash2 } from './engine/pixelcore.js';
import { KINDS } from './bugs.js';

const IN = 72, DART = 15, GAP = 60, KILL = 9, CD = 180, DROP = 48;
const ease = (t) => 1 - (1 - t) * (1 - t);
const snap = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createPair(mx, my, d, kind, clamps, delay) {
  const k = KINDS[kind];
  const p = {
    mx, my, d, k, clamps, len: k.len, wide: k.wide,
    phase: 'in', t: -delay, bites: 0, next: 0, last: -CD, key: -CD, hitAge: 99, clampAge: 99, now: 0,
    fly: { x: 0, y: 0 }, prey: { x: 0, y: 0 }, events: [],
    ready() { return p.phase === 'hold' && p.clampAge > 13 && p.bites < KILL && p.now - p.key >= CD; },
    cool() { return Math.min(1, (p.now - p.key) / CD); },
    clamp(manual) { p.clampAge = 0; p.last = p.now; p.next = p.now + GAP; if (manual) p.key = p.now; },
    step() {
      p.now++; p.t++; p.hitAge++; p.clampAge++;
      const t = p.t, n = p.now, bob = (n >> 4) % 2;
      if (p.phase === 'in') {
        const u = Math.max(0, t) / IN, w = hash2(n >> 3, 1, mx) < 0.5 ? 0 : 1;
        p.prey.x = Math.round(64 * (1 - ease(u))); p.prey.y = Math.round(-30 * (1 - ease(u))) + w;
        p.fly.x = -26; p.fly.y = 9 + bob;
        if (t >= IN) { p.phase = 'dart'; p.t = 0; }
      } else if (p.phase === 'dart') {
        const u = snap(Math.min(1, t / DART));
        p.prey.x = 0; p.prey.y = 0;
        p.fly.x = Math.round(-26 * (1 - u)); p.fly.y = Math.round((9 + bob) * (1 - u));
        if (t >= DART) { p.phase = 'hold'; p.t = 0; p.bites = 0; p.next = n + GAP; p.last = n; }
      } else if (p.phase === 'hold') {
        p.fly.x = 0; p.fly.y = bob; p.prey.x = 0; p.prey.y = bob;
        if (p.clampAge === 5) { p.bites++; p.events.push(1); }
        if (n === p.next && p.bites < KILL) {
          if (p.clamps && n - p.last >= CD) p.clamp();
          else { p.hitAge = 0; p.bites++; p.next = n + GAP; p.events.push(0); }
        }
        if (p.bites >= KILL && p.clampAge > 13 && p.hitAge > 20) { p.phase = 'drop'; p.t = 0; }
      } else {
        const u = Math.min(1, t / 30);
        p.fly.x = Math.round(-26 * ease(u)); p.fly.y = Math.round(9 * ease(u)) + bob;
        if (t >= DROP) { p.phase = 'in'; p.t = 0; p.hitAge = 99; p.clampAge = 99; }
      }
    },
  };
  return p;
}
