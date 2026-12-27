// Elenco do Plushover.
// Todo mundo usa o MESMO corpo (tronco, braços, pernas e cabeça do mesmo tamanho e no mesmo lugar).
// O que muda é cor, orelha, carinha e rabo. Por isso qualquer roupa serve em qualquer personagem.
import { traco, THREE, ROSA, AZUL, AMARELO, CREME, toon, malha, esfera, casca, tinta, oval, linhaCurva, bigodes, rabo, bola, par, pinta, cone, olho, olhos, rosado, sorriso, tubo, assar } from './base.js';

export const ALTURA_CHAO = 0.33;               // distância do centro do corpo até o chão
const TRONCO = { p: [0, -0.13, 0], e: [0.175, 0.155, 0.15] };
const CABECA = { p: [0, 0.125, 0], e: [0.235, 0.2, 0.2] };

const orelhaR = (g, c, d, x, y, r) => par((s) => { bola(g, c, [s * x, y, -0.02], [r, r, r * 0.36], 0.024); g.add(malha(esfera, toon(d), [s * x, y, -0.02 + r * 0.3], [r * 0.6, r * 0.6, r * 0.12], 0)); });
const orelhaP = (g, c, d, r = 0.088, a = 0.16) => par((s) => { cone(g, c, [s * 0.145, 0.315, 0], r, a, [1, 1, 0.55], [0, 0, -s * 0.32], 0.024); cone(g, d, [s * 0.143, 0.305, 0.03], r * 0.6, a * 0.62, [1, 1, 0.3], [0, 0, -s * 0.32], 0); });

