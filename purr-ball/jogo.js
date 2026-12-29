"use strict";
/* Purr Ball: telas, desenho da partida, som e toque.
   As regras, a dificuldade e os pontos ficam em motor.js, no AJUSTE. Os desenhos ficam em arte.js. */
const TEXTOS = {
  fase1: "Junte três gatos iguais",
  novo: { // cada fase apresenta uma novidade
    rato: ["Rato", "Não atire nele! Junte três gatos ao lado para espantar"], siames: ["Siamês", "Chegou mais um gato"], novelo: ["Novelo", "Acerte o gato enrolado para soltar"], tricolor: ["Tricolor", "Chegou mais um gato"],
    caixa: ["Caixa", "Junte três gatos ao lado para abrir"], pelado: ["Pelado", "Chegou o último gato"], relogio: ["Despertador", "Não atire nele! Ele acorda todo mundo"],
  },
  depois: "Mais rápido!",
  cota: "Termine a fase! Agora o trio vale menos",
  dica: { queijo: "Queijo! Atrai todos os ratos", cachorro: { laranja: "Caramelo! Leva todos os laranjas", preto: "Cachorro preto! Leva todos os pretos", branco: "Cachorro branco! Leva todos os brancos" } },
};
const M = window.PURRBALL, A = window.Arte, $ = (id) => document.getElementById(id), TAU = Math.PI * 2, R = M.RAIO, G0 = M.GATA;
const CALMO = matchMedia("(prefers-reduced-motion: reduce)").matches, BUSCA = new URLSearchParams(location.search), DEMO = BUSCA.has("demo");
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, sai = (x) => 1 - Math.pow(1 - lim(x), 3), quica = (x) => { x = lim(x); return 1 + 2.6 * Math.pow(x - 1, 3) + 1.6 * Math.pow(x - 1, 2); };

/* ============================================================
   IMAGENS PRONTAS (cada gato é desenhado uma vez só e depois copiado, para o jogo ficar leve)
   ============================================================ */
let U = 1, DPR = 1, LARG = 390, ALT = 760, OX = 0, OY = 0, g;
const LETRAS = {}, FEITAS = new Map(), NUM = "+0123456789X", NUML = [37.2, 56.1, 32.2, 51, 51, 52.8, 49, 52, 46.1, 54.3, 52, 53.8];
const imagens = Promise.all(["titulo", "fim", "miau", "triiim", "auau", "x2", "limpou", "numeros"].map((n) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = "img/" + n + ".webp"; LETRAS[n] = i; })));
function carimbo(chave, r, lado, desenho) { // desenho(r) é feito em volta de (0, 0). lado: metade do papel, em raios
  let s = FEITAS.get(chave); if (s) return s;
  const cv = document.createElement("canvas"), m = r * lado, k = U * DPR; cv.width = cv.height = Math.ceil(m * 2 * k); const x = cv.getContext("2d"); x.scale(k, k); x.translate(m, m); A.em(x); desenho(r); A.em(g); s = { cv, m }; FEITAS.set(chave, s); return s;
}
function por(s, x, y, e = 1, rot = 0, alfa = 1, vira = 1) { if (e <= 0 || alfa <= 0) return; g.save(); g.globalAlpha = alfa; g.translate(x, y); if (rot) g.rotate(rot); g.scale(e * vira, e); g.drawImage(s.cv, -s.m, -s.m, s.m * 2, s.m * 2); g.restore(); }
const PECA = {
  gato: (k, m) => carimbo("g" + k + m, R, 1.4, (r) => A.bolinha(k, 0, 0, r, m)), novelo: (k) => carimbo("n" + k, R, 1.5, (r) => A.novelo(k, 0, 0, r)),
  rato: () => carimbo("rato", R, 1.5, (r) => A.rato(0, 0, r)), caixa: () => carimbo("caixa", R, 1.4, (r) => A.surpresa(0, 0, r * .96)), relogio: () => carimbo("relogio", R, 1.5, (r) => A.relogio(0, 0, r * .98)),
  voa: (k, m) => carimbo("v" + k + m, 24, 3.2, (r) => A.voa(k, 0, 0, r, -Math.PI / 2, m)), pend: (k) => carimbo("p" + k, 21, 2.9, (r) => A.pend(k, 0, 0, r, "n")), rosto: (k) => carimbo("r" + k, 23, 1.6, (r) => A.gt(k, 0, 0, r, "n")),
  queijo: (r) => carimbo("q" + r, r, 1.4, (x) => A.queijo(0, 0, x)), cao: (k, r) => carimbo("c" + k + r, r, 1.6, (x) => A.cao(k, 0, 0, x)), caoCorre: (k) => carimbo("cc" + k, 23, 2.2, (r) => A.caoCorre(k, 0, 0, r)),
  corre: (k, m) => carimbo("co" + k + m, 18, 2.2, (r) => A.gatoCorre(k, 0, 0, r, 1, m)), ratoCorre: (m) => carimbo("rc" + m, 17, 2.6, (r) => A.ratoCorre(0, 0, r, 1, m)),
};
function letreiro(n, x, y, w, e = 1, alfa = 1) { const i = LETRAS[n]; if (!i || !i.width || e <= 0) return; const h = w * i.height / i.width; g.save(); g.globalAlpha = alfa; g.translate(x, y); g.scale(e, e); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); }
function numero(t, x, y, tam, e = 1, alfa = 1) { const i = LETRAS.numeros; if (!i.width || e <= 0) return; const l = [...t].map((q) => NUM.indexOf(q)), w = l.reduce((s, q) => s + NUML[q], 0); g.save(); g.globalAlpha = alfa; g.translate(x, y); g.rotate(-.06); g.scale(e * tam / 60, e * tam / 60); for (const f of [0, 1]) { let p = -w / 2; for (const q of l) { g.drawImage(i, q * 90, f * 100, 90, 100, p + NUML[q] / 2 - 45, -50, 90, 100); p += NUML[q]; } } g.restore(); }
function papel(cv, w, h, u = U) { const k = u * DPR, W = Math.round(w * k), H = Math.round(h * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } g = cv.getContext("2d"); g.setTransform(k, 0, 0, k, 0, 0); A.em(g); return k; }

