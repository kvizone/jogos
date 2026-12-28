"use strict";
/* ============================================================
   AJUSTES (velocidade, cores e pontos ficam em motor.js, no AJUSTE)
   ============================================================ */
const CONFIG = { textos: { jogar: "Jogar", passos: [["Toque para", "pegar, toque", "para jogar"], ["Três iguais", "juntas", "somem"], ["Não deixe", "cair no", "buraco"]] } };
const COR = { cr: "#fff6e6", p: "#171614", a: "#ffb11f", z: "#0134a7", r: "#f8135b", v: "#53d37e", l: "#ff472f", c: "#8db4ff", e: "#f0e6d9", borda: "#cdbba7", aviso: "#c00540" };
const M = window.TOC, $ = (id) => document.getElementById(id), TAU = Math.PI * 2, D = M.D, RAIO = M.RAIO;
const CALMO = matchMedia("(prefers-reduced-motion: reduce)").matches, DEMO = new URLSearchParams(location.search).has("demo");
const io = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, sai = (x) => 1 - Math.pow(1 - x, 3), lim = (x) => Math.max(0, Math.min(1, x)), mistura = (a, b, u) => a + (b - a) * u;
const mola = (t, f, k) => t < 0 ? 0 : Math.sin(t * TAU * f) * Math.exp(-k * t), volta = (a) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;

/* ============================================================
   DESENHO (o mesmo da capa, do tutorial e do jogo)
   ============================================================ */
let g; // onde está desenhando
const bola = (x, y, r, k) => { if (r <= 0) return; g.fillStyle = COR[k] || k; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const elip = (x, y, a, b, k, rot = 0) => { g.fillStyle = COR[k] || k; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); g.fill(); };
const barra = (x0, x1, y, w) => { g.strokeStyle = COR.e; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); };
function olhos(x, y, s, k, fechado, pisca = 0) {
  const c = k === "z" ? "cr" : "p";
  for (const q of [-1, 1]) if (fechado) { g.strokeStyle = COR[c]; g.lineWidth = .42 * s; g.lineCap = "round"; g.beginPath(); g.moveTo(x + (q * 1.15 - .75) * s, y - .2 * s); g.quadraticCurveTo(x + q * 1.15 * s, y + .7 * s, x + (q * 1.15 + .75) * s, y - .2 * s); g.stroke(); }
  else elip(x + q * s, y, .46 * s, .82 * s * (1 - pisca * .88), c);
}
const buraco = (x, y, k = 1, perigo) => { bola(x, y, 20 * k, perigo ? "aviso" : "borda"); bola(x, y, 15.5 * k, "p"); };
const MAO = 49; // distância da bolinha até o centro da gata
// A gata de frente, com o rosto sempre em pé. solta: 0 = patas no chão, 1 = patas na direção da mira. md: até onde as patas vão
function gata(x, y, ang, { rec = 0, bol = null, feliz = 0, susto = 0, pisca = 0, ama = 0, md = MAO, solta = 0, abre = 0, rabo = 0, orelha = 0, nao = 0 } = {}, e = 1) {
  const c = Math.cos(ang), n = Math.sin(ang), px = -n, py = c;
  g.save(); g.translate(x, y); g.scale(e, e);
  const bx = -c * rec, by = -n * rec, rx = 31 * (1 + ama * .1), ry = 31 * (1 - ama * .08), q = c >= 0 ? -1 : 1;
  g.strokeStyle = g.fillStyle = COR.p; g.lineCap = g.lineJoin = "round";
  g.lineWidth = 9; g.beginPath(); g.moveTo(bx + q * 14, by + 20); g.bezierCurveTo(bx + q * 32, by + 34, bx + q * (45 + rabo * 3), by + 20 + rabo * 3, bx + q * (41 + rabo * 5), by + 3 + rabo * 2); g.stroke();
  g.beginPath(); g.ellipse(bx, by, rx, ry, 0, 0, TAU); g.fill();
  g.lineWidth = 7;
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(bx + k * rx * .79, by - ry * .46); g.lineTo(bx + k * (rx * .76 + orelha * 2), by - ry * 1.24); g.lineTo(bx + k * rx * .2, by - ry * .86); g.closePath(); g.fill(); g.stroke(); }
  const mx = c * md, my = n * md, ab = (bol ? 13.5 : 8) + abre * 6, at = bol ? 5 : 0, L = (u, v) => mistura(u, v, solta);
  if (bol) bola(mx, my, RAIO + 3, "cr");
  for (const k of [-1, 1]) {
    const l = px * k >= 0 ? 1 : -1, hx = L(bx + l * 8.5, mx - c * at + px * k * ab), hy = L(by + 30, my - n * at + py * k * ab), sx = L(bx + l * 9, bx + c * 17 + px * k * 15), sy = L(by + 18, by + n * 17 + py * k * 15);
    if (solta < .05) bola(hx, hy, 8.7, "cr");
    g.strokeStyle = COR.p; g.lineWidth = 12; g.beginPath(); g.moveTo(sx, sy); g.lineTo(hx, hy); g.stroke(); bola(hx, hy, 7, "p");
  }
  const ox = bx + c * 4.5 + nao, oy = by - 1 + n * 4;
  for (const k of [-1, 1]) { const ex = ox + k * 10.5;
    if (feliz) { g.strokeStyle = COR.cr; g.lineWidth = 3.6; g.beginPath(); g.moveTo(ex - 5.5, oy + 3); g.quadraticCurveTo(ex, oy - 7, ex + 5.5, oy + 3); g.stroke(); }
    else elip(ex, oy, 4.6 + susto * 2, 8 * (1 - pisca * .88) + susto * 1.6, "cr"); }
  if (bol) { bola(mx, my, RAIO, bol); for (const k of [-1, 1]) bola(mx - c * 2 + px * k * 14.5, my - n * 2 + py * k * 14.5, 5.6, "p"); }
  g.restore();
}
// prepara um canvas de w x h unidades da arte e devolve a escala
let U = 1;
function papel(cv, w, h) { const k = U * Math.min(3, window.devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } g = cv.getContext("2d"); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); return k; }

