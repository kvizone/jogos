# Jogos PRISMO

Cada jogo fica numa pasta própria, com um `index.html` que roda sozinho no navegador.

| Jogo | Pasta | Link |
|---|---|---|
| Tacada (sinuca em 3D: Treino, Torneio com ranking e 2 jogadores na mesma tela ou em dois aparelhos) | `sinuca/` | https://www.prismo.space/jogos/sinuca/ |
| Stop (em teste, fora do site e sem banco: as salas só funcionam no mesmo aparelho, com jogadores de teste) | `stop/` | https://www.prismo.space/jogos/stop/ |
| Ladrilho (desafio do dia: cobrir a grade com retângulos do tamanho certo; em teste, fora do site) | `ladrilho/` | https://www.prismo.space/jogos/ladrilho/ |
| Linguiça (desafio do dia: ligar os números em ordem e preencher a grade; em teste, fora do site) | `linguica/` | https://www.prismo.space/jogos/linguica/ |
| Queeeeen! (desafio do dia: uma rainha por linha, coluna e cor, sem encostar; em teste, fora do site) | `queeeeen/` | https://www.prismo.space/jogos/queeeeen/ |
| Soneca (desafio do dia: tocar muda o quadradinho e os vizinhos, até todos dormirem; em teste, fora do site) | `soneca/` | https://www.prismo.space/jogos/soneca/ |
| Jujuba (desafio do dia: trocar de cor e grudar nos vizinhos até cobrir a grade, em poucas jogadas; em teste, fora do site) | `jujuba/` | https://www.prismo.space/jogos/jujuba/ |
| Borboleta (desafio do dia: descobrir as peças que ficam iguais de cabeça para baixo; em teste, fora do site) | `borboleta/` | https://www.prismo.space/jogos/borboleta/ |
| Chiclete (ligar bolinhas da mesma cor, à vontade: com tempo, que vale ranking, ou sem tempo; em teste, fora do site) | `chiclete/` | https://www.prismo.space/jogos/chiclete/ |
| Chora, Hermano! (futebol estilo Arkanoid) | `chora-hermano/` | https://www.prismo.space/jogos/chora-hermano/ |
| Flechinha (Pitú arqueira, balões) | `flechinha/` | https://www.prismo.space/jogos/flechinha/ |
| Torre de Lanche (empilhar hambúrguer) | `torre-de-lanche/` | https://www.prismo.space/jogos/torre-de-lanche/ |
| Flap Burger (hambúrguer voador) | `flapburger/` | https://www.prismo.space/jogos/flapburger/ |
| Paciência (cartas, ganha quem fecha mais rápido) | `paciencia/` | https://www.prismo.space/jogos/paciencia/ |
| Miaudoku (sudoku com a gata) | `miaudoku/` | https://www.prismo.space/jogos/miaudoku/ |
| Campo Minado (com a Pitú) | `campo-minado/` | https://www.prismo.space/jogos/campo-minado/ |
| Campo Miado (campo minado na caixa de areia da gata) | `campo-miado/` | https://www.prismo.space/jogos/campo-miado/ |
| Wobble Pad (paint com traço que treme, salva GIF e tem galeria pública) | `wobble-pad/` | https://www.prismo.space/jogos/wobble-pad/ |
| Gatinete (fuga sem fim: a gata foge da blitz numa rua de mão dupla, com manobras, rampas, corrimão, caronas, 7 bairros e dois modos: de lado e de costas com retrovisor, no mesmo ranking) | `gatinete/` | https://www.prismo.space/jogos/gatinete/ |
| Máquina PRISMO (máquina de bichinhos em 3D, igual para todo mundo, com conta e coleção) | `maquina/` | https://www.prismo.space/jogos/maquina/ |

## Banco de dados

Todos os jogos usam o mesmo projeto do Firebase, `prismo-jogos`, e cada um grava na sua própria pasta dentro do Firestore:

- `jogos/<id-do-jogo>/ranking` — pontuações (com a semana, pra ranking semanal)
- `jogos/<id-do-jogo>/mural` — recados
- `maquina/estado` — estoque da máquina (`estoque` por bichinho) e contador de `jogadas`. Encher pelo console do Firebase. Os bichinhos pegos ficam em `maquina/estado/pegadas`.
- `pessoas/<uid>` — fichas, coleção, nome de usuário, avatar e tempo de máquina de cada pessoa (login anônimo ou e-mail e senha).
- `jogos/sinuca/salas/<código>` — partidas da Tacada em dois aparelhos (nomes, última tacada e como a mesa ficou). A sala aceita jogadas por 1 dia.
- `jogos/wobble-pad/galeria` — desenhos da Wobble Pad (GIF pequeno em texto, campos `nome`, `gif`, `w`, `h`, `quando`). A página pública fica em `wobble-pad/galeria/`.