/* ============================================================
   SOM (sempre ligado). Miados e latido: gravações CC0 na pasta som. O resto é feito aqui
   ============================================================ */
const Som = (() => {
  let ac = null, mestre = null, solto = false, ultimo = null; const buf = {}, bruto = {};
  const nomes = ["miau1", "miau2", "miau3", "miau4", "miau5", "miau6", "miau7", "au"]; // um miado para cada gato, na ordem do GATOS
  for (const n of nomes) bruto[n] = fetch("som/" + n + ".mp3").then((r) => r.arrayBuffer()).catch(() => null);
  function garantir() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      if (!ac || ac.state === "closed") { ac = new AC(); mestre = ac.createGain(); mestre.gain.value = .55; const c = ac.createDynamicsCompressor(); mestre.connect(c); c.connect(ac.destination); for (const n of nomes) bruto[n].then((b) => b && ac.decodeAudioData(b.slice(0), (x) => { buf[n] = x; }, () => {})); }
      if (ac.state !== "running") { const p = ac.resume(); if (p) p.catch(() => {}); } return ac;
    } catch (e) { return null; }
  }
  function tom(f, dur, tipo, vol, ate, atraso = 0) {
    const c = garantir(); if (!c) return; const t = c.currentTime + atraso, o = c.createOscillator(), v = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .008); v.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(v); v.connect(mestre); o.start(t); o.stop(t + dur + .02);
  }
  function gravado(n, vol, ritmo, atraso = 0, corta) {
    const c = garantir(); if (!c || !buf[n]) return; const t = c.currentTime + atraso, s = c.createBufferSource(), v = c.createGain(); s.buffer = buf[n]; s.playbackRate.value = ritmo; v.gain.value = vol; s.connect(v); v.connect(mestre); s.start(t);
    if (corta) { if (ultimo) try { ultimo.v.gain.setTargetAtTime(0, t, .03); ultimo.s.stop(t + .15); } catch (e) { /* já acabou */ } ultimo = { s, v }; }
  }
  const penta = [0, 2, 4, 7, 9], nota = (i) => 330 * Math.pow(2, (penta[i % 5] + 12 * Math.floor(i / 5)) / 12);
  return {
    destravar() { const c = garantir(); if (c && !solto) { solto = true; const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } },
    botao() { tom(420, .07, "triangle", .25, 620); }, troca() { tom(500, .06, "triangle", .2, 700); tom(700, .06, "triangle", .2, 500, .06); },
    miau(k) { gravado("miau" + (M.GATOS.indexOf(k) + 1), .8, 1.3 + Math.random() * .16, 0, true); }, // mais agudo: voz de filhote
    joga() { tom(280, .12, "triangle", .2, 720); }, entra() { tom(190, .07, "triangle", .26, 120); },
    sumiu(n, q) { for (let i = 0; i < Math.min(q, 6); i++) tom(nota(i + (n - 1) * 2), .16, "triangle", .32, 0, i * .055); if (n > 1) tom(nota(q + n * 2), .3, "sine", .26, 0, q * .055); },
    rato(q = 1) { for (let i = 0; i < Math.min(q, 4); i++) { tom(1500, .07, "sine", .22, 2500, i * .09); tom(2300, .06, "sine", .18, 1700, i * .09 + .07); } },
    solta() { tom(300, .1, "sine", .25, 900); }, abre() { tom(160, .08, "square", .1, 90); tom(520, .12, "triangle", .25, 1040, .07); },
    au() { gravado("au", 1, 1.05); gravado("au", 1, 1, .24); }, queijo() { [0, 2, 4].forEach((i) => tom(nota(i + 3), .12, "sine", .24, 0, i * .05)); },
    alarme() { for (let i = 0; i < 12; i++) tom(i % 2 ? 1560 : 1240, .06, "square", .1, 0, i * .075); }, perigo() { tom(110, .12, "triangle", .34, 80); }, engole() { tom(240, .05, "triangle", .16, 90); },
    ronrona() { const c = garantir(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), v = c.createGain(), f = c.createBiquadFilter(); o.type = "sawtooth"; o.frequency.value = 52; l.frequency.value = 24; lg.gain.value = .16; f.type = "lowpass"; f.frequency.value = 420; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.2, t + .15); v.gain.linearRampToValueAtTime(0, t + 1.3); l.connect(lg); lg.connect(v.gain); o.connect(f); f.connect(v); v.connect(mestre); o.start(t); l.start(t); o.stop(t + 1.35); l.stop(t + 1.35); [0, 2, 4, 5].forEach((i, n) => tom(nota(i + 2), .2, "triangle", .28, 0, n * .09)); },
    fim() { [7, 5, 3, 0].forEach((n, i) => tom(nota(n) / 2, .28, "triangle", .32, 0, i * .14)); },
  };
})();
["touchend", "click", "pointerdown"].forEach((e) => window.addEventListener(e, () => Som.destravar(), { passive: true }));
function vibrar(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* ignora */ } }

