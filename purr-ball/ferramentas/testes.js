// Testes das regras: node purr-ball/ferramentas/testes.js
const M = require("../motor.js"), { semente, partida, JOGADORES } = require("./simular.js"), D = M.D, PASSO = 1 / 120;
let ok = 0, ruim = 0; const t = (nome, c, d = "") => { if (c) ok++; else { ruim++; console.log("FALHOU:", nome, d); } };
const L = { l: "laranja", c: "cinza", p: "preto", b: "branco", s: "siames", t: "tricolor", n: "pelado" };
// fila escolhida, da frente para trás: letra = gato, R = rato, D = despertador, maiúscula com ponto = na caixa (.l), * = no novelo (*l)
function mesa(txt, s0 = 1500, fase = 1) {
  const j = M.criar({ sorte: semente(5), fase, ajuste: { fases: M.AJUSTE.fases.map((f) => ({ ...f, vel: 1 })), perto: 0, chega: 0 } }); j.comecarFase(); j.eventos.length = 0; j.chegando = []; j.fila.length = 0;
  const l = []; for (let i = 0; i < txt.length; i++) { const c = txt[i]; if (c === "R") l.push({ t: "rato", k: "rato" }); else if (c === "D") l.push({ t: "relogio", k: "relogio" }); else if (c === ".") l.push({ t: "caixa", k: L[txt[++i]] }); else if (c === "*") l.push({ t: "gato", k: L[txt[++i]], preso: true }); else l.push({ t: "gato", k: L[c] }); }
  l.forEach((b, i) => j.fila.push({ id: 9000 + i, s: s0 - i * D, some: 0, ...b })); return j;
}
const roda = (j, seg) => { const ev = []; for (let i = 0; i < seg / PASSO && j.estado === "jogo"; i++) { j.passo(PASSO); ev.push(...j.eventos.splice(0)); } return ev; };
const letra = (b) => (b.t === "rato" ? "R" : b.t === "relogio" ? "D" : (b.t === "caixa" ? "." : b.preso ? "*" : "") + Object.keys(L).find((k) => L[k] === b.k)), ver = (j) => j.fila.map(letra).join("");
const colada = (j) => j.fila.every((b, i) => !i || Math.abs(j.fila[i - 1].s - b.s - D) < 1), tipo = (ev, x) => ev.filter((e) => e.tipo === x);
// põe um tiro encostando no lado de trás do gato i
function joga(txt, k, i, seg = 1.6, op = {}) {
  const j = op.j || mesa(txt, op.s0, op.fase), b = j.fila[i], p = M.em(b.s - (op.frente ? -14 : 14)), q = M.em(b.s); j.tiros.push({ id: 1, tipo: op.tipo || "gato", k: L[k] || k, x: p[0], y: p[1], ang: Math.atan2(q[1] - p[1], q[0] - p[0]), idade: 0 });
  const ev = roda(j, seg); return { j, ev };
}
const Z = "lcpblcpblcpb"; // rabo de fila sem trios

