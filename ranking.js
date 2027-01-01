// Ranking do mês da Easy Prismy. Usado por Soneca, Jujuba, Borboleta, Chiclete, Cobogó, Fry Fly, Bololô e Buuuuuh!.
// Cria o campo de nome na tela inicial, a lista na janela do final, e grava em
//   jogos/<id>-AAAA-MM/ranking/<NOME> { nome, pontos, semana, quando }
// Cada mês tem a sua pasta, então zera sozinho todo dia 1º. O campo "semana" guarda a data porque as regras do banco pedem esse nome.
//
//   const Ranking = PRISMO_RANKING.criar({ id, soma, texto, exemplo, som });
//     soma: true  = os pontos de cada vitória se somam no mês.  false = vale a melhor partida do mês
//     texto(pontos): como o valor aparece na lista
//     login: true = jogo com login. Não tem campo de nome: usa o apelido da conta PRISMO e, se a pessoa ainda não entrou,
//                   o botão abre a janela de entrar (maquina/conta.js, a mesma do site). É o padrão dos jogos novos
//     diario: true = ranking do dia em vez do mês. Grava em jogos/<id>-desafio-AAAA-MM-DD, como os outros desafios do dia
//   Ranking.jogar(f)      confere o nome e chama f
//   Ranking.registrar(p, de)  guarda no aparelho e manda para o banco (se a pessoa sair antes, vai na próxima visita)
//   Ranking.mostrar(p)    desenha a lista. p (opcional) = pontos que acabou de ganhar, só para mostrar "+3 pts"
// ?demo no endereço: ranking de exemplo, nada vai para o banco.
(function () {
  "use strict";
  const TX = {
    semNome: "Escreva seu nome para jogar", entrar: "Entrar para jogar", semLogin: "Não deu para abrir o login. Tente de novo.", nomeReservado: "Esse nome já é de outra pessoa. Escolha outro.",
    carregando: "Carregando o ranking...", ninguem: "Ninguém no ranking deste mês ainda", ninguemHoje: "Ninguém no ranking de hoje ainda",
    semRanking: "Não deu para carregar o ranking", tentar: "Tentar de novo",
  };
  const ESTILO = `
input {
  flex: none; width: 100%; height: calc(var(--u) * 58); border: 0; border-radius: 99px; background: #fff; text-align: center;
  font: 600 max(16px, calc(var(--u) * 16)) "Unbounded", system-ui, sans-serif; color: var(--preto); outline: none;
  touch-action: auto; user-select: text; -webkit-user-select: text;
}
input::placeholder { color: #6f685f; opacity: 1; }
input:focus { box-shadow: 0 0 0 calc(var(--u) * 3) var(--amarelo); }
input.treme { animation: treme .4s; box-shadow: 0 0 0 calc(var(--u) * 3) var(--rosa); }
@keyframes treme { 15%, 55% { transform: translateX(calc(var(--u) * -7)); } 35%, 75% { transform: translateX(calc(var(--u) * 7)); } }
.aviso-nome { flex: none; margin-top: calc(var(--u) * 6); font-size: calc(var(--u) * 11); text-align: center; color: #c00540; }
#ranking { flex: none; width: 100%; list-style: none; margin-top: calc(var(--u) * 18); min-height: calc(var(--u) * 238); }
#ranking li { display: flex; align-items: center; height: calc(var(--u) * 36); margin-bottom: calc(var(--u) * 2); padding: 0 calc(var(--u) * 16); border-radius: 99px; font-size: calc(var(--u) * 15); }
#ranking li b { flex: none; width: calc(var(--u) * 52); font-weight: 800; white-space: nowrap; }
#ranking li em { flex: none; font-style: normal; }
#ranking li span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#ranking li.eu { background: var(--verde); font-weight: 800; }
#ranking li.fora { margin-top: calc(var(--u) * 12); }
#ranking li.fora b.longo { width: auto; margin-right: calc(var(--u) * 14); }
#ranking .recado { height: auto; display: block; text-align: center; padding-top: calc(var(--u) * 40); font-size: calc(var(--u) * 13); }
#ranking .recado button { display: block; margin: calc(var(--u) * 14) auto 0; padding: calc(var(--u) * 13) calc(var(--u) * 22); border-radius: 99px; background: var(--vazio); font-weight: 800; font-size: calc(var(--u) * 13); }
.ganho { flex: none; margin-top: calc(var(--u) * 6); font-size: calc(var(--u) * 14); font-weight: 800; color: #746a5e; }
#nome + .aviso-nome { margin-bottom: 0; }
#nome { margin-bottom: calc(var(--u) * 12); }
`;
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCWDUfZ_1tgsIdJMxrP-di5BKiy0IPPHO0", authDomain: "prismo-jogos.firebaseapp.com", projectId: "prismo-jogos",
    storageBucket: "prismo-jogos.firebasestorage.app", messagingSenderId: "490223082751", appId: "1:490223082751:web:ece7be688abff928a840ca",
  };
  const DEMO = new URLSearchParams(location.search).has("demo");
  const $ = (id) => document.getElementById(id);
  const cria = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e; };
  const dataISO = () => new Date(Date.now() - 10800000).toISOString().slice(0, 10); // horário de Brasília
  const mesAgora = () => dataISO().slice(0, 7);
  const comPrazo = (p, ms) => Promise.race([p, new Promise((_, nao) => setTimeout(() => nao(new Error("tempo esgotado")), ms))]);
  // o ranking guarda KARLA; na tela aparece Karla
  const limparNome = (n) => String(n || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9 ]/g, "").replace(/\s+/g, " ").trim().slice(0, 12);
  const bonito = (n) => n.toLowerCase().replace(/(^|\s)\S/g, (l) => l.toUpperCase());
  const ordem = (a, b) => (b.pontos - a.pontos) || (a.quando - b.quando); // empate: na frente quem fez primeiro
  let pronto = null;
  function conectar() {
    return pronto = pronto || (async () => {
      const v = "10.12.2", app = await import(`https://www.gstatic.com/firebasejs/${v}/firebase-app.js`), fs = await import(`https://www.gstatic.com/firebasejs/${v}/firebase-firestore.js`);
      return { fs, db: fs.getFirestore(app.initializeApp(FIREBASE_CONFIG)) };
    })().catch((e) => { pronto = null; throw e; });
  }

  function criar({ id, soma = false, texto = (p) => p.toLocaleString("pt-BR"), exemplo = [], som = () => {}, login = false, diario = false, quantos = 5 }) {
    const CHAVE = id + "_prismo_ranking"; // { mes, nome, pontos (já no banco), falta (ainda não gravado) }
    const estilo = cria("style"); estilo.textContent = ESTILO; document.head.append(estilo);
    const periodo = diario ? dataISO : mesAgora, pasta = (c) => id + (diario ? "-desafio-" : "-") + c.mes; // no ranking do dia, "mes" guarda a data inteira
    let conta = null; try { conta = DEMO ? null : JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) { /* ignora */ }
    const guardar = () => { if (!DEMO) try { localStorage.setItem(CHAVE, JSON.stringify(conta)); } catch (e) { /* ignora */ } };
    const total = (c) => soma ? c.pontos + c.falta : Math.max(c.pontos, c.falta);
    let jogador = "";

    /* ---- campo de nome ---- */
    const campo = cria("input"), aviso = cria("p", "aviso-nome"), botao = document.querySelector("#tela-inicio .modos, #tela-inicio .btn");
    Object.assign(campo, { id: "nome", maxLength: 12, autocomplete: "off", spellcheck: false, placeholder: "Nome", enterKeyHint: "go" });
    campo.setAttribute("aria-label", "Nome"); campo.setAttribute("autocapitalize", "words"); campo.setAttribute("autocorrect", "off");
    aviso.id = "aviso-nome"; aviso.hidden = true; aviso.setAttribute("role", "status"); botao.before(...(login ? [aviso] : [campo, aviso]));
    try { campo.value = bonito(limparNome(localStorage.getItem("prismo-nome"))); } catch (e) { /* ignora */ }
    function avisar(t) { aviso.hidden = !t; aviso.textContent = t || ""; campo.classList.remove("treme"); if (t) { void campo.offsetWidth; campo.classList.add("treme"); } }
    let conferindo = false;
    /* ---- jogo com login: o nome é o apelido da conta ---- */
    const textoBotao = botao.textContent;
    // o login do site e o do aplicativo deixam o apelido guardado aqui; ao sair da conta ele some
    const apelido = () => limparNome((window.PRISMO_NOMES && window.PRISMO_NOMES.meuNome()) || (DEMO && localStorage.getItem("prismo-nome")) || "");
    const pintarBotao = () => { if (login) botao.textContent = apelido() ? textoBotao : TX.entrar; };
    let janelaConta = null, depoisDeEntrar = null;
    function entrou() { pintarBotao(); if (!depoisDeEntrar || !apelido()) return; const f = depoisDeEntrar; depoisDeEntrar = null; document.querySelector("dialog.pc-d[open]")?.close(); jogador = apelido(); f(); }
    async function pedirLogin(comecar) {
      depoisDeEntrar = comecar;
      if (!janelaConta) {
        const C = await comPrazo(import("/jogos/maquina/conta.js").then((m) => m.iniciarConta({ anonimo: false })), 15000);
        // a janela é desenhada pelo login do site: aqui só tira o que o estilo dos jogos muda nela
        const st = cria("style"); st.textContent = ".pc-d { user-select: text; -webkit-user-select: text; } .pc-d input { text-align: left; } .pc-f { touch-action: pan-y; }"; document.head.append(st);
        document.querySelector("dialog.pc-d").addEventListener("close", () => setTimeout(() => { if (!C.conta || C.conta.anonima) depoisDeEntrar = null; }, 0));
        C.B.aoMudarEu(entrou); C.B.aoMudarConta((c) => { if (c && !c.anonima) setTimeout(entrou, 0); }); janelaConta = C;
      }
      // já estava com a conta aberta, só faltava ler o apelido
      const C = janelaConta; if (C.conta && !C.conta.anonima) { for (let i = 0; i < 20 && depoisDeEntrar && !C.eu; i++) await new Promise((r) => setTimeout(r, 100)); }
      if (depoisDeEntrar) C.abrir(C.conta && !C.conta.anonima ? "conta" : "entrar"); // conta sem apelido: abre o perfil para escolher um
    }
    if (login) { pintarBotao(); addEventListener("pageshow", pintarBotao); addEventListener("storage", pintarBotao); }

    async function jogar(comecar) {
      if (conferindo) return; som();
      if (login) {
        avisar(""); jogador = apelido(); if (jogador) { comecar(); return; }
        conferindo = true; try { await pedirLogin(comecar); } catch (e) { console.error(e); depoisDeEntrar = null; avisar(TX.semLogin); }
        conferindo = false; return;
      }
      const nome = limparNome(campo.value); if (!nome) { avisar(TX.semNome); campo.focus(); return; }
      campo.blur(); conferindo = true; let livre = true;
      try { if (window.PRISMO_NOMES && !DEMO) livre = (await comPrazo(window.PRISMO_NOMES.checar(nome), 2500)).livre; } catch (e) { /* sem resposta: deixa jogar, confere de novo ao gravar */ }
      conferindo = false; if (!livre) { avisar(TX.nomeReservado); return; }
      try { localStorage.setItem("prismo-nome", nome); } catch (e) { /* ignora */ }
      jogador = nome; comecar();
    }
    campo.addEventListener("input", () => avisar(""));
    campo.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); (botao.matches("button") ? botao : botao.querySelector("button")).click(); } });
    campo.addEventListener("blur", () => setTimeout(() => { scrollTo(0, 0); dispatchEvent(new Event("resize")); }, 120));

    /* ---- gravar ---- */
    // mudou de conta ou de mês com ponto ainda por gravar: manda o que ficou antes de começar a contar de novo
    function minha(mes = periodo()) { if (!conta || conta.mes !== mes || conta.nome !== jogador) { const v = conta; if (v && v.falta) fila = fila.then(() => gravar(v)).catch(() => {}); conta = { mes, nome: jogador, pontos: 0, falta: 0 }; } return conta; }
    let fila = Promise.resolve(), lido = null; // lido: { mes, t, lista }
    async function gravar(c = conta) {
      if (DEMO || !c || !c.falta) return;
      const { fs: f, db } = await conectar(), falta = c.falta;
      if (window.PRISMO_NOMES && !(await window.PRISMO_NOMES.checar(c.nome)).livre) throw new Error("nomeReservado");
      const ref = f.doc(f.collection(db, "jogos", pasta(c), "ranking"), c.nome), la = await f.getDoc(ref), tinha = la.exists() ? Number(la.data().pontos) || 0 : 0;
      const novo = Math.min(99999, soma ? tinha + falta : Math.max(tinha, falta));
      if (novo > tinha) await f.setDoc(ref, { nome: c.nome, pontos: novo, semana: dataISO(), quando: f.serverTimestamp() });
      c.pontos = novo; c.falta = soma ? c.falta - falta : c.falta > novo ? c.falta : 0; if (conta === c) guardar();
    }
    // uma gravação por vez, na ordem
    function enviar() { const p = fila.then(() => gravar()); fila = p.catch(() => {}); return p; }
    // de (opcional): o dia ou o mês em que a partida começou, para não cair no ranking do dia seguinte
    function registrar(p, de) {
      p = Math.round(p); if (!jogador || !(p > 0)) return;
      const c = minha(de); if (soma) c.falta += p; else if (p > total(c)) c.falta = p; else return;
      guardar(); enviar().catch(() => { /* a lista avisa e tenta de novo */ });
    }

    /* ---- mostrar ---- */
    async function buscar() {
      if (DEMO) { const c = minha(), l = exemplo.map(([nome, pontos]) => ({ nome, pontos, quando: 0 })); if (total(c)) l.push({ nome: c.nome, pontos: total(c), quando: 1 }); return montar(l.sort(ordem)); }
      await enviar(); const c = minha(), { fs: f, db } = await conectar(), col = f.collection(db, "jogos", pasta(c), "ranking");
      if (!lido || lido.mes !== c.mes || Date.now() - lido.t > 300000) {
        const s = await f.getDocs(f.query(col, f.orderBy("pontos", "desc"), f.limit(quantos)));
        lido = { mes: c.mes, t: Date.now(), lista: s.docs.map((d) => { const x = d.data({ serverTimestamps: "estimate" }); return { nome: String(x.nome || ""), pontos: Number(x.pontos) || 0, quando: x.quando && x.quando.toMillis ? x.quando.toMillis() : 0 }; }) };
      }
      const m = lido.lista.find((x) => x.nome === c.nome);
      if (c.pontos && (!m || m.pontos < c.pontos)) lido.lista = lido.lista.filter((x) => x !== m).concat({ nome: c.nome, pontos: c.pontos, quando: Date.now() });
      lido.lista.sort(ordem);
      const r = montar(lido.lista);
      if (r.eu && r.eu.pos > quantos) r.eu.pos = (await f.getCountFromServer(f.query(col, f.where("pontos", ">", r.eu.pontos)))).data().count + 1;
      return r;
    }
    function montar(lista) { const i = lista.findIndex((x) => x.nome === jogador); return { lista: lista.slice(0, quantos), eu: i < 0 ? null : { ...lista[i], pos: i + 1 } }; }
    function linha({ pos, nome, pontos }, eu, fora) { const li = cria("li", (eu ? "eu" : "") + (fora ? " fora" : "")); li.append(cria("b", pos > 99 ? "longo" : "", pos + "º"), cria("span", "", bonito(nome)), cria("em", "", texto(pontos))); return li; }
    const ol = cria("ol"); ol.id = "ranking"; ol.setAttribute("aria-live", "polite"); document.querySelector("#janela .botoes").before(ol);
    const ganho = cria("p", "ganho"); ganho.hidden = true; ol.before(ganho);
    function recado(t, tentar) { const li = cria("li", "recado", t); if (tentar) { const b = cria("button", "", TX.tentar); b.type = "button"; b.onclick = () => { som(); mostrar(); }; li.append(b); } ol.replaceChildren(li); }
    let pedido = 0;
    async function mostrar(p) {
      if (p !== undefined) { ganho.hidden = !p; ganho.textContent = p ? "+" + texto(p) : ""; }
      const n = ++pedido; if (!lido && !DEMO) recado(TX.carregando);
      try {
        const { lista, eu } = await comPrazo(buscar(), 12000); if (n !== pedido) return;
        const li = lista.map((x, i) => linha({ ...x, pos: i + 1 }, eu && x.nome === eu.nome));
        if (eu && eu.pos > quantos) li.push(linha(eu, true, true));
        if (li.length) ol.replaceChildren(...li); else recado(diario ? TX.ninguemHoje : TX.ninguem);
      } catch (e) { console.error(e); if (n === pedido) { if (e && e.message === "nomeReservado") recado(TX.nomeReservado); else recado(TX.semRanking, true); } }
    }
    if (conta && conta.falta) enviar().catch(() => { /* fica para a próxima */ }); // sobrou da última visita
    return { jogar, registrar, mostrar, campo };
  }
  window.PRISMO_RANKING = { criar };
})();
