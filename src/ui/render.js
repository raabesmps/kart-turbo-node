import { styleText } from 'node:util';
import { setTimeout as sleep } from 'node:timers/promises';
import { RACERS } from '../data/racers.js';

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
export const paint = (style, text) =>
  useColor ? [].concat(style).reduce((acc, s) => styleText(s, acc), String(text)) : String(text);

const DICE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const out = (s = '') => process.stdout.write(s + '\n');

const BANNER = [
  '   _  __          _     _____            _',
  "  | |/ /__ _ _ __| |_  |_   _|   _ _ __ | |__   ___",
  "  | ' // _` | '__| __|   | || | | | '__|| '_ \\ / _ \\",
  '  | . \\ (_| | |  | |_    | || |_| | |   | |_) | (_) |',
  '  |_|\\_\\__,_|_|   \\__|   |_| \\__,_|_|   |_.__/ \\___/',
].join('\n');

export function createRenderer({ fast = false } = {}) {
  const animate = !fast && process.stdout.isTTY;
  const wait = (ms) => (animate ? sleep(ms) : Promise.resolve());

  async function rollAnimation(label, final) {
    if (!animate) return out(`${label} ${DICE_FACES[final - 1]}  ${final}`);
    for (let i = 0; i < 10; i++) {
      process.stdout.write(`\r${label} ${DICE_FACES[i % 6]}  `);
      await sleep(45 + i * 8);
    }
    process.stdout.write(`\r${label} ${paint('bold', `${DICE_FACES[final - 1]}  ${final}`)}\n`);
  }

  return {
    banner() {
      out(paint('red', '\n' + BANNER));
      out(paint('yellow', '\n        🏁  Grande Prêmio Node.js  ·  DIO  🏁\n'));
    },

    roster() {
      out(paint('bold', '  #  Piloto          Velocidade  Manobra  Poder'));
      RACERS.forEach((r, i) => {
        out(`  ${i + 1}  ${r.emoji} ${r.name.padEnd(10)}   ${stars(r.speed)}       ${stars(r.handling)}    ${stars(r.power)}`);
      });
      out();
    },

    async lineup([p1, p2], rounds, extras) {
      out(`\n  ${p1.emoji} ${paint(['bold', 'cyan'], p1.name)}  ${paint('dim', 'vs')}  ${p2.emoji} ${paint(['bold', 'magenta'], p2.name)}`);
      out(paint('dim', `  “${p1.quote}”  ·  “${p2.quote}”`));
      out(paint('dim', `  ${rounds} rodada${rounds === 1 ? '' : 's'} · ${extras ? 'com itens (casco, bomba e turbo)' : 'modo clássico'}\n`));
      for (const n of ['3', '2', '1']) {
        out(paint('yellow', `  ${n}...`));
        await wait(400);
      }
      out(paint(['bold', 'green'], '  VAI! 🚦\n'));
      await wait(300);
    },

    async round(round, players) {
      const { block } = round;
      const byId = (id) => players.find((p) => p.id === id);

      out(paint('bold', `─── Rodada ${round.number} · ${block.icon}  ${block.label.toUpperCase()} `.padEnd(50, '─')));
      out(paint('dim', `    dado + ${block.attributeLabel}`));
      for (const roll of round.rolls) {
        const p = byId(roll.player);
        await rollAnimation(`    ${p.emoji} ${p.name.padEnd(8)}`, roll.dice);
        out(paint('dim', `       ${roll.dice} + ${roll.attribute} = `) + paint('bold', roll.total));
      }
      await wait(250);

      if (!round.winner) out(paint('yellow', '    🤝 Empate! Ninguém pontua.'));
      for (const fx of round.effects) {
        const p = byId(fx.target);
        if (fx.type === 'point') out(paint('green', `    ✅ ${p.name} vence a ${block.label.toLowerCase()} e ganha 1 ponto!`));
        if (fx.type === 'turbo') out(paint('cyan', `    ${fx.item.icon} Turbo! ${p.name} ganha +1 ponto.`));
        if (fx.type === 'hit') {
          const what = fx.item ? `${fx.item.icon} ${fx.item.label}! ` : '💥 ';
          const lost = fx.amount === 0
            ? 'é atingido, mas não tinha pontos pra perder'
            : `perde ${-fx.amount} ponto${fx.amount < -1 ? 's' : ''}`;
          out(paint('red', `    ${what}${p.name} ${lost}.`));
        }
      }
      out();
      scoreboard(players, round.score);
      out();
      await wait(600);
    },

    podium({ players, winner }) {
      const [first, second] = [...players].sort((x, y) => y.points - x.points);
      out(paint('bold', '🏁 ═══════════ RESULTADO FINAL ═══════════ 🏁\n'));
      if (!winner) {
        out(paint('yellow', `   Empate! ${first.emoji} ${first.name} e ${second.emoji} ${second.name} cruzam juntos com ${first.points} pontos.\n`));
        return;
      }
      out(`           ${first.emoji}`);
      out('       ┌─────────┐');
      out(`       │  ${paint(['bold', 'yellow'], '1º 🏆')}  │  ${second.emoji}  2º`);
      out('       │         ├─────────┐');
      out(`       │ ${String(first.points).padStart(2)} pts  │ ${String(second.points).padStart(2)} pts  │`);
      out('   ════╧═════════╧═════════╧════\n');
      out(paint(['bold', 'green'], `   ${winner.name} venceu o Grande Prêmio! 🎉\n`));
    },
  };
}

function stars(n) {
  return paint('yellow', '★'.repeat(n)) + paint('dim', '☆'.repeat(5 - n));
}

function scoreboard(players, score) {
  const max = Math.max(5, ...Object.values(score));
  for (const p of players) {
    const pts = score[p.id];
    const bar = paint('green', '█'.repeat(pts)) + paint('dim', '░'.repeat(max - pts));
    out(`    ${p.emoji} ${p.name.padEnd(8)} ${bar} ${paint('bold', pts)} pt${pts === 1 ? '' : 's'}`);
  }
}
