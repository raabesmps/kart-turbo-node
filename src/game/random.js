/**
 * Gerador pseudoaleatório com semente (mulberry32).
 * Com a mesma semente, a corrida se repete igualzinha — útil para testes e replays.
 */
export function createRng(seed = Date.now()) {
  let state = hashSeed(seed);
  return function rng() {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(seed) {
  const str = String(seed);
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Rola um dado de `sides` lados (padrão: 6). */
export function rollDice(rng, sides = 6) {
  return Math.floor(rng() * sides) + 1;
}

/** Sorteia um item de uma lista. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
