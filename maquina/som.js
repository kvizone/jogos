// Sons da máquina, feitos na hora com Web Audio (sem arquivos para baixar).
// Tudo passa por tocar(): se o navegador não deixar tocar, não faz nada.

let ctx = null, saida = null, eco = null, motor = null;
let ligado = true;   // sempre com som

function abrir() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  // compressor no fim: deixa tudo mais alto no alto-falante do celular sem estourar
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.15;
  saida = ctx.createGain(); saida.gain.value = 1.1;
  saida.connect(comp); comp.connect(ctx.destination);
  // um ecozinho curto de "sala de fliperama"
  eco = ctx.createConvolver(); eco.buffer = salinha(); const molhado = ctx.createGain(); molhado.gain.value = 0.18;
  eco.connect(molhado); molhado.connect(comp);
  window.__som = { ctx, saida, comp };
  return ctx;
}
function salinha() {
  const n = Math.floor(ctx.sampleRate * 0.45), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
  return b;
}
// O navegador só libera o som depois de um toque. No iPhone, além de criar o contexto no toque,
// é preciso tocar alguma coisa (mesmo silenciosa) nesse mesmo toque.
let liberado = false;
function destravar() {
  const c = abrir(); if (!c) return;
  if (c.state !== 'running') c.resume().catch(() => {});
  if (!liberado) {
    liberado = true;
    const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0);
  }
}
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(ev, destravar, { passive: true, capture: true });

// toca mesmo se o contexto ainda estiver acordando: o som entra assim que ele liberar
function pronto() { return ligado && abrir() && ctx.state !== 'closed'; }

