// Ferramentas de cenário do Plushover: blocos fofos, peças torneadas, adesivos e pisos.
// Tudo que é criado entra no "grupo da vez" (emGrupo), assim cada módulo monta o seu pedaço.
import { THREE, comMapa, ROSA, AZUL, AMARELO, CREME, toon, matContorno, malha, caixaArred } from './base.js?v=9';
export const ROXO = 0x7b5cff, VERDE = 0x53d37e, CEU = 0x8fd9f2, VERM = 0xff472f, ROSAC = 0xff8fc0, LILAS = 0xb9a3ff, L = 14;
let fixo = new THREE.Group(), texturas = new THREE.Group(); export const emGrupo = (f, t) => { fixo = f; texturas = t; };
export const claro = (c, k) => new THREE.Color(c).lerp(new THREE.Color(0xffffff), k).getHex(), escuro = (c, k) => new THREE.Color(c).lerp(new THREE.Color(0x1b1450), k).getHex();

export function ceu(c1 = '#8fd9f2', c2 = '#a4e2f7', cy = 0.4, base = null) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, 1024, 1024); x.fillStyle = c2;
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; x.beginPath(); x.moveTo(512, 1024 * cy); x.arc(512, 1024 * cy, 1300, a, a + Math.PI / 18); x.fill(); }
  { const g = x.createRadialGradient(512, 1024 * cy, 20, 512, 1024 * cy, 620); g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(0.35, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); }
  if (base) { const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, base[0]); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, base[1]); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function bloco(l, a, p, cor, pos, r = 0.3, pai = fixo, seg = 2, jeito = 'fosco') { const m = new THREE.Mesh(caixaArred(l, a, p, r, seg), toon(cor, { jeito })); m.position.set(...pos); m.castShadow = m.receiveShadow = true; pai.add(m); return m; }
