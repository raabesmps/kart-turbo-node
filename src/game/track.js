import { pick } from './random.js';

/** Tipos de bloco da pista e o atributo que cada um testa. */
export const BLOCKS = Object.freeze({
  RETA: { key: 'RETA', label: 'Reta', icon: '🛣️', attribute: 'speed', attributeLabel: 'velocidade' },
  CURVA: { key: 'CURVA', label: 'Curva', icon: '↪️', attribute: 'handling', attributeLabel: 'manobrabilidade' },
  CONFRONTO: { key: 'CONFRONTO', label: 'Confronto', icon: '🥊', attribute: 'power', attributeLabel: 'poder' },
});

export function drawBlock(rng) {
  return pick(rng, Object.values(BLOCKS));
}

/** Gera a pista inteira de uma vez: uma sequência aleatória de blocos. */
export function generateTrack(rng, rounds = 5) {
  return Array.from({ length: rounds }, () => drawBlock(rng));
}
