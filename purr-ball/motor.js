// Purr Ball: as regras do jogo, sem desenho nem som. Roda no navegador e no Node (ferramentas/testes.js e ferramentas/simular.js).
//   const j = PURRBALL.criar({ sorte }); j.atirar(x, y); j.trocar(); j.passo(segundos); j.eventos -> o que aconteceu desde a última leitura
// A fila vai da frente (índice 0, mais perto da caixinha de transporte) para trás. "s" é a posição na trilha: 0 na entrada, FIM na caixinha.
(function (raiz) {
  "use strict";
  // a ordem em que os gatos aparecem
  const GATOS = ["laranja", "cinza", "preto", "branco", "siames", "tricolor", "pelado"];
  const AJUSTE = {
    // o que cada fase traz: gatos na fila, tipos de gato, velocidade e quantos de cada bola especial
    fases: [
      { n: 14, tipos: 4, vel: 10 },
      { n: 17, tipos: 4, vel: 13.5, rato: 3, novo: "rato" },
      { n: 20, tipos: 5, vel: 19.5, rato: 2, novo: "siames" },
      { n: 24, tipos: 5, vel: 28, rato: 3, novelo: 4, novo: "novelo" },
      { n: 28, tipos: 6, vel: 36, rato: 3, novelo: 3, novo: "tricolor" },
      { n: 32, tipos: 6, vel: 44, rato: 3, novelo: 3, caixa: 5, novo: "caixa" },
      { n: 36, tipos: 7, vel: 51, rato: 4, novelo: 4, caixa: 4, novo: "pelado" },
      { n: 40, tipos: 7, vel: 58, rato: 4, novelo: 4, caixa: 5, relogio: 3, novo: "relogio" },
    ],
    depois: { n: 4, vel: 8, especiais: .5 }, // da fase 9 em diante, quanto sobe a cada fase
    encolhe: { comeca: 4, ritmo: .005, minimo: .35 }, // depois de 4 segundos por gato da fase, a caixinha vem vindo pelo caminho: perde 0,5% dele por segundo, até sobrar 35%
    par: .45,            // chance de o gato novo repetir o anterior (nunca chegam três iguais)
    ajuda: [1, .65, .05, 0], // chance de vir um gato que já tem dupla: no começo, o mínimo, quanto cai por fase e o empurrão no fim da fase
    chega: .3,           // a fila entra correndo até esta parte da trilha
    perto: .17,          // enquanto ainda tem gato para chegar, a frente não fica atrás disto
    pontos: [100, 200, 350], // 3, 4 e 5 iguais. Daí em diante, +150 por gato
    pontosRato: 50,      // por rato espantado pelo trio. Rato que nasceu de um tiro vale 0, para ninguém ganhar ponto criando rato
    pontosEspecial: 20,  // por gato que o cachorro leva e por rato que o queijo atrai
    embalo: 20,          // do 3º acerto seguido em diante: 20, 40, 60... até 200
    bonusFase: 100,      // terminar a fase vale isto vezes o número dela
    segundoSalvo: 15,    // e mais isto por segundo abaixo do tempo de referência
    referencia: 3.4,     // segundos por gato da fase
    cota: 2.5, resto: .1, // depois de tirar 2,5 vezes os gatos da fase, trio e cachorro valem só 10%. Senão compensa enrolar sem terminar a fase
    maxRatos: 6,         // acima disso o rato atingido não se multiplica
    alarme: 2.6,         // quanto dura a correria do despertador
    correria: 5,         // quantas vezes mais rápido
    recarga: .24, tiro: 1150, some: .34, limpou: 1.5, aviso: 3,
  };
  const D = 49, RAIO = 23.5, TOPO = 100000;

  /* os caminhos: cada fase usa um, na ordem do ORDEM. São pontos ligados por linhas com os cantos arredondados.
     "gata" é onde ela fica (o meio dela). O espelho de cada caminho conta como outro */
  const FAIXA = 66, CURVA = 46, GY = 535; // FAIXA: distância entre duas voltas do caminho
  const oval = () => { // entra por cima, dá a volta em uma roda e termina por dentro
    const l = [[-40, 92]]; for (let g = -90; g <= 345; g += 5) { const u = Math.max(0, Math.min(1, (g - 135) / 95)), k = u * u * (3 - 2 * u) * FAIXA, a = g * Math.PI / 180; l.push([195 + (160 - k) * Math.cos(a), 410 + (318 - k) * Math.sin(a)]); } return l;
  };
  const DESENHOS = {
    volta: { gata: 158, l: [[-40, 92], [355, 92], [355, 728], [35, 728], [35, 158], [289, 158], [289, 588]] },
    zigue: { gata: 195, l: [[-40, 92], [355, 92], [355, 158], [35, 158], [35, 224], [355, 224], [355, 728], [35, 728], [35, 345]] },
    roda: { gata: 195, l: oval(), liso: true },
    subida: { gata: 195, l: [[-40, 728], [355, 728], [355, 92], [35, 92], [35, 158], [289, 158], [289, 224], [35, 224], [35, 615]] },
    labirinto: { gata: 195, l: [[430, 728], [35, 728], [35, 92], [355, 92], [355, 662], [289, 662], [289, 158], [101, 158], [101, 320]] },
  };
  const ORDEM = ["volta", "zigue", "roda", "subida", "volta-", "labirinto", "zigue-", "roda-", "subida-", "labirinto-"]; // "-" = espelhado
  const OMBRO = 26, ALTURA = 461.5, BRACO = 60;
  function tracar(nome) {
    const vira = nome.endsWith("-"), d = DESENHOS[nome.replace("-", "")], C = d.l.map(([x, y]) => [vira ? 390 - x : x, y]), GATA = { x: vira ? 390 - d.gata : d.gata, y: GY, k: .35 }, P = [], S = [0];
    for (let i = 0; i < C.length; i++) {
      const p = C[i]; if (!i || i === C.length - 1 || d.liso) { P.push(p); continue; }
      const vai = (q) => { const e = Math.hypot(q[0] - p[0], q[1] - p[1]), r = Math.min(CURVA, e / 2); return [p[0] + (q[0] - p[0]) / e * r, p[1] + (q[1] - p[1]) / e * r]; }, a = vai(C[i - 1]), b = vai(C[i + 1]);
      for (let k = 0; k <= 16; k++) { const t = k / 16, u = 1 - t; P.push([u * u * a[0] + 2 * u * t * p[0] + t * t * b[0], u * u * a[1] + 2 * u * t * p[1] + t * t * b[1]]); }
    }
    for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const FIM = S[S.length - 1], rumo = (a, b) => { const e = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / e, (b[1] - a[1]) / e]; }, r0 = rumo(P[0], P[1]), r1 = rumo(P[P.length - 2], P[P.length - 1]);
    function em(s) {
      if (s <= 0) return [P[0][0] + r0[0] * s, P[0][1] + r0[1] * s]; if (s >= FIM) return [P[P.length - 1][0] + r1[0] * (s - FIM), P[P.length - 1][1] + r1[1] * (s - FIM)];
      let a = 0, b = S.length - 1; while (b - a > 1) { const m = a + b >> 1; if (S[m] < s) a = m; else b = m; }
      const f = (s - S[a]) / (S[b] - S[a]); return [P[a][0] + (P[b][0] - P[a][0]) * f, P[a][1] + (P[b][1] - P[a][1]) * f];
    }
    /* de onde sai o tiro: a pata do lado para onde a pessoa mira */
    function mao(ax, ay) {
      const lado = ax >= GATA.x ? 1 : -1, ox = GATA.x + lado * OMBRO; let dx = (ax - ox) * lado, dy = ay - ALTURA; const d = Math.hypot(dx, dy) || 1; dx = Math.max(.5, dx / d); dy /= d; const e = Math.hypot(dx, dy);
      const px = ox + lado * dx / e * BRACO, py = ALTURA + dy / e * BRACO; return { lado, px, py, x: px + lado * 15, y: py + 14 };
    }
    return { nome, P, FIM, GATA, em, mao, S, porta: (s = FIM) => { const p = em(s + 13); return [Math.max(45, Math.min(345, p[0])), Math.max(134, p[1])]; } }; // porta: onde fica a caixinha de transporte
  }
  const MAPAS = ORDEM.map(tracar), ENTRA = 40; // antes de ENTRA o gato está fora da tela

  function criar({ sorte = Math.random, ajuste = {}, fase = 1 } = {}) {
    const A = { ...AJUSTE, ...ajuste };
    const j = { fila: [], chegando: [], pontos: 0, tempo: 0, tempoFase: 0, fase, estado: "aviso", t: 0, tiros: [], agora: null, proximo: null, recarga: 0, seguidos: 0, alarme: 0, eventos: [], fim: false, margem: 0,
      conta: { tiros: 0, trios: 0, maiorCadeia: 0, maiorEmbalo: 0, gatos: 0, ratos: 0, nasceram: 0 }, tirados: 0 };
    // o caminho desta fase. A velocidade acompanha o tamanho dele, para a fase não ficar mais fácil só porque o caminho é mais longo
    let em, FIM, mao; const abrirMapa = () => { j.mapa = MAPAS[(j.fase - 1) % MAPAS.length]; ({ em, FIM, mao } = j.mapa); j.fimAgora = FIM; }; /* fimAgora: onde a caixinha está. Vem para trás quando a fase demora */ abrirMapa();
    const onde = (b) => { if (b.lido !== b.s) { b.lido = b.s; b.xy = em(b.s); } return b.xy; };
    let ids = 1, juntas = [], correndo = true, desdeEspecial = 0, guardado = null;
    const avisa = (tipo, d = {}) => j.eventos.push({ tipo, ...d });
    const sorteio = (l) => l[Math.floor(sorte() * l.length)];
    const solto = (b) => b.t === "gato" && !b.preso && !b.some, igual = (a, b) => solto(a) && solto(b) && a.k === b.k;
    // a cota conta só os gatos da fase atual
    const fator = () => j.tirados >= A.cota * j.dados().n ? A.resto : 1, tirou1 = (q) => { const antes = fator(); j.tirados += q; if (antes === 1 && fator() < 1) avisa("cota"); };
    const somar = (p) => { j.pontos = Math.min(TOPO - 1, j.pontos + p); };

    j.dados = (f = j.fase) => {
      const l = A.fases; if (f <= l.length) return l[f - 1];
      const u = l[l.length - 1], m = f - l.length, e = Math.floor(m * A.depois.especiais);
      return { n: u.n + A.depois.n * m, tipos: u.tipos, vel: u.vel + A.depois.vel * m, rato: u.rato + e, novelo: u.novelo + e, caixa: u.caixa + e, relogio: u.relogio + Math.floor(e / 2) };
    };
    function montar() {
      const F = j.dados(), l = [];
      for (let i = 0; i < F.n; i++) { const a = l[i - 1], b = l[i - 2]; let k; if (a && !(b && b.k === a.k) && sorte() < A.par) k = a.k; else k = sorteio(GATOS.slice(0, F.tipos).filter((x) => !a || x !== a.k)); l.push({ t: "gato", k }); }
      // gato que estreia aparece logo no começo, em dupla
      if (GATOS.includes(F.novo)) { const i = 4 + Math.floor(sorte() * 4); l[i].k = l[i + 1].k = F.novo;
        for (const x of [i - 1, i + 2]) if (l[x].k === F.novo) l[x].k = sorteio(GATOS.slice(0, F.tipos).filter((k) => k !== F.novo && k !== l[x - 1].k && k !== (l[x + 1] || {}).k)); }
      const vagas = (q) => { const r = [], passo = (F.n - 8) / Math.max(1, q); for (let i = 0; i < q; i++) r.push(5 + Math.floor((i + sorte()) * passo)); return r; };
      for (const i of vagas(F.novelo || 0)) l[i].preso = true;
      for (const i of vagas(F.caixa || 0)) if (!l[i].preso) l[i].t = "caixa";
      const extra = []; for (const t of ["rato", "relogio"]) for (const i of vagas(F[t] || 0)) extra.push([i, t]);
      extra.sort((a, b) => b[0] - a[0]).forEach(([i, t]) => l.splice(i, 0, { t, k: t }));
      j.chegando = l;
    }
    function nascer(s) { const b = j.chegando.shift(); j.fila.push({ id: ids++, s, some: 0, ...b }); }

    /* ---- munição ---- */
    const tiposNaFila = () => [...new Set(j.fila.filter((b) => b.t === "gato" && !b.some).map((b) => b.k))];
    const ratos = () => j.fila.filter((b) => b.t === "rato" && !b.some).length;
    function carregar() {
      const f = j.fila; desdeEspecial++;
      if (f.length && desdeEspecial > 10) {
        if (ratos() >= 2 && sorte() < .16) { desdeEspecial = 0; return { t: "queijo", k: "queijo" }; }
        if (j.fase >= 3 && desdeEspecial > 16 && sorte() < .1) { const l = ["laranja", "preto", "branco"].filter((k) => f.filter((b) => solto(b) && b.k === k).length >= 4); if (l.length) { desdeEspecial = 0; return { t: "cachorro", k: sorteio(l) }; } }
      }
      const tem = tiposNaFila(); if (!tem.length) return { t: "gato", k: sorteio(GATOS.slice(0, j.dados().tipos)) };
      // ajuda: muitas vezes vem um gato que já tem dupla esperando. Vai diminuindo com as fases
      const duplas = [...new Set(f.filter((b, i) => f[i + 1] && igual(b, f[i + 1])).map((b) => b.k))];
      return { t: "gato", k: sorteio(duplas.length && sorte() < Math.min(.95, Math.max(A.ajuda[1], A.ajuda[0] - (j.fase - 1) * A.ajuda[2]) + (j.chegando.length ? 0 : A.ajuda[3])) ? duplas : tem) };
    }
    // gato que não existe mais na fila não serve para nada: troca por um que serve
    function conferirMunicao() { const tem = tiposNaFila(); if (!tem.length) return; for (const q of ["agora", "proximo"]) if (j[q] && j[q].t === "gato" && !tem.includes(j[q].k)) { j[q] = { t: "gato", k: sorteio(tem) }; avisa("trocou", { q }); } }
    j.trocar = () => { if (j.estado !== "jogo" || j.fim || !j.agora || !j.proximo) return false; [j.agora, j.proximo] = [j.proximo, j.agora]; avisa("troca"); return true; };

    /* ---- mira e tiro ---- */
    function bateEm(x, y) { let m = -1, d = 40; for (let i = 0; i < j.fila.length; i++) { const b = j.fila[i]; if (b.some || b.s < ENTRA || b.s > j.fimAgora - 4) continue; const p = onde(b), e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; m = i; } } return m; }
    const fora = (x, y) => x < -30 - j.margem || x > 420 + j.margem || y < -90 || y > 850;
    // o que o tiro acertaria. A tela não mostra: só os testes e o simulador usam
    j.mirar = (ax, ay) => {
      const m = mao(ax, ay), a = Math.atan2(ay - m.y, ax - m.x), c = Math.cos(a), n = Math.sin(a); let x = m.x, y = m.y;
      for (let i = 0; i < 260; i++) { x += c * 5; y += n * 5; const b = bateEm(x, y); if (b >= 0) return { ...m, ang: a, ate: [x, y], alvo: b }; if (fora(x, y)) break; }
      return { ...m, ang: a, ate: [x, y], alvo: -1 };
    };
    j.atirar = (ax, ay) => {
      if (j.estado !== "jogo" || j.fim) return false; const m = mao(ax, ay); if (Math.hypot(ax - m.x, ay - m.y) < 26) return false;
      if (j.recarga > 0 || !j.agora) { guardado = [ax, ay]; return true; } // tocou cedo demais: vale assim que a gata pegar o próximo
      const a = Math.atan2(ay - m.y, ax - m.x); j.tiros.push({ id: ids++, tipo: j.agora.t, k: j.agora.k, x: m.x, y: m.y, ang: a, idade: 0 }); avisa("atirou", { k: j.agora.k, t: j.agora.t, lado: m.lado });
      j.agora = null; j.recarga = A.recarga; j.conta.tiros++; return true;
    };
    function errou() { j.seguidos = 0; }
    function especial(v) {
      const f = j.fila, l = v.tipo === "queijo" ? f.filter((b) => b.t === "rato" && !b.some) : f.filter((b) => solto(b) && b.k === v.k && b.s > ENTRA), vale = Math.round(l.filter((b) => !b.filho).length * A.pontosEspecial * (v.tipo === "queijo" ? 1 : fator()));
      let grupo = null, antes = -9; l.forEach((b, i) => { const p = f.indexOf(b); if (p !== antes + 1) grupo = b.id; antes = p; Object.assign(b, { some: 1e-6, vez: i % 5, nivel: 1, grupo, jeito: "corre" }); });
      somar(vale); if (v.tipo === "queijo") j.conta.ratos += l.length; else { j.conta.gatos += l.length; tirou1(l.length); }
      avisa(v.tipo, { x: v.x, y: v.y, k: v.k, q: l.length, ganho: vale, de: l.map((b) => em(b.s)) });
    }
    function bateu(v, i) {
      const f = j.fila, b = f[i]; if (v.tipo !== "gato") return especial(v);
      if (b.t === "rato") {
        errou(); const p = em(b.s), cheio = ratos() >= A.maxRatos;
        if (!cheio) { f.splice(i, 0, { id: ids++, t: "rato", k: "rato", s: b.s + D * .3, some: 0, filho: true, nova: j.tempo }); b.nova = j.tempo; j.conta.nasceram++; }
        return avisa("rato", { x: p[0], y: p[1], vx: v.x, vy: v.y, k: v.k, cheio });
      }
      if (b.t === "relogio") { errou(); const p = em(b.s); j.alarme = A.alarme; Object.assign(b, { some: 1e-6, vez: 0, nivel: 1, grupo: b.id, jeito: "toca" }); return avisa("alarme", { x: p[0], y: p[1], k: v.k }); }
      const livrou = !!b.preso; if (b.preso) { b.preso = false; b.nova = j.tempo; avisa("soltou", { s: b.s, k: b.k }); }
      const p = em(b.s), q = em(b.s + 4), frente = (v.x - p[0]) * (q[0] - p[0]) + (v.y - p[1]) * (q[1] - p[1]) > 0, o = frente ? i : i + 1, F = f[o - 1], T = f[o];
      f.splice(o, 0, { id: ids++, t: "gato", k: v.k, s: F && T ? (F.s + T.s) / 2 : T ? T.s + D * .6 : F.s - D, some: 0, nova: j.tempo, de: [v.x, v.y], tiro: true, livrou }); avisa("entrou", { k: v.k, x: v.x, y: v.y });
    }
    function passoTiros(dt) {
      if (j.recarga > 0 && (j.recarga -= dt) <= 0) { j.agora = j.proximo; j.proximo = carregar(); conferirMunicao(); avisa("pegou"); }
      if (guardado && j.recarga <= 0 && j.agora) { const g = guardado; guardado = null; j.atirar(g[0], g[1]); }
      for (const v of [...j.tiros]) {
        v.idade += dt; const n = Math.max(1, Math.ceil(A.tiro * dt / 8)); let acabou = false;
        for (let k = 0; k < n && !acabou; k++) {
          v.x += Math.cos(v.ang) * A.tiro * dt / n; v.y += Math.sin(v.ang) * A.tiro * dt / n; const i = bateEm(v.x, v.y);
          if (i >= 0) { bateu(v, i); acabou = true; } else if (fora(v.x, v.y)) { if (v.tipo !== "gato") especial(v); else errou(); avisa("fora", { k: v.k }); acabou = true; }
        }
        if (acabou) j.tiros = j.tiros.filter((x) => x !== v);
      }
    }

    /* ---- a fila ---- */
    j.velocidade = () => {
      const f = j.fila.length ? j.fila[0].s / FIM : 0, v = j.dados().vel * FIM / MAPAS[0].FIM;
      if (correndo && f < A.chega && j.chegando.length) return 900;
      correndo = false; if (j.alarme > 0) return v * (f * FIM > j.fimAgora * .9 ? 1 : A.correria);
      return (f * FIM > j.fimAgora * .86 ? v * .7 : v) + (j.chegando.length ? Math.max(0, A.perto - f) * 900 : 0);
    };
    // a caixinha vem vindo pelo caminho: quem demora fica com menos espaço
    function encolher() {
      const E = A.encolhe, u = 1 - Math.max(0, j.tempoFase - E.comeca * j.dados().n) * E.ritmo; if (u >= 1) return;
      if (j.fimAgora === FIM) avisa("encolheu"); j.fimAgora = FIM * Math.max(E.minimo, u);
    }
    const colada = (i) => Math.abs(j.fila[i].s - j.fila[i + 1].s - D) < 1.5;
    function passoFila(dt) {
      const f = j.fila, v = j.velocidade() * dt; if (j.alarme > 0) { j.alarme -= dt; if (j.alarme <= 0) avisa("dormiram"); }
      if (!f.length) { if (j.chegando.length) nascer(0); } else {
        const n = f.length, cauda = f[n - 1].s + v;
        for (let i = 0; i < n; i++) { const b = f[i], falta = cauda + (n - 1 - i) * D - b.s - v, q = Math.max(110 * dt, Math.abs(falta) * (1 - Math.exp(-12 * dt))); b.s += v + (Math.abs(falta) <= q ? falta : Math.sign(falta) * q); }
        while (j.chegando.length && f[f.length - 1].s - D > -40 - j.margem) nascer(f[f.length - 1].s - D);
      }
      for (let a = 0; a < f.length;) {
        let b = a; while (b + 1 < f.length && igual(f[a], f[b + 1]) && colada(b)) b++;
        const q = b - a + 1;
        if (q >= 3 && f[b].s > ENTRA - D) {
          let nivel = 1, tiro = false; for (const J of juntas) for (let i = a; i < b; i++) if (f[i].id === J.p && f[i + 1].id === J.q) nivel = Math.max(nivel, J.n + 1);
          for (let i = a; i <= b; i++) if (f[i].tiro) { tiro = true; f[i].tiro = false; }
          if (tiro) { j.seguidos++; j.conta.maiorEmbalo = Math.max(j.conta.maiorEmbalo, j.seguidos); }
          // os três gatos levam junto o que estiver encostado: ratos (a turma toda) e despertador. Caixa ao lado abre
          let c = a, d = b; const leva = (x) => x && !x.some && (x.t === "rato" || x.t === "relogio");
          while (leva(f[c - 1]) && colada(c - 1)) c--; while (leva(f[d + 1]) && colada(d)) d++;
          for (const x of [f[c - 1], f[d + 1]]) if (x && x.t === "caixa" && !x.some) { x.t = "gato"; x.nova = j.tempo; avisa("abriu", { s: x.s, k: x.k }); }
          const rs = []; for (let i = c; i <= d; i++) { if (i < a || i > b) { if (f[i].t === "rato") rs.push(f[i]); } Object.assign(f[i], { some: 1e-6, vez: Math.abs(i - a), nivel, grupo: f[c].id }); }
          for (let i = c; i <= d; i++) f[i].jeito = f[i].t !== "gato" || rs.length ? "corre" : "pula";
          const base = q < 6 ? A.pontos[q - 3] : A.pontos[2] + 150 * (q - 5), embalo = tiro && j.seguidos >= 3 ? Math.min(10, j.seguidos - 2) * A.embalo : 0, ganho = Math.round((base * nivel + embalo) * fator()) + rs.filter((r) => !r.filho).length * A.pontosRato;
          somar(ganho); tirou1(q); j.conta.trios++; j.conta.gatos += q; j.conta.ratos += rs.length; j.conta.maiorCadeia = Math.max(j.conta.maiorCadeia, nivel);
          avisa("sumiu", { q, nivel, ganho, embalo, seguidos: j.seguidos, ratos: rs.length, k: f[a].k, meio: em((f[a].s + f[b].s) / 2), gatos: f.slice(a, b + 1).map((x) => em(x.s)), deRatos: rs.map((x) => em(x.s)) });
          b = d;
        } else if (b < f.length) for (let i = a; i <= b; i++) if (f[i].tiro && (i + 1 >= f.length || colada(i)) && (!i || colada(i - 1))) { f[i].tiro = false; if (!f[i].livrou) errou(); } // encaixou sem formar trio
        a = b + 1;
      }
      juntas = juntas.filter((J) => { const p = f.findIndex((b) => b.id === J.p); return p >= 0 && !f[p].some && f[p + 1] && f[p + 1].id === J.q && !colada(p); });
      let tirou = false; for (const b of f) if (b.some) b.some += dt;
      for (let a = 0; a < f.length; a++) if (f[a].some) {
        let b = a; while (f[b + 1] && f[b + 1].some && f[b + 1].grupo === f[a].grupo) b++;
        if (f[b].some >= A.some) { const p = f[a - 1], q = f[b + 1], n = f[a].nivel; f.splice(a, b - a + 1); tirou = true; if (p && q && igual(p, q)) juntas.push({ p: p.id, q: q.id, n }); a--; } else a = b;
      }
      if (tirou) conferirMunicao();
      // sobrou só bola especial: os ratos vão embora e as caixas abrem, senão a fase nunca acaba
      if (!j.chegando.length && f.length && !f.some((b) => b.t === "gato" || b.some)) {
        const c = f.filter((b) => b.t === "caixa"); if (c.length) { c.forEach((b) => { b.t = "gato"; b.nova = j.tempo; avisa("abriu", { s: b.s, k: b.k }); }); conferirMunicao(); }
        else { f.forEach((b, i) => Object.assign(b, { some: 1e-6, vez: i, nivel: 1, grupo: f[0].id, jeito: "corre" })); avisa("fugiram", { de: f.filter((b) => b.t === "rato").map((b) => em(b.s)) }); }
      }
      if (f[0] && !f[0].some && f[0].s >= j.fimAgora) { j.fim = true; j.estado = "fim"; j.tiros = []; guardado = null; return avisa("caiu"); }
      if (!f.length && !j.chegando.length) {
        const sobra = Math.max(0, j.dados().n * A.referencia - j.tempoFase), bonus = A.bonusFase * j.fase + Math.round(sobra * A.segundoSalvo); somar(bonus);
        j.estado = "limpou"; j.t = 0; j.alarme = 0; guardado = null; j.tiros = []; avisa("limpou", { bonus, fase: j.fase, tempo: j.tempoFase });
      }
    }
    j.comecarFase = () => { if (j.estado !== "aviso") return; j.estado = "jogo"; j.t = 0; j.tempoFase = 0; j.tirados = 0; j.recarga = 0; correndo = true; juntas = []; montar(); const p = j.chegando.slice(0, 12).filter((b) => b.t === "gato").map((b) => b.k); j.agora = { t: "gato", k: sorteio(p) }; j.proximo = { t: "gato", k: sorteio(p) }; avisa("comecou", { fase: j.fase }); };
    j.passo = (dt) => {
      if (j.fim) return; j.t += dt;
      if (j.estado === "aviso") { if (j.t >= A.aviso) j.comecarFase(); return; }
      if (j.estado === "limpou") { if (j.t >= A.limpou) { j.estado = "aviso"; j.t = 0; j.fase++; abrirMapa(); j.agora = j.proximo = null; avisa("fase", { fase: j.fase }); } return; }
      j.tempo += dt; j.tempoFase += dt; encolher(); passoTiros(dt); passoFila(dt);
    };
    j.A = A; return j;
  }
  const api = { criar, MAPAS, em: MAPAS[0].em, mao: MAPAS[0].mao, FIM: MAPAS[0].FIM, D, RAIO, GATA: MAPAS[0].GATA, GATOS, AJUSTE, TOPO };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.PURRBALL = api;
})(typeof window !== "undefined" ? window : globalThis);