/* ---- início ---- */
function desenharInicio() {
  const w = innerWidth / U, X = w / 2, Y = 128, pts = []; papel($("capa"), w, 243);
  for (let t = -10 * TAU; t <= 2.32 * TAU; t += .01) { const r = 212 - 63 * t / TAU, a = -Math.PI / 2 - t; pts.push([X + r * Math.cos(a), Y + r * Math.sin(a)]); }
  // anda do fim da trilha para fora
  const S = [0]; pts.reverse(); for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const i0 = S.findIndex((s) => s >= 20); g.strokeStyle = COR.e; g.lineWidth = 55; g.lineCap = g.lineJoin = "round"; g.beginPath(); pts.slice(i0).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  buraco(pts[i0][0], pts[i0][1], 1.3);
  const ks = "rzavclrazvrclavzrcalvrzacvrlzavcrzlavc"; let n = 0, i = i0;
  for (let s = 78; s < S[S.length - 1]; s += 49, n++) { while (S[i] < s) i++; const [x, y] = pts[i]; if (x < -30 || x > w + 30 || y < -30 || y > 275) continue; const k = ks[n % ks.length]; bola(x, y, 22.5, k); if (n === 2 || n === 5 || n === 13) olhos(x, y, 6, k, n !== 2); }
  gata(X + 12, 129, .35, { bol: "a", solta: 1 }, .94);

  const cima = -Math.PI / 2, des = [
    () => { barra(20, 70, 14, 26); bola(20, 14, 11, "r"); bola(70, 14, 11, "v"); bola(45, 37, 11, "z"); gata(45, 79, cima, { solta: 1, md: 56, abre: .7, rec: -3 }, .58); },
    () => { barra(7.5, 82.5, 14, 26); for (const x of [20, 45, 70]) bola(x, 14, 11, "z"); g.fillStyle = COR.p; g.textAlign = "center"; g.font = '800 17px "Unbounded", system-ui, sans-serif'; g.fillText("+30", 45, 47); gata(45, 77, -cima, { feliz: 1 }, .6); },
    () => { barra(0, 82, 46, 28); buraco(82, 46); bola(0, 46, 11, "a"); bola(25, 46, 11, "r"); bola(50, 46, 11, "v"); },
  ];
  document.querySelectorAll("#passos canvas").forEach((cv, i) => { papel(cv, 120, 102); g.translate(15, 0); des[i](); });
}
$("passos").innerHTML = CONFIG.textos.passos.map((t) => `<li><canvas aria-hidden="true"></canvas><p>${t.join("<br>")}</p></li>`).join("");

