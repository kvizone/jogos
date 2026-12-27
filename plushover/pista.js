// A pista: desenho, peças que se mexem e a física delas.
// d = distância percorrida (o mundo anda para -z). x = lado. y = altura.
import { THREE, traco, comMapa, ROSA, AZUL, AMARELO, CREME, toon, matContorno, malha, caixaArred, esfera, esferaB, assar } from './base.js?v=2';
import { criarBoneco } from './bonecos.js?v=2';
const ROXO = 0x7b5cff, VERDE = 0x53d37e, CEU = 0x8fd9f2, VERM = 0xff472f, ROSAC = 0xff8fc0, LILAS = 0xb9a3ff;
export const L = 14, META = 138, FIM = 160;
export const mundo = new THREE.Scene();
const fixo = new THREE.Group(), texturas = new THREE.Group();
const claro = (c, k) => new THREE.Color(c).lerp(new THREE.Color(0xffffff), k).getHex(), escuro = (c, k) => new THREE.Color(c).lerp(new THREE.Color(0x1b1450), k).getHex();
traco.v = 0; traco.auto = 0.05;   // na pista quem separa as formas é a luz, não o contorno

export function ceu(c1 = '#8fd9f2', c2 = '#a4e2f7', cy = 0.4, base = null) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, 1024, 1024); x.fillStyle = c2;
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; x.beginPath(); x.moveTo(512, 1024 * cy); x.arc(512, 1024 * cy, 1300, a, a + Math.PI / 18); x.fill(); }
  if (base) { const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, base[0]); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, base[1]); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function bloco(l, a, p, cor, pos, r = 0.3, pai = fixo, seg = 2, jeito = 'fosco') { const m = new THREE.Mesh(caixaArred(l, a, p, r, seg), toon(cor, { jeito })); m.position.set(...pos); m.castShadow = m.receiveShadow = true; pai.add(m); return m; }