// cabeca(g, h): g é o grupo da cabeça e h é a bola da cabeça. "topo" é o que sai quando a pessoa põe um chapéu.
export const ELENCO = {
  pamonha: { nome: 'Pamonha', fundo: '#ffb11f', cor: 0xffb11f, perna: 0x171614, pe: 0xff472f, mao: 0xfff6e6,
    tronco: (x) => { x.strokeStyle = tinta; x.lineWidth = 9; x.fillStyle = '#ffa000'; x.beginPath(); x.roundRect(150, 250, 212, 80, 18); x.fill(); x.stroke(); linhaCurva(x, [[226, 70], [222, 150]], 7); linhaCurva(x, [[286, 70], [290, 150]], 7); },
    cabeca(g) { const r = malha(esfera, toon(CREME), [0, 0.1, 0.075], [0.17, 0.15, 0.135], 0.022); g.add(r);
      r.add(casca((x, w, hh) => { x.fillStyle = tinta; x.beginPath(); x.moveTo(0, 0); x.lineTo(512, 0); x.lineTo(512, 215); x.quadraticCurveTo(440, 250, 360, 205); x.quadraticCurveTo(300, 255, 240, 208); x.quadraticCurveTo(170, 250, 110, 205); x.quadraticCurveTo(50, 240, 0, 215); x.closePath(); x.fill();
        const cy = hh * 0.7; par((s) => { oval(x, 256 + s * 66, cy, 14, 19, tinta); oval(x, 256 + s * 112, cy + 36, 22, 11, 'rgba(255,111,154,.75)'); }); x.fillStyle = '#f8135b'; x.strokeStyle = tinta; x.lineWidth = 8; x.beginPath(); x.moveTo(222, cy + 34); x.quadraticCurveTo(256, cy + 92, 290, cy + 34); x.closePath(); x.fill(); x.stroke(); }, 2.1, 1.8)); },
    topo: (g) => cone(g, 0xffb11f, [-0.09, 0.335, -0.02], 0.06, 0.12, [1, 1, 0.7], [0, 0, 0.3], 0.022) },
  gata: { nome: 'Gata', fundo: '#ff8fc0', cor: 0x2b2733, tronco: (x) => oval(x, 256, 250, 115, 150, '#fff6e6'),
    cabeca(g, h) { orelhaP(g, 0x2b2733, ROSA);
      h.add(casca((x, w, hh) => { const cy = hh * 0.5; par((s) => { const cx = 256 + s * 92; x.save(); x.beginPath(); x.ellipse(cx, cy, 50, 40, 0, 0, Math.PI * 2); x.clip(); x.fillStyle = '#ffd23f'; x.fill(); oval(x, cx + s * 4, cy + 6, 9, 30, tinta); x.fillStyle = '#2b2733'; x.fillRect(cx - 60, cy - 60, 120, 52); x.restore(); x.beginPath(); x.ellipse(cx, cy, 50, 40, 0, 0, Math.PI * 2); x.lineWidth = 10; x.strokeStyle = tinta; x.stroke(); linhaCurva(x, [[cx - 54, cy - 8], [cx + 54, cy - 8]], 11); });
        oval(x, 256, cy + 62, 17, 12, '#ff6f9a', 6); linhaCurva(x, [[226, cy + 90], [241, cy + 104], [256, cy + 88]], 7, '#fff6e6'); linhaCurva(x, [[256, cy + 88], [271, cy + 104], [286, cy + 90]], 7, '#fff6e6'); bigodes(x, 256, cy + 76, '#fff6e6', 5); })); },
    rabo: (g) => rabo(g, 0x2b2733, [[0.0, -0.21, -0.12], [0.05, -0.19, -0.19], [0.1, -0.13, -0.2], [0.09, -0.08, -0.19]], 0.022) },
  pitu: { nome: 'Pitú', fundo: '#b9a3ff', cor: 0xf4f1ea, pele: 0xa9a6b8, perna: 0xf4f1ea, pe: 0x7b5cff,
    tronco: (x) => { x.fillStyle = '#7b5cff'; x.fillRect(0, 262, 512, 44); x.fillStyle = '#ff472f'; x.fillRect(0, 312, 512, 14); x.fillStyle = '#7b5cff'; x.strokeStyle = tinta; x.lineWidth = 8; x.beginPath(); x.roundRect(196, 150, 120, 86, 12); x.fill(); x.stroke(); x.fillStyle = '#fff6e6'; x.font = '800 34px Unbounded, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PITÚ', 256, 196); },
    cabeca(g, h) { orelhaR(g, 0xa9a6b8, 0xffa3c0, 0.19, 0.275, 0.1);
      h.add(casca((x, w, hh) => { const cy = hh * 0.52; oval(x, 256, cy + 62, 80, 52, '#fff6e6'); par((s) => { oval(x, 256 + s * 82, cy, 22, 27, tinta); oval(x, 256 + s * 82 + 7, cy - 9, 8, 8, '#fff'); oval(x, 256 + s * 128, cy + 40, 24, 13, 'rgba(255,111,154,.75)'); }); oval(x, 256, cy + 40, 17, 12, '#ff6f9a', 6); linhaCurva(x, [[234, cy + 70], [256, cy + 86], [278, cy + 70]], 7); bigodes(x, 256, cy + 54, tinta, 4); }));
      const gola = malha(new THREE.TorusGeometry(0.15, 0.03, 10, 28), toon(0x7b5cff), [0, -0.03, 0], [1, 1, 1], 0.018); gola.rotation.x = Math.PI / 2; g.add(gola); },
    topo(g) { const b = new THREE.Mesh(esfera, new THREE.MeshBasicMaterial({ color: 0xbff0ff, transparent: true, opacity: 0.22, depthWrite: false })); b.position.set(0, 0.14, 0); b.scale.set(0.31, 0.27, 0.27); b.renderOrder = 3; g.add(b); const r = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 6, 16, 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })); r.position.set(0, 0.14, 0.07); r.rotation.z = 1.9; r.renderOrder = 4; g.add(r); },
    rabo: (g) => rabo(g, 0xffa3c0, [[0.0, -0.21, -0.12], [0.05, -0.21, -0.19], [0.1, -0.16, -0.2], [0.09, -0.11, -0.19]], 0.013) },
  madame: { nome: 'Madame Ratô', fundo: '#53d37e', cor: 0x53d37e, pele: 0xfffdf8, perna: 0xfffdf8, pe: 0xfffdf8, mao: 0xfffdf8,
    tronco: (x) => { x.fillStyle = '#7b5cff'; x.beginPath(); x.moveTo(256, 120); x.lineTo(300, 170); x.lineTo(256, 220); x.lineTo(212, 170); x.closePath(); x.fill(); x.lineWidth = 9; x.strokeStyle = tinta; x.stroke(); linhaCurva(x, [[90, 40], [256, 130], [422, 40]], 12, '#ffd23f'); },
    cabeca(g, h) { orelhaR(g, 0xfffdf8, 0xffa3c0, 0.215, 0.21, 0.09);
      h.add(casca((x, w, hh) => { const cy = hh * 0.58; par((s) => { linhaCurva(x, [[256 + s * 50, cy - 6], [256 + s * 80, cy + 16], [256 + s * 112, cy - 6]], 11); oval(x, 256 + s * 128, cy + 44, 26, 13, 'rgba(255,111,154,.75)'); }); oval(x, 256, cy + 42, 18, 13, '#f8135b', 6); linhaCurva(x, [[234, cy + 72], [256, cy + 86], [278, cy + 72]], 7); bigodes(x, 256, cy + 56, tinta, 4); })); },
    topo(g) { const t = malha(esfera, toon(0x7b5cff), [0, 0.265, -0.01], [0.225, 0.13, 0.205], 0.024); g.add(t); t.add(casca((x) => { x.strokeStyle = '#5a3fd6'; x.lineWidth = 16; for (const y of [150, 230]) { x.beginPath(); x.moveTo(30, y); x.quadraticCurveTo(256, y - 40, 482, y); x.stroke(); } }, 2.4, 1.6)); g.add(malha(new THREE.OctahedronGeometry(0.035), toon(0xffb11f), [0, 0.215, 0.205], [1, 1.25, 0.5], 0.014)); bola(g, 0x53d37e, [0.02, 0.425, -0.01], [0.035, 0.07, 0.015], 0.016, [0, 0, -0.35]); },
    rabo: (g) => rabo(g, 0xffa3c0, [[0.0, -0.21, -0.12], [0.05, -0.21, -0.19], [0.1, -0.16, -0.2], [0.09, -0.11, -0.19]], 0.013) },
  ursinho: { nome: 'Ursinho', fundo: '#ffd98a', cor: 0xc98a4b, tronco: (x) => oval(x, 256, 270, 130, 150, '#f6dcb0'),
    cabeca(g, h) { orelhaR(g, 0xc98a4b, 0xf6dcb0, 0.17, 0.295, 0.082);
      h.add(casca((x, w, hh) => { const cy = hh * 0.5; oval(x, 256, cy + 62, 74, 54, '#f6dcb0'); par((s) => { oval(x, 256 + s * 84, cy, 18, 22, tinta); oval(x, 256 + s * 84 + 6, cy - 8, 7, 7, '#fff'); oval(x, 256 + s * 128, cy + 42, 24, 13, 'rgba(255,111,154,.75)'); }); oval(x, 256, cy + 38, 26, 18, tinta); oval(x, 248, cy + 32, 8, 5, 'rgba(255,255,255,.7)'); linhaCurva(x, [[256, cy + 54], [256, cy + 72]], 7); linhaCurva(x, [[226, cy + 78], [241, cy + 92], [256, cy + 74]], 7); linhaCurva(x, [[256, cy + 74], [271, cy + 92], [286, cy + 78]], 7); }));
      par((s) => cone(g, ROSA, [s * 0.05, -0.04, 0.15], 0.045, 0.08, [1, 1, 0.6], [0, 0, s * Math.PI / 2], 0.016)); bola(g, ROSA, [0, -0.04, 0.155], [0.025, 0.025, 0.02], 0.014); },
    rabo: (g) => bola(g, 0xc98a4b, [0, -0.2, -0.16], [0.045, 0.045, 0.045], 0.018) },
  pacoca: { nome: 'Paçoca', fundo: '#8fe8cf', cor: 0xb07a45, pe: 0x7d5230, mao: 0x7d5230,
    cabeca(g, h) { par((s) => bola(g, 0x7d5230, [s * 0.165, 0.285, -0.02], [0.045, 0.05, 0.035], 0.02));
      h.add(casca((x, w, hh) => par((s) => { const cx = 256 + s * 112, cy = hh * .36; oval(x, cx, cy, 20, 22, tinta); oval(x, cx + 6, cy - 6, 7, 7, '#fff'); x.fillStyle = '#b07a45'; x.fillRect(cx - 30, cy - 34, 60, 24); linhaCurva(x, [[cx - 27, cy - 10], [cx + 27, cy - 10]], 9); })));
      bola(g, 0x7d5230, [0, 0.07, 0.15], [0.135, 0.1, 0.095], 0.022).add(casca((x, w, hh) => { par((s) => oval(x, 256 + s * 62, hh * .32, 20, 14, tinta)); linhaCurva(x, [[256, hh * .5], [256, hh * .66]], 12); linhaCurva(x, [[186, hh * .7], [221, hh * .8], [256, hh * .66]], 12); linhaCurva(x, [[256, hh * .66], [291, hh * .8], [326, hh * .7]], 12); })); },
    topo(g) { bola(g, 0xff9a1f, [0, 0.375, 0.01], [0.08, 0.075, 0.08], 0.022); bola(g, 0x3fae5a, [0.045, 0.46, 0.01], [0.05, 0.022, 0.03], 0.014, [0, 0, 0.4]); } },
  quiabo: { nome: 'Quiabo', fundo: '#ffcf6b', cor: 0x6fd04b, pe: 0x4aa832, tronco: (x) => oval(x, 256, 270, 135, 160, '#eaf7b0'),
    cabeca(g, h) { par((s) => bola(g, 0x6fd04b, [s * 0.135, 0.295, 0.03], [0.085, 0.085, 0.08], 0.024).add(casca((x, w, hh) => { oval(x, 256, hh * .5, 165, 165, '#fffdf8', 16); oval(x, 256 - s * 26, hh * .52, 78, 96, tinta); oval(x, 256 - s * 26 + 24, hh * .52 - 38, 30, 30, '#fff'); })));
      h.add(casca((x, w, hh) => { linhaCurva(x, [[112, hh * .5], [256, hh * .8], [400, hh * .5]], 11); par((s) => oval(x, 256 + s * 22, hh * .38, 6, 8, tinta)); rosado(x, hh * .55, 176); x.beginPath(); x.moveTo(250, hh * .64); x.quadraticCurveTo(262, hh * .88, 312, hh * .62); x.closePath(); x.fillStyle = '#ff6f9a'; x.fill(); x.lineWidth = 7; x.strokeStyle = tinta; x.stroke(); })); } },
  paprica: { nome: 'Páprica', fundo: '#8fd9f2', cor: 0xff7a2f, pe: 0x4a2b2b, mao: 0x4a2b2b, tronco: (x) => oval(x, 256, 220, 112, 165, '#fff6e6'),
    cabeca(g, h) { orelhaP(g, 0xff7a2f, 0x4a2b2b, 0.1, 0.19);
      h.add(casca((x, w, hh) => { x.fillStyle = '#fff6e6'; par((s) => { x.beginPath(); x.moveTo(256, hh * .52); x.quadraticCurveTo(256 + s * 120, hh * .42, 256 + s * 256, hh * .62); x.lineTo(256 + s * 256, hh); x.lineTo(256, hh); x.closePath(); x.fill(); }); const cy = hh * .46; par((s) => { const cx = 256 + s * 96; olho(x, cx, cy, 17); linhaCurva(x, [[cx - 24, cy - 24 + s * 5], [cx + 24, cy - 24 - s * 5]], 8); }); oval(x, 256, hh * .56, 20, 15, tinta); linhaCurva(x, [[256, hh * .58], [262, hh * .74], [306, hh * .66]], 8); })); },
    rabo(g) { bola(g, 0xff7a2f, [0.02, -0.175, -0.175], [0.05, 0.05, 0.065], 0.02, [0.5, 0, 0]); bola(g, 0xfff6e6, [0.025, -0.145, -0.225], [0.034, 0.034, 0.036], 0.016); } },
  picole: { nome: 'Picolé', fundo: '#ffb3c7', cor: 0x2b3c78, pe: 0xff9a1f, tronco: (x) => oval(x, 256, 250, 165, 190, '#fffdf8'),
    cabeca(g, h) { h.add(casca((x, w, hh) => { par((s) => oval(x, 256 + s * 66, hh * .46, 92, 100, '#fffdf8')); oval(x, 256, hh * .78, 130, 90, '#fffdf8'); olhos(x, hh * .47, 74, 19); rosado(x, hh * .62, 116); }, 2.2, 1.9)); cone(g, 0xff9a1f, [0, 0.1, 0.225], 0.042, 0.08, [1.2, 1, 0.8], [Math.PI / 2, 0, 0], 0.016); },
    topo: (g) => par((s) => bola(g, 0x2b3c78, [s * 0.03, 0.345, 0], [0.025, 0.06, 0.02], 0.016, [0, 0, -s * 0.5])) },
  pistache: { nome: 'Pistache', fundo: '#ff9d6b', cor: 0x45c4a0,
    tronco: (x) => { oval(x, 256, 250, 125, 180, '#fff0c4'); for (const y of [150, 220, 290, 360]) linhaCurva(x, [[155, y], [256, y + 18], [357, y]], 6, '#e0c98a'); },
    cabeca(g, h) { h.add(casca((x, w, hh) => olhos(x, hh * .4, 100, 21))); for (const [y, z, t, r] of [[0.25, -0.17, 1.1, -0.95], [0.12, -0.215, .95, -1.45]]) cone(g, 0xffb11f, [0, y, z], 0.07 * t, 0.13 * t, [0.75, 1, 1], [r, 0, 0], 0.018);
      bola(g, 0x45c4a0, [0, 0.085, 0.13], [0.165, 0.095, 0.115], 0.022).add(casca((x, w, hh) => { par((s) => oval(x, 256 + s * 40, hh * .22, 10, 8, tinta)); linhaCurva(x, [[90, hh * .5], [256, hh * .84], [422, hh * .5]], 11); par((s) => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(256 + s * 108, hh * .6); x.lineTo(256 + s * 66, hh * .655); x.lineTo(256 + s * 84, hh * .74); x.closePath(); x.fill(); x.lineWidth = 7; x.strokeStyle = tinta; x.stroke(); }); rosado(x, hh * .4, 176); })); },
    topo: (g) => { cone(g, 0xffb11f, [0, 0.335, 0.08], 0.058, 0.105, [0.75, 1, 1], [0.35, 0, 0], 0.018); cone(g, 0xffb11f, [0, 0.36, -0.05], 0.077, 0.145, [0.75, 1, 1], [-0.1, 0, 0], 0.018); },
    rabo(g) { bola(g, 0x45c4a0, [0.0, -0.205, -0.17], [0.055, 0.05, 0.08], 0.02, [0.35, 0, 0]); } },
};

