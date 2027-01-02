/* Motor de xadrez da gata (PRISMO). Roda num Web Worker, para a tela nunca travar enquanto ela pensa.
   Tabuleiro 0x88. Peças: 1 peão, 2 cavalo, 3 bispo, 4 torre, 5 rainha, 6 rei. Brancas positivas, pretas negativas. */
(function (raiz) {
  "use strict";
  const VALOR = [0, 100, 320, 335, 500, 950, 0], MATE = 30000, INF = 32000;
  const PASSOS = { 2: [-33, -31, -18, -14, 14, 18, 31, 33], 3: [-17, -15, 15, 17], 4: [-16, -1, 1, 16], 5: [-17, -16, -15, -1, 1, 15, 16, 17], 6: [-17, -16, -15, -1, 1, 15, 16, 17] };
  // tabelas de posição vistas pelas brancas (primeira linha = oitava fileira)
  const T = [null,
    [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50]];
  const PEAO_FINAL = [0, 90, 55, 32, 18, 10, 5, 0]; // por fileira a partir da oitava
  const LETRAS = " pnbrqk";

  let B = new Int8Array(128), vez = 1, roque = 0, ep = -1, meio = 0, reis = [0, 0], pilha = [], h1 = 0, h2 = 0;
  // Zobrist
  let sem = 20261227;
  function rnd() { sem = Math.imul(sem ^ (sem >>> 15), 2246822519) + 0x9e3779b9 | 0; let z = sem; z = Math.imul(z ^ (z >>> 13), 3266489917); return (z ^ (z >>> 16)) | 0; }
  const Z1 = [], Z2 = []; for (let i = 0; i < 13 * 128 + 300; i++) { Z1.push(rnd()); Z2.push(rnd()); }
  const zp = (p, c) => (p + 6) * 128 + c, ZV = 13 * 128, ZR = ZV + 1, ZE = ZR + 16;
  function xorPeca(p, c) { const i = zp(p, c); h1 ^= Z1[i]; h2 ^= Z2[i]; }
  function xorI(i) { h1 ^= Z1[i]; h2 ^= Z2[i]; }

  function casa(s) { return (8 - +s[1]) * 16 + s.charCodeAt(0) - 97; }
  function nome(c) { return String.fromCharCode(97 + (c & 7)) + (8 - (c >> 4)); }
  function carregar(fen) {
    const p = fen.split(" "); B.fill(0); pilha = []; h1 = h2 = 0; let c = 0;
    for (const x of p[0]) { if (x === "/") c += 8; else if (x >= "1" && x <= "8") c += +x; else { const t = LETRAS.indexOf(x.toLowerCase()), v = x === x.toLowerCase() ? -t : t; B[c] = v; xorPeca(v, c); if (t === 6) reis[v > 0 ? 0 : 1] = c; c++; } }
    vez = p[1] === "w" ? 1 : -1; if (vez < 0) xorI(ZV);
    roque = (p[2].includes("K") ? 1 : 0) | (p[2].includes("Q") ? 2 : 0) | (p[2].includes("k") ? 4 : 0) | (p[2].includes("q") ? 8 : 0); xorI(ZR + roque);
    ep = p[3] && p[3] !== "-" ? casa(p[3]) : -1; if (ep >= 0) xorI(ZE + ep); meio = +p[4] || 0;
  }
  function atacada(c, por) {
    const f = por > 0 ? 16 : -16; let d = c + f - 1; if (!(d & 0x88) && B[d] === por) return true; d = c + f + 1; if (!(d & 0x88) && B[d] === por) return true;
    for (const s of PASSOS[2]) { d = c + s; if (!(d & 0x88) && B[d] === 2 * por) return true; }
    for (const s of PASSOS[6]) { d = c + s; if (!(d & 0x88) && B[d] === 6 * por) return true; }
    for (const s of PASSOS[3]) { d = c + s; while (!(d & 0x88)) { const q = B[d]; if (q) { if (q === 3 * por || q === 5 * por) return true; break; } d += s; } }
    for (const s of PASSOS[4]) { d = c + s; while (!(d & 0x88)) { const q = B[d]; if (q) { if (q === 4 * por || q === 5 * por) return true; break; } d += s; } }
    return false;
  }
  const emXeque = (lado) => atacada(reis[lado > 0 ? 0 : 1], -lado);
  // lance = de | para<<7 | promo<<14 | tipo<<17   (tipo 1 = en passant, 2 = roque, 3 = peão duplo)
  const mk = (a, b, pr, t) => a | b << 7 | pr << 14 | t << 17;
  function gerar(soCaptura) {
    const L = [];
    for (let c = 0; c < 128; c++) {
      if (c & 0x88) { c += 7; continue; }
      const p = B[c] * vez; if (p <= 0) continue;
      if (p === 1) {
        const f = vez > 0 ? -16 : 16, fim = vez > 0 ? 0 : 7, ini = vez > 0 ? 6 : 1; let d = c + f;
        if (!B[d]) { if (d >> 4 === fim) { for (const q of [5, 2, 4, 3]) if (!soCaptura || q === 5) L.push(mk(c, d, q, 0)); } else if (!soCaptura) { L.push(mk(c, d, 0, 0)); if (c >> 4 === ini && !B[d + f]) L.push(mk(c, d + f, 0, 3)); } }
        for (const s of [f - 1, f + 1]) { d = c + s; if (d & 0x88) continue; if (B[d] * vez < 0) { if (d >> 4 === fim) for (const q of [5, 2, 4, 3]) L.push(mk(c, d, q, 0)); else L.push(mk(c, d, 0, 0)); } else if (d === ep) L.push(mk(c, d, 0, 1)); }
      } else {
        const desliza = p >= 3 && p <= 5;
        for (const s of PASSOS[p]) { let d = c + s; while (!(d & 0x88)) { const q = B[d] * vez; if (q > 0) break; if (q < 0) { L.push(mk(c, d, 0, 0)); break; } if (!soCaptura) L.push(mk(c, d, 0, 0)); if (!desliza) break; d += s; } }
        if (p === 6 && !soCaptura) {
          const k = vez > 0 ? 1 : 4, q = vez > 0 ? 2 : 8;
          if (roque & k && !B[c + 1] && !B[c + 2] && !atacada(c, -vez) && !atacada(c + 1, -vez)) L.push(mk(c, c + 2, 0, 2));
          if (roque & q && !B[c - 1] && !B[c - 2] && !B[c - 3] && !atacada(c, -vez) && !atacada(c - 1, -vez)) L.push(mk(c, c - 2, 0, 2));
        }
      }
    }
    return L;
  }
  const PERDE = {}; PERDE[116] = 3; PERDE[119] = 1; PERDE[112] = 2; PERDE[4] = 12; PERDE[7] = 4; PERDE[0] = 8;
  function fazer(m) {
    const a = m & 127, b = m >> 7 & 127, pr = m >> 14 & 7, t = m >> 17, p = B[a]; let cap = B[b], cc = b;
    if (t === 1) { cc = b + (vez > 0 ? 16 : -16); cap = B[cc]; }
    pilha.push(cap, cc, roque, ep, meio, h1, h2);
    if (cap) { xorPeca(cap, cc); B[cc] = 0; }
    xorPeca(p, a); B[a] = 0; const n = pr ? pr * vez : p; B[b] = n; xorPeca(n, b);
    if (p * vez === 6) reis[vez > 0 ? 0 : 1] = b;
    if (t === 2) { const de = b > a ? b + 1 : b - 2, pa = b > a ? b - 1 : b + 1, r = B[de]; xorPeca(r, de); B[de] = 0; B[pa] = r; xorPeca(r, pa); }
    xorI(ZR + roque); roque &= ~((PERDE[a] || 0) | (PERDE[b] || 0)); xorI(ZR + roque);
    if (ep >= 0) xorI(ZE + ep); ep = t === 3 ? (a + b) / 2 : -1; if (ep >= 0) xorI(ZE + ep);
    meio = cap || p * vez === 1 ? 0 : meio + 1; vez = -vez; xorI(ZV);
    return !atacada(reis[vez > 0 ? 1 : 0], vez); // falso = deixou o próprio rei em xeque
  }
  function desfazer(m) {
    const a = m & 127, b = m >> 7 & 127, pr = m >> 14 & 7, t = m >> 17;
    h2 = pilha.pop(); h1 = pilha.pop(); meio = pilha.pop(); ep = pilha.pop(); roque = pilha.pop(); const cc = pilha.pop(), cap = pilha.pop();
    vez = -vez; const p = pr ? vez : B[b]; B[b] = 0; B[a] = p; if (cap) B[cc] = cap;
    if (p * vez === 6) reis[vez > 0 ? 0 : 1] = a;
    if (t === 2) { const de = b > a ? b + 1 : b - 2, pa = b > a ? b - 1 : b + 1; B[de] = B[pa]; B[pa] = 0; }
  }
  function avaliar() {
    let s = 0, fase = 0, bb = 0, bp = 0; const colB = [0, 0, 0, 0, 0, 0, 0, 0], colP = [0, 0, 0, 0, 0, 0, 0, 0];
    for (let c = 0; c < 128; c++) { if (c & 0x88) { c += 7; continue; } const p = B[c], q = p < 0 ? -p : p; if (q > 1 && q < 6) fase += q === 5 ? 4 : q === 4 ? 2 : 1; else if (p === 1) colB[c & 7]++; else if (p === -1) colP[c & 7]++; }
    const fim = fase <= 8, k = Math.max(0, 1 - fase / 24);
    for (let c = 0; c < 128; c++) {
      if (c & 0x88) { c += 7; continue; } const p = B[c]; if (!p) continue;
      const q = p < 0 ? -p : p, lin = p > 0 ? c >> 4 : 7 - (c >> 4), col = c & 7; let v = VALOR[q] + T[q === 6 && fim ? 7 : q][lin * 8 + col];
      if (q === 1) {
        const meu = p > 0 ? colB : colP, dele = p > 0 ? colP : colB;
        if (meu[col] > 1) v -= 10; if (!(meu[col - 1] || 0) && !(meu[col + 1] || 0)) v -= 12;
        if (!dele[col] && !(dele[col - 1] || 0) && !(dele[col + 1] || 0)) v += 15 + PEAO_FINAL[lin] * (0.4 + k); v += PEAO_FINAL[lin] * k * 0.5;
      } else if (q === 4) { if (!colB[col] && !colP[col]) v += 18; else if (!(p > 0 ? colB : colP)[col]) v += 9; }
      else if (q === 3) { if (p > 0) bb++; else bp++; let n = 0; for (const st of PASSOS[3]) { let d = c + st; while (!(d & 0x88) && !B[d]) { n++; d += st; } } v += n * 3 - 15; }
      s += p > 0 ? v : -v;
    }
    if (bb > 1) s += 30; if (bp > 1) s -= 30;
    // final ganho: empurra o rei perdedor para o canto e aproxima o outro rei, para ela saber dar mate
    if (fase <= 6 && Math.abs(s) > 350) {
      const g = s > 0 ? 1 : -1, r = reis[g > 0 ? 1 : 0], m = reis[g > 0 ? 0 : 1], cx = Math.abs((r & 7) - 3.5) + Math.abs((r >> 4) - 3.5), dist = Math.abs((r & 7) - (m & 7)) + Math.abs((r >> 4) - (m >> 4));
      s += g * (cx * 12 + (14 - dist) * 5);
    }
    return Math.round(s) * vez + 8;
  }
  let nos = 0, limite = 0, parou = false; const TT = new Map(); let matador = [], hist = new Int32Array(128 * 128), repetidas = new Map();
  const chave = () => (h1 >>> 0) * 1048576 + (h2 >>> 12);
  function ordenar(L, tt, ply) {
    const n = L.length, nota = new Array(n);
    for (let i = 0; i < n; i++) { const m = L[i], a = m & 127, b = m >> 7 & 127, cap = Math.abs(B[b]) || (m >> 17 === 1 ? 1 : 0), pr = m >> 14 & 7; nota[i] = m === tt ? 1e9 : cap ? 1e7 + VALOR[cap] * 10 - Math.abs(B[a]) : pr ? 9e6 + pr : m === matador[ply] ? 8e6 : hist[a * 128 + b]; }
    const o = L.map((m, i) => i).sort((x, y) => nota[y] - nota[x]); return o.map((i) => L[i]);
  }
  function tempo() { if ((++nos & 1023) === 0 && limite && Date.now() > limite) parou = true; return parou; }
  function quieta(a, b, prof) {
    if (tempo()) return 0;
    const base = avaliar(); if (base >= b) return base; if (base > a) a = base; if (prof <= 0) return a;
    for (const m of ordenar(gerar(true), 0, 99)) {
      if (base + VALOR[Math.abs(B[m >> 7 & 127])] + 200 < a && !(m >> 14 & 7)) continue;
      if (!fazer(m)) { desfazer(m); continue; } const v = -quieta(-b, -a, prof - 1); desfazer(m); if (parou) return 0; if (v >= b) return v; if (v > a) a = v;
    }
    return a;
  }
  function buscar(prof, a, b, ply, nulo) {
    if (tempo()) return 0;
    const k = chave(); if (ply && (meio >= 100 || repetidas.get(k) > 0)) return 0;
    const xq = emXeque(vez); if (xq && ply < 24) prof++; if (prof <= 0) return quieta(a, b, 8);
    const t = TT.get(k); if (t && ply && t.p >= prof) { let v = t.v; if (v > MATE - 200) v -= ply; else if (v < -MATE + 200) v += ply; if (t.f === 0 || (t.f === 1 && v >= b) || (t.f === 2 && v <= a)) return v; }
    if (nulo && !xq && prof >= 3 && ply && temPecas()) { // lance nulo
      const e = ep; pilha.push(h1, h2); if (ep >= 0) xorI(ZE + ep); ep = -1; vez = -vez; xorI(ZV); const v = -buscar(prof - 3, -b, -b + 1, ply + 1, false); vez = -vez; ep = e; h2 = pilha.pop(); h1 = pilha.pop(); if (parou) return 0; if (v >= b && v < MATE - 200) return b;
    }
    const a0 = a; let melhor = -INF, lance = 0, n = 0; repetidas.set(k, (repetidas.get(k) || 0) + 1);
    for (const m of ordenar(gerar(false), t ? t.m : 0, ply)) {
      const cap = B[m >> 7 & 127] || m >> 14 & 7; if (!fazer(m)) { desfazer(m); continue; } n++;
      let v; if (n > 4 && prof >= 3 && !cap && !xq) { v = -buscar(prof - 2, -a - 1, -a, ply + 1, true); if (v > a && !parou) v = -buscar(prof - 1, -b, -a, ply + 1, true); } else v = -buscar(prof - 1, -b, -a, ply + 1, true);
      desfazer(m); if (parou) break;
      if (v > melhor) { melhor = v; lance = m; } if (v > a) a = v;
      if (a >= b) { if (!cap) { matador[ply] = m; hist[(m & 127) * 128 + (m >> 7 & 127)] += prof * prof; } break; }
    }
    const r = repetidas.get(k) - 1; if (r) repetidas.set(k, r); else repetidas.delete(k);
    if (parou) return 0; if (!n) return xq ? -MATE + ply : 0;
    if (TT.size > 400000) TT.clear(); let g = melhor; if (g > MATE - 200) g += ply; else if (g < -MATE + 200) g -= ply;
    TT.set(k, { p: prof, v: g, f: melhor >= b ? 1 : melhor <= a0 ? 2 : 0, m: lance }); return melhor;
  }
  function temPecas() { for (let c = 0; c < 128; c++) { if (c & 0x88) { c += 7; continue; } const p = B[c] * vez; if (p > 1 && p < 6) return true; } return false; }
  function legais() { return gerar(false).filter((m) => { const ok = fazer(m); desfazer(m); return ok; }); }
  function preparar(hist0) { nos = 0; parou = false; matador = []; hist.fill(0); repetidas = new Map(); if (hist0) for (const f of hist0) { carregar(f); const k = chave(); repetidas.set(k, (repetidas.get(k) || 0) + 1); } }
  // nota de cada lance, do ponto de vista de quem joga
  function notas(prof) { return legais().map((m) => { fazer(m); const v = -buscar(prof - 1, -INF, INF, 1, false); desfazer(m); return { m, v }; }).sort((x, y) => y.v - x.v); }
  function texto(m) { const pr = m >> 14 & 7; return { from: nome(m & 127), to: nome(m >> 7 & 127), promotion: pr ? LETRAS[pr] : undefined }; }

  // Nível único, para uma pessoa comum conseguir ganhar. Ela enxerga 2 lances e as trocas, mas se distrai como gente:
  // às vezes joga o lance que parece bom na hora, sem reparar na resposta. Ganhando ela relaxa; perdendo presta mais atenção.
  // anteriores = posições já vistas (para não ficar repetindo lance quando está ganhando).
  const DISTRAI = { folgada: 0.7, ganhando: 0.52, igual: 0.4, perdendo: 0.3, perde: 480 };   // chance de se distrair e o máximo que entrega de uma vez (um cavalo ou uma torre, nunca a rainha de graça)
  function jogar(fen, anteriores) {
    preparar(anteriores); carregar(fen); limite = 0; TT.clear();
    let fase = 0; for (let c = 0; c < 128; c++) if (!(c & 0x88) && Math.abs(B[c]) > 1 && Math.abs(B[c]) < 6) fase++;
    const L = notas(fase <= 4 ? 4 : 2); if (!L.length) return null; if (L[0].v > MATE - 200) return texto(L[0].m);
    const topo = L[0].v, lance = +(fen.split(" ")[5] || 1);
    const acaba = fase <= 4 && topo > 350;                         // final ganho: joga sério para dar o mate
    const chance = lance <= 4 ? 0 : topo > 600 ? DISTRAI.folgada : topo > 200 ? DISTRAI.ganhando : topo < -200 ? DISTRAI.perdendo : DISTRAI.igual;
    if (!acaba && Math.random() < chance) {
      const visto = L.filter((x) => x.v > topo - DISTRAI.perde).map((x) => { fazer(x.m); const v = -avaliar(); desfazer(x.m); return { m: x.m, v: v + Math.random() * 120 }; });
      return texto(visto.sort((x, y) => y.v - x.v)[0].m);
    }
    const solto = acaba ? 4 : 110;
    return texto(L.map((x) => ({ m: x.m, v: x.v + (Math.random() - 0.5) * solto })).sort((x, y) => y.v - x.v)[0].m);
  }
  // quanto o lance da pessoa piorou a posição, em centésimos de peão, e a nota final para ela
  function julgar(fen, de, para, promo) {
    preparar(); carregar(fen); limite = Date.now() + 900; TT.clear(); const L = notas(3); if (parou || !L.length) return null;
    const i = L.findIndex((x) => { const t = texto(x.m); return t.from === de && t.to === para && (t.promotion || "") === (promo || ""); }); if (i < 0) return null;
    const cl = (v) => Math.max(-1500, Math.min(1500, v)); return { perda: cl(L[0].v) - cl(L[i].v), nota: L[i].v, posicao: i, opcoes: L.length, folga: L.length > 1 ? cl(L[0].v) - cl(L[1].v) : 0 };
  }
  function perft(fen, n) { carregar(fen); const f = (d) => { if (!d) return 1; let s = 0; for (const m of gerar(false)) { if (fazer(m)) s += f(d - 1); desfazer(m); } return s; }; return f(n); }

  const api = { jogar, julgar, perft, _hash: (fen) => { carregar(fen); return [h1, h2]; }, _confere: (fen) => { carregar(fen); const L = gerar(false); let ok = true; for (const m of L) { fazer(m); desfazer(m); } const x = [h1, h2].join(); carregar(fen); return ok && x === [h1, h2].join(); } };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else if (typeof WorkerGlobalScope !== "undefined" && raiz instanceof WorkerGlobalScope) raiz.onmessage = (e) => { const d = e.data; let r = null; try { r = d.tipo === "jogar" ? jogar(d.fen, d.anteriores) : julgar(d.fen, d.de, d.para, d.promo); } catch (x) { r = null; } raiz.postMessage({ id: d.id, r }); };
  else raiz.MotorGata = api;
})(typeof self !== "undefined" ? self : this);
