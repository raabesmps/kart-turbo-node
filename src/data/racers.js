/**
 * Pilotos do Grande Prêmio Kart Turbo.
 * Os atributos seguem a tabela do desafio da DIO (velocidade, manobrabilidade, poder).
 */
export const RACERS = Object.freeze([
  { id: 'faisca', name: 'Faísca', emoji: '🦊', speed: 4, handling: 3, power: 3, quote: 'Ninguém segura essa raposa!' },
  { id: 'brisa', name: 'Brisa', emoji: '🌸', speed: 3, handling: 4, power: 2, quote: 'Curva fechada é meu ponto forte.' },
  { id: 'broto', name: 'Broto', emoji: '🌱', speed: 2, handling: 4, power: 3, quote: 'Devagar e sempre... e de lado.' },
  { id: 'trovao', name: 'Trovão', emoji: '⚡', speed: 5, handling: 2, power: 5, quote: 'Saiam da frente!' },
  { id: 'neblina', name: 'Neblina', emoji: '🌫️', speed: 3, handling: 4, power: 4, quote: 'Você nem vai me ver passar.' },
  { id: 'tora', name: 'Tora', emoji: '🪵', speed: 2, handling: 2, power: 5, quote: 'Confronto? Pode vir.' },
]);

/** Cria uma cópia "viva" do piloto, com placar zerado, para uma corrida. */
export function createPlayer(racer) {
  return { ...racer, points: 0 };
}

export function findRacer(query) {
  const q = String(query).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  return RACERS.find((r) => r.id === q || String(RACERS.indexOf(r) + 1) === q);
}
