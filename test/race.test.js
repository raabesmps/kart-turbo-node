import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RACERS, createPlayer, findRacer } from '../src/data/racers.js';
import { createRng, rollDice } from '../src/game/random.js';
import { BLOCKS } from '../src/game/track.js';
import { playRound, runRace } from '../src/game/race.js';

/** RNG "de mentira" que devolve os valores na ordem dada. */
const fakeRng = (...values) => () => values.shift();
// rollDice: floor(v * 6) + 1  →  0 = dado 1, 0.99 = dado 6
const DICE_1 = 0, DICE_6 = 0.99;

const pair = (a = 'faisca', b = 'trovao') => [createPlayer(findRacer(a)), createPlayer(findRacer(b))];

test('o dado de 6 lados sempre cai entre 1 e 6', () => {
  const rng = createRng('dado');
  for (let i = 0; i < 1000; i++) {
    const v = rollDice(rng);
    assert.ok(v >= 1 && v <= 6, `valor fora do dado: ${v}`);
  }
});

test('a mesma semente gera a mesma corrida', () => {
  const a = runRace({ players: pair(), rng: createRng(42) });
  const b = runRace({ players: pair(), rng: createRng(42) });
  assert.deepEqual(a.history, b.history);
});

test('a corrida tem 5 rodadas por padrão', () => {
  const race = runRace({ players: pair(), rng: createRng(1) });
  assert.equal(race.history.length, 5);
});

test('na RETA soma-se a velocidade e o vencedor ganha 1 ponto', () => {
  const [faisca, trovao] = pair(); // velocidade 4 x 5
  const round = playRound(fakeRng(DICE_6, DICE_1), BLOCKS.RETA, [faisca, trovao], 1);
  assert.equal(round.rolls[0].total, 10);
  assert.equal(round.rolls[1].total, 6);
  assert.equal(faisca.points, 1);
  assert.equal(trovao.points, 0);
});

test('na CURVA soma-se a manobrabilidade', () => {
  const [brisa, tora] = pair('brisa', 'tora'); // manobrabilidade 4 x 2
  const round = playRound(fakeRng(DICE_1, DICE_1), BLOCKS.CURVA, [brisa, tora], 1);
  assert.equal(round.rolls[0].attribute, 4);
  assert.equal(round.winner, 'brisa');
  assert.equal(brisa.points, 1);
});

test('empate não dá ponto a ninguém', () => {
  const [a, b] = pair('brisa', 'neblina'); // velocidade 3 x 3
  const round = playRound(fakeRng(DICE_1, DICE_1), BLOCKS.RETA, [a, b], 1);
  assert.equal(round.winner, null);
  assert.equal(a.points + b.points, 0);
});

test('no CONFRONTO (regra base) quem perde, perde 1 ponto', () => {
  const [faisca, trovao] = pair();
  trovao.points = 3;
  playRound(fakeRng(DICE_6, DICE_1), BLOCKS.CONFRONTO, [faisca, trovao], 1, { extras: false });
  assert.equal(trovao.points, 2);
  assert.equal(faisca.points, 0);
});

test('a pontuação nunca fica negativa', () => {
  const [faisca, trovao] = pair();
  // perdedor sem pontos leva uma bomba (-2)
  playRound(fakeRng(DICE_6, DICE_1, 0.99, 0.99), BLOCKS.CONFRONTO, [faisca, trovao], 1);
  assert.equal(trovao.points, 0);
});

test('extras: casco tira 1, bomba tira 2 e o turbo dá +1 ao vencedor', () => {
  let [a, b] = pair();
  b.points = 5;
  // dados, item = casco (0), turbo sim (0)
  let round = playRound(fakeRng(DICE_6, DICE_1, 0, 0), BLOCKS.CONFRONTO, [a, b], 1);
  assert.equal(round.effects[0].item.key, 'CASCO');
  assert.equal(b.points, 4);
  assert.equal(a.points, 1);

  [a, b] = pair();
  b.points = 5;
  // dados, item = bomba (0.99), turbo não (0.99)
  round = playRound(fakeRng(DICE_6, DICE_1, 0.99, 0.99), BLOCKS.CONFRONTO, [a, b], 1);
  assert.equal(round.effects[0].item.key, 'BOMBA');
  assert.equal(b.points, 3);
  assert.equal(a.points, 0);
});

test('vence quem acumulou mais pontos', () => {
  for (let seed = 0; seed < 50; seed++) {
    const race = runRace({ players: pair(), rng: createRng(seed) });
    const [p1, p2] = race.players;
    if (p1.points === p2.points) assert.equal(race.winner, null);
    else assert.equal(race.winner.points, Math.max(p1.points, p2.points));
  }
});

test('todos os pilotos têm atributos entre 1 e 5', () => {
  for (const r of RACERS) {
    for (const attr of ['speed', 'handling', 'power']) assert.ok(r[attr] >= 1 && r[attr] <= 5);
  }
});