/* ============================================================
   CAPA E FIM DE JOGO
   ============================================================ */
const SAPECA = { olh: 0, mk: 1, mw: 1.35, den: 1, mo: .55, le: -24, ld: 3, bd: 14, be: -6, pr: .85 }, RI = { ri: 1, olh: 0, mk: 1, mw: 1.35, den: 1, mo: .8, hr: -7, oe: 8, od: 8 }, SUSTO = { olh: 0, le: -34, ld: -34, pr: .5, mk: -.6, mw: .9, mo: .4, den: 0, oe: -6, od: -6 };
const gCapa = new Gata(), gFim = new Gata(), gJogo = new Gata();
gCapa.estado({ ...SAPECA, dx: 386, dy: 146, db: -.45, df: 1, ex: 14, ey: 250, eb: -.5, ef: 1, px: -12, py: -6, hr: -6, oe: -4, od: 14 });
gFim.estado({ olh: 0, le: -26, ld: -26, pr: .6, be: -10, bd: -10, mk: .9, mw: 1.5, mo: .18, den: 0, px: -16, py: -8, hr: -8, fx: -6, oe: 18, od: 18, dx: 262, dy: 505, df: 0 });
for (const x of [gCapa, gFim]) for (let i = 0; i < 90; i++) x.passo(1 / 30);
function desenharCapa(t) {
  papel($("capa"), 344, 397, U); g.translate(-23, -23); A.raios(19, 19, 352, 405, 195, 290, A.VD, A.VD2); const s = CALMO ? 0 : 1;
  [[50, 178, 8], [340, 176, 8], [330, 70, 6]].forEach(([x, y, r], i) => A.estrela(x, y, r * (1 + s * .16 * Math.sin(t * 2.2 + i * 2))));
  const o = s * Math.sin(t * 1.6), b = gCapa.humor; b.ey = 250 + o * 9; b.dy = 146 - o * 7;
  A.gata(gCapa, 195, 470, .47, () => { A.caixa(195, 392, 196, 70); A.pend("tricolor", 304, 322 - o * 3, 28); });
  const e = (i) => 1 + s * .018 * Math.sin(t * 2 + i * 1.3); // respiram
  [["cinza", 58, 396, 36, 0], ["laranja", 336, 397, 36, .08], ["siames", 128, 413, 35, -.05], ["pelado", 196, 416, 34, 0], ["preto", 265, 413, 35, .05]].forEach(([k, x, y, r, a], i) => A.bolinha(k, x, y - 13, r * e(i), "dorme", a));
  const v = s * Math.abs(Math.sin(t * 1.6)); A.voa("laranja", 78, 240 - v * 12, 25, -2.2 + s * .1 * Math.sin(t * 1.6)); letreiro("titulo", 197, 116, 190, 1);
}
function desenharFim(t) {
  papel($("capa-fim"), 344, 244, U); g.translate(-23, -23); A.raios(19, 19, 352, 260, 195, 200, A.VM, "#ff6248"); const s = CALMO ? 0 : 1; g.save(); g.translate(195, 267); g.scale(.82, .82); g.translate(-195, -346);
  const mesa = () => { g.fillStyle = A.AZ; g.fillRect(-100, 306, 600, 120); g.fillStyle = A.K; g.fillRect(-100, 304, 600, 5); };
  A.gata(gFim, 100, 368, .4, null, 306); mesa(); const m = Math.floor(t * 1.2) % 3;
  A.vet(262, 262, 1.32, () => { A.gt("siames", -17, -12, 20, m === 0 ? "miau" : "n"); A.gt("pelado", 18, -10, 20, "feliz"); A.gt("cinza", -17, 18, 21, "n"); A.gt("laranja", 19, 19, 21, m === 1 ? "miau" : "n"); });
  A.bolinha("tricolor", 166, 320, 25 * (1 + s * .02 * Math.sin(t * 2))); g.restore(); letreiro("fim", 195, 62, 262);
}

/* ============================================================
   PARTIDA
   ============================================================ */