{ const { j, ev } = joga("bcllp" + Z, "l", 3); t("3 iguais valem 100", j.pontos === 100, j.pontos); t("somem os três", ver(j).startsWith("bcplcp"), ver(j)); t("um trio só", tipo(ev, "sumiu").length === 1); t("fila fecha", colada(j)); }
{ const { j } = joga("bclllp" + Z, "l", 3, 1.6); t("trio que já nasce junto + tiro", j.pontos >= 100); }
{ const { j } = joga("bcllp" + Z, "c", 3); t("cor errada só entra na fila", j.pontos === 0 && ver(j).startsWith("bcllcp"), ver(j)); t("sem sobreposição", colada(j)); t("erro zera os seguidos", j.seguidos === 0); }
{ const { j } = joga("llcp" + Z, "l", 0, 1.6, { frente: true }); t("entra na ponta da frente", j.pontos === 100 && ver(j).startsWith("cpl"), ver(j)); }
for (const [n, v] of [[4, 200], [5, 350], [6, 500], [7, 650]]) { const j = mesa("bc" + "l".repeat(n) + "p" + Z); roda(j, .9); t(n + " iguais valem " + v, j.pontos === v, j.pontos); }
{ const { j, ev } = joga("bccllcp" + Z, "l", 4, 3); const s = tipo(ev, "sumiu"); t("sequência: o segundo trio vale o dobro", s.length === 2 && s[1].nivel === 2 && j.pontos === 100 + 200, JSON.stringify(s.map((e) => [e.q, e.nivel, e.ganho]))); }
{ const { j, ev } = joga("bppccllcppb" + Z.slice(1), "l", 6, 4); const s = tipo(ev, "sumiu"); t("sequência de três: 100 + 200 + 4 iguais em triplo", s.length === 3 && j.pontos === 100 + 200 + 600, JSON.stringify(s.map((e) => [e.q, e.nivel, e.ganho]))); }
/* ratos */
{ const { j, ev } = joga("bcRp" + Z, "l", 2); t("tiro no rato: vira dois", ver(j).startsWith("bcRRp"), ver(j)); t("o gato atirado não entra", !ver(j).slice(0, 5).includes("l"), ver(j)); t("não pontua", j.pontos === 0); t("avisa", tipo(ev, "rato").length === 1); roda(j, .5); t("fila abre espaço", colada(j)); }
{ const j = mesa("bcRp" + Z); for (let i = 0; i < 12; i++) joga("", "l", 2, .6, { j }); t("no máximo 6 ratos", j.fila.filter((b) => b.t === "rato").length === 6, ver(j)); }
{ const { j, ev } = joga("bcRllRRp" + Z, "l", 4); t("trio leva todos os ratos encostados", ver(j).startsWith("bcp"), ver(j)); t("100 + 50 por rato", j.pontos === 250, j.pontos); t("conta os ratos", j.conta.ratos === 3 && tipo(ev, "sumiu")[0].ratos === 3); }
{ const j = mesa("bcRllp" + Z); joga("", "p", 2, .6, { j }); joga("", "p", 2, .6, { j }); t("três ratos", ver(j).startsWith("bcRRR"), ver(j)); joga("", "l", 6, 1.6, { j }); t("rato criado com tiro não dá ponto", j.pontos === 150, j.pontos + " " + ver(j)); }
{ const { j } = joga("bRcllp" + Z, "l", 4); t("rato longe do trio fica", ver(j).startsWith("bRcp"), ver(j)); }
{ const { j, ev } = joga("bRcRpR" + Z, "queijo", 4, 2, { tipo: "queijo" }); t("queijo tira todos os ratos", !ver(j).includes("R"), ver(j)); t("20 por rato", j.pontos === 60, j.pontos); t("avisa o queijo", tipo(ev, "queijo")[0].q === 3); t("fecha depois do queijo", colada(j)); }
/* cachorro */
{ const { j } = joga("blclplcb*lb.lc" + "pbcpbc", "l", 2, 2, { tipo: "cachorro" }); t("cachorro leva os da cor dele", ver(j).startsWith("bcpcb*lb.lc"), ver(j)); t("20 por gato", j.pontos === 60, j.pontos); }
{ const { j } = joga("bcclcp" + Z, "l", 2, 3, { tipo: "cachorro" }); t("trio formado depois do cachorro vale como sequência", j.pontos >= 80 + 200, j.pontos); }
/* caminhos: um por fase */
{ const j = M.criar(), vistos = []; for (let f = 1; f <= 11; f++) { const k = M.criar({ fase: f }); vistos.push(k.mapa.nome); } t("dez caminhos diferentes e depois recomeça", new Set(vistos.slice(0, 10)).size === 10 && vistos[10] === vistos[0]);
  j.comecarFase(); j.fila.length = 0; j.chegando = []; const a = j.mapa; for (let i = 0; i < 240 && j.fase === 1; i++) j.passo(1 / 60); t("passou de fase, mudou o caminho", j.fase === 2 && j.mapa !== a, j.fase);
  for (const m of M.MAPAS) { let perto = 1e9, dentro = true, gata = 1e9; for (let s = 0; s < m.FIM; s += 8) { const p = m.em(s); if (s > 80 && (p[0] < 30 || p[0] > 360 || p[1] < 88 || p[1] > 732)) dentro = false; gata = Math.min(gata, Math.hypot(p[0] - m.GATA.x, p[1] - 440)); for (let q = s + 130; q < m.FIM; q += 8) { const o = m.em(q); perto = Math.min(perto, Math.hypot(p[0] - o[0], p[1] - o[1])); } }
    t("caminho " + m.nome + " cabe na tela, sem encostar nele mesmo nem na gata", dentro && perto >= 2 * M.RAIO + 8 && gata > 85, [dentro, perto, gata].map(String).join(" ")); } }
