export const num = (v: number) => String(+v.toFixed(2))
export const short = (v: number) => v >= 10000 ? num(v / 1000) + 'k' : String(v)
export const whole = (v: number) => Math.ceil(+v.toFixed(6) - .5)