/* ============================================================
   SOM (Web Audio, sempre ligado)
   ============================================================ */
const Som = (() => {
  let ac = null, mestre = null, mudoSolto = false;
  function garantir() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      if (!ac || ac.state === "closed") { ac = new AC(); mestre = ac.createGain(); mestre.gain.value = .5; const comp = ac.createDynamicsCompressor(); mestre.connect(comp); comp.connect(ac.destination); }
      if (ac.state !== "running") { const p = ac.resume(); if (p) p.catch(() => {}); }
      return ac;
    } catch (e) { return null; }
  }
  function tom(freq, dur, tipo, vol, fim, atraso = 0) {
    const c = garantir(); if (!c) return;
    const t = c.currentTime + atraso, o = c.createOscillator(), v = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(freq, t); if (fim) o.frequency.exponentialRampToValueAtTime(fim, t + dur);
    v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .008); v.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(v); v.connect(mestre); o.start(t); o.stop(t + dur + .02);
  }
  const penta = [0, 2, 4, 7, 9], nota = (i) => 330 * Math.pow(2, (penta[i % 5] + 12 * Math.floor(i / 5)) / 12);
  return {
    // o iPhone só libera o som dentro de um toque: toca um som mudo na primeira vez
    destravar() { const c = garantir(); if (c && !mudoSolto) { mudoSolto = true; const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } },
    botao() { tom(420, .07, "triangle", .25, 620); },
    estica() { tom(260, .1, "triangle", .16, 480); },
    pegou() { tom(520, .08, "triangle", .24, 380); },
    jogou() { tom(300, .13, "triangle", .24, 760); },
    entra() { tom(190, .06, "triangle", .24, 120); },
    nada() { tom(180, .09, "triangle", .16, 140); },
    sumiu(n, q) { for (let i = 0; i < q; i++) tom(nota(i + (n - 1) * 2), .16, "triangle", .3, 0, i * .055); if (n > 1) tom(nota(q + n * 2), .3, "sine", .24, 0, q * .055); },
    perigo() { tom(110, .12, "triangle", .3, 80); },
    engole() { tom(240, .05, "triangle", .14, 90); },
    fim() { [7, 5, 3, 0].forEach((n, i) => tom(nota(n) / 2, .28, "triangle", .3, 0, i * .14)); },
  };
})();
["touchend", "click", "pointerdown"].forEach((e) => window.addEventListener(e, () => Som.destravar(), { passive: true }));
function vibrar(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* ignora */ } }

/* ============================================================
   PARTIDA
   ============================================================ */
