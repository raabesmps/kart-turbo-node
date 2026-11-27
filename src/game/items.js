import { pick } from './random.js';

/** Itens que podem aparecer num confronto (extras do desafio). */
export const ITEMS = Object.freeze([
  { key: 'CASCO', label: 'Casco', icon: '🐢', damage: 1 },
  { key: 'BOMBA', label: 'Bomba', icon: '💣', damage: 2 },
]);

export const TURBO = Object.freeze({ key: 'TURBO', label: 'Turbo', icon: '🚀', bonus: 1 });

export function drawItem(rng) {
  return pick(rng, ITEMS);
}

/** Quem vence o confronto tem 50% de chance de ganhar um turbo. */
export function earnsTurbo(rng) {
  return rng() < 0.5;
}