let tela = "inicio", j = null, relogio = 0, saindo = false, caiu = 0, corre = 0, engolidas = 0, bateu = 0, mira = { x: 230, y: 158 }, mostraMira = false, dedo = null, efeitos = [], tiros = 0, humor = null, humorAte = 0, jogou = -9, pegou = -9, resto = 0, dicaAte = 0, vistas = new Set(), fundo = null;
function mostrar(t) { tela = t; $("tela-inicio").hidden = t !== "inicio"; $("tela-jogo").hidden = t !== "jogo"; }
const margem = () => Math.max(0, OX);
function comecar() {
  if (indo) { setTimeout(comecar, 60); return; } // ainda está desfazendo o passo da partida anterior
  $("janela").hidden = true; j = M.criar({ fase: DEMO ? lim(Math.floor(+BUSCA.get("fase") || 1), 1, 40) : 1 }); j.margem = margem(); relogio = caiu = corre = engolidas = bateu = resto = tiros = 0; efeitos = []; humor = null; dedo = null; mostraMira = false; mira = { x: 230, y: 158 }; jogou = pegou = dicaAte = -9; vistas.clear();
  if (!history.state || !history.state.partida) history.pushState({ partida: true }, ""); // para o voltar do celular também pedir certeza
  mostrar("jogo"); medir(); pintarPontos(); avisarFase(); gJogo.p = { ...Gata.BASE, ...SAPECA }; $("mesa").focus({ preventScroll: true });
}
function pintarPontos(pula) { const p = $("pontos"); p.textContent = j.pontos.toLocaleString("pt-BR"); if (pula) { p.classList.remove("sobe"); void p.offsetWidth; p.classList.add("sobe"); } }
function avisarFase() {
  const f = j.fase, novo = f <= j.A.fases.length ? j.A.fases[f - 1].novo : null, [nome, texto] = novo ? TEXTOS.novo[novo] : ["", f === 1 ? TEXTOS.fase1 : TEXTOS.depois];
  $("fase").textContent = f; $("aviso-fase").textContent = "Fase " + f; $("aviso-nome-novo").textContent = nome; $("aviso-nome-novo").hidden = !nome; $("aviso-texto").textContent = texto;
  papel($("aviso-arte"), 110, 110); g.clearRect(0, 0, 110, 110); g.translate(55, 57);
  if (novo === "rato") A.rato(0, 0, 46); else if (novo === "novelo") A.novelo("laranja", -3, 0, 44); else if (novo === "caixa") A.surpresa(0, 2, 46); else if (novo === "relogio") A.relogio(0, 0, 47); else if (novo) A.bolinha(novo, 0, 0, 48);
  else if (f === 1) { A.bolinha("cinza", -26, 20, 24); A.bolinha("cinza", 26, 20, 24); A.bolinha("cinza", 0, -21, 24); } else A.bolinha(M.GATOS[f % 7], 0, 0, 48, "susto");
  const v = $("aviso"); v.hidden = true; void v.offsetWidth; v.hidden = false;
}
function sentir(h, seg) { humor = h; humorAte = relogio + seg; }
const efeito = (dur, f, atraso = 0) => efeitos.push({ t: relogio + atraso, dur, f });
const poeira = (x, y, cor = A.CR) => { if (!CALMO) efeito(.45, (u) => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + .4, d = 12 + 24 * sai(u); A.estrela(x + d * Math.cos(a), y + d * Math.sin(a), 7 * (1 - u), cor); } }); };
const pulo = (s, x, y, i, n) => { const vx = (i - (n - 1) / 2) * 46 + (158 - x) * .5; efeito(.95, (u, t) => por(s, x + vx * t, y - 120 * t + 300 * t * t, .82 * Math.min(1, .5 + u * 4), (i - (n - 1) / 2) * .25, u > .75 ? (1 - u) * 4 : 1), i * .05); };
const fuga = (s, x, y, i, lado, vel = 330) => efeito(1.5, (u, t) => por(s, x + lado * vel * Math.max(0, t - .12), mix(y, y + (y < 300 ? 46 : -20), sai(t * 3)) - 9 * Math.abs(Math.sin(t * 17 + i)), Math.min(1, .5 + t * 5), 0, 1, lado), i * .06);
function ouvir() {
  for (const e of j.eventos.splice(0)) switch (e.tipo) {
    case "comecou": $("aviso").hidden = true; break;
    case "atirou": jogou = relogio; vibrar(8); if (e.t === "gato") { Som.miau(e.k); Som.joga(); if (tiros++ % 4 === 0) { const l = e.lado; efeito(.7, (u) => letreiro("miau", G0.x - l * 46, 306, 100, quica(u * 5), u > .7 ? (1 - u) / .3 : 1)); } } else { Som.joga(); $("dica").hidden = true; dicaAte = -9; } break;
    case "pegou": pegou = relogio; if (j.agora && j.agora.t !== "gato") { const d = TEXTOS.dica[j.agora.t]; mostrarDica(typeof d === "string" ? d : d[j.agora.k]); } break;
    case "cota": mostrarDica(TEXTOS.cota); break;
    case "troca": Som.troca(); pegou = relogio; vibrar(6); break;
    case "entrou": Som.entra(); break;
    case "soltou": { Som.solta(); const p = M.em(e.s); poeira(p[0], p[1], A.RO); break; }
    case "abriu": { Som.abre(); const p = M.em(e.s); poeira(p[0], p[1], "#d9964f"); break; }
    case "sumiu": {
      Som.sumiu(e.nivel, e.q); vibrar(e.nivel > 1 ? [12, 20, 24] : 14); sentir(RI, .9); pintarPontos(true); const lado = e.meio[0] < 195 ? 1 : -1;
      if (e.ratos) { Som.rato(e.ratos); e.deRatos.forEach((p, i) => fuga(PECA.ratoCorre("n"), p[0], p[1], i, lado, 380)); e.gatos.forEach((p, i) => fuga(PECA.corre(e.k, "feliz"), p[0] - lado * 20, p[1], i + 2, lado, 330)); } else e.gatos.forEach((p, i) => pulo(PECA.voa(e.k, "feliz"), p[0], p[1], i, e.gatos.length));
      const x = lim(e.meio[0], 118, 222), y = lim(e.meio[1] + (e.meio[1] < 300 ? 66 : -10), 232, 660); efeito(1, (u) => { const a = u > .72 ? (1 - u) / .28 : 1, s = quica(u * 5); numero("+" + e.ganho, x, y - 14 * u, e.nivel > 1 ? 36 : 29, s, a); if (e.nivel > 1) numero("X" + e.nivel, x + 6, y - 40 - 14 * u, 26, s, a); }, .08); break;
    }
    case "rato": { sentir(SUSTO, .8); vibrar([10, 30, 10]); Som.rato(e.cheio ? 1 : 2); poeira(e.x, e.y, A.AM); const s = PECA.pend(e.k), dx = (158 - e.x) * .8; efeito(.9, (u, t) => por(s, e.vx + dx * t, e.vy + 40 * t + 420 * t * t, 1, t * 5, u > .7 ? (1 - u) / .3 : 1)); if (!e.cheio) efeito(.8, (u) => letreiro("x2", lim(e.x, 110, 220), lim(e.y + (e.y < 300 ? 58 : 0), 230, 640), 62, quica(u * 5), u > .7 ? (1 - u) / .3 : 1)); break; }
    case "alarme": sentir({ ...SUSTO, ex: 18, ey: 250, eb: -.5, dx: 342, dy: 250, db: -.5 }, 1.3); Som.alarme(); vibrar([40, 40, 40, 40, 40]); efeito(1.2, (u, t) => letreiro("triiim", 162, 262 + (CALMO ? 0 : 2.5 * Math.sin(t * 60)), 158, quica(u * 6), u > .8 ? (1 - u) / .2 : 1)); { const s = PECA.pend(e.k); efeito(.8, (u, t) => por(s, mix(e.x, 158, t * .6), e.y + 30 + 420 * t * t, 1, t * 5, 1 - u)); } break;
    case "queijo": case "cachorro": {
      sentir(RI, 1.1); pintarPontos(true); if (e.tipo === "queijo") { Som.queijo(); Som.rato(e.q); efeito(1.3, (u) => por(PECA.queijo(26), 162, 256, quica(u * 4), .1 * Math.sin(u * 20), u > .8 ? (1 - u) / .2 : 1)); e.de.forEach((p, i) => { const s = PECA.ratoCorre("feliz"), v = p[0] < 162 ? 1 : -1; efeito(1, (u, t) => por(s, mix(p[0], 162 - v * 40, sai(u * 1.2)), mix(p[1], 256 + (i % 3 - 1) * 26, sai(u * 1.2)) - 6 * Math.abs(Math.sin(t * 17 + i)), 1, 0, u > .8 ? (1 - u) / .2 : 1, v), i * .04); }); }
      else { Som.au(); efeito(1.5, (u, t) => por(PECA.caoCorre(e.k), -60 + 420 * t, 282 - 10 * Math.abs(Math.sin(t * 14)), 1.15)); efeito(1, (u) => letreiro("auau", 160, 222, 126, quica(u * 5), u > .75 ? (1 - u) / .25 : 1)); e.de.forEach((p, i) => fuga(PECA.corre(e.k, "susto"), p[0], p[1], i % 5, 1, 420)); }
      if (e.ganho) efeito(1, (u) => numero("+" + e.ganho, 160, 336 - 14 * u, 27, quica(u * 5), u > .72 ? (1 - u) / .28 : 1), .25); break;
    }
    case "fugiram": Som.rato(e.de.length); e.de.forEach((p, i) => fuga(PECA.ratoCorre("n"), p[0], p[1], i, 1, 380)); break;
    case "limpou": sentir(RI, 1.6); Som.ronrona(); vibrar([16, 30, 16, 30, 30]); pintarPontos(true); mostraMira = false; $("dica").hidden = true; efeito(1.5, (u) => { const a = u > .85 ? (1 - u) / .15 : 1; letreiro("limpou", 162, 246, 200, quica(u * 6), a); if (e.bonus) numero("+" + e.bonus, 162, 296, 28, quica(u * 6 - .8), a); }); break;
    case "fase": avisarFase(); break;
    case "caiu": caiu = relogio; dedo = null; mostraMira = false; $("dica").hidden = true; Som.fim(); vibrar([20, 40, 60]); Ranking.registrar(j.pontos); break;
  }
}
function mostrarDica(t) { $("dica").textContent = t; $("dica").hidden = false; dicaAte = relogio + 2.6; }
function passo(dt) {
  relogio += dt; j.passo(dt); ouvir(); if (dicaAte > 0 && relogio > dicaAte) { dicaAte = -9; $("dica").hidden = true; }
  if (!j.fim) { if (j.fila[0] && j.estado === "jogo" && j.fila[0].s > M.FIM * .86 && relogio > bateu) { bateu = relogio + .6; Som.perigo(); } }
  else { // a fila corre inteira para dentro da caixinha
    corre = Math.min(2200, corre + 1300 * dt); for (const b of j.fila) b.s += corre * dt; const n = j.fila.filter((b) => b.s > M.FIM + 10).length; if (n > engolidas) { if (n - engolidas > 1 || n % 2) Som.engole(); engolidas = n; }
    if (caiu > 0 && relogio - caiu > 2) { caiu = -1; mostrarFim(); }
  }
  // pose da gata: a pata do lado da mira segura o filhote
  const m = M.mao(mira.x, mira.y), lx = (m.px - G0.x) / G0.k + 180, ly = (m.py - G0.y) / G0.k + 560, f = Math.max(0, 1 - (relogio - jogou) / .16) * 34, a = Math.atan2(mira.y - m.y, mira.x - m.x), h = { ...SAPECA, ...(j.fim ? SUSTO : humor && relogio < humorAte ? humor : null) }, frente = j.fila[0] ? j.fila[0].s / M.FIM : 0;
  if (frente > .86 && !j.fim && relogio > humorAte) Object.assign(h, { mk: -.5, mo: .25, den: 0, ld: -20, le: -28, bd: -8, be: -8 });
  if (h.ex === undefined) { const D = { dx: 268, dy: 505, df: 1, ex: 92, ey: 505, ef: 1 }; if (m.lado > 0) { D.dx = lx + Math.cos(a) * f; D.dy = ly + Math.sin(a) * f; D.db = -.4; } else { D.ex = lx + Math.cos(a) * f; D.ey = ly + Math.sin(a) * f; D.eb = -.4; } Object.assign(h, D); }
  h.px = lim((mira.x - G0.x) / 160, -1, 1) * 12; h.py = lim((mira.y - 400) / 260, -1, 1) * 11; if (!h.hr) h.hr = lim((mira.x - G0.x) / 160, -1, 1) * 6; gJogo.estado(h); gJogo.passo(dt);
}
function pintarFundo() {
  fundo = document.createElement("canvas"); const antes = g; papel(fundo, LARG, ALT); A.raios(0, 0, LARG, ALT, OX + 158, OY + 420, A.VD, A.VD2); g.translate(OX, OY);
  g.strokeStyle = A.TR; g.lineWidth = 57; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(-OX - 60, M.P[0][1]); for (const p of M.P) g.lineTo(p[0], p[1]); g.stroke(); g = antes;
}
function peca(b, i) {
  if (b.some) return; let e = 1, [x, y] = M.em(b.s); if (b.s > M.FIM) e = 1 - (b.s - M.FIM) / 26; if (e <= 0 || x < -OX - 40) return;
  const n = b.nova === undefined ? 9 : j.tempo - b.nova; if (n < .35) e *= 1 + .3 * Math.sin(lim(n / .35) * Math.PI) * (1 - n / .35); if (b.de && n < .1) { x = mix(b.de[0], x, n / .1); y = mix(b.de[1], y, n / .1); }
  const bal = CALMO ? 0 : .07 * Math.sin(b.s / 34 + b.id), v = j.alarme > 0 ? (CALMO ? 0 : .12 * Math.sin(relogio * 40 + b.id)) : bal; let s;
  if (b.t === "rato") s = PECA.rato(); else if (b.t === "relogio") s = PECA.relogio(); else if (b.t === "caixa") s = PECA.caixa(); else if (b.preso) s = PECA.novelo(b.k);
  else { const perto = b.s > M.FIM * .86; s = PECA.gato(b.k, j.alarme > 0 || j.fim || perto && i < 2 ? "susto" : n < .5 || perto ? "n" : "dorme"); }
  por(s, x, y, e, v);
}
function municao(q, x, y, e, alto) { if (!q) return; if (q.t === "queijo") por(PECA.queijo(20), x, y + 6, e, -.1); else if (q.t === "cachorro") por(PECA.cao(q.k, 20), x, y, e); else por(alto ? PECA.rosto(q.k) : PECA.pend(q.k), x, y, e); }
function desenharJogo() {
  const cv = $("mesa"); papel(cv, LARG, ALT); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(fundo, 0, 0); const k = U * DPR; g.setTransform(k, 0, 0, k, OX * k, OY * k);
  const f0 = j.fila[0] ? j.fila[0].s / M.FIM : 0, perigo = j.estado !== "limpou" && f0 > .86; A.vet(285 + (perigo && !CALMO ? 1.6 * Math.sin(relogio * 38) : 0), 601, .76 * (perigo && !CALMO ? 1 + .03 * Math.sin(relogio * 9) : 1));
  const jogando = j.estado === "jogo", o = jogando && mostraMira && j.agora ? j.mirar(mira.x, mira.y) : null;
  if (o) { const c = Math.cos(o.ang), n = Math.sin(o.ang), x0 = o.x + c * 26, y0 = o.y + n * 26, x1 = o.ate[0] - c * 4, y1 = o.ate[1] - n * 4; if (Math.hypot(x1 - o.x, y1 - o.y) > 40) { g.fillStyle = A.CR; g.globalAlpha = .92; g.beginPath(); g.moveTo(x0 - n * 4, y0 + c * 4); g.lineTo(x1 - n * 1.5, y1 + c * 1.5); g.lineTo(x1 + n * 1.5, y1 - c * 1.5); g.lineTo(x0 + n * 4, y0 - c * 4); g.fill(); g.globalAlpha = 1; } }
  for (let i = j.fila.length - 1; i >= 0; i--) peca(j.fila[i], i);
  if (o && o.alvo >= 0) { g.strokeStyle = A.CR; g.lineWidth = 3.5; const p = M.em(j.fila[o.alvo].s); g.beginPath(); g.arc(p[0], p[1], R + 3.5, 0, TAU); g.stroke(); }
  const m = M.mao(mira.x, mira.y);
  A.gata(gJogo, G0.x, G0.y, G0.k, () => { A.caixa(158, 489, 136, 54); if (jogando && j.agora) municao(j.agora, m.x, m.y, quica((relogio - pegou) * 6 + .2)); }, 523);
  // a caixinha do próximo
  if (jogando && j.proximo) { g.save(); g.beginPath(); g.rect(100, 555, 120, 72); g.clip(); municao(j.proximo, 158, 614 + 30 * (1 - sai((relogio - pegou) * 5 + .1)), 1, true); g.restore(); } A.caixa(158, 627, 64, 34, 1, 6);
  g.fillStyle = A.K; g.font = '800 12px "Unbounded", system-ui, sans-serif'; g.textAlign = "center"; g.fillText("Próximo", 158, 682);
  for (const v of j.tiros) { if (v.tipo === "queijo") por(PECA.queijo(20), v.x, v.y, 1, v.idade * 14); else if (v.tipo === "cachorro") por(PECA.cao(v.k, 20), v.x, v.y, 1.05, Math.sin(v.idade * 30) * .2); else por(PECA.voa(v.k, "miau"), v.x, v.y, 1, v.ang + Math.PI / 2); }
  efeitos = efeitos.filter((e) => relogio - e.t < e.dur); for (const e of efeitos) { const t = relogio - e.t; if (t >= 0) e.f(t / e.dur, t); }
}
function mostrarFim() { $("total").textContent = j.pontos.toLocaleString("pt-BR"); $("janela").hidden = false; $("palco").inert = true; $("btn-denovo").focus({ preventScroll: true }); zera(); Ranking.mostrar(); }