/* novelo, caixa e despertador */
{ const j = mesa("bcl*llp" + Z); roda(j, .8); t("preso não forma trio", j.pontos === 0); joga("", "c", 3, 1.2, { j }); t("tiro de outra cor solta o preso", ver(j).startsWith("bcllclp"), ver(j)); }
{ const { j } = joga("bcl*lp" + Z, "l", 3); t("tiro da mesma cor solta e já completa", j.pontos === 100 && ver(j).startsWith("bcp"), ver(j)); }
{ const { j, ev } = joga("bc.pllp" + Z, "l", 4); t("trio ao lado abre a caixa", tipo(ev, "abriu").length === 1 && ver(j).startsWith("bcpp"), ver(j)); }
{ const j = mesa("bc.llp" + Z.slice(1)); roda(j, .8); t("caixa fechada não conta no trio", j.pontos === 0); }
{ const { j, ev } = joga("bcDp" + Z, "l", 2, .5); t("despertador toca", tipo(ev, "alarme").length === 1 && j.alarme > 0); const v = j.velocidade(); roda(j, 3); t("fila corre e depois acalma", v > j.velocidade() * 3 && j.alarme <= 0, v); t("despertador some", !ver(j).includes("D")); }
{ const { j, ev } = joga("bcDllp" + Z, "l", 4); t("trio ao lado desliga o despertador", !tipo(ev, "alarme").length && !ver(j).includes("D") && j.pontos === 100, ver(j) + j.pontos); }
/* embalo */
{ const j = mesa("bcllpbccplbbcp" + Z, 1900); joga("", "l", 3, 1.6, { j }); const p1 = j.pontos; const i2 = ver(j).indexOf("cc"); joga("", "c", i2 + 1, 1.6, { j }); const p2 = j.pontos; const i3 = ver(j).indexOf("bb"); joga("", "b", i3 + 1, 1.6, { j }); t("3 acertos seguidos: +20", p1 === 100 && p2 === 200 && j.pontos === 320 && j.seguidos === 3, [p1, p2, j.pontos, ver(j)].join(" ")); }
/* cota da fase: enrolar não compensa */
{ const n = M.AJUSTE.fases[0].n, j = mesa("bcllp" + Z); j.tirados = 2.5 * n - 3; joga("", "l", 3, 1.6, { j }); t("dentro da cota vale 100", j.pontos === 100, j.pontos); const k = mesa("bcllp" + Z); k.tirados = 2.5 * n; joga("", "l", 3, 1.6, { j: k }); t("depois da cota vale 10", k.pontos === 10, k.pontos); }
{ const { j, ev } = (() => { const j = mesa("bcRllp" + Z); j.tirados = 2.5 * M.AJUSTE.fases[0].n - 1; return joga("", "l", 4, 1.6, { j }); })(); t("avisa uma vez quando a cota acaba", tipo(ev, "cota").length === 1 && j.pontos === 150, j.pontos); }
{ const j = mesa("bRll*cp" + Z); j.seguidos = 4; joga("", "p", 4, .8, { j }); t("soltar do novelo não zera os seguidos", j.seguidos === 4, j.seguidos); }
/* fim de fase e derrota */
{ const j = mesa("ll", 1500); j.tempoFase = 5; const { ev } = joga("", "l", 1, 3, { j }); const l = tipo(ev, "limpou"); t("fila vazia termina a fase", l.length === 1 && j.estado === "limpou"); const e = M.AJUSTE.fases[0].n * M.AJUSTE.referencia; t("bônus pelo tempo que sobrou", l[0].bonus === M.AJUSTE.bonusFase + Math.round((e - l[0].tempo) * M.AJUSTE.segundoSalvo) && j.pontos === 100 + l[0].bonus, JSON.stringify(l)); for (let i = 0; i < 200; i++) j.passo(PASSO); t("passa para a fase 2", j.fase === 2 && j.estado === "aviso"); for (let i = 0; i < 400; i++) j.passo(PASSO); t("a fase começa sozinha", j.estado === "jogo" && j.agora && j.proximo); }
{ const j = mesa("RDR", 1500); const ev = roda(j, 3); t("só sobrou bola especial: a fase acaba", tipo(ev, "fugiram").length === 1 && j.estado === "limpou"); }
{ const j = mesa("R.l.cR", 1500); roda(j, 1); t("só sobrou caixa: elas abrem", ver(j) === "RlcR", ver(j)); }
{ const j = mesa("lcp" + Z, M.FIM - 1); const ev = roda(j, 3); t("chegar na caixinha termina o jogo", j.fim && tipo(ev, "caiu").length === 1); const p = j.pontos; j.passo(1); t("depois do fim nada muda", j.pontos === p && !j.atirar(10, 10) && !j.trocar()); }
/* a caixinha vem vindo */
{ const j = mesa("lcp" + Z, 900), F = j.fimAgora, E = M.AJUSTE.encolhe, c = E.comeca * M.AJUSTE.fases[0].n; roda(j, 1); t("no começo o caminho está inteiro", j.fimAgora === F); j.tempoFase = c + 20; const ev = roda(j, 1); t("quem demora fica com menos caminho", j.fimAgora < F * .91 && j.fimAgora > F * .85, j.fimAgora / F); t("avisa uma vez", tipo(ev, "encolheu").length === 1); j.tempoFase = 9999; roda(j, .1); t("perde quando a caixinha chega na fila", j.fim); }
{ const j = mesa("ll", 700); j.tempoFase = 60; joga("", "l", 1, 3, { j }); for (let i = 0; i < 200; i++) j.passo(PASSO); t("a fase nova começa com o caminho inteiro", j.fase === 2 && j.fimAgora === j.mapa.FIM); }
/* mira, troca e recarga */
{ const j = mesa("lcpb" + Z + Z + Z, 2300); const a = j.agora, b = j.proximo; t("troca", j.trocar() && j.agora === b && j.proximo === a); t("atira", j.atirar(158, 100)); t("segundo toque espera", j.atirar(158, 100) && j.tiros.length === 1); const ev = roda(j, .6); t("e sai sozinho", tipo(ev, "atirou").length === 1 + 0 || tipo(ev, "atirou").length === 2); t("munição existe na fila", [j.agora, j.proximo].every((x) => !x || x.t !== "gato" || j.fila.some((c) => c.k === x.k))); }
{ let perto = 0, n = 0; const j = mesa(Z.repeat(4), M.FIM * .9); for (let g = 0; g < 360; g += 5) { const a = g * Math.PI / 180, x = 158 + 500 * Math.cos(a), y = 440 + 500 * Math.sin(a), o = j.mirar(x, y); if (o.alvo < 0) continue; n++; const k = mesa(Z.repeat(4), M.FIM * .9), id = k.fila[o.alvo].id; k.atirar(x, y); const ev = roda(k, .5); const e = tipo(ev, "entrou")[0]; if (e && Math.hypot(e.x - o.ate[0], e.y - o.ate[1]) < 26) perto++; } t("o tiro vai onde a mira mostra", n > 40 && perto === n, perto + "/" + n); }
/* dificuldade sobe sempre */
{ const j = M.criar(), d = []; for (let f = 1; f <= 30; f++) d.push(j.dados(f)); t("cada fase é mais rápida e mais longa", d.every((x, i) => !i || x.vel > d[i - 1].vel && x.n > d[i - 1].n)); t("tipos de gato nunca diminuem", d.every((x, i) => !i || x.tipos >= d[i - 1].tipos)); t("uma novidade por fase", new Set(M.AJUSTE.fases.slice(1).map((x) => x.novo)).size === 7);
  let salto = true; for (let i = 1; i < 30; i++) if (d[i].vel / d[i - 1].vel > 1.5) salto = false; t("sem salto grande de velocidade", salto); }
