/** Lê as opções da linha de comando (sem dependências). */
export function parseArgs(argv) {
  const opts = { auto: false, fast: false, classic: false, rounds: 5, seed: undefined, p1: undefined, p2: undefined, help: false };
  for (const arg of argv) {
    const [flag, value] = arg.split('=');
    switch (flag) {
      case '--auto': opts.auto = true; break;
      case '--rapido': case '--fast': opts.fast = true; break;
      case '--classico': case '--classic': opts.classic = true; break;
      case '--rodadas': case '--rounds': opts.rounds = parseRounds(value); break;
      case '--semente': case '--seed': opts.seed = value; break;
      case '--p1': opts.p1 = value; break;
      case '--p2': opts.p2 = value; break;
      case '-h': case '--help': case '--ajuda': opts.help = true; break;
      default: throw new Error(`Opção desconhecida: ${arg} (use --ajuda)`);
    }
  }
  return opts;
}

function parseRounds(value) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 20) throw new Error('--rodadas precisa ser um número inteiro entre 1 e 20');
  return n;
}

export const HELP = `
Uso: npm start -- [opções]

  --auto             sorteia os pilotos e corre sem perguntar nada
  --p1=<piloto>      escolhe o piloto 1 (id ou número: faisca, 2, trovao...)
  --p2=<piloto>      escolhe o piloto 2
  --rodadas=<n>      quantidade de rodadas (padrão: 5)
  --semente=<x>      semente do sorteio: mesma semente, mesma corrida
  --classico         só as regras base (sem casco, bomba e turbo)
  --rapido           sem animações
  --ajuda            mostra esta ajuda
`;
