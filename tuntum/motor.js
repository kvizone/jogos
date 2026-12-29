// Tuntum: monta as fases e cuida das regras. Não desenha nem toca nada.
// O jogo (index.html) e o gerador de fases (ferramentas/gerar.js) usam este mesmo arquivo.
// Cada música é um ritmo com a sua batida, acordes e melodia (musicas.js).
// Atenção: mudar montar() muda TODAS as fases já sorteadas. Depois rode: node tuntum/ferramentas/gerar.js
//
// Medidas: X em colunas (2 colunas = 1 batida); altura em quadradinhos, contada do chão. O teto fica a ALTO quadradinhos.
(function (raiz) {
  "use strict";
  const ALTO = 6, ENTRADA = 4, BLOCO = 16, BLOCOS = 15;
  const FOLGA = 0.28;      // quanto dá para errar antes ou depois do amarelo, em colunas
  const PULO = 1.6;        // altura do pulo
  const NO_PONTO = 0.17;   // toque perfeito
  const VOO = { forca: 0.4, max: 0.62, corpo: 0.36 };

  // número aleatório que repete sempre igual com a mesma semente
  function sorte(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* Cada ritmo tem as suas células de 8 colunas (4 batidas): os números dizem onde cai o toque.
     A mesma célula volta várias vezes na música, para a pessoa pegar o balanço */
  const RITMOS = {
    baiao: { leve: [[0, 4], [0, 3, 6]], medio: [[0, 3, 6], [0, 3, 5]], forte: [[0, 2, 4, 6], [0, 3, 5]] },
    funk: { leve: [[0, 3, 6], [2, 4]], medio: [[0, 3, 6], [0, 2, 4]], forte: [[0, 3, 5], [0, 2, 4, 6]] },
    samba: { leve: [[0, 3], [0, 4, 6]], medio: [[0, 3, 5], [0, 2, 5]], forte: [[0, 2, 5], [0, 2, 4, 6]] },
    maracatu: { leve: [[0, 3], [0, 5]], medio: [[0, 3, 6], [0, 3, 5]], forte: [[0, 2, 4, 6], [0, 3, 6]] },
    axe: { leve: [[0, 3, 6], [0, 4]], medio: [[0, 3, 5], [0, 3, 6]], forte: [[0, 2, 4, 6], [0, 2, 5]] },
  };
  const ANDA = { baiao: 0, funk: 4, samba: 2, maracatu: -6, axe: 1 }; // cada um tem a sua pressa, em batidas por minuto
  const NOMES = Object.keys(RITMOS), CORES = ["azul", "verde", "ceu", "laranja", "lilas"];
  /* A música tem partes, e cada parte tem um tanto de toques: começa com poucos, enche no refrão, respira e volta maior.
     "surpresa" vira voo ou gravidade invertida */
  const PLANO = ["intro", "intro", "verso", "verso", "surpresa", "refrao", "refrao", "ponte", "surpresa", "verso", "sobe", "final", "final", "final", "final"];
  const FORCA = { intro: 0, verso: .3, gira: .3, ponte: .08, refrao: .72, final: .85 };

  // nivel: 1 (mais leve) a 7 (mais difícil)
  function montar(semente, nivel, ritmo) {
    const r = sorte(semente), um = (l) => l[Math.floor(r() * l.length)];
    const bpm = [125, 129, 133, 137, 141, 145, 149][nivel - 1] + ANDA[ritmo] + Math.floor(r() * 3) - 1;
    const partes = PLANO.slice(), ordem = r() < .5 ? ["voa", "gira"] : ["gira", "voa"]; for (let b = 0; b < BLOCOS; b++) if (partes[b] === "surpresa") partes[b] = ordem.shift();
    if (nivel >= 4) partes[12] = "gira";

    // 1. onde ficam os toques
    const toques = [], tema = {}; let livre = 0, volta = false, parte = "";
    for (const c of ["leve", "medio", "forte"]) { const l = RITMOS[ritmo][c]; tema[c] = r() < .5 ? l : [l[1], l[0]]; }
    const por = (c, tipo) => { if (c < livre) return; toques.push({ c, tipo, parte }); livre = c + { pulo: 2, gira: 3, voa: 15 }[tipo]; };
    for (let b = 0; b < BLOCOS; b++) {
      const base = ENTRADA + b * BLOCO; parte = partes[b];
      if (volta) { por(base, "gira"); volta = false; } // volta do teto para o chão
      if (parte === "voa") { por(base, "voa"); continue; }
      if (parte === "gira") { por(base, "gira"); volta = true; }
      const x = (FORCA[parte] || 0) + .3 * (nivel - 1) / 6, cat = x < .22 ? "leve" : x < .62 ? "medio" : "forte";
      const [A, B] = tema[cat], par = parte === "sobe" ? [tema.leve[0], tema.forte[0]] : parte === "intro" && b === 0 ? [[0, 4], [0, 4]] : b % 2 ? [A, A] : [A, B];
      par.forEach((cel, m) => { for (const c of cel) por(base + m * 8 + c, "pulo"); });
    }
    if (volta) por(ENTRADA + BLOCOS * BLOCO, "gira");
    const fim = ENTRADA + BLOCOS * BLOCO + (volta ? 7 : 4);
    // bola no ar: no refrão, alguns toques acontecem em pleno pulo, sem pisar no chão
    let cadeia = 0; toques.forEach((t, i) => { const a = toques[i - 1], p = toques[i + 1], cheio = t.parte === "refrao" || t.parte === "final" || t.parte === "sobe"; t.bola = !!(cheio && t.tipo === "pulo" && a && a.tipo === "pulo" && p && p.tipo === "pulo" && t.c - a.c <= 3 && cadeia < 2 && r() < .3 + nivel * .03); cadeia = t.bola ? cadeia + 1 : 0; });

    // 2. o caminho entre os toques
    const cols = new Map(), tunel = new Map(), notas = [], pulos = new Map();
    let n = 0, lado = 1, ini = -8, k = Math.floor(r() * 5);
    const trecho = (ate) => { for (let c = ini; c <= ate; c++) cols.set(c, { n, lado, cor: CORES[k % 5] }); };
    toques.forEach((t, i) => {
      const c = t.c, seg = toques[i + 1], prox = (seg || { c: fim }).c; if (!t.bola) { trecho(c); Object.assign(cols.get(c), { cor: "amarelo", toque: t.tipo }); }
      if (t.tipo === "pulo") {
        const vao = prox - c >= 4 && r() < .4 ? 2 : 1, max = seg && seg.bola || t.bola ? 1 : lado > 0 ? 3 : 2; let d = Math.floor(r() * 3) - 1;
        n = Math.max(0, Math.min(max, n + d < 0 || n + d > max ? n - d : n + d)); t.ate = seg && seg.bola ? seg.c : c + vao + 1;
      } else if (t.tipo === "gira") { lado = -lado; n = Math.floor(r() * 2); t.ate = c + 3; }
      else {
        // túnel do voo: uma abertura de 4 ou 3 quadradinhos que sobe e desce
        let lo = 1, abre = 4, falta = 3;
        for (let j = 3; j <= 12; j++) {
          if (!falta--) { falta = 1 + Math.floor(r() * 2); abre = nivel > 3 && r() < nivel * .04 ? 3 : 4; if (abre === 3) falta = 2; let d = r() < .5 ? -1 : 1; if (lo + d < 0 || lo + d + abre > ALTO) d = -d; lo = Math.max(0, Math.min(ALTO - abre, lo + d)); }
          tunel.set(c + j, { lo, hi: lo + abre, cor: CORES[(k + j) % 5] }); if (j % 2 === 0) notas.push({ x: c + j, y: lo + abre / 2 });
        }
        n = Math.floor(r() * 2); t.fimVoo = c + 12.6; t.ate = c + 14; ini = c + 13;
      }
      if (t.tipo !== "voa") ini = t.ate;
      if (seg && seg.bola) seg.alto = pe(n, lado) + lado; // altura da bola: um degrau acima do chão
      t.y1 = seg && seg.bola ? seg.alto : pe(n, lado); t.lado = lado; pulos.set(c, t); k++;
    });
    trecho(fim + 16);
    return { semente, nivel, ritmo, bpm, partes, tom: Math.floor(r() * 6) - 2, melodia: Math.floor(r() * 16), toques, pulos, cols, tunel, notas, fim };
  }
  // altura do meio do corpo quando está em pé num degrau n (do chão ou do teto)
  function pe(n, lado) { return lado > 0 ? n + .5 : ALTO - n - .5; }

  /* A partida. avisa(evento, dados): pulo, gira, voa, pousa, nota, morreu, fim */
  function partida(f, avisa = () => {}) {
    const E = { f, X: 0, y: pe(0, 1), lado: 1, vy: 0, ar: null, voo: null, segura: false, fila: null, estado: "jogo", graca: 0, giro: 0 };
    const pegas = new Set();
    const alturaEm = (x) => { const c = f.cols.get(Math.round(x)); return c ? c : null; };
    function perto() { const c = Math.round(E.X); for (const k of [c, c - 1, c + 1]) if (f.pulos.has(k) && Math.abs(E.X - k) <= .5 + FOLGA) return k; return null; }
    function saltar(c, tocou) {
      const t = f.pulos.get(c), d = { c, noPonto: Math.abs(tocou - c) <= NO_PONTO }; E.fila = null;
      if (t.tipo === "voa") { E.voo = t; E.vy = .5; avisa("voa", d); return; }
      E.ar = { tipo: t.tipo, de: E.X, ate: t.ate, y0: E.y, y1: t.y1, l0: E.lado, lado: t.lado }; avisa(t.tipo, d);
    }
    function morrer(como) { E.estado = "morreu"; E.ar = null; avisa("morreu", { como }); }
    function passo(dx) {
      E.X += dx;
      if (E.voo) {
        E.vy = Math.max(-VOO.max, Math.min(VOO.max, E.vy + (E.segura ? 1 : -1) * VOO.forca * dx)); E.y += E.vy * dx;
        if (E.y < .4) { E.y = .4; E.vy = Math.max(0, E.vy); } if (E.y > ALTO - .4) { E.y = ALTO - .4; E.vy = Math.min(0, E.vy); }
        const k = f.tunel.get(Math.round(E.X));
        if (k && (E.y - VOO.corpo < k.lo && k.lo > 0 || E.y + VOO.corpo > k.hi && k.hi < ALTO)) return morrer("bateu");
        for (const q of f.notas) if (!pegas.has(q) && Math.abs(q.x - E.X) < .5 && Math.abs(q.y - E.y) < 1.1) { pegas.add(q); avisa("nota", q); }
        if (E.X >= E.voo.fimVoo) { E.ar = { tipo: "pouso", de: E.X, ate: E.voo.ate, y0: E.y, y1: E.voo.y1, l0: 1, lado: 1 }; E.voo = null; }
      } else if (E.ar) {
        const a = E.ar, u = Math.min(1, (E.X - a.de) / (a.ate - a.de)), s = u * u * (3 - 2 * u);
        if (a.tipo === "pulo") { const topo = a.lado > 0 ? Math.max(a.y0, a.y1) + PULO : Math.min(a.y0, a.y1) - PULO, m = 2 * topo - (a.y0 + a.y1) / 2; E.y = (1 - u) * (1 - u) * a.y0 + 2 * u * (1 - u) * m + u * u * a.y1; }
        else E.y = a.y0 + (a.y1 - a.y0) * s;
        if (u >= 1) {
          E.ar = null; E.lado = a.lado; const c = Math.round(a.ate); const bola = f.pulos.has(c) && f.pulos.get(c).bola; if (!f.cols.has(c) && !bola) return morrer("caiu");
          E.y = bola ? a.y1 : pe(f.cols.get(c).n, E.lado); if (a.tipo === "pouso") E.graca = E.X + .8; if (!bola) avisa("pousa", { c });
          if (E.fila !== null && f.pulos.has(c)) saltar(c, E.fila); E.fila = null;
        }
      } else {
        const c = alturaEm(E.X);
        if (c) E.y = pe(c.n, E.lado); else if (perto() === null) return morrer("caiu"); else E.y -= E.lado * .9 * dx; // passou do ponto: começa a cair, mas ainda dá tempo
      }
      if (E.X >= f.fim) { E.X = f.fim; E.estado = "fim"; avisa("fim", {}); }
    }
    E.ir = (x) => { while (E.estado === "jogo" && E.X < x - 1e-9) passo(Math.min(.05, x - E.X)); };
    E.tocar = () => {
      E.segura = true; if (E.estado !== "jogo" || E.voo) return;
      if (E.ar) { if (E.ar.tipo !== "pouso" && E.X >= E.ar.ate - .5 - FOLGA && f.pulos.has(Math.round(E.ar.ate))) E.fila = E.X; return; }
      const c = perto(); if (c !== null) return saltar(c, E.X);
      if (E.X < E.graca || !alturaEm(E.X)) return;
      // fora do amarelo: um pulinho de 2 colunas, que pode dar ruim
      const alvo = f.cols.get(Math.round(E.X + 2)); E.ar = { tipo: "pulo", de: E.X, ate: E.X + 2, y0: E.y, y1: alvo ? pe(alvo.n, E.lado) : E.y, l0: E.lado, lado: E.lado }; avisa("pulinho", {});
    };
    E.soltar = () => { E.segura = false; };
    E.pegou = (q) => pegas.has(q);
    return E;
  }

  const M = { NOMES, ALTO, ENTRADA, BLOCO, FOLGA, sorte, montar, partida, pe };
  if (typeof module !== "undefined" && module.exports) module.exports = M; else raiz.TUNTUM = M;
})(this);
