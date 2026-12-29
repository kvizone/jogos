// Toc da gata: as regras do jogo, sem desenho nem som. Roda no navegador e no Node (ferramentas/testes.js e ferramentas/simular.js).
//   const j = TOC.criar({ sorte }); j.tocar(angulo); j.passo(segundos); j.eventos -> o que aconteceu desde a última leitura
// A fila vai da frente (índice 0, mais perto do buraco) para trás. "s" é a posição na trilha: 0 na entrada, FIM no buraco.
(function (raiz) {
  "use strict";
  const AJUSTE = {
    velocidade: 16,      // unidades por segundo no começo
    acelera: 1.15,       // quanto a velocidade sobe com os pontos: soma isto vezes a raiz dos pontos (100 pontos = +11, 1.000 = +36, 5.000 = +81)
    cores: [[0, 4], [900, 5]], // a partir de quantos pontos entra mais uma cor
    par: .3,             // chance de a bolinha nova repetir a cor da anterior (nunca chegam três iguais)
    perto: .34,          // a fila corre até esta parte da trilha, para nunca ficar vazia
    pontos: [30, 60, 100], // 3, 4 e 5 iguais. Daí em diante, +50 por bolinha
    pega: .12, traz: .26, prepara: .07, voa: .14, some: .3,
  };
  const CORES = ["r", "a", "v", "z", "c"], D = 31, RAIO = 13.5, TAU = Math.PI * 2;

  /* a trilha, em volta da gata (0, 0) */
  const P = [], S = [0];
  for (let x = 225; x > 0; x--) P.push([x, -153]);
  for (let t = 0; t <= 2.05 * TAU; t += .01) { const r = 153 - 41 * t / TAU, a = -Math.PI / 2 - t; P.push([r * Math.cos(a), r * Math.sin(a)]); }
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const FIM = S[S.length - 1], ENTRA = 30; // antes de ENTRA a bolinha está fora da tela do celular
  function em(s) {
    if (s <= 0) return [P[0][0] - s, P[0][1]]; if (s >= FIM) return P[P.length - 1];
    let a = 0, b = S.length - 1; while (b - a > 1) { const m = a + b >> 1; if (S[m] < s) a = m; else b = m; }
    const f = (s - S[a]) / (S[b] - S[a]); return [P[a][0] + (P[b][0] - P[a][0]) * f, P[a][1] + (P[b][1] - P[a][1]) * f];
  }
  // onde a mira cruza a trilha, da volta de dentro para a de fora
  function cruzamentos(ang) {
    const c = Math.cos(ang), n = Math.sin(ang), l = []; let antes = null;
    for (let i = 0; i < P.length; i++) {
      const lado = c * P[i][1] - n * P[i][0], frente = c * P[i][0] + n * P[i][1];
      if (antes !== null && frente > 0 && (antes <= 0) !== (lado <= 0) && S[i] >= ENTRA) l.push(S[i - 1] + (S[i] - S[i - 1]) * antes / (antes - lado));
      antes = lado;
    }
    return l.sort((a, b) => b - a);
  }

  function criar({ sorte = Math.random, ajuste = {} } = {}) {
    const A = { ...AJUSTE, ...ajuste };
    const j = { fila: [], pontos: 0, tempo: 0, fim: false, gata: { estado: "vazia", t: 0, ang: Math.PI / 2, alvo: 0, cor: null }, voo: null, eventos: [], maiorCadeia: 0, sumiram: 0 };
    let proximo = 1, juntas = [], espera = null;
    const avisa = (tipo, d = {}) => j.eventos.push({ tipo, ...d });
    const indice = (id) => j.fila.findIndex((b) => b.id === id);
    const nCores = () => { let n = A.cores[0][1]; for (const [p, q] of A.cores) if (j.pontos >= p) n = q; return n; };
    function sortear() {
      const n = j.fila.length, u = n ? j.fila[n - 1].k : "", dupla = n > 1 && j.fila[n - 2].k === u;
      if (u && !dupla && CORES.indexOf(u) < nCores() && sorte() < A.par) return u;
      const l = CORES.slice(0, nCores()).filter((c) => c !== u); return l[Math.floor(sorte() * l.length)];
    }
    function nascer(s) { j.fila.push({ id: proximo++, k: sortear(), s, some: 0 }); }
    j.margem = 0; // telas largas: quanto a fila aparece antes da entrada
    nascer(0);

    const colada = (i) => Math.abs(j.fila[i].s - j.fila[i + 1].s - D) < 1.5; // a bolinha i encosta na de trás
    const velocidade = () => {
      const f = j.fila.length ? j.fila[0].s / FIM : 0, v = A.velocidade + A.acelera * Math.sqrt(j.pontos);
      return (f > .87 ? v * .75 : v) + Math.max(0, A.perto - f) * (j.tempo < 3 ? 1900 : 520);
    };

    /* quem a gata alcança naquela direção: a volta de dentro tampa a de fora */
    j.quemPega = (ang) => {
      for (const s of cruzamentos(ang)) { let m = -1, d = D * .62; j.fila.forEach((b, i) => { const e = Math.abs(b.s - s); if (e < d && !b.some) { d = e; m = i; } }); if (m >= 0) return m; }
      return -1;
    };
    j.ondeEntra = (ang) => {
      for (const s of cruzamentos(ang)) { let m = -1, d = D * .95; j.fila.forEach((b, i) => { const e = Math.abs(b.s - s); if (e < d) { d = e; m = i; } }); if (m >= 0) return { i: s > j.fila[m].s ? m : m + 1, s }; }
      return null;
    };
    j.tocar = (ang) => {
      if (j.fim) return false; const g = j.gata;
      if (g.estado === "vazia" && !espera) {
        const i = j.quemPega(ang); if (i < 0) { avisa("nada", { ang }); return false; }
        Object.assign(g, { estado: "pega", t: 0, ang, alvo: j.fila[i].id }); avisa("estica"); return true;
      }
      if (g.estado === "segura") {
        const o = j.ondeEntra(ang); if (!o) { avisa("nada", { ang }); return false; }
        Object.assign(g, { estado: "prepara", t: 0, ang }); return true;
      }
      espera = ang; return true; // tocou no meio do movimento: vale assim que a gata terminar
    };
    function entrar(k, o) {
      const f = j.fila, frente = f[o.i - 1], tras = f[o.i], s = frente && tras ? (frente.s + tras.s) / 2 : tras ? tras.s + D * .6 : frente.s - D;
      f.splice(o.i, 0, { id: proximo++, k, s, some: 0, nova: j.tempo }); avisa("entra", { s, k });
    }
    function passoGata(dt) {
      const g = j.gata; g.t += dt;
      if (g.estado === "pega" && g.t >= A.pega) {
        const i = indice(g.alvo);
        if (i < 0 || j.fila[i].some) { g.estado = "vazia"; g.t = 0; } // sumiu antes de a pata chegar
        else { g.cor = j.fila[i].k; g.de = em(j.fila[i].s); g.ang = Math.atan2(g.de[1], g.de[0]); j.fila.splice(i, 1); g.estado = "traz"; avisa("pegou", { k: g.cor }); }
      } else if (g.estado === "traz" && g.t >= A.traz) { g.estado = "segura"; g.t = 0; }
      else if (g.estado === "prepara" && g.t >= A.prepara) {
        const o = j.ondeEntra(g.ang);
        j.voo = { k: g.cor, ang: g.ang, t: 0, para: o ? em(o.s) : [Math.cos(g.ang) * 112, Math.sin(g.ang) * 112] };
        g.cor = null; g.estado = "vazia"; g.t = 0; avisa("jogou");
      }
      if (j.voo) {
        const v = j.voo; v.t += dt; const o = j.ondeEntra(v.ang); if (o && v.t < A.voa) v.para = em(o.s);
        if (v.t >= A.voa) {
          j.voo = null;
          if (o) entrar(v.k, o);
          else { // a fila recuou enquanto a bolinha voava: entra na ponta mais próxima
            let m = 0, d = 1e9; j.fila.forEach((b, i) => { const p = em(b.s), e = Math.hypot(p[0] - v.para[0], p[1] - v.para[1]); if (e < d) { d = e; m = i; } }); entrar(v.k, { i: m });
          }
        }
      }
      if (espera !== null && (g.estado === "vazia" && !j.voo || g.estado === "segura")) { const a = espera; espera = null; j.tocar(a); }
    }
    function passoFila(dt) {
      const f = j.fila, v = velocidade() * dt, n = f.length, cauda = f[n - 1].s + v;
      for (let i = 0; i < n; i++) {
        const b = f[i], alvo = cauda + (n - 1 - i) * D, falta = alvo - b.s - v, q = Math.max(90 * dt, Math.abs(falta) * (1 - Math.exp(-11 * dt)));
        b.s += v + (Math.abs(falta) <= q ? falta : Math.sign(falta) * q);
      }
      while (f[f.length - 1].s - D > -40 - j.margem - D) nascer(f[f.length - 1].s - D);
      // três iguais encostadas
      for (let a = 0; a < f.length;) {
        let b = a; while (b + 1 < f.length && !f[a].some && !f[b + 1].some && f[b + 1].k === f[a].k && colada(b)) b++;
        const q = b - a + 1;
        if (q >= 3) {
          let nivel = 1; for (const J of juntas) for (let i = a; i < b; i++) if (f[i].id === J.p && f[i + 1].id === J.q) nivel = Math.max(nivel, J.n + 1);
          const ganho = (q < 6 ? A.pontos[q - 3] : A.pontos[2] + 50 * (q - 5)) * nivel, meio = em((f[a].s + f[b].s) / 2);
          for (let i = a; i <= b; i++) { f[i].some = 1e-6; f[i].vez = i - a; f[i].nivel = nivel; f[i].grupo = f[a].id; }
          j.pontos += ganho; j.sumiram += q; j.maiorCadeia = Math.max(j.maiorCadeia, nivel); avisa("sumiu", { q, nivel, ganho, meio, k: f[a].k });
        }
        a = b + 1;
      }
      // pares que se encontraram depois de um sumiço e não formaram trio deixam de valer como sequência
      juntas = juntas.filter((J) => { const p = indice(J.p); return p >= 0 && !f[p].some && f[p + 1] && f[p + 1].id === J.q && !colada(p); });
      // tira as que já terminaram de sumir, o grupo inteiro de uma vez
      for (const b of f) if (b.some) b.some += dt;
      for (let a = 0; a < f.length; a++) if (f[a].some) {
        let b = a; while (f[b + 1] && f[b + 1].some && f[b + 1].grupo === f[a].grupo) b++;
        if (f[b].some >= A.some) { const p = f[a - 1], q = f[b + 1], n2 = f[a].nivel; f.splice(a, b - a + 1); if (!f.length) { nascer(-40); break; } if (p && q && !p.some && !q.some && p.k === q.k) juntas.push({ p: p.id, q: q.id, n: n2 }); a--; } else a = b;
      }
      if (f[0] && !f[0].some && f[0].s >= FIM) { j.fim = true; j.voo = null; espera = null; avisa("caiu"); }
    }
    j.passo = (dt) => { if (j.fim) return; j.tempo += dt; passoGata(dt); passoFila(dt); };
    j.velocidade = velocidade; j.nCores = nCores;
    return j;
  }
  const api = { criar, em, cruzamentos, FIM, D, RAIO, P, CORES, AJUSTE };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.TOC = api;
})(typeof window !== "undefined" ? window : globalThis);