let tela = "inicio", j = null, relogio = 0, saindo = false, fim = false, caiu = 0, corre = 0, mira = null, efeitos = [], partida = 0, bateu = 0, engolidas = 0;
let CX = 195, CY = 398, LARG = 390, ALT = 844; // o meio da gata, em unidades da arte
const pose = { ang: Math.PI / 2, md: MAO, solta: 0, abre: 0, rec: 0, ama: 0 }; let estadoAntes = "", daqui = { ...pose }, jogouEm = -9, pegouEm = -9, felizAte = -9, naoEm = -9;
function mostrar(t) { tela = t; for (const k of ["inicio", "jogo"]) $("tela-" + k).hidden = k !== t; }
function comecar() {
  partida++; $("janela").hidden = true; j = M.criar(); j.margem = margem(); relogio = caiu = corre = bateu = engolidas = 0; fim = false; mira = null; efeitos = []; resto = 0;
  Object.assign(pose, { ang: Math.PI / 2, md: MAO, solta: 0, abre: 0, rec: 0, ama: 0 }); estadoAntes = ""; jogouEm = pegouEm = felizAte = naoEm = -9;
  if (!history.state || !history.state.partida) history.pushState({ partida: true }, ""); // para o voltar do celular também pedir certeza
  mostrar("jogo"); medir(); pintarPontos(); $("mesa").focus({ preventScroll: true });
}
const margem = () => Math.max(0, (LARG - 390) / 2);
function pintarPontos(pula) { const p = $("pontos"); p.textContent = j.pontos.toLocaleString("pt-BR"); if (pula) { p.classList.remove("sobe"); void p.offsetWidth; p.classList.add("sobe"); } }
function ouvir() {
  for (const e of j.eventos.splice(0)) {
    if (e.tipo === "estica") Som.estica();
    else if (e.tipo === "pegou") { Som.pegou(); pegouEm = relogio; vibrar(8); }
    else if (e.tipo === "jogou") { Som.jogou(); jogouEm = relogio; }
    else if (e.tipo === "entra") { Som.entra(); vibrar(8); }
    else if (e.tipo === "nada") { Som.nada(); naoEm = relogio; }
    else if (e.tipo === "sumiu") { Som.sumiu(e.nivel, e.q); vibrar(e.nivel > 1 ? [12, 20, 24] : 14); felizAte = relogio + .9; pintarPontos(true); efeitos.push({ t: relogio + .1, x: e.meio[0], y: e.meio[1], texto: "+" + e.ganho, n: e.nivel }); }
    else if (e.tipo === "caiu") { fim = true; mira = null; dedo = null; caiu = relogio; Som.fim(); vibrar([20, 40, 60]); Ranking.registrar(j.pontos); }
  }
}
function passo(dt) {
  relogio += dt;
  if (!fim) {
    for (const b of j.fila) if (b.some && !b.estourou && b.some > .16 + b.vez * .04) { b.estourou = true; const p = M.em(b.s); if (!CALMO) efeitos.push({ t: relogio, x: p[0], y: p[1], k: b.k }); }
    j.passo(dt); ouvir();
    if (!fim && j.fila[0].s > M.FIM * .87 && relogio > bateu) { bateu = relogio + .55; Som.perigo(); }
  } else { // a fila corre inteira para dentro do buraco
    corre = Math.min(1500, corre + 900 * dt); for (const b of j.fila) b.s += corre * dt;
    const n = j.fila.filter((b) => b.s > M.FIM + 10).length; if (n > engolidas) { if (n - engolidas > 1 || n % 2) Som.engole(); engolidas = n; }
    if (caiu > 0 && relogio - caiu > 2.1) { caiu = -1; mostrarFim(); }
  }
  // pose da gata
  const G = j.gata, A = M.AJUSTE; if (G.estado !== estadoAntes) { estadoAntes = G.estado; daqui = { ...pose }; }
  let quer = pose.ang, jeito = 14;
  if (G.estado === "pega") { const b = j.fila.find((x) => x.id === G.alvo), u = io(lim(G.t / A.pega)); if (b) { const p = M.em(b.s); quer = Math.atan2(p[1], p[0]); jeito = 60; pose.md = mistura(Math.min(daqui.md, 40), Math.hypot(p[0], p[1]), u); } pose.solta = Math.max(daqui.solta, u); pose.abre = .9 * u; pose.rec = -5 * u; pose.ama = 0; }
  else if (G.estado === "traz") { const u = io(lim((G.t - A.pega) / (A.traz - A.pega))); quer = G.ang; jeito = 60; pose.md = mistura(Math.hypot(G.de[0], G.de[1]), MAO, u); pose.solta = 1; pose.abre = 0; pose.rec = -5 * (1 - u); }
  else if (G.estado === "segura") { pose.md = MAO; pose.solta = 1; pose.abre = 0; const t = relogio - pegouEm - .14; pose.rec = 4 * mola(t, 2.4, 6); pose.ama = Math.max(0, mola(t, 1.4, 5)); if (mira) quer = mira.ang; }
  else if (G.estado === "prepara") { const u = sai(lim(G.t / A.prepara)); quer = G.ang; jeito = 70; pose.md = mistura(MAO, 36, u); pose.rec = 6 * u; pose.ama = 1.1 * u; }
  else { const t = relogio - jogouEm, w = sai(lim(t / .07)), v = io(lim((t - .14) / .24)); pose.md = 36 + 36 * w; pose.solta = t > .4 ? Math.max(0, pose.solta - dt * 6) : 1 - v; pose.abre = 1.1 * w * (1 - v); pose.rec = t > 1.2 ? 0 : 6 * (1 - w) - 7 * w * (1 - v) + 3 * mola(t - .4, 2.2, 5); pose.ama = t > .4 ? 0 : 1.1 * (1 - w) - .5 * w * (1 - v); if (mira) quer = mira.ang; }
  if (fim) { const F = M.em(M.FIM); quer = Math.atan2(F[1], F[0]); jeito = 9; if (!G.cor) { pose.solta = Math.max(0, pose.solta - dt * 6); pose.rec = pose.ama = 0; } }
  pose.ang = volta(pose.ang + volta(quer - pose.ang) * (1 - Math.exp(-jeito * dt)));
}
const FIMXY = M.em(M.FIM);
function desenharJogo() {
  papel($("mesa"), LARG, ALT); g.translate(CX, CY);
  // trilho
  g.strokeStyle = COR.e; g.lineWidth = 34; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(LARG, -153); for (const p of M.P) g.lineTo(p[0], p[1]); g.stroke();
  const frente = j.fila[0].s, perigo = frente > M.FIM * .87; buraco(FIMXY[0], FIMXY[1], perigo && !CALMO ? 1 + .06 * Math.sin(relogio * TAU * (fim ? 5 : 1.8)) : 1, perigo);
  const G = j.gata, alvo = mira && !fim && G.estado === "vazia" ? j.quemPega(mira.ang) : -1;
  j.fila.forEach((b, i) => {
    let e = 1; if (b.s > M.FIM) e = 1 - (b.s - M.FIM) / 22; if (b.some) { const u = lim((b.some - b.vez * .04) / .24); e = u < .35 ? 1 + .28 * sai(u / .35) : 1.28 * (1 - Math.pow((u - .35) / .65, 3)); }
    if (e <= 0) return; if (i === alvo) e *= 1.16;
    const [x, y] = M.em(b.s); if (x > LARG) return; bola(x, y, RAIO * e, b.k);
    if (b.some || i === alvo || b.id % 9 === 1) olhos(x, y, 4.4 * e, b.k, !!b.some, Math.abs((relogio + b.id * 1.7) % 4 - .08) < .08 ? 1 : 0);
  });
  // onde a bolinha vai entrar
  if (mira && !fim && G.estado === "segura") { const o = j.ondeEntra(mira.ang); if (o) { const f = j.fila[o.i - 1], t = j.fila[o.i], p = M.em(f && t ? (f.s + t.s) / 2 : t ? t.s + D * .75 : o.s); bola(p[0], p[1], 9.5, "cr"); bola(p[0], p[1], 6.5, G.cor); } }
  const bate = (relogio + 1) % 3.7, feliz = relogio < felizAte && !fim, susto = fim ? sai(lim((relogio - Math.abs(caiu)) / .25)) * (caiu ? 1 : 0) : 0;
  gata(0, 0, pose.ang, { ...pose, bol: G.cor, feliz, susto: fim ? Math.max(susto, caiu < 0 ? 1 : 0) : 0, pisca: !fim && bate < .16 ? 1 - Math.abs(bate - .08) / .08 : 0, rabo: Math.sin(relogio * TAU / 3.3), orelha: fim ? 2 : .8 * mola((relogio % 5.3) - 2, 4, 5), nao: 5 * mola(relogio - naoEm, 5, 7) });
  if (j.voo) { const v = j.voo, u = lim(v.t / M.AJUSTE.voa), x0 = Math.cos(v.ang) * 54, y0 = Math.sin(v.ang) * 54; elip(mistura(x0, v.para[0], u), mistura(y0, v.para[1], u), RAIO * 1.28, RAIO / 1.28, v.k, v.ang); }
  efeitos = efeitos.filter((e) => relogio - e.t < (e.texto ? .9 : .45));
  for (const e of efeitos) { const t = relogio - e.t; if (t < 0) continue;
    if (e.texto) { const s = (e.n > 1 ? 25 : 18) * (.4 + .6 * sai(lim(t / .15))) * (1 - Math.pow(lim((t - .65) / .25), 2)), d = 1 - 34 / Math.hypot(e.x, e.y); if (s < 1) continue; g.font = `800 ${s}px "Unbounded", system-ui, sans-serif`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 6; g.strokeStyle = COR.cr; const y = e.y * d + 6 - 7 * sai(lim(t)); g.strokeText(e.texto, e.x * d, y); g.fillStyle = COR.p; g.fillText(e.texto, e.x * d, y); }
    else { const u = t / .45; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + .4, d = 10 + 22 * sai(u); bola(e.x + d * Math.cos(a), e.y + d * Math.sin(a), 4 * (1 - u), e.k); } } }
}
function mostrarFim() { $("total").textContent = j.pontos.toLocaleString("pt-BR"); $("janela").hidden = false; $("btn-denovo").focus({ preventScroll: true }); Ranking.mostrar(); }

