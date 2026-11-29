export const shake = (u: number, len: number) => u < len ? Math.round(Math.sin(u / len * Math.PI * 6) * 2) : 0
