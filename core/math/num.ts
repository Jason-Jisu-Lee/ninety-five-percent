const cut = (v: number) => String(+v.toFixed(2))
export const short = (v: number) => v >= 1e12 ? cut(v / 1e12) + 'T' : v >= 1e9 ? cut(v / 1e9) + 'B' : v >= 1e6 ? cut(v / 1e6) + 'M' : v >= 10000 ? cut(v / 1000) + 'k' : String(v)
export const num = (v: number) => Math.abs(v) >= 10000 ? (v < 0 ? '-' : '') + short(Math.abs(v)) : cut(v)
export const whole = (v: number) => Math.ceil(+v.toFixed(6) - .5)