/* ============================================================
   TOQUE, MOUSE E TECLADO
   Encostou: mostra a mira. Arrastou: muda. Soltou: atira. Na caixinha de baixo (ou na gata): troca de gato
   ============================================================ */
const mesa = $("mesa"), ponto = (e) => ({ x: e.clientX / U - OX, y: e.clientY / U - OY }), naTroca = (p) => p.x > 92 && p.x < 224 && p.y > 562 && p.y < 696 || Math.abs(p.x - 158) < 52 && p.y > 440 && p.y < 545;
let trocando = false;
mesa.addEventListener("pointerdown", (e) => {
  if (dedo !== null || !j || j.fim || saindo || e.button > 0) return; e.preventDefault(); mesa.focus({ preventScroll: true });
  if (j.estado === "aviso") { if (j.t > .35) { j.comecarFase(); ouvir(); } return; }
  dedo = e.pointerId; try { mesa.setPointerCapture(e.pointerId); } catch (x) { /* ignora */ } const p = ponto(e); trocando = naTroca(p); if (!trocando) { mira = p; mostraMira = true; }
});
mesa.addEventListener("pointermove", (e) => { if (!j || j.fim || saindo) return; const p = ponto(e); if (dedo === e.pointerId) { if (trocando && !naTroca(p)) trocando = false; if (!trocando) { mira = p; mostraMira = !naTroca(p); } } else if (dedo === null && e.pointerType === "mouse") { mostraMira = !naTroca(p); if (mostraMira) mira = p; } });
mesa.addEventListener("pointerup", (e) => { if (dedo !== e.pointerId) return; dedo = null; if (!j || j.fim || saindo) return; const p = ponto(e); if (e.pointerType !== "mouse") mostraMira = false; if (naTroca(p)) { if (trocando) j.trocar(); } else { mira = p; j.atirar(p.x, p.y); } ouvir(); });
mesa.addEventListener("pointercancel", (e) => { if (dedo === e.pointerId) { dedo = null; mostraMira = false; } });
mesa.addEventListener("pointerleave", (e) => { if (dedo === null && e.pointerType === "mouse") mostraMira = false; });
window.addEventListener("keydown", (e) => {
  if (tela !== "jogo" || !j || j.fim) return; if (e.key === "Escape") { e.preventDefault(); perguntar(!saindo); return; } if (saindo || e.target.closest("button, input")) return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); const a = Math.atan2(mira.y - 430, mira.x - 158) + (e.key === "ArrowLeft" ? -.07 : .07); mira = { x: 158 + 400 * Math.cos(a), y: 430 + 400 * Math.sin(a) }; mostraMira = true; }
  else if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); if (j.estado === "aviso") j.comecarFase(); else j.atirar(mira.x, mira.y); ouvir(); } else if (/^t$/i.test(e.key) && !e.repeat) { j.trocar(); ouvir(); }
});

