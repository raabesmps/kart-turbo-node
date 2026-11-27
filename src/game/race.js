import { rollDice } from './random.js';
import { generateTrack } from './track.js';
import { drawItem, earnsTurbo, TURBO } from './items.js';

/** Nenhum jogador pode ficar com pontuação negativa. */
function losePoints(player, amount) {
  const lost = Math.min(player.points, amount);
  player.points -= lost;
  return lost;
}

function testAttribute(rng, player, block) {
  const dice = rollDice(rng);
  const attribute = player[block.attribute];
  return { player: player.id, dice, attribute, total: dice + attribute };
}

/**
 * Resolve uma rodada e devolve um "relatório" com tudo o que aconteceu.
 * A função não imprime nada: quem desenha na tela é a interface (src/ui).
 */
export function playRound(rng, block, [p1, p2], number, { extras = true } = {}) {
  const rolls = [testAttribute(rng, p1, block), testAttribute(rng, p2, block)];
  const [r1, r2] = rolls;
  const round = { number, block, rolls, winner: null, loser: null, effects: [] };

  if (r1.total === r2.total) return round; // empate: ninguém pontua

  const [winner, loser] = r1.total > r2.total ? [p1, p2] : [p2, p1];
  round.winner = winner.id;
  round.loser = loser.id;

  if (block.key === 'CONFRONTO' && !extras) {
    const lost = losePoints(loser, 1);
    round.effects.push({ type: 'hit', target: loser.id, amount: -lost, wanted: -1 });
  } else if (block.key === 'CONFRONTO') {
    // Extra: o perdedor é atingido por um casco (-1) ou uma bomba (-2)...
    const item = drawItem(rng);
    const lost = losePoints(loser, item.damage);
    round.effects.push({ type: 'hit', item, target: loser.id, amount: -lost, wanted: -item.damage });
    // ...e o vencedor pode ganhar um turbo (+1).
    if (earnsTurbo(rng)) {
      winner.points += TURBO.bonus;
      round.effects.push({ type: 'turbo', item: TURBO, target: winner.id, amount: TURBO.bonus });
    }
  } else {
    winner.points += 1;
    round.effects.push({ type: 'point', target: winner.id, amount: 1 });
  }
  return round;
}

/**
 * Corre o Grande Prêmio completo.
 * @param {{ players: object[], rng: () => number, rounds?: number, extras?: boolean }} options
 */
export function runRace({ players, rng, rounds = 5, extras = true }) {
  if (players.length !== 2) throw new Error('A corrida precisa de exatamente 2 pilotos.');
  const track = generateTrack(rng, rounds);
  const history = track.map((block, i) => {
    const round = playRound(rng, block, players, i + 1, { extras });
    round.score = Object.fromEntries(players.map((p) => [p.id, p.points]));
    return round;
  });

  const [p1, p2] = players;
  const winner = p1.points === p2.points ? null : p1.points > p2.points ? p1 : p2;
  return { track, history, players, winner };
}
