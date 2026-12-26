"use strict";
/* ===== utilidades ===== */
const $ = (id) => document.getElementById(id);
function h(tag, at, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(at || {})) { if (v === undefined || v === null || v === false) continue; if (k === "clique") e.addEventListener("click", v); else if (k === "html") e.innerHTML = v; else if (k === "classe") e.className = v; else e.setAttribute(k, v === true ? "" : v); }
  for (const f of filhos.flat()) if (f !== null && f !== undefined && f !== false) e.append(f);
  return e;
}
const svg = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
const ICONE = {
  mais: svg('<path d="M12 5v14M5 12h14"/>'), certo: svg('<path d="M5 12.500l4.500 4.500L19 7.500"/>'), tirar: svg('<path d="M6 6l12 12M18 6L6 18"/>'), subir: svg('<path d="M12 20V5M5.500 11.500L12 5l6.500 6.500"/>'),
  coracao: svg('<path d="M12 20S3.500 15 3.500 8.900C3.500 6 5.700 4.300 8 4.300c1.800 0 3.200 1 4 2.500.8-1.500 2.200-2.500 4-2.500 2.300 0 4.500 1.700 4.500 4.600C20.500 15 12 20 12 20z"/>'),
  busca: svg('<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L20.500 20.500"/>'),
  mic: svg('<rect x="8.500" y="3" width="7" height="11" rx="3.500"/><path d="M5 11.500a7 7 0 0014 0M12 18.500V21"/>'), lista: svg('<path d="M4 6.500h16M4 12h16M4 17.500h10"/>'), eu: svg('<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4 3.700-6 7.500-6s6.700 2 7.500 6"/>'),
};
const REACOES = {
  fogo: { nome: "Fogo", cor: "#FF7A2E", d: '<path d="M12.500 2c.6 3.600 5.900 6 5.900 11.500A6.500 6.500 0 0112 20.500a6.500 6.500 0 01-6.400-6.800c.1-2.700 1.600-4.200 2.500-6 1 .7 1.500 1.700 1.700 2.700C11.900 8.300 12.800 5.500 12.500 2z"/>' },
  amei: { nome: "Amei", cor: "#FF5C7A", d: '<path d="M12 20.500S3 15.200 3 8.800C3 5.700 5.300 4 7.700 4c1.900 0 3.400 1 4.300 2.700C12.900 5 14.400 4 16.300 4 18.700 4 21 5.700 21 8.800c0 6.400-9 11.700-9 11.700z"/>' },
  estrela: { nome: "Estrela", cor: "#FFC93C", d: '<path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.300l-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.9z"/>' },
  raio: { nome: "Raio", cor: "#5FD6C3", d: '<path d="M13.500 2L4.500 13.500h6L9 22l10-12.500h-6.500z"/>' },
};
const desenhoReacao = (t) => `<svg viewBox="0 0 24 24" fill="${REACOES[t].cor}" aria-hidden="true">${REACOES[t].d}</svg>`;
const limpo = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const musicaDe = (id) => MUSICAS.find((m) => m.id === id);
MUSICAS.forEach((m) => { m.chave = limpo(m.nome + " " + m.quem); m.chaveNome = limpo(m.nome); });
function buscar(t) {
  const q = limpo(t); if (!q) return MUSICAS;
  const p = q.split(" ");
  return MUSICAS.filter((m) => p.every((x) => (" " + m.chave).includes(" " + x))).sort((a, b) => (b.chaveNome.startsWith(q) - a.chaveNome.startsWith(q)));
}
const mesDe = (t) => new Date(t).toLocaleDateString("pt-BR", { month: "long" });
const mesmoMes = (t) => { const a = new Date(t), b = new Date(); return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear(); };
const diaDe = (t) => { const d = new Date(t), hoje = new Date(); return d.toDateString() === hoje.toDateString() ? "hoje" : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }); };
for (const [k, v] of Object.entries(CONFIG.cores)) document.documentElement.style.setProperty("--" + k, v);

/* ===== banco =====
   Versão de teste: tudo fica neste navegador, e as telas abertas nele conversam entre si.
   Na versão de verdade, só este bloco muda: ler, mudar e avisar passam a usar o Firebase. */