// ---------- guarda-roupa ----------
// Cada peça ocupa um encaixe: cabeca, rosto, corpo ou costas. "de" é de onde ela vem.
const listras = (a, b) => (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let y = 40; y < h; y += 120) x.fillRect(0, y, w, 58); };
export const ROUPAS = {
  bone: { nome: 'Boné', lugar: 'cabeca', de: 'Máquina', cabeca(g) { const d = malha(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), toon(ROSA), [0, 0.23, -0.01], [0.215, 0.155, 0.205], 0.022); g.add(d); bola(g, 0xc4003f, [0, 0.235, 0.215], [0.15, 0.018, 0.12], 0.018); bola(g, AMARELO, [0, 0.385, -0.01], [0.028, 0.02, 0.028], 0.012); } },
  coroa: { nome: 'Coroa', lugar: 'cabeca', de: 'Máquina', cabeca(g) { const a = malha(new THREE.CylinderGeometry(0.135, 0.12, 0.07, 28), toon(0xffc93b), [0, 0.335, 0], [1, 1, 1], 0.02); g.add(a); for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; cone(g, 0xffc93b, [Math.sin(t) * 0.11, 0.405, Math.cos(t) * 0.11], 0.042, 0.1, [1, 1, 0.7], [0, t, 0], 0.016); } bola(g, ROSA, [0, 0.34, 0.13], [0.024, 0.024, 0.014], 0.01); } },
  festa: { nome: 'Chapéu de festa', lugar: 'cabeca', de: 'Evento', cabeca(g) { cone(g, 0x7b5cff, [0, 0.43, 0], 0.115, 0.25, [1, 1, 1], [0, 0, 0], 0.022); bola(g, AMARELO, [0, 0.565, 0], [0.04, 0.04, 0.04], 0.018); for (const [y, r] of [[0.36, 0.106], [0.44, 0.07]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 24), toon(ROSA)); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); } } },
  oculos: { nome: 'Óculos', lugar: 'rosto', de: 'Loja', cabeca(g) { par((s) => { const a = malha(new THREE.TorusGeometry(0.068, 0.017, 10, 26), toon(ROSA), [s * 0.083, 0.14, 0.215], [1, 1, 1], 0.01); a.rotation.y = s * 0.2; g.add(a); const v = new THREE.Mesh(new THREE.CircleGeometry(0.066, 24), new THREE.MeshBasicMaterial({ color: 0x171614, transparent: true, opacity: 0.82 })); v.position.set(s * 0.083, 0.14, 0.216); v.rotation.y = s * 0.2; v.renderOrder = 3; g.add(v); }); bola(g, ROSA, [0, 0.145, 0.222], [0.022, 0.012, 0.012], 0.008); } },
  listrada: { nome: 'Listrada', lugar: 'corpo', de: 'Loja', cor: 0xfff6e6, tronco: listras('#fff6e6', '#0134a7'), manga: 0xfff6e6, volta: true },
  jaqueta: { nome: 'Jaqueta', lugar: 'corpo', de: 'Máquina', cor: 0x0134a7, manga: 0xfff6e6, tronco: (x, w, h) => { linhaCurva(x, [[256, 0], [256, h]], 10, '#ffb11f'); for (const y of [150, 250, 350]) oval(x, 256, y, 15, 15, '#ffb11f', 6); x.fillStyle = '#fff6e6'; x.fillRect(0, h - 70, w, 70); x.fillStyle = '#f8135b'; x.font = '800 78px Unbounded, sans-serif'; x.textAlign = 'center'; x.fillText('P', 365, 210); } },
  capa: { nome: 'Capa', lugar: 'costas', de: 'Loja', costas(g) { const q = new THREE.SphereGeometry(1, 24, 16, Math.PI * 1.08, Math.PI * 0.84, 0.35, 1.5); const m = new THREE.Mesh(q, toon(ROSA)); m.scale.set(0.265, 0.36, 0.24); m.position.set(0, -0.215, 0.0); g.add(m); const l = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ color: 0x9c0033, side: THREE.BackSide, roughness: 0.8 })); l.scale.set(0.27, 0.363, 0.228); l.position.set(0, -0.215, 0.012); g.add(l); bola(g, AMARELO, [0, -0.02, 0.15], [0.03, 0.03, 0.02], 0.014); } },
  abelha: { nome: 'Fantasia de abelha', lugar: 'corpo', de: 'Evento', cor: 0xffd23f, manga: 0xffd23f, volta: true, tronco: listras('#ffd23f', '#2b2733'),
    cabeca(g) { par((s) => { tubo(g, 0x2b2733, [[s * 0.06, 0.3, 0.02], [s * 0.08, 0.41, 0.02], [s * 0.15, 0.45, 0.03]], 0.014, 0.014, 0.01); bola(g, 0x2b2733, [s * 0.165, 0.455, 0.03], [0.036, 0.036, 0.036], 0.014); }); },
    costas(g) { par((s) => { bola(g, 0xd8f3ff, [s * 0.17, 0.0, -0.17], [0.13, 0.085, 0.02], 0.02, [0, s * 0.4, s * 0.5]); bola(g, 0xd8f3ff, [s * 0.15, -0.13, -0.17], [0.09, 0.06, 0.018], 0.018, [0, s * 0.4, -s * 0.2]); }); } },
};