function env(g, t, vol, ataque, dur) {
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function nota(freq, ini, dur, { tipo = 'sine', vol = 0.3, ate = null, ataque = 0.008, molhado = 0 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + ini;
  o.type = tipo; o.frequency.setValueAtTime(freq, t);
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  env(g, t, vol, ataque, dur);
  o.connect(g); g.connect(saida); if (molhado) g.connect(eco);
  o.start(t); o.stop(t + dur + 0.05);
}
function ruido(ini, dur, { vol = 0.25, tipo = 'lowpass', freq = 1800, q = 0.7, ate = null } = {}) {
  const n = Math.max(1, Math.floor(ctx.sampleRate * dur)), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + ini;
  s.buffer = buf; f.type = tipo; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (ate) f.frequency.exponentialRampToValueAtTime(ate, t + dur);
  env(g, t, vol, 0.004, dur);
  s.connect(f); f.connect(g); g.connect(saida); s.start(t); s.stop(t + dur + 0.02);
}
// metal batendo: parciais desafinadas entre si, como um sino curto
function metal(ini, base, dur, vol) {
  for (const [m, v] of [[1, 1], [2.76, 0.6], [5.4, 0.35], [8.93, 0.2]]) nota(base * m, ini, dur * (1.2 - v * 0.4), { tipo: 'sine', vol: vol * v, ataque: 0.002, molhado: 1 });
}

const SONS = {
  // moeda entrando: "tlim" duplo com brilho, depois rola na fenda e cai lá dentro
  ficha() {
    metal(0, 1568, 0.35, 0.22); metal(0.07, 2093, 0.4, 0.18);
    ruido(0.12, 0.18, { vol: 0.06, tipo: 'bandpass', freq: 5000, q: 2 });
    nota(180, 0.34, 0.12, { vol: 0.25, ate: 90 });
    metal(0.36, 940, 0.15, 0.08);
  },
  // garra encosta nos bichinhos: "fof" de pelúcia
  encostou() { ruido(0, 0.16, { vol: 0.28, freq: 700, ate: 200 }); nota(140, 0, 0.14, { vol: 0.22, ate: 80 }); },
  // dedos fechando: catraca rápida + "clanc" metálico
  fechou() {
    for (let i = 0; i < 4; i++) ruido(i * 0.035, 0.025, { vol: 0.18, tipo: 'bandpass', freq: 2600 + i * 300, q: 4 });
    metal(0.15, 420, 0.3, 0.2); ruido(0.15, 0.06, { vol: 0.2, tipo: 'highpass', freq: 1500 });
  },
  // escorregou: "uóóóm" descendo, de desenho animado
  quase() {
    nota(660, 0, 0.22, { tipo: 'triangle', vol: 0.28, ate: 520 });
    nota(520, 0.22, 0.22, { tipo: 'triangle', vol: 0.28, ate: 410 });
    nota(410, 0.44, 0.55, { tipo: 'triangle', vol: 0.3, ate: 190, molhado: 1 });
    nota(205, 0.44, 0.55, { tipo: 'sine', vol: 0.18, ate: 95 });
  },
  // pegou só ar
  vazio() { nota(392, 0, 0.14, { tipo: 'square', vol: 0.06 }); nota(294, 0.14, 0.3, { tipo: 'square', vol: 0.06, ate: 260 }); },
  // soltou em cima da saída: assobio caindo
  soltou() { nota(1400, 0, 0.7, { tipo: 'sine', vol: 0.12, ate: 300, molhado: 1 }); },
  // bichinho caindo na portinha: baque fofo + porta batendo
  caiu() { nota(120, 0, 0.3, { vol: 0.5, ate: 50 }); ruido(0, 0.14, { vol: 0.3, freq: 900, ate: 150 }); metal(0.06, 300, 0.18, 0.12); },
  // vitória: arpejo de fliperama + acorde com brilho
  fanfarra() {
    const notas = [523.25, 659.25, 783.99, 1046.5];
    notas.forEach((f, i) => { nota(f, i * 0.085, 0.16, { tipo: 'square', vol: 0.08 }); nota(f * 2, i * 0.085, 0.12, { tipo: 'sine', vol: 0.05 }); });
    for (const f of notas) nota(f, 0.36, 0.9, { tipo: 'triangle', vol: 0.12, ataque: 0.02, molhado: 1 });
    nota(1318.5, 0.36, 0.9, { tipo: 'sine', vol: 0.09, molhado: 1 });
    for (let i = 0; i < 6; i++) metal(0.4 + i * 0.07, 2093 + i * 260, 0.2, 0.05);
  },
};

export function tocar(nome) { if (!pronto()) return; try { if (ctx.state !== 'running') ctx.resume().catch(() => {}); SONS[nome]?.(); } catch {} }

// zumbido do motor enquanto a garra anda: dois serrotes desafinados com um tremidinho
export function motorLigado(sim) {
  if (!sim || !pronto() || ctx.state !== 'running') {
    if (motor) { const m = motor; motor = null; m.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); setTimeout(() => m.parar(), 300); }
    return;
  }
  if (motor) return;
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  const lfo = ctx.createOscillator(), lfoG = ctx.createGain();
  o.type = 'sawtooth'; o.frequency.value = 82; o2.type = 'sawtooth'; o2.frequency.value = 84.7;
  f.type = 'lowpass'; f.frequency.value = 520; f.Q.value = 2; g.gain.value = 0.0001;
  lfo.frequency.value = 9; lfoG.gain.value = 60; lfo.connect(lfoG); lfoG.connect(f.frequency);
  o.connect(f); o2.connect(f); f.connect(g); g.connect(saida); o.start(); o2.start(); lfo.start();
  g.gain.setTargetAtTime(0.05, ctx.currentTime, 0.06);
  motor = { g, parar() { try { o.stop(); o2.stop(); lfo.stop(); } catch {} } };
}

export function somLigado() { return ligado; }
export function ligarSom(sim) { ligado = !!sim; if (!ligado) motorLigado(false); else destravar(); }

// vibração curtinha no celular (quem não tem, como o iPhone, ignora)
export function vibrar(padrao) { try { navigator.vibrate?.(padrao); } catch {} }