const Banco = (() => {
  const CHAVE = "karaoke-lhama-v2", canal = "BroadcastChannel" in window ? new BroadcastChannel(CHAVE) : null, ouvintes = [], reacoes = [];
  let mem = null;
  const novo = () => {
    const agora = new Date(), base = { festa: { aberta: false, fase: "livre", atual: null, desde: 0, fila: [], cantou: {}, num: 0, fogo: 0 }, tv: null, pessoas: {}, historico: [], pedidos: [] };
    // nomes inventados, só para o ranking não começar vazio no teste
    const ex = [["Zeca", 6], ["Nanda", 5], ["Dudu", 4], ["Tati", 3], ["Lia", 1]];
    ex.forEach(([nome, n], i) => { for (let k = 0; k < n; k++) { const d = new Date(agora.getFullYear(), agora.getMonth(), Math.max(1, agora.getDate() - 1 - k * 2 - i), 22, 0); if (mesmoMes(d) && d < agora) base.historico.push({ p: "ex" + i, nome, musica: MUSICAS[(i * 3 + k * 2) % MUSICAS.length].id, quando: d.getTime(), fogo: 30 + (i * 17 + k * 11) % 60 }); } });
    return base;
  };
  function ler() { try { const t = localStorage.getItem(CHAVE); mem = t ? JSON.parse(t) : (mem || novo()); } catch (e) { mem = mem || novo(); } return mem; }
  const espalhar = () => ouvintes.forEach((f) => f(mem));
  function mudar(f) { const d = ler(), r = f(d); mem = d; try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) { /* navegador sem armazenamento: vale só nesta tela */ } if (canal) canal.postMessage({ mudou: true }); espalhar(); return r; }
  if (canal) canal.onmessage = (e) => { if (e.data.mudou) { ler(); espalhar(); } if (e.data.reacao) reacoes.forEach((f) => f(e.data.reacao)); };
  addEventListener("storage", (e) => { if (e.key === CHAVE) { ler(); espalhar(); } });
  return { ler, mudar, ouvir(f) { ouvintes.push(f); f(ler()); }, reagir(r) { if (canal) canal.postMessage({ reacao: r }); }, ouvirReacoes(f) { reacoes.push(f); }, apagarTudo() { mem = null; try { localStorage.removeItem(CHAVE); } catch (e) { /* ok */ } ler(); if (canal) canal.postMessage({ mudou: true }); espalhar(); } };
})();

/* ===== regras do karaokê (iguais para todas as telas) ===== */
const Festa = {
  /* quem cantou menos vezes hoje passa na frente */
  _por(f, item) { let i = f.fila.length; while (i > 0 && f.fila[i - 1].vez > item.vez) i--; f.fila.splice(i, 0, item); },
  _chamar(f) { f.atual = f.fila.shift() || null; f.fase = f.atual ? "chamada" : "livre"; f.desde = Date.now(); f.fogo = 0; },
  pedir(pessoa, nome, musica) {
    return Banco.mudar((d) => {
      const f = d.festa; if (!f.aberta) return "fechada";
      const meus = f.fila.filter((x) => x.p === pessoa); if (meus.some((x) => x.musica === musica)) return "repetida";
      if (meus.length >= CONFIG.maxPorPessoa) return "limite";
      f.cantou[pessoa] = (f.cantou[pessoa] || 0) + 1;
      this._por(f, { n: ++f.num, p: pessoa, nome, musica, vez: f.cantou[pessoa], faltou: 0 });
      if (f.fase === "livre") this._chamar(f);
      return "ok";
    });
  },
  tirar(n) { Banco.mudar((d) => { const f = d.festa, x = f.fila.find((q) => q.n === n); if (x) { f.fila = f.fila.filter((q) => q !== x); f.cantou[x.p]--; } }); },
  subir(n) { Banco.mudar((d) => { const q = d.festa.fila, i = q.findIndex((x) => x.n === n); if (i > 0) q.splice(i - 1, 0, q.splice(i, 1)[0]); }); },
  comecar(n) { Banco.mudar((d) => { const f = d.festa; if (f.fase === "chamada" && f.atual.n === n) { f.fase = "tocando"; f.desde = Date.now(); } }); },
  /* não apareceu: volta uma vez, depois da próxima pessoa. Na segunda, sai da fila */
  naoVeio(n, desistiu) {
    Banco.mudar((d) => { const f = d.festa, a = f.atual; if (f.fase !== "chamada" || a.n !== n) return; a.faltou++;
      if (desistiu || a.faltou > 1 || !f.fila.length) f.cantou[a.p]--; else f.fila.splice(1, 0, a);
      this._chamar(f); });
  },
  terminar(n, fogo) {
    Banco.mudar((d) => { const f = d.festa, a = f.atual; if (f.fase !== "tocando" || a.n !== n) return;
      f.fase = "nota"; f.fogo = fogo; f.desde = Date.now(); d.historico.push({ p: a.p, nome: a.nome, musica: a.musica, quando: Date.now(), fogo }); });
  },
  pular(n) { Banco.mudar((d) => { const f = d.festa; if (f.atual && f.atual.n === n && f.fase !== "livre") this._chamar(f); }); },
  abrir(codigo) { return Banco.mudar((d) => { if (!d.tv || d.tv.codigo !== codigo) return false; d.festa = { aberta: true, fase: "livre", atual: null, desde: Date.now(), fila: [], cantou: {}, num: 0, fogo: 0, tv: d.tv.id }; return true; }); },
  fechar() { Banco.mudar((d) => { d.festa.aberta = false; d.festa.fase = "livre"; d.festa.atual = null; d.festa.fila = []; }); },
  ranking(d) { const s = {}; d.historico.filter((x) => mesmoMes(x.quando)).forEach((x) => { s[x.p] = s[x.p] || { p: x.p, n: 0 }; s[x.p].n++; s[x.p].nome = d.pessoas[x.p] ? d.pessoas[x.p].nome : x.nome; }); return Object.values(s).sort((a, b) => b.n - a.n || a.nome.localeCompare(b.nome)); },
};