let antes = 0;
function quadro(t) {
  const dt = Math.min(50, t - (antes || t)) / 1000; antes = t;
  if (!$("janela").hidden) { gFim.passo(dt); desenharFim(t / 1000); } else if (tela === "inicio") { gCapa.passo(dt); desenharCapa(t / 1000); }
  else if (j) { if (!saindo) { resto += dt; while (resto >= 1 / 120) { resto -= 1 / 120; passo(1 / 120); } } desenharJogo(); }
  requestAnimationFrame(quadro);
}
const regua = document.createElement("div"); regua.style.cssText = "position:fixed;top:0;height:env(safe-area-inset-top);visibility:hidden"; document.body.append(regua);
function medir() {
  const w = innerWidth, h = innerHeight, topo = regua.offsetHeight, u = Math.min(w / 390, (h - topo) / 760), d = Math.min(3, window.devicePixelRatio || 1); if (u !== U || d !== DPR) FEITAS.clear(); U = u; DPR = d;
  document.documentElement.style.setProperty("--u", U + "px"); LARG = w / U; ALT = h / U; OX = (LARG - 390) / 2; OY = topo / U + Math.max(0, ALT - topo / U - 760) * .45; $("tela-jogo").style.setProperty("--topo", OY * U + "px"); pintarFundo(); if (j) j.margem = margem();
}