/* ============================================================
   TOQUE E TECLADO
   Encostou: mostra o que vai acontecer. Arrastou: muda a mira. Soltou: a gata age
   ============================================================ */
const mesa = $("mesa"); let dedo = null;
function mirar(e) { const x = e.clientX / U - CX, y = e.clientY / U - CY; mira = Math.hypot(x, y) < 20 ? null : { ang: Math.atan2(y, x) }; }
mesa.addEventListener("pointerdown", (e) => { if (dedo !== null || fim || saindo || !j || e.button > 0) return; e.preventDefault(); mesa.focus({ preventScroll: true }); dedo = e.pointerId; try { mesa.setPointerCapture(e.pointerId); } catch (x) { /* ignora */ } mirar(e); });
mesa.addEventListener("pointermove", (e) => { if (fim || saindo) return; if (dedo === e.pointerId || dedo === null && e.pointerType === "mouse") mirar(e); });
mesa.addEventListener("pointerup", (e) => { if (dedo !== e.pointerId) return; dedo = null; if (fim || saindo) return; mirar(e); if (mira) { j.tocar(mira.ang); ouvir(); } if (e.pointerType !== "mouse") mira = null; });
mesa.addEventListener("pointercancel", (e) => { if (dedo === e.pointerId) { dedo = null; mira = null; } });
mesa.addEventListener("pointerleave", (e) => { if (dedo === null && e.pointerType === "mouse") mira = null; });
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && tela === "jogo" && !fim) { e.preventDefault(); perguntar(!saindo); return; }
  if (tela !== "jogo" || fim || saindo || e.target.closest("button, input")) return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); mira = { ang: volta((mira ? mira.ang : pose.ang) + (e.key === "ArrowLeft" ? -.12 : .12)) }; }
  else if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); if (!mira) mira = { ang: pose.ang }; j.tocar(mira.ang); ouvir(); }
});

