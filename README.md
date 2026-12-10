# Jogos PRISMO

Cada jogo fica numa pasta própria, com um `index.html` que roda sozinho no navegador.

| Jogo | Pasta | Link |
|---|---|---|
| Tacada (sinuca) | `sinuca/` | https://www.prismo.space/jogos/sinuca/ |
| Chora, Hermano! (futebol estilo Arkanoid) | `chora-hermano/` | https://www.prismo.space/jogos/chora-hermano/ |
| Flechinha (raposa arqueira, balões) | `flechinha/` | https://www.prismo.space/jogos/flechinha/ |
| Torre de Lanche (empilhar hambúrguer) | `torre-de-lanche/` | https://www.prismo.space/jogos/torre-de-lanche/ |
| Flap Burger (hambúrguer voador) | `flapburger/` | https://www.prismo.space/jogos/flapburger/ |
| Paciência (cartas, ganha quem fecha mais rápido) | `paciencia/` | https://www.prismo.space/jogos/paciencia/ |

## Banco de dados

Todos os jogos usam o mesmo projeto do Firebase, `prismo-jogos`, e cada um grava na sua própria pasta dentro do Firestore:

- `jogos/<id-do-jogo>/ranking` — pontuações (com a semana, pra ranking semanal)
- `jogos/<id-do-jogo>/mural` — recados

O Flap Burger e o Paciência têm ranking mensal: cada mês grava numa pasta própria (`jogos/flapburger-2026-12/ranking`, por exemplo), então o ranking zera sozinho todo dia 1º e os meses antigos ficam guardados. No Paciência, `pontos` é 90000 menos os segundos da partida.

As regras de segurança estão em `firestore.rules`: todo mundo lê, só dá pra criar registro no formato certo, ninguém edita ou apaga pelo jogo. Pra apagar um recado ou pontuação, use o console do Firebase.

## Personalizar um jogo

No começo do `<script>` de cada jogo tem um bloco `CONFIG` com nome, cores, textos e marca. É só mexer ali. O `idDoJogo` define a pasta no banco: um jogo novo de cliente precisa de um `idDoJogo` novo (ex.: `sinuca-bar-do-ze`).
