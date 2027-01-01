// Ranking do mês e mural para jogos que não têm o próprio código de banco. Usado por Cat Robot e Life Snake.
// Grava em jogos/<id>-AAAA-MM/ranking/<NOME> e jogos/<id>/mural, no projeto prismo-jogos (as regras são as mesmas dos outros jogos).
// Lê pouco: 10 linhas do ranking e 10 recados, no máximo uma vez a cada 5 minutos por aba. Só carrega o Firebase na hora de gravar.
//   const P = PRISMO_PLACAR.criar("cat-robot");
//   await P.top()               [{ nome, pontos }], do maior para o menor
//   await P.salvar(nome, pts)   só grava se for a melhor pontuação da pessoa no mês. Devolve a lista já com ela
//   await P.mural()             [{ nome, texto, quando }], do mais novo para o mais antigo
//   await P.recado(nome, texto) devolve a lista já com ele
(function () {
  "use strict";
  const CONFIG = {
    apiKey: "AIzaSyCWDUfZ_1tgsIdJMxrP-di5BKiy0IPPHO0", authDomain: "prismo-jogos.firebaseapp.com", projectId: "prismo-jogos",
    storageBucket: "prismo-jogos.firebasestorage.app", messagingSenderId: "490223082751", appId: "1:490223082751:web:ece7be688abff928a840ca",
  };
  const BANCO = `https://firestore.googleapis.com/v1/projects/${CONFIG.projectId}/databases/(default)/documents/jogos/`, GUARDA = 5 * 60000, QUANTOS = 10;
  const dataISO = () => new Date(Date.now() - 10800000).toISOString().slice(0, 10); // horário de Brasília
  const limparNome = (n) => String(n || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9 ]/g, "").replace(/\s+/g, " ").trim().slice(0, 12);
  const prazo = (p, ms) => Promise.race([p, new Promise((_, nao) => setTimeout(() => nao(new Error("tempo esgotado")), ms))]);
  const ordem = (a, b) => (b.pontos - a.pontos) || (a.quando - b.quando); // empate: na frente quem fez primeiro
  const ler = (k) => { try { return JSON.parse(sessionStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const guardar = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignora */ } };
  let pronto = null;
  function conectar() {
    return pronto = pronto || (async () => {
      const v = "10.12.2", app = await import(`https://www.gstatic.com/firebasejs/${v}/firebase-app.js`), fs = await import(`https://www.gstatic.com/firebasejs/${v}/firebase-firestore.js`);
      return { fs, db: fs.getFirestore(app.initializeApp(CONFIG, "placar")) };
    })().catch((e) => { pronto = null; throw e; });
  }
  async function pedir(pasta, colecao, campo) {
    const r = await prazo(fetch(`${BANCO}${pasta}:runQuery?key=${CONFIG.apiKey}`, { method: "POST", body: JSON.stringify({ structuredQuery: { from: [{ collectionId: colecao }], orderBy: [{ field: { fieldPath: campo }, direction: "DESCENDING" }], limit: QUANTOS } }) }), 12000);
    if (!r.ok) throw new Error("banco: " + r.status);
    return (await r.json()).filter((x) => x.document).map(({ document: { fields: f } }) => ({ nome: f.nome?.stringValue || "", texto: f.texto?.stringValue || "", pontos: Number(f.pontos?.integerValue) || 0, quando: Date.parse(f.quando?.timestampValue || 0) || 0 })).filter((x) => x.nome);
  }
  function criar(id) {
    const memoria = {}, emCurso = {};
    // quem pedir no meio espera o mesmo pedido
    function uma(chave, buscar) {
      const g = memoria[chave] || ler("pl:" + chave); if (g && Date.now() - g.t < GUARDA) { memoria[chave] = g; return Promise.resolve(g.lista); }
      return emCurso[chave] = emCurso[chave] || buscar().then((lista) => { memoria[chave] = { t: Date.now(), lista }; guardar("pl:" + chave, memoria[chave]); return lista; }).finally(() => { delete emCurso[chave]; });
    }
    // troca a lista sem mudar a hora em que ela foi lida
    function trocar(chave, lista) { const g = memoria[chave]; if (g) { g.lista = lista; guardar("pl:" + chave, g); } return lista; }
    const pasta = () => `${id}-${dataISO().slice(0, 7)}`;
    const top = () => { const p = pasta(); return uma(p, async () => (await pedir(p, "ranking", "pontos")).sort(ordem)); };
    const mural = () => uma(id + "/mural", () => pedir(id, "mural", "quando"));
    let fila = Promise.resolve(); // uma gravação por vez
    function salvar(nome, pts) {
      nome = limparNome(nome); pts = Math.min(99999, Math.round(Number(pts) || 0)); const p = pasta();
      const r = fila.then(async () => {
        const k = `pl:${p}:${nome}`, minha = ler(k) || 0;
        if (nome && pts > minha) {
          const { fs: f, db } = await prazo(conectar(), 15000), ref = f.doc(f.collection(db, "jogos", p, "ranking"), nome), antes = await prazo(f.getDoc(ref), 12000), tinha = antes.exists() ? Number(antes.data().pontos) || 0 : 0;
          if (pts > tinha) await prazo(f.setDoc(ref, { nome, pontos: pts, semana: dataISO(), quando: f.serverTimestamp() }), 12000);
          guardar(k, Math.max(pts, tinha));
        }
        const lista = (await top()).slice(), eu = lista.find((x) => x.nome === nome);
        if (!nome || pts <= 0 || (eu && eu.pontos >= pts)) return lista;
        return trocar(p, lista.filter((x) => x !== eu).concat({ nome, texto: "", pontos: pts, quando: Date.now() }).sort(ordem).slice(0, QUANTOS));
      });
      fila = r.catch(() => {}); return r;
    }
    async function recado(nome, texto) {
      nome = String(nome || "").replace(/\s+/g, " ").trim().slice(0, 12).trim(); texto = String(texto || "").trim().slice(0, 90);
      if (!nome || texto.length < 2) throw new Error("recado curto");
      const { fs: f, db } = await prazo(conectar(), 15000);
      await prazo(f.addDoc(f.collection(db, "jogos", id, "mural"), { nome, texto, quando: f.serverTimestamp() }), 12000);
      const novo = { nome, texto, pontos: 0, quando: Date.now() }, lista = await mural();
      return lista.some((x) => x.nome === nome && x.texto === texto && Math.abs(x.quando - novo.quando) < 60000) ? lista : trocar(id + "/mural", [novo, ...lista].slice(0, QUANTOS));
    }
    return { top, salvar, mural, recado };
  }
  window.PRISMO_PLACAR = { criar };
})();
