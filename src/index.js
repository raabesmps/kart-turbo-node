#!/usr/bin/env node
import { createInterface } from 'node:readline/promises';
import { RACERS, createPlayer, findRacer } from './data/racers.js';
import { createRng, pick } from './game/random.js';
import { runRace } from './game/race.js';
import { parseArgs, HELP } from './ui/args.js';
import { createRenderer, paint } from './ui/render.js';

async function askPilot(rl, label, takenId) {
  while (true) {
    const answer = (await rl.question(`  ${label} (1-${RACERS.length}, Enter = sorteio): `)).trim();
    if (!answer) return null;
    const racer = findRacer(answer);
    if (!racer) console.log(paint('red', '  Piloto não encontrado, tente de novo.'));
    else if (racer.id === takenId) console.log(paint('red', '  Esse piloto já está no grid! Escolha outro.'));
    else return racer;
  }
}

function resolvePilot(query) {
  const racer = findRacer(query);
  if (!racer) throw new Error(`Piloto desconhecido: ${query}`);
  return racer;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) return console.log(HELP);

  const seed = opts.seed ?? String(Date.now());
  const rng = createRng(seed);
  const gridRng = createRng(`${seed}:grid`); // sorteio dos pilotos não interfere na corrida
  const ui = createRenderer({ fast: opts.fast });

  let r1 = opts.p1 ? resolvePilot(opts.p1) : null;
  let r2 = opts.p2 ? resolvePilot(opts.p2) : null;

  ui.banner();
  ui.roster();

  if (!opts.auto && process.stdin.isTTY && !(r1 && r2)) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    try {
      r1 ??= await askPilot(rl, 'Piloto 1', r2?.id);
      r2 ??= await askPilot(rl, 'Piloto 2', r1?.id);
    } finally {
      rl.close();
    }
  }
  r1 ??= pick(gridRng, RACERS.filter((r) => r.id !== r2?.id));
  r2 ??= pick(gridRng, RACERS.filter((r) => r.id !== r1.id));
  if (r1.id === r2.id) throw new Error('Os dois pilotos precisam ser diferentes.');

  const players = [createPlayer(r1), createPlayer(r2)];
  const extras = !opts.classic;
  await ui.lineup(players, opts.rounds, extras);

  const race = runRace({ players, rng, rounds: opts.rounds, extras });
  for (const round of race.history) await ui.round(round, players);

  ui.podium(race);
  const replay = `--semente=${seed} --p1=${r1.id} --p2=${r2.id}${opts.classic ? ' --classico' : ''}`;
  console.log(paint('dim', `   Quer repetir essa corrida? npm start -- ${replay}\n`));
}

main().catch((err) => {
  console.error(paint('red', `\n  ✖ ${err.message}\n`));
  process.exitCode = 1;
});