O Flap Burger, o Paciência e o Gatinete têm ranking mensal: cada mês grava numa pasta própria (`jogos/flapburger-2026-12/ranking`, por exemplo), então o ranking zera sozinho todo dia 1º e os meses antigos ficam guardados. No Gatinete o id é `gatinete-fuga` (`jogos/gatinete-fuga-2026-12/ranking`) e o som fica sempre ligado. No Paciência, `pontos` é 90000 menos os segundos da partida.

O Miaudoku, o Campo Minado e o Campo Miado têm os níveis fácil, médio e difícil, com ranking mensal em `jogos/<jogo>-<nivel>-AAAA-MM/ranking`. Ganha quem termina mais rápido (`pontos` = 90000 menos os segundos).

O Linguiça tem um desafio por dia (horário de Brasília) e ranking diário em `jogos/linguica-dia-AAAA-MM-DD/ranking` (`pontos` = 90000 menos os segundos; o campo `semana` guarda a data). Os desafios ficam em `linguica/desafios.js` (730, todos com solução única, feitos com `linguica/ferramentas/gerador.c`). Para testar sem mexer no banco e jogar quantas vezes quiser: `linguica/?demo`.

O Ladrilho funciona igual: `jogos/ladrilho-dia-AAAA-MM-DD/ranking`, desafios em `ladrilho/desafios.js` (730, feitos com `ladrilho/ferramentas/gerador.py`) e teste em `ladrilho/?demo`.

O Queeeeen! funciona igual ao Linguiça: ranking diário em `jogos/queeeeen-dia-AAAA-MM-DD/ranking` e desafios em `queeeeen/desafios.js` (730, nível médio, todos com solução única, feitos com `queeeeen/ferramentas/gerador.c`). Para testar sem mexer no banco: `queeeeen/?demo`.

Linguiça, Ladrilho e Queeeeen! dão 4 dicas por desafio (`dicasPorDia` no `CONFIG`) e cada uma soma 30 segundos. Quem desiste vê a solução e o ranking, mas não entra nele.

Soneca, Jujuba e Borboleta seguem o mesmo esquema (`jogos/<jogo>-dia-AAAA-MM-DD/ranking`, `<jogo>/desafios.js`, `<jogo>/ferramentas/gerador.c` e `<jogo>/?demo`), com estas diferenças:

- **Soneca:** 728 desafios (104 semanas certinhas), que ficam mais difíceis de segunda a domingo. A lista precisa começar em um domingo.
- **Jujuba:** ganha quem usa menos jogadas e, no empate, quem foi mais rápido (`pontos` = 90000 - jogadas x 1000 - segundos, até 999). Não tem Dica nem Desfazer. Quem desiste vê até onde chegou, porque não existe uma solução só.
- **Borboleta:** 730 desafios, todos com solução única. As 4 dicas montam uma peça inteira cada.

O Chiclete tem o visual dos desafios do dia, mas pode ser jogado quantas vezes quiser. Só o modo com tempo (60 segundos, em `CONFIG.segundos`) vale ranking, que é mensal: `jogos/chiclete-AAAA-MM/ranking`, com a melhor pontuação de cada nome. A partida sem tempo fica guardada no aparelho. Para testar sem mexer no banco: `chiclete/?demo`.

Nesses sete jogos (Linguiça, Ladrilho, Queeeeen!, Soneca, Jujuba, Borboleta e Chiclete), nenhum leva para o outro: a seta e o botão Sair voltam para a página principal dos minijogos. O endereço dela fica em um lugar só, no `easy.js` (`pagina`). Por enquanto é a home do site; troque quando a Easy Prismy estiver no ar.

Os seis de desafio do dia têm dois endereços: `<jogo>/` abre o desafio do dia, que termina com o ranking em uma janelinha, e `<jogo>/?livre` abre o jogo livre, sem nome e sem ranking, com quantas partidas a pessoa quiser. O jogo livre não sorteia desafios que ainda vão cair no próximo ano.

Ranking leve (desde 15/12/2026): cada nome tem um registro por período, que é sobrescrito a cada partida, então vale a última pontuação. O jogo lê só as 20 melhores e guarda a lista por 2 minutos no aparelho. Os rankings semanais e o da Tacada usam o índice composto `semana` + `pontos` da coleção `ranking`, criado no console do Firebase.

As regras de segurança estão em `firestore.rules`: todo mundo lê, só dá pra criar registro no formato certo, ninguém edita ou apaga pelo jogo. Pra apagar um recado ou pontuação, use o console do Firebase.

## Personalizar um jogo

No começo do `<script>` de cada jogo tem um bloco `CONFIG` com nome, cores, textos e marca. É só mexer ali. O `idDoJogo` define a pasta no banco: um jogo novo de cliente precisa de um `idDoJogo` novo (ex.: `sinuca-bar-do-ze`).
