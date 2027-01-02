/* SALAS DO STOP. Esta é a única parte que conversa com o banco (Firebase Realtime Database, no projeto do Plushover, na pasta "stop").
   O jogo usa estas funções:
     agora()               a hora do servidor, igual para todo mundo
     existe(codigo)        busca a sala no banco: está aberta?
     entrar(codigo, f, id) passa a ouvir a sala; f() é chamada a cada mudança. Se a pessoa (id) cair, o banco zera o "visto" dela na hora
     sair()                para de ouvir
     ler(codigo)           { sala, jogadores, respostas } (a última cópia que chegou)
     gravar(codigo, k, v)  muda um registro: "sala", "j/<pessoa>" ou "r/<rodada>_<pessoa>"
     apagar(codigo, k)     apaga os registros que começam com k
     limpaVelhas()         apaga até 20 salas abandonadas, criadas há mais de 6 horas (precisa da regra de leitura em "stop") */
const CONFIG = { apiKey: "AIzaSyDmYtcPwR0YpBvEHur92tO2g41tUS0HcMg", authDomain: "plushover-2fcc0.firebaseapp.com", databaseURL: "https://plushover-2fcc0-default-rtdb.firebaseio.com", projectId: "plushover-2fcc0", storageBucket: "plushover-2fcc0.firebasestorage.app", messagingSenderId: "123870046575", appId: "1:123870046575:web:1cdb19934e44628d05609a" };
const V = "https://www.gstatic.com/firebasejs/10.12.2/", VELHA = 6 * 3600e3;
const LISTAS = ["t", "contra", "letras", "categorias"];   // vão como texto: o banco não aceita "/" em nome de campo ("Filme/série/novela")
const prazo = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error("demorou")), ms))]);
export const Rede = (() => {
  let F, db, defasa = 0, abrindo = null, cb = null, cod = null, solta = null, queda = null; const copia = {};
  const conecta = () => abrindo ??= prazo((async () => {
    const [A, B, D] = await Promise.all(["app", "auth", "database"].map(m => import(V + `firebase-${m}.js`)));
    const app = A.getApps().find(a => a.name === "stop") || A.initializeApp(CONFIG, "stop"); await B.signInAnonymously(B.getAuth(app));
    F = D; db = D.getDatabase(app); await new Promise(ok => D.onValue(D.ref(db, ".info/serverTimeOffset"), s => { defasa = s.val() || 0; ok(); }));
  })(), 12000).catch(e => { abrindo = null; throw e; });
  const ref = (c, k = "") => F.ref(db, "stop/" + c + (k ? "/" + k : ""));
  const vai = v => Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, LISTAS.includes(k) ? JSON.stringify(x) : x]));
  const vem = v => { const o = { ...v }; for (const k of LISTAS) if (typeof o[k] === "string") try { o[k] = JSON.parse(o[k]); } catch { delete o[k]; } return o; };
  const avisa = c => { if (cb && c === cod) cb(); };
  return {
    agora: () => Date.now() + defasa,
    async existe(c) { await conecta(); const s = (await prazo(F.get(ref(c)), 10000)).val(); copia[c] = s || {}; return !!(s && s.sala) && Date.now() + defasa - s.sala.criadaEm < VELHA; },
    entrar(c, f, id) { this.sair(); const q = F.onDisconnect(ref(c, "j/" + id)), ouve = F.onValue(F.ref(db, ".info/connected"), s => { if (s.val()) q.update({ visto: 0 }).catch(() => {}); }); queda = () => { ouve(); q.cancel().catch(() => {}); }; cod = c; cb = f; solta = F.onValue(ref(c), s => { copia[c] = s.val() || {}; avisa(c); }, e => console.error(e)); },
    sair() { if (solta) solta(); if (queda) queda(); solta = queda = cod = cb = null; },
    ler(c) {
      const d = copia[c] || {};
      return { sala: d.sala && d.sala.criadaEm ? { letras: [], categorias: [], ...vem(d.sala) } : null, jogadores: Object.entries(d.j || {}).filter(([, v]) => v.nome).map(([id, v]) => ({ ...v, id })), respostas: Object.values(d.r || {}).filter(v => v.uid).map(vem) };
    },
    async gravar(c, k, v) {
      const n = vai(v), d = copia[c] ||= {}, [a, b] = k.split("/"); let p;
      if (k === "sala" && v.criadaEm) { copia[c] = { sala: n }; p = F.set(ref(c), { sala: n }); }   // sala nova: some com o que sobrou de uma sala velha de mesmo código
      else { if (b) (d[a] ||= {})[b] = { ...(d[a][b] || {}), ...n }; else d[a] = { ...(d[a] || {}), ...n }; p = F.update(ref(c, k), n); }
      avisa(c); if (c === cod) p.catch(e => console.error(e)); else await prazo(p, 10000);
    },
    async apagar(c, p) { const k = p.replace(/\/$/, ""); if (k) delete (copia[c] || {})[k]; else copia[c] = {}; avisa(c); await F.remove(ref(c, k)).catch(() => {}); },
    async limpaVelhas() { try { const s = await F.get(F.query(F.ref(db, "stop"), F.orderByChild("sala/criadaEm"), F.endAt(Date.now() + defasa - VELHA - 60000), F.limitToFirst(20))); for (const c of Object.keys(s.val() || {})) F.remove(ref(c)).catch(() => {}); } catch {} }
  };
})();
