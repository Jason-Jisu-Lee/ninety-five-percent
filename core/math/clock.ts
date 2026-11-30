const two = (n: number) => String(n | 0).padStart(2, '0')

export const clock = (s: number) => `${s / 3600 | 0}:${two(s / 60 % 60)}:${two(s % 60)}`