for (let f = 1; f <= 14; f++) for (let s = 1; s <= 25; s++) { const j = M.criar({ fase: f, sorte: semente(s * 31 + f) }); j.comecarFase(); const l = j.chegando, d = j.dados(f), g = l.filter((b) => b.t === "gato" || b.t === "caixa"); let trio = false; for (let i = 2; i < g.length; i++) if (g[i].k === g[i - 1].k && g[i].k === g[i - 2].k) trio = true;
  t("fase " + f + " montada certo", g.length === d.n && !trio && l.filter((b) => b.t === "rato").length === (d.rato || 0) && l.filter((b) => b.t === "relogio").length === (d.relogio || 0) && g.every((b) => M.GATOS.indexOf(b.k) < d.tipos) && (!M.GATOS.includes(d.novo) || g.slice(0, 12).some((b) => b.k === d.novo)), l.map(letra).join("")); }
/* partidas inteiras com toques ao acaso: nada pode quebrar */
for (let s = 1; s <= 250; s++) {
  const r = semente(s), j = M.criar({ sorte: r, fase: 1 + s % 11 }); let soma = 0, n = 0; j.margem = s % 3 ? 0 : 400;
  while (!j.fim && j.tempo < 900) {
    if (r() < .04) j.atirar(r() * 390, r() * 760); if (r() < .01) j.trocar(); j.passo(r() < .02 ? .05 : PASSO); n++;
    for (const e of j.eventos.splice(0)) soma += (e.ganho || 0) + (e.bonus || 0);
    const f = j.fila; let bom = Number.isInteger(j.pontos) && j.pontos === soma && new Set(f.map((b) => b.id)).size === f.length && j.fila.filter((b) => b.t === "rato").length <= 12;
    for (let i = 0; i < f.length; i++) if (!Number.isFinite(f[i].s) || i && f[i].s > f[i - 1].s + 1) bom = false;
    if (!bom) { t("partida ao acaso " + s, false, JSON.stringify([j.pontos, soma, j.fase])); break; }
  }
  t("partida ao acaso termina " + s, j.fim, j.tempo);
}
{ const a = partida("bom", 7).j, b = partida("bom", 7).j; t("mesma sorte, mesma partida", a.pontos === b.pontos); const l = Object.keys(JOGADORES).map((k) => { let s = 0; for (let i = 1; i <= 8; i++) s += partida(k, i).j.pontos; return s / 8; }); t("quem joga melhor pontua mais", l.every((x, i) => !i || x > l[i - 1]), l.join(" ")); t("cabe no banco (até 99.999)", l.every((x) => x < 99999)); }
{ const j = mesa("bcllp" + Z); j.pontos = 99950; joga("", "l", 3, 1.6, { j }); t("nunca passa de 99.999", j.pontos === 99999); }
console.log(`${ok} testes certos, ${ruim} com problema.`); process.exit(ruim ? 1 : 0);