export const cil = (r1, r2, a, seg = 28) => new THREE.CylinderGeometry(r1, r2, a, seg);
export function peca(geo, cor, pos, linha = 0, pai = fixo, esc = [1, 1, 1], jeito = 'fosco') { const m = malha(geo, toon(cor, { jeito }), pos, esc, linha); m.castShadow = m.receiveShadow = true; pai.add(m); return m; }
// peça torneada: perfil [raio, altura] com a curva lisa (pilares, bases, botões)
const torno = (pts, seg = 20) => { seg = Math.min(seg, 24); const c = new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'catmullrom', 0.15); return new THREE.LatheGeometry(c.getPoints(Math.round(pts.length * 1.5)).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), seg); };
const pastilha = (r, a, b = 0.12, seg = 22) => torno([[0, a / 2], [r - b, a / 2], [r - b * 0.3, a / 2 - b * 0.3], [r, a / 2 - b], [r, -a / 2 + b], [r - b * 0.3, -a / 2 + b * 0.3], [r - b, -a / 2], [0, -a / 2]].reverse(), seg);
const rosca = (R, r, a = 6, b = 24) => new THREE.TorusGeometry(R, r, a, b);
function tela(l, p, desenho, px = 56) { const c = document.createElement('canvas'); c.width = Math.round(l * px); c.height = Math.round(p * px); desenho(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function noChao(geo, mat, x, d, y, pai = texturas, ordem = 1) { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, -d); m.renderOrder = ordem; m.receiveShadow = !mat.isMeshBasicMaterial; pai.add(m); return m; }
const adesivo = (l, p, desenho, x, d, y = 0.02, pai = texturas) => noChao(new THREE.PlaneGeometry(l, p), comMapa(tela(l, p, desenho)), x, d, y, pai);
const chapado = (geo, cor, x, d, y) => noChao(geo, new THREE.MeshLambertMaterial({ color: cor, transparent: true, depthWrite: false }), x, d, y);
function seta(x, d, cor, y = 0.03) { adesivo(3, 1.7, (q, w, h) => { q.strokeStyle = cor; q.lineWidth = 28; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(24, h - 20); q.lineTo(w / 2, 22); q.lineTo(w - 24, h - 20); q.stroke(); }, x, d, y); }
function placa(txt, l, a, pos, tam, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, a), comMapa(tela(l, a, (x, w, h) => { x.fillStyle = '#fff6e6'; x.font = `800 ${tam}px Unbounded, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(90,0,40,.55)'; x.shadowOffsetY = 9; x.fillText(txt, w / 2, h * 0.52); }, 90))); m.position.set(...pos); m.rotation.y = ry; texturas.add(m); return m; }
const xadrez = (d, y) => adesivo(L - 1.3, 1.4, (x, w, h) => { const n = 20, q = w / n; for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { x.fillStyle = (i + k) % 2 ? '#2a2440' : '#fff6e6'; x.fillRect(i * q, k * h / 2, q, h / 2); } }, 0, d, y);
// sombrinha de contato: o escurinho embaixo de tudo que encosta no chão
const somb = (() => { const f = (g) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); g(x); const t = new THREE.CanvasTexture(c); return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }); }; return { bola: f((x) => { const g = x.createRadialGradient(64, 64, 20, 64, 64, 64); x.fillStyle = 'rgba(27,20,80,.2)'; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.fill(); }), faixa: f((x) => { const g = x.createLinearGradient(0, 0, 0, 128); x.fillStyle = 'rgba(27,20,80,.34)'; x.fillRect(0, 0, 128, 74); }) }; })();
export const contato = (x, d, y, r, pai = texturas) => noChao(new THREE.PlaneGeometry(r * 2, r * 2), somb.bola, x, d, y + 0.035, pai, 2);

// ---------- pisos: inflados, com borda fofa, gomos nas laterais e desenho em relevo ----------
const pisos = [];
const lajota = (cor, tipo) => { const a = '#' + new THREE.Color(cor).getHexString(), b = '#' + new THREE.Color(claro(cor, 0.2)).getHexString(), c = '#' + new THREE.Color(escuro(cor, 0.09)).getHexString(); const t = tela(4, 4, (x, w) => { x.fillStyle = a; x.fillRect(0, 0, w, w);
  if (tipo === 'losango') { x.fillStyle = b; x.beginPath(); x.moveTo(w / 2, 6); x.lineTo(w - 6, w / 2); x.lineTo(w / 2, w - 6); x.lineTo(6, w / 2); x.fill(); } else if (tipo === 'faixa') { x.fillStyle = b; for (let i = -1; i < 3; i++) { x.beginPath(); x.moveTo(i * w / 1, w); x.lineTo(i * w + w / 2, w); x.lineTo(i * w + w * 1.5, 0); x.lineTo(i * w + w, 0); x.fill(); } } else { x.fillStyle = b; x.fillRect(0, 0, w / 2, w / 2); x.fillRect(w / 2, w / 2, w / 2, w / 2); }
  x.strokeStyle = c; x.lineWidth = 5; if (tipo === 'quadro') { x.strokeRect(0, 0, w / 2, w / 2); x.strokeRect(w / 2, w / 2, w / 2, w / 2); } }, 64); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
function piso(d0, d1, cor, y = 0, { tipo = 'quadro', beira = CREME, saia = null } = {}) {
  pisos.push({ d0, d1, y }); const p = d1 - d0, m = (d0 + d1) / 2, s1 = saia ?? cor, s2 = claro(s1, 0.24); bloco(L - 0.1, 1.5, p - 0.12, cor, [0, y - 0.75, -m], 0.42);
  const mapa = lajota(cor, tipo); mapa.repeat.set((L - 1.5) / 4, (p - 1.4) / 4); noChao(new THREE.PlaneGeometry(L - 1.5, p - 1.4), comMapa(mapa), 0, m, y + 0.012, texturas, 0);
  // borda fofa em volta
  for (const s of [-1, 1]) bloco(0.62, 0.42, p - 0.1, beira, [s * (L / 2 - 0.32), y - 0.13, -m], 0.2); for (const d of [d0 + 0.36, d1 - 0.36]) bloco(L - 0.1, 0.42, 0.62, beira, [0, y - 0.13, -d], 0.2);
  // gomos: a saia inflada
  const n = Math.max(1, Math.round((p - 0.4) / 3.4)), lp = (p - 0.3) / n; for (let i = 0; i < n; i++) for (const s of [-1, 1]) bloco(0.7, 1.35, lp - 0.05, i % 2 ? s1 : s2, [s * (L / 2 - 0.12), y - 1.05, -(d0 + 0.15 + lp * (i + 0.5))], 0.3, fixo, 1);
  const k = p < 5 ? 1 : 4, lx = (L - 0.3) / k; for (let i = 0; i < k; i++) for (const d of [d0 + 0.2, d1 - 0.2]) bloco(lx - 0.05, 1.35, 0.7, i % 2 ? s2 : s1, [-L / 2 + 0.15 + lx * (i + 0.5), y - 1.05, -d], 0.3, fixo, 1);
  bloco(L - 2, 2, Math.max(1.4, p - 2), AZUL, [0, y - 2.4, -m], 0.6, fixo, 1);
}
const RAMPA = { d0: 68, d1: 84, y0: 0, y1: -4 }; const yRampa = (d) => RAMPA.y0 + (RAMPA.y1 - RAMPA.y0) * (d - RAMPA.d0) / (RAMPA.d1 - RAMPA.d0);
// altura "de referência" da pista: a câmera segue esta linha, e não os pulos
const PERFIL = [[-20, 0], [68, 0], [84, -4], [121, -4], [135, -0.8], [200, -0.8]];
export function perfil(d) { for (let i = 1; i < PERFIL.length; i++) if (d < PERFIL[i][0]) { const [a, ya] = PERFIL[i - 1], [b, yb] = PERFIL[i], k = Math.max(0, (d - a) / (b - a)); return ya + (yb - ya) * k; } return -0.8; }

piso(-9, 10, AMARELO, 0, { tipo: 'losango' }); for (let i = 0; i < 5; i++) { adesivo(2, 3.6, (x, w, h) => { x.fillStyle = 'rgba(255,246,230,.75)'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 26); x.fill(); x.fillStyle = '#f8135b'; x.font = '800 84px Unbounded, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), w / 2, h / 2 + 4); }, (i - 2) * 2.6, 3, 0.03); } xadrez(7.2, 0.03);
piso(10, 32, ROSAC, 0, { tipo: 'quadro' }); seta(3.8, 12.6, '#fff6e6'); seta(-3.8, 29.6, '#fff6e6');
piso(48, 68, VERDE, 0, { tipo: 'faixa' }); seta(0, 49.9, '#fff6e6');
piso(84, 102, 0x8f86a8, -4, { beira: AMARELO, saia: ROXO }); piso(102, 122, LILAS, -4, { tipo: 'losango' });
// degraus: tampo claro, frente escura, beirada creme e sombra no pé. Assim dá para ler a altura
[[122, 126, AMARELO, -3.2], [126, 130, ROSA, -2.4], [130, 134, 0x3aa7e0, -1.6]].forEach(([a, b, cor, y]) => piso(a, b, cor, y, { tipo: 'faixa' })); piso(134, FIM, 0xffe3b0, -0.8, { tipo: 'losango' }); xadrez(META, -0.77);
for (const [d, y] of [[122, -4], [126, -3.2], [130, -2.4], [134, -1.6]]) { noChao(new THREE.PlaneGeometry(L - 0.4, 1.5), somb.faixa, 0, d - 0.75, y + 0.03, texturas, 2); }

// ---------- 1. a máquina ----------
function pilar(x, d, a, y0, cor = AZUL) { peca(torno([[0, 0], [0.95, 0], [1, 0.12], [0.95, 0.4], [0.62, 0.55], [0.6, 0.7]]), AMARELO, [x, y0, -d]); peca(cil(0.52, 0.56, a, 24), cor, [x, y0 + a / 2, -d]); contato(x, d, y0, 1.7); }
for (const x of [-7.4, 7.4]) for (const d of [-8.6, 9.4]) pilar(x, d, 12, -0.2);
for (const z of [-9.4, 8.6]) { bloco(17.4, 2.8, 1.7, ROSA, [0, 12.6, z], 0.6); for (const y of [11.35, 13.85]) bloco(17.7, 0.42, 2, AMARELO, [0, y, z], 0.2); }
for (const x of [-7.6, 7.6]) { bloco(1.7, 2.8, 17.6, ROSA, [x, 12.6, -0.4], 0.6); for (const y of [11.35, 13.85]) bloco(2, 0.42, 17.8, AMARELO, [x, y, -0.4], 0.2); }
placa('PLUSHOVER', 14, 2, [0, 12.6, -10.28], 150, Math.PI);
// chegada: arco inflado, em faixas largas
{ const cs = [ROSA, CREME, AZUL, CREME, ROSA], P = [[7.4, -0.9], [7.4, 4], [7.3, 7.4], [5.6, 10.2], [2.4, 11.6], [0, 11.8], [-2.4, 11.6], [-5.6, 10.2], [-7.3, 7.4], [-7.4, 4], [-7.4, -0.9]], cv = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, -META)));
  cs.forEach((c, i) => { const q = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, k) => cv.getPointAt((i + k / 8) / 5))); peca(new THREE.TubeGeometry(q, 14, 0.85, 14), c, [0, 0, 0], 0, fixo, [1, 1, 1], 'liso'); }); for (const x of [-7.4, 7.4]) contato(x, META, -0.8, 1.9);
  bloco(13.2, 2.5, 1.2, ROSA, [0, 7.4, -META], 0.6); bloco(13.6, 2.1, 0.9, AMARELO, [0, 7.4, -META - 0.2], 0.6); placa('CHEGADA', 12, 2.1, [0, 7.4, -META + 0.63], 172); }

// ---------- 2. barras giratórias ----------
export const giros = [{ x: -2.6, d: 16.4, w0: 1.5, a: 0.5, cor: ROSA }, { x: 2.6, d: 25.4, w0: -1.8, a: 1.3, cor: VERM }].map((g) => {
  noChao(new THREE.RingGeometry(3.75, 4.25, 64), new THREE.MeshBasicMaterial({ color: CREME, transparent: true, opacity: 0.8, depthWrite: false }), g.x, g.d, 0.03); contato(g.x, g.d, 0, 1.9);
  const poste = new THREE.Group(); peca(torno([[0, 0], [1.02, 0], [1.08, 0.12], [1.0, 0.3], [0.78, 0.36], [0.76, 0.9], [0.86, 0.98], [0.86, 1.1], [0.6, 1.2], [0, 1.22]]), AZUL, [0, 0, 0], 0, poste); peca(rosca(0.8, 0.1), AMARELO, [0, 0.36, 0], 0, poste).rotation.x = Math.PI / 2; peca(esfera, AMARELO, [0, 1.24, 0], 0, poste, [0.56, 0.4, 0.56], 'liso');
  // braço de espuma, feito de gomos
  const e = new THREE.Group(); const gomo = pastilha(0.37, 1.02, 0.12, 20); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) peca(gomo, i % 2 ? CREME : g.cor, [s * (1.15 + i * 1.0), 0, 0], 0, e).rotation.z = Math.PI / 2; peca(esfera, AMARELO, [s * 3.86, 0, 0], 0, e, [0.5, 0.5, 0.5], 'liso'); }
  const P = new THREE.Group(), E = assar(e); E.position.y = 0.55; P.add(assar(poste), E); P.position.set(g.x, 0, -g.d); mundo.add(P); return { ...g, w: g.w0, R: 4.1, no: P, e: E };
});
export function barraBate(g, a, x, d) { const dx = x - g.x, dz = -(d - g.d), ux = Math.cos(a), uz = -Math.sin(a), k = Math.max(-g.R, Math.min(g.R, dx * ux + dz * uz)); return [Math.hypot(dx - ux * k, dz - uz * k), k]; }

// ---------- 3. dois caminhos ----------
export const almofadas = [[34.6, -4.6, 0, VERDE], [38.4, -3, 1.1, ROSA], [42.2, -5, 0, AMARELO], [45.8, -3, 0, VERDE]].map(([d, x, anda, cor], i) => {
  const g = new THREE.Group(); peca(torno([[0, -0.95], [1.15, -0.92], [1.55, -0.7], [1.78, -0.4], [1.76, -0.16], [1.5, -0.02], [0, 0]], 40), cor, [0, 0, 0], 0, g); peca(rosca(1.5, 0.17, 6, 22), CREME, [0, -0.07, 0], 0, g).rotation.x = Math.PI / 2;
  for (let k = 0; k < 4; k++) peca(rosca(0.42, 0.09, 6, 22), 0xd8d2e8, [0, -1.1 - k * 0.26, 0], 0, g, [1, 1, 1], 'metal').rotation.x = Math.PI / 2; peca(pastilha(0.8, 0.3, 0.12, 28), AZUL, [0, -2.2, 0], 0, g);
  const a = assar(g); mundo.add(a); return { d, x0: x, x, anda, g: a, r: 1.75, y: 0, vy: 0, vx: 0, f: i };
});
export const gangorras = [[36, CEU], [43.4, AMARELO]].map(([d, cor], i) => {
  const c = new THREE.Group(); peca(pastilha(0.72, 5.6, 0.2, 32), AZUL, [0, 0, 0], 0, c).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { peca(pastilha(0.9, 0.3, 0.12, 32), ROSA, [0, 0, s * 2.9], 0, c).rotation.x = Math.PI / 2; peca(pastilha(0.34, 0.2, 0.08, 24), AMARELO, [0, 0, s * 3.08], 0, c).rotation.x = Math.PI / 2; } const e = assar(c); e.position.set(3.6, -1.18, -d); mundo.add(e);
  const g = new THREE.Group(); bloco(5.6, 0.5, 6.4, cor, [0, 0, 0], 0.22, g); for (const s of [-1, 1]) { bloco(0.5, 0.3, 6.45, CREME, [s * 2.6, 0.13, 0], 0.14, g); bloco(5.2, 0.12, 0.34, CREME, [0, 0.21, s * 2.9], 0.06, g, 2); } for (let k = -2; k <= 2; k++) bloco(4.2, 0.08, 0.3, escuro(cor, 0.14), [0, 0.23, k * 0.95], 0.04, g, 1); const a = assar(g); a.position.set(3.6, -0.22, -d); mundo.add(a); return { d, x: 3.6, l: 2.8, c: 3.2, a: i ? -0.1 : 0.1, w: 0, g: a };
});

// ---------- 4. bolas gigantes ----------
export const pendulos = []; const ALT = 9.1, COMP = 7.6;
[[52.5, [[-3.4, 0.5], [3.4, 0.5]], VERM, 1.85], [58, [[0, 0.8]], AMARELO, 1.7], [63.5, [[-3.4, 0.5], [3.4, 0.5]], ROSA, 2.0]].forEach(([d, bs, cor, w0], n) => {
  for (const s of [-1, 1]) { const x = s * (L / 2 + 1); peca(torno([[0, -2.2], [0.9, -2.2], [0.95, -1.9], [0.6, -1.5], [0.42, -1], [0.4, 9.2], [0.55, 9.4], [0.55, 9.6], [0, 9.65]], 24), AZUL, [x, 0, -d]); peca(esfera, AMARELO, [x, 10, -d], 0, fixo, [0.62, 0.62, 0.62], 'liso'); }
  const tr = peca(pastilha(0.32, L + 2.4, 0.14, 24), AZUL, [0, ALT, -d]); tr.rotation.z = Math.PI / 2;
  bs.forEach(([px, amp]) => { peca(pastilha(0.52, 0.8, 0.18, 28), ROSA, [px, ALT, -d]).rotation.z = Math.PI / 2;
    const e = new THREE.Group(); peca(cil(0.14, 0.14, COMP - 1, 12), 0xd8d2e8, [0, -COMP / 2 + 0.4, 0], 0, e, [1, 1, 1], 'metal'); peca(torno([[0, 0.5], [0.24, 0.45], [0.34, 0.2], [0.6, 0.02], [0.62, -0.1], [0, -0.12]].reverse(), 28), AZUL, [0, -COMP + 1.1, 0], 0, e);
    peca(new THREE.SphereGeometry(1, 28, 20), cor, [0, -COMP, 0], 0, e, [1.15, 1.15, 1.15], 'liso'); const f = new THREE.Mesh(new THREE.CylinderGeometry(1.17, 1.17, 0.44, 32, 1, true), toon(CREME)); f.position.y = -COMP; e.add(f);
    const a = assar(e); a.position.set(px, ALT, -d); mundo.add(a); pendulos.push({ d, px, amp, w0, a: amp, w: 0, e: a, r: 1.15, x: px, y: 1.5, vx: 0 }); });
});

// ---------- 5. escorregador ----------
{ const comp = Math.hypot(16, 4), ang = Math.atan2(4, 16), g = new THREE.Group(); g.position.set(0, -2, -76); g.rotation.x = -ang; bloco(L, 1.2, comp, 0x46b9ea, [0, -0.6, 0], 0.35, g);
  for (const s of [-1, 1]) { const m = peca(new THREE.CapsuleGeometry(0.55, comp - 1, 8, 20), AZUL, [s * (L / 2 + 0.05), 0.35, 0], 0, g); m.rotation.x = Math.PI / 2; } fixo.add(g);
  const f = new THREE.Group(); f.position.copy(g.position); f.rotation.copy(g.rotation); const t = tela(6, 6, (x, w) => { x.fillStyle = '#46b9ea'; x.fillRect(0, 0, w, w); x.lineCap = 'round'; for (const [cx, c, l] of [[0.17, '#8fe0fa', 40], [0.5, '#6fd0f4', 26], [0.8, '#d6f5ff', 18]]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); for (let y = -10; y <= w + 10; y += 6) x.lineTo(cx * w + Math.sin(y / w * Math.PI * 2 + cx * 9) * 16, y); x.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2.6); const m = new THREE.Mesh(new THREE.PlaneGeometry(L - 1.2, comp - 0.5), comMapa(t, { roughness: 0.22 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.receiveShadow = true; m.renderOrder = 0; f.add(m); texturas.add(f); mundo.userData.agua = t; }
export const bolas = [[-3.6, ROSA, 1], [1.4, AMARELO, 1.2], [4.4, VERDE, 0.95], [-0.8, ROXO, 1.05]].map(([x, cor, r], i) => { const g = new THREE.Group(); // bola de praia, de gomos
  for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 5, 16, k / 6 * Math.PI * 2, Math.PI / 3 + 0.01), toon(k % 2 ? CREME : cor, { jeito: 'liso' })); g.add(m); } for (const s of [-1, 1]) peca(pastilha(r * 0.24, 0.12, 0.05, 20), AMARELO === cor ? ROSA : AMARELO, [0, s * r * 0.98, 0], 0, g); g.rotation.z = 0.5; const q = new THREE.Group(); q.add(g); const a = assar(q); mundo.add(a); return { x, d: 70 + i * 3.4, y: 0, vy: 0, vx: 0, vd: 2, r, g: a, s: 1, espera: 0 }; });

// ---------- 6. esteiras e cogumelos ----------
export const ESTEIRA = { d0: 84.4, d1: 101.6, v: 2.5 };
for (const x of [-6.35, 0, 6.35]) bloco(0.42, 0.26, 17, AMARELO, [x, -3.98, -93], 0.12); for (const x of [-3.2, 3.2]) for (const d of [84.75, 101.25]) { const r = peca(pastilha(0.3, 5.7, 0.12, 20), 0xd8d2e8, [x, -4.05, -d], 0, fixo, [1, 1, 1], 'metal'); r.rotation.z = Math.PI / 2; }
const esteiras = [[-3.18, 1], [3.18, -1]].map(([x, s]) => { const m = adesivo(5.9, 16.2, (q, w, h) => { q.fillStyle = '#3c3554'; q.fillRect(0, 0, w, h); q.fillStyle = '#4a4266'; for (let k = 0; k < 18; k += 2) q.fillRect(0, k * h / 18, w, h / 18); q.strokeStyle = s > 0 ? '#53d37e' : '#ff5a3c'; q.lineWidth = 21; q.lineCap = q.lineJoin = 'round'; for (let k = 0; k < 6; k++) for (let i = 0; i < 3; i++) { const cx = (i + 0.5) * w / 3, cy = (k + 0.5) * h / 6; q.beginPath(); q.moveTo(cx - 32, cy + 14 * s); q.lineTo(cx, cy - 14 * s); q.lineTo(cx + 32, cy + 14 * s); q.stroke(); } }, x, 93, -3.97); m.material.map.wrapT = THREE.RepeatWrapping; return { m, s }; });
export const cogumelos = [[-4.3, 87.4, ROSA], [-1.7, 89.6, VERDE], [3.2, 87.8, AMARELO], [4.8, 91.4, ROSA], [1.4, 93.4, VERDE], [-3.6, 94.6, AMARELO], [4.2, 97.2, VERDE], [-1.2, 98.8, ROSA]].map(([x, d, cor]) => { const g = new THREE.Group(); peca(torno([[0, 0], [0.8, 0], [0.86, 0.1], [0.72, 0.3], [0.58, 0.62], [0.62, 0.86], [0, 0.9]].reverse(), 28), CREME, [0, 0, 0], 0, g); peca(rosca(0.7, 0.09, 6, 22), escuro(CREME, 0.16), [0, 0.32, 0], 0, g).rotation.x = Math.PI / 2;
  peca(torno([[0, 0.78], [0.72, 0.8], [1.02, 0.86], [1.08, 1.0], [0.96, 1.26], [0.66, 1.5], [0.3, 1.6], [0, 1.62]], 34), cor, [0, 0, 0], 0, g, [1, 1, 1], 'liso'); const a = assar(g); a.position.set(x, -4, -d); mundo.add(a); contato(x, d, -4, 1.7); return { x, d, g: a, r: 0.92, p: 0, v: 0 }; });

// ---------- 7. garras ----------
export function desenhaGarra() { const g = new THREE.Group(), topo = new THREE.Group(); peca(cil(0.12, 0.12, 40, 12), 0xb9b2cc, [0, 21.9, 0], 0, topo, [1, 1, 1], 'metal');
  peca(torno([[0, 0.92], [0.66, 0.92], [0.82, 1.0], [0.84, 1.14], [0.74, 1.3], [0.66, 1.62], [0.5, 1.78], [0, 1.8]], 34), AMARELO, [0, 0, 0], 0, topo, [1, 1, 1], 'liso'); peca(rosca(0.8, 0.1, 6, 22), AZUL, [0, 1.08, 0], 0, topo).rotation.x = Math.PI / 2; peca(torno([[0, 1.76], [0.46, 1.78], [0.46, 1.92], [0.26, 2.12], [0.2, 2.4], [0, 2.42]], 28), ROSA, [0, 0, 0], 0, topo, [1, 1, 1], 'liso'); g.add(assar(topo));
  const dedos = [0, 1, 2].map((k) => { const p = new THREE.Group(); p.rotation.y = k / 3 * Math.PI * 2 + 0.4; const f = new THREE.Group(); peca(esfera, AZUL, [0, 0, 0.02], 0, f, [0.24, 0.24, 0.24]); const cv = new THREE.CatmullRomCurve3([[0, 0, 0], [0, -0.3, 0.55], [0, -0.95, 0.6], [0, -1.35, 0.15]].map((v) => new THREE.Vector3(...v))); const t = new THREE.Mesh(new THREE.TubeGeometry(cv, 12, 0.15, 8), toon(0xd8d2e8, { jeito: 'metal' })); f.add(t); peca(rosca(0.19, 0.06, 6, 20), ROSA, [0, -0.62, 0.64], 0, f).rotation.x = Math.PI / 2; peca(esfera, ROSA, [0, -1.35, 0.15], 0, f, [0.24, 0.22, 0.24], 'liso'); const q = assar(f); q.position.set(0, 1.1, 0.5); p.add(q); g.add(p); return q; }); return { g, dedos }; }
export const poseGarra = (dedos, abre) => { for (const q of dedos) q.rotation.x = -abre * 0.55 + (1 - abre) * 0.18; };
export const garras = [[-3, 107.5, 103.6, 110], [3.2, 112, 107, 116], [-1, 117.6, 113, 121]].map(([x, d, d0, d1], i) => {
  const { g, dedos } = desenhaGarra(); g.scale.setScalar(1.2); mundo.add(g); const alvo = new THREE.Group();
  const anel = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.75, 44), new THREE.MeshBasicMaterial({ color: ROSA, transparent: true, depthWrite: false })), disco = new THREE.Mesh(new THREE.CircleGeometry(1.36, 40), new THREE.MeshBasicMaterial({ color: 0x3a1a6b, transparent: true, opacity: 0.4, depthWrite: false })); for (const m of [anel, disco]) { m.rotation.x = -Math.PI / 2; m.renderOrder = 3; alvo.add(m); } alvo.position.y = -3.94; mundo.add(alvo);
  return { g, dedos, alvo, anel, x, d, x0: x, d00: d, d0, d1, t: 0.5 + i * 0.7, est: 'espera', h: 10, abre: 1, presa: null, e: 1 };
});
// trilho por onde as garras correm
for (const x of [-7.9, 7.9]) for (const d of [104, 120]) { peca(torno([[0, -6.4], [0.85, -6.4], [0.9, -6.1], [0.5, -5.6], [0.4, -5], [0.38, 8.6], [0, 8.7]], 24), AZUL, [x, 0, -d]); }
for (const x of [-7.9, 7.9]) { bloco(0.8, 0.8, 18, ROSA, [x, 8.8, -112], 0.3); }
// garras penduradas dentro da máquina (enfeite)
const enfeite = [[-4, 9.2, 4], [4, 8.6, 2]].map(([x, y, d], i) => { const { g, dedos } = desenhaGarra(); g.scale.setScalar(1.1); g.position.set(x, y, -d); poseGarra(dedos, 1); mundo.add(g); return { g, x, i }; });

// ---------- em volta ----------
const nuvens = [];
{ let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const mk = (e) => { const g = new THREE.Group(); for (const [x, y, z, q] of [[0, 0, 0, 1.3], [1.4, -0.2, 0.2, 0.95], [-1.4, -0.25, 0.1, 0.9], [0.6, 0.65, -0.2, 0.85], [-0.6, 0.45, 0.3, 0.8], [2.3, -0.5, 0, 0.6], [-2.2, -0.5, 0, 0.6]]) peca(esferaB, 0xffffff, [x * e, y * e, z * e], 0, g, [q * e, q * e * 0.82, q * e * 0.85]); const w = traco.auto; traco.auto = 0; const a = assar(g); traco.auto = w; a.children.forEach((m) => { m.castShadow = m.receiveShadow = false; }); return a; };
  for (let i = 0; i < 26; i++) { const g = mk(1.2 + r() * 1.5); const x = (i % 2 ? 1 : -1) * (21 + r() * 20); g.position.set(x, -11 + r() * 17, -(i * 6.8 - 12)); mundo.add(g); nuvens.push({ g, x, f: r() * 6 }); }
  const est = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, q = i % 2 ? 0.5 : 1; est[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } est.closePath(); const ge = new THREE.ExtrudeGeometry(est, { depth: 0.24, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 5 }); ge.center();
  for (let i = 0; i < 14; i++) { const g = new THREE.Group(); peca(ge, [AMARELO, ROSA, ROXO][i % 3], [0, 0, 0], 0, g, [0.85, 0.85, 0.85], 'liso'); const a = assar(g), x = (i % 2 ? -1 : 1) * (11 + r() * 3); a.position.set(x, perfil(i * 10) + 2.4 + r() * 4, -(14 + i * 9)); mundo.add(a); nuvens.push({ g: a, x, f: r() * 6, gira: 1 }); }
  // plateia: pelúcias gigantes sentadas nas nuvens
  traco.auto = 0; traco.v = 1; [['pitu', -21, -3, 44, 0.9], ['pacoca', 22, -5, 74, -0.9], ['gata', -22, -7, 108, 0.8], ['quiabo', 21, -4, 128, -0.8]].forEach(([id, x, y, d, ry]) => { const b = criarBoneco(id, {}, 11); b.raiz.position.set(x, y - 2, -d); b.raiz.rotation.y = ry; b.pernas.forEach((p) => { p.rotation.x = -1.45; }); b.raiz.traverse((o) => { o.castShadow = o.receiveShadow = false; }); mundo.add(b.raiz); const n = mk(3.4); n.position.set(x, y - 2.2, -d); mundo.add(n); nuvens.push({ g: n, x, f: 0, fixa: 1 }); nuvens.push({ boneco: b, f: d }); }); traco.v = 0; traco.auto = 0.05; }
// a pista é juntada em pedaços, para o celular só desenhar o que aparece
{ const partes = {}; for (const o of [...fixo.children]) { const k = Math.floor((-o.position.z + 10) / 26); (partes[k] ??= new THREE.Group()).add(o); } for (const k in partes) mundo.add(assar(partes[k])); }
mundo.add(texturas); mundo.background = ceu('#7fd0f0', '#97dcf6', 0.4, null); mundo.fog = new THREE.Fog(0xbfe9f8, 70, 260); traco.auto = 0;
traco.v = 1;

// ---------- chão ----------
export const NADA = -99;
export function chaoEm(x, d, quem) {
  const f = 0.2; let h = NADA, em = null;
  if (Math.abs(x) < L / 2 + f) { for (const p of pisos) if (d > p.d0 - f && d < p.d1 + f && p.y > h) h = p.y; if (d >= RAMPA.d0 && d <= RAMPA.d1) { h = Math.max(h, yRampa(d)); em = 'rampa'; } }
  if (d > 31 && d < 49) {
    for (const a of almofadas) if (Math.hypot(x - a.x, d - a.d) < a.r + 0.1 && a.y > h) { h = a.y; em = a; }
    for (const g of gangorras) if (Math.abs(x - g.x) < g.l + f && Math.abs(d - g.d) < g.c + f) { const y = 0.03 + (x - g.x) * Math.tan(g.a); if (y > h) { h = y; em = g; } }
  }
  if (quem) quem.em = em; return h;
}

// ---------- física das peças ----------
// sorteio com semente: na sala, todos os aparelhos sorteiam a mesma coisa
let sem = 1; export const semeia = (n) => { sem = n >>> 0 || 1; }; const acaso = () => { sem = (sem + 0x6d2b79f5) >>> 0; let t = sem; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export function mexer(tempo, dt, gente) {
  for (const g of giros) { g.w += (g.w0 - g.w) * Math.min(1, 1.3 * dt); g.a += g.w * dt; }                       // perde velocidade quando bate em alguém e recupera
  for (const a of almofadas) { const n = a.x0 + Math.sin(tempo * 1.2) * a.anda; a.vx = (n - a.x) / dt; a.x = n; a.vy += (-46 * a.y - 5 * a.vy) * dt; a.y += a.vy * dt; }   // mola
  for (const g of gangorras) { let f = 0; for (const c of gente) if (c.em === g && c.chao) f += c.x - g.x; g.w += (-1.5 * f - 3.2 * g.a - 2.2 * g.w) * dt; g.a += g.w * dt; if (Math.abs(g.a) > 0.3) { g.a = Math.sign(g.a) * 0.3; g.w *= -0.2; } }   // inclina com o peso
  for (const p of pendulos) { p.w += -p.w0 * p.w0 * Math.sin(p.a) * dt; const A = Math.hypot(p.a, p.w / p.w0); p.w *= 1 + (p.amp - A) * 0.9 * dt; p.a += p.w * dt; const x = p.px + Math.sin(p.a) * COMP; p.vx = p.w * COMP * Math.cos(p.a); p.x = x; p.y = ALT - Math.cos(p.a) * COMP; }
  for (let i = 0; i < bolas.length; i++) { const b = bolas[i];
    if (b.espera > 0) { b.espera -= dt; b.s = 0; if (b.espera <= 0) { b.x = (acaso() * 2 - 1) * 5; b.d = 69.6; b.y = 7; b.vy = 0; b.vx = (acaso() - 0.5) * 3; b.vd = 1.5; } continue; }
    b.s = Math.min(1, b.s + dt * 5); b.vy -= 22 * dt; b.y += b.vy * dt; const y = (b.d < RAMPA.d1 ? yRampa(b.d) : -4) + b.r; if (b.y <= y) { b.vy = b.vy < -4 ? -b.vy * 0.45 : 0; b.y = y; b.vd = Math.min(8, b.vd + 3.6 * dt); }
    b.x += b.vx * dt; b.d += b.vd * dt; const m = L / 2 - 0.4 - b.r; if (Math.abs(b.x) > m) { b.x = Math.sign(b.x) * m; b.vx *= -0.8; }
    for (let j = i + 1; j < bolas.length; j++) { const c = bolas[j]; if (c.espera > 0) continue; const dx = c.x - b.x, dd = c.d - b.d, q = Math.hypot(dx, dd) || 1, s = b.r + c.r; if (q < s && Math.abs(b.y - c.y) < s) { const nx = dx / q, nd = dd / q, k = (s - q) / 2; b.x -= nx * k; b.d -= nd * k; c.x += nx * k; c.d += nd * k; const v = (b.vx - c.vx) * nx + (b.vd - c.vd) * nd; if (v > 0) { b.vx -= v * nx; b.vd -= v * nd; c.vx += v * nx; c.vd += v * nd; } } }
    if (b.d > RAMPA.d1 - 0.6) { b.s -= dt * 9; if (b.s <= 0) b.espera = 0.6 + acaso() * 1.2; }
  }
  for (const c of cogumelos) { c.v += (-260 * c.p - 13 * c.v) * dt; c.p += c.v * dt; }
}
const BOLAS0 = bolas.map((b) => [b.x, b.d]);
export function zerarPista() { bolas.forEach((b, i) => Object.assign(b, { x: BOLAS0[i][0], d: BOLAS0[i][1], y: 0, vy: 0, vx: 0, vd: 2, s: 1, espera: 0 })); almofadas.forEach((a) => { a.x = a.x0; a.y = a.vy = 0; }); cogumelos.forEach((c) => { c.p = c.v = 0; }); giros.forEach((g, i) => { g.w = g.w0; g.a = i ? 1.3 : 0.5; }); gangorras.forEach((g, i) => { g.a = i ? -0.1 : 0.1; g.w = 0; }); pendulos.forEach((p, i) => { p.a = p.amp * (i % 2 ? 1 : 0.9); p.w = 0; }); garras.forEach((g, i) => { g.est = 'espera'; g.t = 0.5 + i * 0.7; g.presa = null; g.minha = false; g.abre = 1; g.h = 10; g.x = g.x0; g.d = g.d00; }); }

// ---------- desenho das peças ----------
// foco: onde a câmera está olhando. O que fica entre a câmera e a personagem encolhe até sumir, sem piscar.
const some = (o, d, foco, dt) => { const alvo = d < foco.d - 2.6 && d > foco.d - foco.dist - 3 ? 0 : 1; o.vis = (o.vis ?? 1) + (alvo - (o.vis ?? 1)) * Math.min(1, 14 * dt); return o.vis < 0.02 ? 0.0001 : o.vis; };
export function desenhaPista(tempo, dt, foco) {
  for (const g of giros) { g.e.rotation.y = g.a; g.no.scale.setScalar(some(g, g.d, foco, dt)); }
  for (const a of almofadas) a.g.position.set(a.x, a.y, -a.d);
  for (const g of gangorras) g.g.rotation.z = g.a;
  for (const p of pendulos) { p.e.rotation.z = p.a; const s = some(p, p.d, foco, dt); p.e.scale.setScalar(s); p.e.visible = s > 0.01; }
  for (const b of bolas) { const s = Math.max(0.0001, b.s) * some(b, b.d, foco, dt); b.g.scale.setScalar(s); b.g.position.set(b.x, b.y - (1 - Math.min(1, b.s)) * b.r, -b.d); b.g.rotation.x -= b.vd / b.r * dt; b.g.rotation.z -= b.vx / b.r * dt * 0.5; }
  for (const c of cogumelos) { const p = Math.max(-0.32, Math.min(0.3, c.p)); c.g.scale.set(1 - p * 0.6, 1 + p, 1 - p * 0.6); }
  for (const e of esteiras) e.m.material.map.offset.y = (e.m.material.map.offset.y - e.s * dt * ESTEIRA.v / 16.8 + 1) % 1;
  for (const g of garras) { g.g.position.set(g.x, g.h - 4, -g.d); poseGarra(g.dedos, g.abre); const s = g.minha ? 1 : some(g, g.d, foco, dt); g.g.scale.set(1.2 * s, 1.2, 1.2 * s); g.g.visible = s > 0.01; const v = g.est === 'mira' || g.est === 'trava' || g.est === 'desce'; g.alvo.visible = v; g.alvo.position.x = g.x; g.alvo.position.z = -g.d; const q = g.est === 'mira' ? 1.3 : 1.02 + Math.sin(tempo * 30) * 0.05; g.alvo.scale.set(q, 1, q); g.anel.material.opacity = g.est === 'mira' ? 0.6 : 1; }
  for (const e of enfeite) { e.g.position.x = e.x + Math.sin(tempo * 0.7 + e.i * 2) * 0.9; e.g.rotation.z = Math.cos(tempo * 0.7 + e.i * 2) * 0.03; }
  longe(foco); mundo.userData.agua.offset.y = (mundo.userData.agua.offset.y + dt * 0.7) % 1;
  for (const q of nuvens) { if (q.fixa) continue; if (q.boneco) { const b = q.boneco; b.cab.rotation.z = Math.sin(tempo * 1.3 + q.f) * 0.08; b.bracos.forEach((p, i) => { p.rotation.x = -2.4; p.rotation.z = (i ? 1 : -1) * (0.45 + Math.sin(tempo * 3 + q.f + i) * 0.25); }); continue; } q.g.position.x = q.x + Math.sin(tempo * 0.3 + q.f) * 0.7; if (q.gira) q.g.rotation.y = tempo * 0.9 + q.f; }
}
// o que está muito longe perde o contorno, e a plateia fora do quadro nem é desenhada: alivia o celular
const soltos = mundo.children.filter((o) => o !== texturas && o.position.z !== 0).map((o) => { const l = []; o.traverse((m) => { if (m.material === matContorno) l.push(m); }); return { o, l, v: true, grande: Math.abs(o.position.x) > 18 }; });
let vezL = 0; function longe(foco) { if (vezL++ % 12) return; const z = foco ? -(foco.d || 0) : 0; for (const q of soltos) { const f = z - q.o.position.z, v = f < 42; if (q.grande) q.o.visible = f < 85 && f > -14; if (v !== q.v) { q.v = v; for (const m of q.l) m.visible = v; } } }