export const cil = (r1, r2, a, seg = 28) => new THREE.CylinderGeometry(r1, r2, a, seg);
export function peca(geo, cor, pos, linha = 0, pai = fixo, esc = [1, 1, 1], jeito = 'fosco') { const m = malha(geo, toon(cor, { jeito }), pos, esc, linha); m.castShadow = m.receiveShadow = true; pai.add(m); return m; }
// peça torneada: perfil [raio, altura] com a curva lisa (pilares, bases, botões)
export const torno = (pts, seg = 20) => { seg = Math.min(seg, 24); const c = new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'catmullrom', 0.15); return new THREE.LatheGeometry(c.getPoints(Math.round(pts.length * 1.5)).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), seg); };
export const pastilha = (r, a, b = 0.12, seg = 22) => new THREE.LatheGeometry([[0, -a / 2], [r - b, -a / 2], [r - b * 0.3, -a / 2 + b * 0.3], [r, -a / 2 + b], [r, a / 2 - b], [r - b * 0.3, a / 2 - b * 0.3], [r - b, a / 2], [0, a / 2]].map(([x, y]) => new THREE.Vector2(x, y)), Math.min(seg, 24));
export const faixa = (r, a, seg = 18) => new THREE.CylinderGeometry(r, r, a, seg);   // anel pintado em volta de um poste: leve
export const rosca = (R, r, a = 6, b = 24) => new THREE.TorusGeometry(R, r, a, b);
export function tela(l, p, desenho, px = 56) { const c = document.createElement('canvas'); c.width = Math.round(l * px); c.height = Math.round(p * px); desenho(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export function noChao(geo, mat, x, d, y, pai = texturas, ordem = 1) { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, -d); m.renderOrder = ordem; m.receiveShadow = !mat.isMeshBasicMaterial; pai.add(m); return m; }
export const adesivo = (l, p, desenho, x, d, y = 0.02, pai = texturas) => noChao(new THREE.PlaneGeometry(l, p), comMapa(tela(l, p, desenho)), x, d, y, pai);
export const chapado = (geo, cor, x, d, y) => noChao(geo, new THREE.MeshLambertMaterial({ color: cor, transparent: true, depthWrite: false }), x, d, y);
export function seta(x, d, cor, y = 0.03) { adesivo(3, 1.7, (q, w, h) => { q.strokeStyle = cor; q.lineWidth = 28; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(24, h - 20); q.lineTo(w / 2, 22); q.lineTo(w - 24, h - 20); q.stroke(); }, x, d, y); }
export function placa(txt, l, a, pos, tam, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, a), comMapa(tela(l, a, (x, w, h) => { x.fillStyle = '#fff6e6'; x.font = `800 ${tam}px Unbounded, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(90,0,40,.55)'; x.shadowOffsetY = 9; x.fillText(txt, w / 2, h * 0.52); }, 90))); m.position.set(...pos); m.rotation.y = ry; texturas.add(m); return m; }
export const xadrez = (d, y) => adesivo(L - 1.3, 1.4, (x, w, h) => { const n = 20, q = w / n; for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { x.fillStyle = (i + k) % 2 ? '#2a2440' : '#fff6e6'; x.fillRect(i * q, k * h / 2, q, h / 2); } }, 0, d, y);
// sombrinha de contato: o escurinho embaixo de tudo que encosta no chão
export const somb = (() => { const f = (g) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); g(x); const t = new THREE.CanvasTexture(c); return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }); }; return { bola: f((x) => { const g = x.createRadialGradient(64, 64, 20, 64, 64, 64); x.fillStyle = 'rgba(27,20,80,.2)'; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.fill(); }), faixa: f((x) => { const g = x.createLinearGradient(0, 0, 0, 128); x.fillStyle = 'rgba(27,20,80,.34)'; x.fillRect(0, 0, 128, 74); }) }; })();
export const contato = (x, d, y, r, pai = texturas) => noChao(new THREE.PlaneGeometry(r * 2, r * 2), somb.bola, x, d, y + 0.035, pai, 2);

const feitas = new Map(); export const lajota = (cor, tipo) => { const ch = cor + tipo; if (!feitas.has(ch)) feitas.set(ch, lajota1(cor, tipo)); const t = feitas.get(ch).clone(); t.needsUpdate = true; return t; };
const lajota1 = (cor, tipo) => {   // acolchoado: dois tons, vinco com luz e sombra em cada emenda, e costura
  const h = (c) => '#' + new THREE.Color(c).getHexString(), a = h(cor), b = h(claro(cor, 0.2)), esc = h(new THREE.Color(cor).multiplyScalar(0.72).lerp(new THREE.Color(0x7b3fd0), 0.08).getHex()), luz = h(claro(cor, 0.5)), t = tela(4, 4, (x, w) => {
    x.lineCap = 'round'; const m = w / 2, vinco = (pts) => { for (const [dx, dy, c, l] of [[3, 3, luz, 5], [0, 0, esc, 5]]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); pts.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](u + dx, v + dy)); x.stroke(); } }, ponto = (pts) => { x.save(); x.setLineDash([13, 11]); x.strokeStyle = esc; x.globalAlpha = 0.45; x.lineWidth = 3.5; x.beginPath(); pts.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](u, v)); x.stroke(); x.restore(); };
    x.fillStyle = a; x.fillRect(0, 0, w, w); x.fillStyle = b;
    if (tipo === 'losango') { const q = [[m, 0], [w, m], [m, w], [0, m]]; x.beginPath(); q.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](u, v)); x.fill(); vinco([...q, q[0]]); const s = 0.82, r = q.map(([u, v]) => [m + (u - m) * s, m + (v - m) * s]); ponto([...r, r[0]]); }
    else if (tipo === 'faixa') { for (let i = -1; i < 3; i++) { x.beginPath(); x.moveTo(i * w, w); x.lineTo(i * w + m, w); x.lineTo(i * w + w * 1.5, 0); x.lineTo(i * w + w, 0); x.fill(); } for (let i = -2; i < 4; i++) { vinco([[i * m, w], [i * m + w, 0]]); ponto([[i * m + 18, w], [i * m + w + 18, 0]]); } }
    else { x.fillRect(0, 0, m, m); x.fillRect(m, m, m, m); for (const q of [0, m, w]) { vinco([[q, 0], [q, w]]); vinco([[0, q], [w, q]]); } for (const u of [0, m]) for (const v of [0, m]) { const k = 17; ponto([[u + k, v + k], [u + m - k, v + k], [u + m - k, v + m - k], [u + k, v + m - k], [u + k, v + k]]); } } }, 80); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
// moldura do piso: sombra macia onde o acolchoado encontra a borda, e a costura em cima da borda
let matMoldura = null; const moldura = () => { if (matMoldura) return matMoldura; const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); x.fillStyle = 'rgba(70,30,110,.2)'; x.fillRect(0, 0, 64, 9); x.fillStyle = 'rgba(196,150,190,.95)'; x.beginPath(); x.roundRect(12, 35, 38, 6, 3); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; matMoldura = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }); return matMoldura; };
function bordado(x0, x1, l0, l1, y) {   // quatro tiras numa peça só; dentro: onde começa a tira, fora: onde ela acaba
  const d = 0.86, f = 0.06, a = [[x0 + f, -l0 - f], [x1 - f, -l0 - f], [x1 - f, -l1 + f], [x0 + f, -l1 + f]], b = [[x0 + d, -l0 - d], [x1 - d, -l0 - d], [x1 - d, -l1 + d], [x0 + d, -l1 + d]], P = [], U = [], I = []; if (x1 - x0 < 2.2 || l1 - l0 < 2.2) return;
  for (let i = 0; i < 4; i++) { const k = (i + 1) % 4, c = Math.hypot(a[k][0] - a[i][0], a[k][1] - a[i][1]), n = Math.round(c / 0.62), e = (d - f) / c * n, v = P.length / 3; for (const [q, u, w] of [[a[i], 0, 0], [a[k], n, 0], [b[k], n - e, 1], [b[i], e, 1]]) { P.push(q[0], y, q[1]); U.push(u, w); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, moldura()); m.renderOrder = 1; texturas.add(m);
}
// piso inflado, com borda fofa, saia de gomos e desenho em dois tons. l0/l1: começo e fim, x0/x1: lados
export function chao(m, l0, l1, { x0 = -L / 2, x1 = L / 2, y = 0, cor = m.cor, tipo = m.tipo || 'quadro', beira = CREME, saia = null, em = null, liso = false } = {}) {
  m.pisos.push({ x0, x1, l0, l1, y, em }); const p = l1 - l0, c = (l0 + l1) / 2, w = x1 - x0, cx = (x0 + x1) / 2, s1 = saia ?? cor, s2 = claro(s1, 0.24); bloco(w - 0.1, 1.5, p - 0.12, cor, [cx, y - 0.75, -c], 0.42);
  if (!liso && w > 2 && p > 2) { const mapa = lajota(cor, tipo); mapa.repeat.set((w - 1.5) / 4, (p - 1.4) / 4); noChao(new THREE.PlaneGeometry(w - 1.5, p - 1.4), comMapa(mapa), cx, c, y + 0.012, texturas, 0); }
  for (const s of [-1, 1]) bloco(0.62, 0.42, p - 0.1, beira, [cx + s * (w / 2 - 0.32), y - 0.13, -c], 0.2); for (const l of [l0 + 0.36, l1 - 0.36]) bloco(w - 0.1, 0.42, 0.62, beira, [cx, y - 0.13, -l], 0.2);
  bordado(x0, x1, l0, l1, y + 0.085);
  const n = Math.max(1, Math.round((p - 0.4) / 3.4)), lp = (p - 0.3) / n; for (let i = 0; i < n; i++) for (const s of [-1, 1]) bloco(0.7, 1.35, lp - 0.05, i % 2 ? s1 : s2, [cx + s * (w / 2 - 0.12), y - 1.05, -(l0 + 0.15 + lp * (i + 0.5))], 0.3, fixo, 1);
  const k = p < 5 ? 1 : Math.max(1, Math.round(w / 3.5)), lx = (w - 0.3) / k; for (let i = 0; i < k; i++) for (const l of [l0 + 0.37, l1 - 0.37]) bloco(lx - 0.05, 1.35, 0.7, i % 2 ? s2 : s1, [x0 + 0.15 + lx * (i + 0.5), y - 1.05, -l], 0.3, fixo, 1);
  if (w > 3.4) bloco(w - 2, 2, Math.max(1.4, p - 2), AZUL, [cx, y - 2.4, -c], 0.6, fixo, 1);
}

// ---------- corpo do bichinho: mesma medida do desenho ----------
// em pé ele tem 0,55 de raio; rolando no ar ou de barriga ocupa mais espaço
export const corpo = (c) => (c.barriga || c.mergulho ? 0.66 : c.tombo > 0 ? 0.78 : 0.55), ALTURA = 1.5;
// tira o bichinho de dentro de um objeto, um pouquinho por vez, e zera a velocidade que o levava para lá
export function sai(c, nx, nl, falta, max = 0.15) { if (falta <= 0) return; const k = Math.min(max, falta), v = c.vx * nx + c.vd * nl; c.x += nx * k; c.d += nl * k; if (v < 0) { c.vx -= v * nx; c.vd -= v * nl; } }

// recados do cenário para os efeitos (caixa caiu, placa rachou, cogumelo apertado...)
export const recados = []; export const avisa = (tipo, m, x, l, y = 0, cor = 0) => { if (recados.length < 30) recados.push({ tipo, x, d: m.d0 + l, y: m.y0 + y, cor }); };
