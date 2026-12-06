export const nice = (n: number) => {
  const step = n < 20 ? 1 : n < 100 ? 5 : n < 1000 ? 10 : 50
  return Math.max(1, Math.round(n / step) * step)
}
