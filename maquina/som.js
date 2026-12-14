// Sons da máquina, feitos na hora com Web Audio (sem arquivos para baixar).
// Tudo passa por tocar(): se o som estiver desligado ou o navegador não deixar, não faz nada.

const CHAVE = 'maquina-som';
let ctx = null, mestre = null, motor = null;
let ligado = (() => { try { return localStorage.getItem(CHAVE) !== '0'; } catch { return true; } })();

function abrir() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  mestre = ctx.createGain(); mestre.gain.value = 0.5; mestre.connect(ctx.destination);
  return ctx;
}
// o navegador só libera o som depois de um toque da pessoa
function destravar() { const c = abrir(); if (c && c.state === 'suspended') c.resume().catch(() => {}); }
addEventListener('pointerdown', destravar, { passive: true });
addEventListener('keydown', destravar);

function pronto() { return ligado && abrir() && ctx.state === 'running'; }

function nota(freq, ini, dur, { tipo = 'sine', vol = 0.3, ate = null } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + ini;
  o.type = tipo; o.frequency.setValueAtTime(freq, t);
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(mestre); o.start(t); o.stop(t + dur + 0.05);
}
function ruido(ini, dur, { vol = 0.25, corte = 1800 } = {}) {
  const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + ini;
  s.buffer = buf; f.type = 'lowpass'; f.frequency.value = corte; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(mestre); s.start(t);
}

const SONS = {
  ficha() { nota(1320, 0, 0.09, { tipo: 'triangle', vol: 0.25 }); nota(1760, 0.07, 0.14, { tipo: 'triangle', vol: 0.22 }); ruido(0.16, 0.08, { vol: 0.12, corte: 3000 }); },
  encostou() { nota(160, 0, 0.12, { vol: 0.25, ate: 90 }); },
  fechou() { ruido(0, 0.07, { vol: 0.3, corte: 2500 }); nota(220, 0, 0.1, { tipo: 'square', vol: 0.08, ate: 140 }); },
  quase() { nota(520, 0, 0.18, { tipo: 'triangle', vol: 0.2, ate: 380 }); nota(380, 0.18, 0.32, { tipo: 'triangle', vol: 0.2, ate: 200 }); },
  vazio() { nota(300, 0, 0.18, { tipo: 'sine', vol: 0.15, ate: 220 }); },
  soltou() { nota(600, 0, 0.5, { tipo: 'sine', vol: 0.12, ate: 180 }); },
  caiu() { nota(110, 0, 0.22, { vol: 0.4, ate: 55 }); ruido(0, 0.1, { vol: 0.2, corte: 600 }); },
  fanfarra() { [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.09, 0.22, { tipo: 'square', vol: 0.09 })); nota(1047, 0.36, 0.5, { tipo: 'triangle', vol: 0.18 }); nota(1319, 0.36, 0.5, { tipo: 'triangle', vol: 0.12 }); },
  tique() { nota(1000, 0, 0.04, { tipo: 'square', vol: 0.05 }); },
};

export function tocar(nome) { if (!pronto()) return; try { SONS[nome]?.(); } catch {} }

// zumbido do motor enquanto a garra anda
export function motorLigado(sim) {
  if (!sim || !pronto()) { if (motor) { const m = motor; motor = null; m.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); setTimeout(() => { try { m.o.stop(); } catch {} }, 300); } return; }
  if (motor) return;
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = 'sawtooth'; o.frequency.value = 72; o2.type = 'sawtooth'; o2.frequency.value = 74.5;
  f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0.0001;
  o.connect(f); o2.connect(f); f.connect(g); g.connect(mestre); o.start(); o2.start();
  g.gain.setTargetAtTime(0.05, ctx.currentTime, 0.06);
  motor = { o: { stop() { o.stop(); o2.stop(); } }, g };
}

export function somLigado() { return ligado; }
export function ligarSom(sim) {
  ligado = !!sim; try { localStorage.setItem(CHAVE, ligado ? '1' : '0'); } catch {}
  if (!ligado) motorLigado(false); else destravar();
}

// vibração curtinha no celular (quem não tem, ignora)
export function vibrar(padrao) { try { if (ligado) navigator.vibrate?.(padrao); } catch {} }