const lisos = new Map();   // peças prontas, para não refazer a mesma conta
export function criarBoneco(id, roupa = {}, escala = 2.15) {
  const E = ELENCO[id], v = Object.values(roupa).map((r) => ROUPAS[r]).filter(Boolean), veste = ROUPAS[roupa.corpo], temChapeu = !!ROUPAS[roupa.cabeca]?.cabeca;
  const pele = E.pele ?? E.cor, corTronco = veste?.cor ?? E.cor, manga = veste?.manga ?? E.cor;
  const parte = (nome, faz, pivo = [0, 0, 0]) => {
    const ch = id + nome + JSON.stringify(roupa) + traco.v; if (!lisos.has(ch)) { const g = new THREE.Group(); faz(g); lisos.set(ch, assar(g)); }
    const p = new THREE.Group(), m = lisos.get(ch).clone(); m.position.set(-pivo[0], -pivo[1], -pivo[2]); p.position.set(...pivo); p.add(m); return p;
  };
  const corpo = new THREE.Group();
  const tronco = parte('tronco', (g) => { bola(g, corTronco, TRONCO.p, TRONCO.e, 0.026); const t = veste ? veste.tronco : E.tronco; if (t) { pinta(g, TRONCO.p, TRONCO.e, t, veste?.volta ? 3.1 : 1.6, veste ? 2.1 : 1.6); if (veste?.volta) pinta(g, TRONCO.p, TRONCO.e, t, 3.1, 2.1).rotation.y = Math.PI; } });
  const cab = parte('cabeca', (g) => { const h = bola(g, pele, CABECA.p, CABECA.e, 0.028); E.cabeca(g, h); if (!temChapeu) E.topo?.(g); for (const r of v) r.cabeca?.(g); }, [0, -0.01, 0]);
  const atras = parte('atras', (g) => { if (roupa.costas !== 'capa') E.rabo?.(g); for (const r of v) r.costas?.(g); }, [0, -0.15, -0.1]);
  const pernas = [-1, 1].map((s) => parte('perna' + s, (g) => { bola(g, E.perna ?? E.cor, [s * 0.078, -0.235, 0], [0.056, 0.065, 0.056], 0.018); bola(g, E.pe ?? E.cor, [s * 0.08, -0.288, 0.028], [0.066, 0.042, 0.085], 0.02); }, [s * 0.075, -0.19, 0]));
  const bracos = [-1, 1].map((s) => parte('braco' + s, (g) => { bola(g, manga, [s * 0.18, -0.12, 0.01], [0.05, 0.08, 0.05], 0.02, [0, 0, s * 0.35]); bola(g, E.mao ?? pele, [s * 0.208, -0.188, 0.015], [0.042, 0.042, 0.042], 0.016); }, [s * 0.15, -0.06, 0]));
  corpo.add(tronco, cab, atras, ...pernas, ...bracos); corpo.scale.setScalar(escala);
  const giro = new THREE.Group(); giro.add(corpo); giro.position.y = ALTURA_CHAO * escala; const raiz = new THREE.Group(); raiz.add(giro);
  return { raiz, giro, corpo, tronco, cab, atras, pernas, bracos, base: ALTURA_CHAO * escala, id, roupa };
}

