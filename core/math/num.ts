export const num = (v: number) => String(+v.toFixed(2))
export const short = (v: number) => v >= 1e12 ? num(v / 1e12) + 'T' : v >= 1e9 ? num(v / 1e9) + 'B' : v >= 1e6 ? num(v / 1e6) + 'M' : v >= 10000 ? num(v / 1000) + 'k' : String(v)
export const whole = (v: number) => Math.ceil(+v.toFixed(6) - .5)