/* ============================================================
   RANKING DO MÊS (../ranking.js): vale a melhor partida. O nome é o apelido da conta PRISMO
   ============================================================ */
const Ranking = window.PRISMO_RANKING.criar({ id: "purr-ball", login: true, quantos: 10, exemplo: [["JUJU", 38920], ["BETO", 31760], ["TAINA", 27110], ["NANDO", 22450], ["LIA", 18900], ["CACO", 15320], ["DUDA", 11880], ["RAFA", 9210], ["MEL", 6700], ["ZECA", 3150], ["BIA", 900]], som: () => Som.botao() });
{ const ol = $("ranking"), copiar = () => { for (const id of ["rank-inicio", "rank-fim"]) { const c = $(id); c.innerHTML = ol.innerHTML; const b = c.querySelector("button"); if (b) b.onclick = () => ol.querySelector("button").click(); } }; new MutationObserver(copiar).observe(ol, { childList: true }); }
function zera() { const h = new Date(Date.now() - 10800000), f = Date.UTC(h.getUTCFullYear(), h.getUTCMonth() + 1, 1) - h.getTime(), d = Math.floor(f / 864e5), t = "Zera em " + (d ? d + "d " : "") + Math.floor(f % 864e5 / 36e5) + "h"; document.querySelectorAll("[data-zera]").forEach((e) => { e.textContent = t; }); }

