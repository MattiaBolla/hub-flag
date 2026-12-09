// generatore di numeri casuali "con seme": stessi semi => stessi risultati.
// Serve per avere partite concluse sempre uguali a ogni ricarica della pagina.
export function createRng(seed = 1) {
  let a = typeof seed === 'string' ? hash(seed) : seed >>> 0
  const next = () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    int: (min, max) => Math.floor(next() * (max - min + 1)) + min,
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (p) => next() < p,
  }
}

// rng "vero" per la parte live (stessa interfaccia)
export const liveRng = {
  next: Math.random,
  int: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,
  pick: (list) => list[Math.floor(Math.random() * list.length)],
  chance: (p) => Math.random() < p,
}

function hash(str) {
  let h = 1779033703 ^ str.length
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return h >>> 0
}