// ---------- movimento do corpo (serve para todos) ----------
// e: { correndo, passo, ar, mergulho, tombo, presa, festa, empurra, parado, tempo, vy }
const aprox = (a, b, k) => a + (b - a) * k;
export function animar(b, e, dt) {
  const k = Math.min(1, 16 * dt), s = Math.sin(e.passo), t = e.tempo;
  b.pernas.forEach((p, i) => { const l = i ? 1 : -1; const alvo = e.correndo ? s * l * 0.95 : e.presa ? Math.sin(t * 17 + i * 2.2) * 0.6 : e.ar ? (i ? 0.55 : -0.45) : e.empurra ? l * 0.35 : 0; p.rotation.x = aprox(p.rotation.x, alvo, e.correndo ? Math.min(1, 30 * dt) : k); });
  b.bracos.forEach((p, i) => { const l = i ? 1 : -1; let rx = 0, rz = 0;
    if (e.empurra) { rx = -1.55; rz = -l * 0.12; } else if (e.mergulho) { rx = -2.9; rz = l * 0.12; } else if (e.presa) { rx = -2.6 + Math.sin(t * 15 + i * 2) * 0.35; rz = l * 0.3; } else if (e.festa) { rx = -2.7; rz = l * (0.35 + Math.sin(t * 9) * 0.2); } else if (e.ar) { rx = -0.7; rz = l * 1.1; } else if (e.correndo) { rx = -s * l * 0.95; rz = l * 0.12; } else rz = l * (0.03 + Math.sin(t * 2.4) * 0.03);
    p.rotation.x = aprox(p.rotation.x, rx, k); p.rotation.z = aprox(p.rotation.z, rz, k); });
  b.cab.rotation.z = aprox(b.cab.rotation.z, e.correndo ? -s * 0.07 : e.parado ? Math.sin(t * 1.7) * 0.05 : 0, k); b.cab.rotation.x = aprox(b.cab.rotation.x, e.mergulho ? -0.7 : e.correndo ? -0.1 : 0, k);
  b.atras.rotation.x = aprox(b.atras.rotation.x, e.ar ? Math.max(-0.5, Math.min(0.6, e.vy * 0.06)) : e.correndo ? 0.18 + Math.abs(s) * 0.12 : 0, k); b.atras.rotation.y = e.correndo ? s * 0.2 : Math.sin(t * 3) * 0.08;
}
