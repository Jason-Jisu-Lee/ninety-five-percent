const cut = (v: number, down = false) => String(down ? Math.floor(v * 100 + 1e-6) / 100 : +v.toFixed(2))
export const short = (v: number, down = false) => v >= 1e12 ? cut(v / 1e12, down) + 'T' : v >= 1e9 ? cut(v / 1e9, down) + 'B' : v >= 1e6 ? cut(v / 1e6, down) + 'M' : v >= 10000 ? cut(v / 1000, down) + 'k' : String(v)
export const num = (v: number) => Math.abs(v) >= 10000 ? (v < 0 ? '-' : '') + short(Math.abs(v)) : cut(v)
export const whole = (v: number) => Math.ceil(+v.toFixed(6) - .5)