/* ============================================================
   BOTÕES E SAÍDA
   ============================================================ */
$("btn-jogar").addEventListener("click", () => Ranking.jogar(() => { $("palco").inert = false; comecar(); }));
$("btn-denovo").addEventListener("click", () => { Som.botao(); $("palco").inert = false; comecar(); });
$("btn-inicio").addEventListener("click", () => { Som.botao(); inicio(); });
$("sair").addEventListener("click", () => { Som.botao(); if (!j.fim) perguntar(true); });
// sair no meio da partida pede certeza, e o jogo fica parado enquanto isso. A partida não fica guardada
function perguntar(sim) { if (saindo === sim) return; saindo = sim; dedo = null; mostraMira = false; $("certeza").hidden = !sim; $("palco").inert = sim; $(sim ? "btn-ficar" : "mesa").focus({ preventScroll: true }); }
$("btn-ficar").addEventListener("click", () => { Som.botao(); perguntar(false); });
$("btn-certeza").addEventListener("click", () => { Som.botao(); inicio(); });
// volta para a tela inicial. Desfaz antes o passo criado em comecar(), para não sobrar um "voltar" a mais no aplicativo
let indo = false;
function inicio(veioDoVoltar) {
  saindo = false; j = null; $("certeza").hidden = $("janela").hidden = true; $("aviso").hidden = $("dica").hidden = true; $("palco").inert = false; mostrar("inicio"); zera(); Ranking.mostrar();
  if (!veioDoVoltar && history.state && history.state.partida) { indo = true; history.back(); }
}
window.addEventListener("popstate", () => { // botão ou gesto de voltar do celular
  if (indo) { indo = false; return; } if (tela !== "jogo") return; if (!j || j.fim) { inicio(true); return; } history.pushState({ partida: true }, ""); perguntar(!saindo);
});
window.addEventListener("resize", () => { if (document.activeElement && document.activeElement.matches("input")) return; medir(); }); // o teclado aberto não encolhe a tela
document.addEventListener("contextmenu", (e) => { if (!e.target.closest("input")) e.preventDefault(); });

g = $("capa").getContext("2d"); medir(); zera(); Ranking.mostrar(); imagens.then(() => requestAnimationFrame(quadro));
if (document.fonts && document.fonts.load) document.fonts.load('800 12px "Unbounded"').catch(() => {});
if (DEMO) window.PURR = { get j() { return j; }, set mira(p) { mira = p; mostraMira = true; } }; // para os testes
