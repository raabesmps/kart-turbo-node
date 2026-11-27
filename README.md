# 🏁 Kart Turbo: corrida de kart em Node.js

[![testes](https://github.com/raabesmps/kart-turbo-node/actions/workflows/test.yml/badge.svg)](https://github.com/raabesmps/kart-turbo-node/actions/workflows/test.yml)
![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-339933?logo=node.js&logoColor=white)
![dependências](https://img.shields.io/badge/depend%C3%AAncias-zero-blue)

Desafio de projeto da **Formação Node.js da [DIO](https://www.dio.me/)**: simular a lógica de uma corrida de kart no terminal, com dois pilotos, pista sorteada e dados de 6 lados.

O enunciado original é o **"Mario Kart.JS"** ([digitalinnovationone/formacao-nodejs](https://github.com/digitalinnovationone/formacao-nodejs/tree/main/03-projeto-mario-kart)). Aqui o Grande Prêmio tem **pilotos originais**, mas as regras, os atributos e os extras do desafio estão todos implementados.

```
─── Rodada 3 · 🥊  CONFRONTO ──────────────────────
    dado + poder
    ⚡ Trovão   ⚅  6
       6 + 5 = 11
    🪵 Tora     ⚁  2
       2 + 5 = 7
    💣 Bomba! Tora perde 2 pontos.
    🚀 Turbo! Trovão ganha +1 ponto.

    ⚡ Trovão   ███░░ 3 pts
    🪵 Tora     ░░░░░ 0 pts
```

## 🚀 Como jogar

Requisito: **Node.js 20 ou superior**. Não há dependências para instalar.

```bash
git clone https://github.com/raabesmps/kart-turbo-node.git
cd kart-turbo-node
npm start
```

O jogo mostra o grid e pergunta quem vai correr. Digite o número ou o nome do piloto, ou aperte **Enter** para sortear.

### Opções

```bash
npm start -- --auto                      # sorteia tudo e corre sozinho
npm start -- --p1=trovao --p2=brisa      # escolhe os pilotos direto
npm start -- --rodadas=10                # Grande Prêmio mais longo (1 a 20)
npm start -- --classico                  # só as regras base, sem itens
npm start -- --rapido                    # sem animações
npm start -- --semente=dio               # corrida reproduzível
npm start -- --ajuda
```

No fim de cada corrida o jogo mostra o comando para **repetir exatamente a mesma corrida**, já que o sorteio usa um gerador aleatório com semente.

## 🏎️ Pilotos

| # | Piloto | Velocidade | Manobrabilidade | Poder |
|---|--------|:---:|:---:|:---:|
| 1 | 🦊 Faísca  | 4 | 3 | 3 |
| 2 | 🌸 Brisa   | 3 | 4 | 2 |
| 3 | 🌱 Broto   | 2 | 4 | 3 |
| 4 | ⚡ Trovão  | 5 | 2 | 5 |
| 5 | 🌫️ Neblina | 3 | 4 | 4 |
| 6 | 🪵 Tora    | 2 | 2 | 5 |

Os atributos são os mesmos da tabela do desafio.

## 🕹️ Regras e mecânicas

**Jogadores**
- [x] O computador recebe dois personagens, cada um em um objeto, para disputar a corrida

**Pistas**
- [x] Os personagens correm em uma pista aleatória de 5 rodadas
- [x] A cada rodada é sorteado um bloco da pista: reta, curva ou confronto
  - [x] **RETA**: cada jogador rola um dado de 6 lados e soma a **velocidade**. Quem vencer ganha 1 ponto
  - [x] **CURVA**: dado de 6 lados + **manobrabilidade**. Quem vencer ganha 1 ponto
  - [x] **CONFRONTO**: dado de 6 lados + **poder**. Quem perder, perde pontos
  - [x] Nenhum jogador pode ter pontuação negativa

**Condição de vitória**
- [x] Ao final, vence quem acumulou mais pontos. Se der empate, o jogo anuncia o empate

**Extras do desafio** (ativos por padrão, desligue com `--classico`)
- [x] No confronto, sorteia se o perdedor leva um 🐢 **casco** (-1 ponto) ou uma 💣 **bomba** (-2 pontos)
- [x] Quem vence o confronto tem 50% de chance de ganhar um 🚀 **turbo** (+1 ponto)

**O que eu acrescentei**
- 🎲 Dado animado no terminal, placar em barras e pódio no fim
- 🔁 Semente de aleatoriedade: toda corrida pode ser repetida
- ⚙️ Opções de linha de comando (pilotos, rodadas, modo clássico, sem animação)
- ✅ Testes automatizados das regras e CI no GitHub Actions
- 📦 Zero dependências: só módulos nativos do Node (`readline`, `util.styleText`, `node:test`)

## 🧱 Estrutura

```
src/
├── index.js         # ponto de entrada: lê opções, escolhe pilotos, roda a corrida
├── data/
│   └── racers.js    # pilotos e seus atributos
├── game/            # regras puras, sem console.log (fáceis de testar)
│   ├── random.js    # gerador com semente, dado e sorteio
│   ├── track.js     # blocos da pista (reta, curva, confronto)
│   ├── items.js     # casco, bomba e turbo
│   └── race.js      # resolve rodadas e a corrida inteira
└── ui/              # tudo o que aparece na tela
    ├── args.js      # opções da linha de comando
    └── render.js    # banner, animação do dado, placar e pódio
test/
└── race.test.js     # testes das regras
```

A lógica do jogo (`src/game`) só **devolve o que aconteceu** em cada rodada. Quem desenha é a interface (`src/ui`). Por isso as regras podem ser testadas sem terminal, com um RNG "de mentira" que controla o valor de cada dado.

## ✅ Testes

```bash
npm test
```

Usa o test runner nativo do Node (`node:test`). Os testes cobrem o dado, cada tipo de bloco, empate, pontuação nunca negativa, casco, bomba, turbo e a condição de vitória.

## 📄 Licença

[MIT](LICENSE)