let antes = 0, resto = 0;
function quadro(t) {
  const dt = Math.min(50, t - (antes || t)) / 1000; antes = t;
  if (tela === "jogo" && j) { if (!saindo) { resto += dt; while (resto >= 1 / 120) { resto -= 1 / 120; passo(1 / 120); } } desenharJogo(); }
  requestAnimationFrame(quadro);
}
function medir() {
  const w = innerWidth, h = innerHeight; U = Math.min(w / 390, h / (w > 500 ? 740 : 640));
  document.documentElement.style.setProperty("--u", U + "px"); document.body.classList.toggle("baixo", h / U < 760);
  LARG = w / U; ALT = h / U; CX = LARG / 2; CY = Math.max(240, Math.min(398, (64 + ALT - 50) / 2)); if (j) j.margem = margem();
}

/* ============================================================
   RANKING DO MÊS (../ranking.js): vale a melhor partida
   ============================================================ */
const Ranking = window.PRISMO_RANKING.criar({ id: "toc-da-gata", login: true, exemplo: [["BIA", 9320], ["TOMAS", 6870], ["NINA", 4940], ["LEO", 3100], ["RAFA", 1710]], som: () => Som.botao() });

/* ============================================================
   BOTÕES
   ============================================================ */
$("btn-jogar").addEventListener("click", () => Ranking.jogar(() => comecar()));
$("btn-denovo").addEventListener("click", () => { Som.botao(); comecar(); });
document.querySelectorAll("[data-voltar]").forEach((b) => {
  if (b.id !== "btn-sair") b.innerHTML = '<svg viewBox="0 0 16 26" aria-hidden="true"><path d="M13 3L3 13l10 10" fill="none" stroke="#171614" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  b.addEventListener("click", () => { Som.botao(); if (tela === "jogo" && !fim) perguntar(true); else sair(); });
});
// sair no meio da partida pede certeza, e o jogo fica parado enquanto isso. A partida não fica guardada
function perguntar(sim) {
  if (saindo === sim) return; saindo = sim; dedo = null; mira = null;
  $("certeza").hidden = !sim; $("palco").inert = sim; $(sim ? "btn-ficar" : "mesa").focus({ preventScroll: true });
}
$("btn-ficar").addEventListener("click", () => { Som.botao(); perguntar(false); });
$("btn-certeza").addEventListener("click", () => { Som.botao(); sair(); });
// desfaz antes o passo criado em comecar(), para não sobrar um "voltar" a mais no aplicativo
let indo = false;
function sair() {
  if (indo) return; if (!history.state || !history.state.partida) { window.EASY_PRISMY.sair(); return; }
  indo = true; history.back(); setTimeout(() => window.EASY_PRISMY.sair(), 400);
}
window.addEventListener("popstate", () => { // botão ou gesto de voltar do celular
  if (tela !== "jogo") return;
  if (indo || fim) { window.EASY_PRISMY.sair(); return; }
  history.pushState({ partida: true }, ""); perguntar(!saindo);
});
window.addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); }); // o navegador guardou a página: abre do zero
window.addEventListener("resize", () => { if (document.activeElement && document.activeElement.matches("input")) return; medir(); desenharInicio(); }); // o teclado aberto não encolhe a tela
document.addEventListener("contextmenu", (e) => { if (!e.target.closest("input")) e.preventDefault(); });

medir(); desenharInicio(); requestAnimationFrame(quadro);
if (document.fonts && document.fonts.load) document.fonts.load('800 17px "Unbounded"').then(desenharInicio).catch(() => {});
