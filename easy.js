// Easy Prismy: a tela principal dos minijogos (Linguiça, Ladrilho, Queeeeen!, Soneca, Jujuba, Borboleta, Chiclete, Cobogó, Tetris de 60 segundos e Fry Fly de escorregar).
// Todos os jogos saem para o endereço abaixo. Se a página mudar de lugar, é só trocar aqui.
window.EASY_PRISMY = {
  pagina: "/jogos/easy-prismy/",
  sair: function () { location.href = this.pagina; },

  // Desafios que contam para a presença da semana, e onde cada jogo guarda a partida do dia no aparelho.
  diarios: { queeeeen: "queeeeen_prismo_hoje_3", ladrilho: "ladrilho_prismo_hoje_3", linguica: "linguica_prismo_hoje_3" },
  // última partida guardada de um desafio: { dia, seg, fim, desistiu, nome... } ou null
  partida: function (jogo) { try { return JSON.parse(localStorage.getItem(this.diarios[jogo]) || "null"); } catch (e) { return null; } },
  // dias jogados (número de dias desde 1970, horário de Brasília)
  presenca: function () { try { var l = JSON.parse(localStorage.getItem("easy-prismy-presenca") || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } },
  // anota os dias em que a pessoa terminou pelo menos um desafio (desistir não conta)
  anotar: function () {
    var l = this.presenca(), antes = l.length;
    for (var j in this.diarios) { var p = this.partida(j); if (p && p.fim && !p.desistiu && l.indexOf(p.dia) < 0) l.push(p.dia); }
    if (l.length !== antes) try { localStorage.setItem("easy-prismy-presenca", JSON.stringify(l.sort(function (a, b) { return a - b; }).slice(-60))); } catch (e) { /* ignora */ }
  },
};
// roda ao abrir qualquer minijogo, antes de a partida de ontem ser trocada pela de hoje
window.EASY_PRISMY.anotar();
