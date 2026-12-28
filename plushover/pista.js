// A pista do Plushover: monta os módulos sorteados em fila e responde onde é chão, o que se mexe e o que aparece.
// d = distância percorrida (o mundo anda para -z). x = lado. y = altura.
import { THREE, traco, ROSA, AZUL, AMARELO, CREME, matContorno, esferaB, assar, comMapa, paraRepetir } from './base.js?v=12';
import { criarBoneco } from './bonecos.js?v=12';
import { ROXO, L, bloco, cil, peca, torno, seta, placa, xadrez, somb, contato, noChao, adesivo, tela, chao, lajota, emGrupo, ceu, corpo, sai, avisa, recados } from './pecas.js?v=12';
import { MODULOS, CATEGORIAS, sorteia, desenhaGarra, poseGarra } from './modulos.js?v=12';
export { corpo, sai, recados, adesivo, noChao, lajota, tela, L, bloco, cil, peca, ceu, desenhaGarra, poseGarra, MODULOS, CATEGORIAS, sorteia };
await Promise.race([document.fonts?.load?.('800 40px Unbounded'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});   // as placas são pintadas com esta letra
export const mundo = new THREE.Scene(), NADA = -99;
// sorteio com semente: na sala, todos os aparelhos sorteiam a mesma coisa
let sem = 1; const acaso = () => { sem = (sem + 0x6d2b79f5) >>> 0; let t = sem; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const semSorteio = (n) => { let s = n >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---------- o que nunca muda: largada, chegada e o céu em volta ----------
const G = () => new THREE.Group(), ligado = (f) => { traco.v = 0; traco.auto = 0.05; try { return f(); } finally { traco.v = 1; traco.auto = 0; } };
const nada = () => ({ pisos: [], sup: [], obs: [], garras: [], solidos: [], cor: AMARELO, tipo: 'losango' });
const fecha = (m) => { m.g.add(assar(m.est)); m.g.add(m.tex); };
const larg = Object.assign(nada(), { g: G(), est: G(), tex: G(), d0: 0, y0: 0, comp: 10 }), cheg = Object.assign(nada(), { cor: 0xffe3b0, g: G(), est: G(), tex: G(), d0: 0, y0: 0, comp: 38 });
ligado(() => {
  emGrupo(larg.est, larg.tex); chao(larg, -9, 10); for (let i = 0; i < 5; i++) adesivo(2, 3.6, (x, w, h) => { x.fillStyle = 'rgba(255,246,230,.75)'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 26); x.fill(); x.fillStyle = '#f8135b'; x.font = '800 84px Unbounded, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), w / 2, h / 2 + 4); }, (i - 2) * 2.6, 3, 0.03); xadrez(7.2, 0.03);
  const pilar = (x, d, a, y0, cor = AZUL) => { larg.solidos.push({ x, l: d, r: 0.95, y0: -1, y1: 12 }); peca(torno([[0, 0], [0.95, 0], [1, 0.12], [0.95, 0.4], [0.62, 0.55], [0.6, 0.7]]), AMARELO, [x, y0, -d]); peca(cil(0.52, 0.56, a, 24), cor, [x, y0 + a / 2, -d]); contato(x, d, y0, 1.7); };
  for (const x of [-7.4, 7.4]) for (const d of [-8.6, 9.4]) pilar(x, d, 12, -0.2);
  for (const z of [-9.4, 8.6]) { bloco(17.4, 2.8, 1.7, ROSA, [0, 12.6, z], 0.6); for (const y of [11.35, 13.85]) bloco(17.7, 0.42, 2, AMARELO, [0, y, z], 0.2); } for (const x of [-7.6, 7.6]) { bloco(1.7, 2.8, 17.6, ROSA, [x, 12.6, -0.4], 0.6); for (const y of [11.35, 13.85]) bloco(2, 0.42, 17.8, AMARELO, [x, y, -0.4], 0.2); }
  for (const x of [-7.4, 7.4]) for (const d of [-8.6, 9.4]) for (const y of [2.4, 5, 7.6]) { peca(cil(0.6, 0.6, 0.5, 24), CREME, [x, y, -d]); }
  placa('PLUSHOVER', 14, 2, [0, 12.6, -10.28], 150, Math.PI); fecha(larg);
  // chegada: três degraus e o arco. Aqui l = 0 é o pé do primeiro degrau, e a linha fica em l = 16
  emGrupo(cheg.est, cheg.tex); [[0, 4, AMARELO, 0.8], [4, 8, ROSA, 1.6], [8, 12, 0x3aa7e0, 2.4]].forEach(([a, b, cor, y]) => chao(cheg, a, b, { cor, y, tipo: 'faixa' })); chao(cheg, 12, 38, { y: 3.2 }); for (const [l, y] of [[0, 0], [4, 0.8], [8, 1.6], [12, 2.4]]) noChao(new THREE.PlaneGeometry(L - 0.4, 1.5), somb.faixa, 0, l - 0.75, y + 0.03, undefined, 2);
  for (const x of [-7.4, 7.4]) cheg.solidos.push({ x, l: 16, r: 0.86, y0: 3, y1: 12 }); const arco = G(), arcoT = G(); xadrez(16, 3.23); emGrupo(arco, arcoT);
  // chegada: arco inflado, em faixas largas
{ const cs = [ROSA, CREME, AZUL, CREME, ROSA], P = [[7.4, -0.1], [7.4, 4], [7.3, 7.4], [5.6, 10.2], [2.4, 11.6], [0, 11.8], [-2.4, 11.6], [-5.6, 10.2], [-7.3, 7.4], [-7.4, 4], [-7.4, -0.1]], cv = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  cs.forEach((c, i) => { const q = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, k) => cv.getPointAt((i + k / 8) / 5))); peca(new THREE.TubeGeometry(q, 14, 0.85, 14), c, [0, 0, 0], 0, arco, [1, 1, 1], 'liso'); }); for (const x of [-7.4, 7.4]) contato(x, 0, 0, 1.9);
  bloco(13.2, 2.5, 1.2, ROSA, [0, 7.4, 0], 0.6); bloco(13.6, 2.1, 0.9, AMARELO, [0, 7.4, 0 - 0.2], 0.6); placa('CHEGADA', 12, 2.1, [0, 7.4, 0 + 0.63], 172); }
  for (const x of [-7.4, 7.4]) { peca(torno([[0, -0.1], [1.25, -0.1], [1.3, 0.05], [1.2, 0.4], [0.98, 0.52], [0, 0.55]], 24), AMARELO, [x, 0, 0], 0, arco); }
  arco.position.set(0, 3.2, -16); arcoT.position.copy(arco.position); cheg.est.add(arco); cheg.tex.add(arcoT); fecha(cheg);
});
const LINHA = 16, enfeite = ligado(() => [[-4, 9.2, 4], [4, 8.6, 2]].map(([x, y, d], i) => { const { g, dedos } = desenhaGarra(); g.scale.setScalar(1.1); g.position.set(x, y, -d); poseGarra(dedos, 1); mundo.add(g); return { g, x, i }; }));
traco.v = 0; traco.auto = 0.05;
// ---------- em volta ----------
const nuvens = [], bandos = []; let nuvem = null, estrela = null;
{ let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const mk = (e) => { const g = new THREE.Group(); for (const [x, y, z, q, c] of [[0, 0.1, 0, 1.35, 0], [1.35, -0.1, 0.15, 1.02, 0], [-1.4, -0.12, 0.1, 0.98, 0], [0.62, 0.75, -0.15, 0.92, 0], [-0.55, 0.6, 0.2, 0.86, 0], [2.45, -0.42, 0, 0.66, 0], [-2.35, -0.44, 0, 0.62, 0], [0.4, -0.5, 0.35, 0.95, 1], [-0.9, -0.55, 0.3, 0.75, 1], [1.7, -0.6, 0.25, 0.68, 1]]) peca(esferaB, c ? 0xe4ecff : 0xffffff, [x * e, y * e, z * e], 0, g, [q * e, q * e * 0.8, q * e * 0.82]); const w = traco.auto; traco.auto = 0; const a = assar(g); traco.auto = w; a.children.forEach((m) => { m.castShadow = m.receiveShadow = false; }); return a; }; nuvem = mk;
  // nuvens e estrelas: um desenho só para todas, e apenas as que estão por perto
  { const n = mk(1).children[0], im = new THREE.InstancedMesh(n.geometry, paraRepetir(n.material), 44), l = []; for (let i = 0; i < 44; i++) { const e = 1.2 + r() * 1.5; l.push({ e, x: (i % 2 ? 1 : -1) * (21 + r() * 20), y: -11 + r() * 17, z: -(i * 6.8 - 12), f: r() * 6 }); } im.frustumCulled = false; im.userData.pinta = false; mundo.add(im); bandos.push({ im: [im], l }); }
  const est = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, q = i % 2 ? 0.5 : 1; est[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } est.closePath(); const ge = new THREE.ExtrudeGeometry(est, { depth: 0.24, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 2 }); ge.center(); estrela = ge;
  { const g = new THREE.Group(); peca(ge, 0xffffff, [0, 0, 0], 0, g, [1, 1, 1], 'liso'); const p = assar(g).children, l = [], c = new THREE.Color(); for (let i = 0; i < 24; i++) l.push({ e: 0.85, x: (i % 2 ? -1 : 1) * (11 + r() * 3), y: 2.4 + r() * 4, z: -(14 + i * 9), f: r() * 6, gira: 1, cor: [AMARELO, ROSA, ROXO][i % 3] }); const im = p.map((m) => { const q = new THREE.InstancedMesh(m.geometry, paraRepetir(m.material), 24); q.frustumCulled = false; mundo.add(q); return q; }); for (let i = 0; i < 24; i++) im[0].setColorAt(i, c.set(0xffffff)); bandos.push({ im, l, pinta: 1 }); }
  // balões listrados, bem ao fundo
  for (let i = 0; i < 7; i++) { const g = new THREE.Group(), c = [ROSA, 0x3aa7e0, AMARELO, 0x53d37e, ROXO][i % 5], N = 10; traco.auto = 0; for (let k = 0; k < N; k++) { const q = new THREE.SphereGeometry(1.7, 2, 9, k / N * Math.PI * 2, Math.PI * 2 / N + 0.01, 0, Math.PI * 0.86), p = q.attributes.position; for (let v = 0; v < p.count; v++) { const y = p.getY(v); if (y < 0) { const f = 1 + y * 0.12; p.setXYZ(v, p.getX(v) * f, y * 1.18, p.getZ(v) * f); } } q.computeVertexNormals(); peca(q, k % 2 ? CREME : c, [0, 0, 0], 0, g); } peca(new THREE.CylinderGeometry(0.62, 0.52, 0.22, 12), AZUL, [0, -1.84, 0], 0, g); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) peca(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 5), 0x8a6a4a, [a * 0.28, -2.3, b * 0.28], 0, g); bloco(0.75, 0.55, 0.75, 0xc98a4b, [0, -2.9, 0], 0.14, g); bloco(0.84, 0.14, 0.84, CREME, [0, -2.62, 0], 0.06, g, 1); const a = assar(g), x = (i % 2 ? -1 : 1) * (17 + r() * 9), y = 4 + r() * 6; a.traverse((o) => { o.castShadow = o.receiveShadow = false; }); a.position.set(x, y, -(20 + i * 31)); a.scale.setScalar(1.1 + r() * 0.5); mundo.add(a); nuvens.push({ g: a, x, y, f: r() * 6, balao: 1 }); }
  // plateia: pelúcias gigantes sentadas nas nuvens
  traco.auto = 0; traco.v = 1; [['pitu', -21, -3, 44, 0.9], ['pacoca', 22, -5, 78, -0.9], ['gata', -22, -5, 116, 0.8], ['quiabo', 21, -4, 150, -0.8], ['madame', -21, -5, 188, 0.8]].forEach(([id, x, y, d, ry]) => { const b = criarBoneco(id, {}, 11); b.raiz.position.set(x, y - 2, -d); b.raiz.rotation.y = ry; b.pernas.forEach((p) => { p.rotation.x = -1.45; }); b.raiz.traverse((o) => { o.castShadow = o.receiveShadow = false; }); mundo.add(b.raiz); const n = mk(3.4); n.position.set(x, y - 2.2, -d); mundo.add(n); nuvens.push({ g: n, x, f: 0, fixa: 1 }); nuvens.push({ boneco: b, f: d }); }); traco.v = 0; traco.auto = 0.05; }
traco.v = 1; traco.auto = 0; mundo.add(larg.g, cheg.g); mundo.background = ceu('#78ccf0', '#93daf6', 0.4, ['rgba(40,120,225,.30)', 'rgba(255,255,255,.38)']); mundo.fog = new THREE.Fog(0xa9e0f6, 36, 66);
const plateia = mundo.children.filter((o) => Math.abs(o.position.x) > 14 && o !== larg.g && o !== cheg.g), bM = new THREE.Matrix4(), bQ = new THREE.Quaternion(), bE = new THREE.Euler(), bP = new THREE.Vector3(), bS = new THREE.Vector3(), bC = new THREE.Color();
function desenhaBandos(tempo, z) { for (let b = 0; b < bandos.length; b++) { const B = bandos[b]; let n = 0; for (let i = 0; i < B.l.length; i++) { const q = B.l[i], f = -q.z - z; if (f < -14 || f > 72) continue; bM.compose(bP.set(q.x + Math.sin(tempo * 0.3 + q.f) * 0.7, q.y, q.z), bQ.setFromEuler(bE.set(0, q.gira ? tempo * 0.9 + q.f : 0, 0)), bS.setScalar(q.e)); for (let k = 0; k < B.im.length; k++) B.im[k].setMatrixAt(n, bM); if (B.pinta) B.im[0].setColorAt(n, bC.set(q.cor)); n++; } for (let k = 0; k < B.im.length; k++) { const m = B.im[k]; m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; } if (B.pinta) B.im[0].instanceColor.needsUpdate = true; } }

// ---------- a pista da tela de início ----------
// a turma corre parada no lugar e o chão é que passa por baixo. v = velocidade em metros por segundo
export function esteiraInicio(pai) {
  const LG = 7.6, F = 8, Z0 = 14, COMP = 88, t = tela(LG, F, (x, w, h) => { const q = w / 4, a = h / 4, img = lajota(AMARELO, 'quadro').image, k = h / 2; for (let i = 0; i * k < w; i++) for (let v = 0; v < 2; v++) x.drawImage(img, i * k, v * k, k, k); x.fillStyle = '#ffdc94'; x.fillRect(0, 0, w, h * 0.09); x.fillStyle = '#f2930f'; x.fillRect(0, h * 0.09, w, h * 0.06); }, 64); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, COMP / F);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(LG, COMP), comMapa(t)); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.01, Z0 - COMP / 2); p.receiveShadow = true; pai.add(p);
  const anda = new THREE.Group(), gomo = 2, n = Math.ceil(COMP / gomo) + 2, monta = new THREE.Group(); for (let i = 0; i < n; i++) for (const s of [-1, 1]) bloco(0.8, 1.15, gomo - 0.06, i % 2 ? CREME : ROSA, [s * (LG / 2 + 0.3), -0.3, -i * gomo], 0.3, monta, 2); anda.add(assar(monta)); pai.add(anda); bloco(LG, 1.2, COMP, AMARELO, [0, -0.62, Z0 - COMP / 2], 0.2, pai);
  const nuv = [-1, 1, -1, 1, -1, 1, -1, 1].map((s, i) => { const g = nuvem(1.1 + (i * 0.37) % 0.7); g.position.set(s * (8.5 + (i * 2.3) % 4), -2.4 + (i * 1.7) % 2.2, 0); pai.add(g); return { g, z: -i * 9 }; }); let d = 0;
  return (m) => { d += m; t.offset.y = -(d / F) % 1; anda.position.z = Z0 + gomo * 2 - d % (gomo * 2); for (const q of nuv) { const z = ((q.z - d * 0.55) % 72 + 72) % 72; q.g.position.z = z - 62; q.g.scale.setScalar(Math.min(1, (72 - z) / 6, z / 10)); } };
}

// ---------- a sala de espera: a turma dentro da máquina de pelúcia ----------
const presente = (pai, x, y, z, e, cor, fita, ry) => { const g = new THREE.Group(); bloco(2, 1.7, 2, cor, [0, 0.85, 0], 0.2, g); bloco(0.42, 1.76, 2.06, fita, [0, 0.85, 0], 0.1, g, 1); bloco(2.06, 1.76, 0.42, fita, [0, 0.85, 0], 0.1, g, 1); for (const s of [-1, 1]) peca(esferaB, fita, [s * 0.4, 1.95, 0], 0, g, [0.42, 0.24, 0.2]).rotation.z = s * 0.4; g.scale.setScalar(e); g.position.set(x, y, z); g.rotation.y = ry; pai.add(g); };
let espera = null;
export function salaDeEspera() {   // montada uma vez só e guardada
  if (espera) return espera; return ligado(() => { const g = new THREE.Group(), fixo = new THREE.Group(), pinta = (l, a, f, px, pos, ry = 0, extra) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, a), comMapa(tela(l, a, f, px), extra)); m.position.set(...pos); m.rotation.y = ry; g.add(m); return m; };
  // parede do fundo: listras largas, um arco claro atrás da turma e um rodapé
  pinta(34, 24, (x, w, h) => { const n = 17; for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? '#5a37dc' : '#6643ea'; x.fillRect(i * w / n, 0, w / n + 1, h); } x.fillStyle = '#7f63fb'; x.beginPath(); x.arc(w / 2, h * 0.74, w * 0.2, Math.PI, 0); x.lineTo(w * 0.7, h); x.lineTo(w * 0.3, h); x.fill(); x.fillStyle = '#9880ff'; x.beginPath(); x.arc(w / 2, h * 0.74, w * 0.165, Math.PI, 0); x.lineTo(w * 0.665, h); x.lineTo(w * 0.335, h); x.fill(); }, 30, [0, 6, -7.4]);
  const mapa = lajota(0xff86bb, 'quadro'); mapa.repeat.set(13 / 4, 5); const piso = noChao(new THREE.PlaneGeometry(13, 20), comMapa(mapa), 0, -3.2, 0.012, g, 0); piso.receiveShadow = true;
  bloco(13.8, 2.4, 21, 0xff86bb, [0, -1.2, 2.8], 0.4, fixo); for (const s of [-1, 1]) bloco(0.8, 0.55, 21, CREME, [s * 6.75, -0.12, 2.8], 0.25, fixo); bloco(13.8, 0.9, 0.7, AZUL, [0, 0.4, -7], 0.28, fixo);
  // colunas, vigas e o trilho da garra
  for (const s of [-1, 1]) for (const z of [-6.8]) { peca(cil(0.42, 0.42, 16, 24), ROSA, [s * 6.7, 7.9, z], 0, fixo); peca(torno([[0, 0], [0.86, 0], [0.9, 0.14], [0.8, 0.5], [0.5, 0.7], [0, 0.72]], 24), AMARELO, [s * 6.7, 0, z], 0, fixo); }
  bloco(14.4, 1.1, 1, ROSA, [0, 12.6, -6.8], 0.4, fixo); bloco(14.6, 0.34, 1.16, AMARELO, [0, 12, -6.8], 0.16, fixo); bloco(13.4, 0.5, 0.6, AZUL, [0, 13.4, -3.6], 0.22, fixo);
  for (const s of [-1, 1]) for (const y of [2.2, 5, 7.8, 10.6]) peca(cil(0.46, 0.46, 0.5, 20), CREME, [s * 6.7, y, -6.8], 0, fixo);
  // moldura do arco, toldo listrado
  const arco = (r, y0, cor, esp) => { const c = new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (1 - i / 24); return new THREE.Vector3(Math.cos(a) * r, y0 + Math.sin(a) * r, -7.25); })); peca(new THREE.TubeGeometry(c, 44, esp, 8), cor, [0, 0, 0], 0, fixo); for (const s of [-1, 1]) peca(cil(esp, esp, y0, 12), cor, [s * r, y0 / 2, -7.25], 0, fixo); }; arco(6.45, 0.35, AMARELO, 0.16); arco(5.75, 0.35, CREME, 0.1);
  const lua = (() => { const q = new THREE.Shape(); q.absarc(0, 0, 0.55, Math.PI, 0); q.closePath(); return new THREE.ExtrudeGeometry(q, { depth: 0.12, bevelEnabled: false, curveSegments: 12 }); })(); const pano = new THREE.Group(); for (let i = -6; i <= 6; i++) { const c = i % 2 ? CREME : ROSA; bloco(1.08, 1.3, 0.3, c, [i * 1.1, 9.3, -5.9], 0.12, pano, 1); peca(lua, c, [i * 1.1, 8.7, -5.96], 0, pano); }
  // brilho do vidro nas laterais
  for (const s of [-1, 1]) pinta(12.6, 9, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.13)'; for (const [a, b] of [[0.16, 0.16], [0.4, 0.05]]) { x.beginPath(); x.moveTo(w * (a + 0.2), 0); x.lineTo(w * (a + b + 0.2), 0); x.lineTo(w * (a + b), h); x.lineTo(w * a, h); x.fill(); } }, 24, [s * 6.6, 5, 0], -s * Math.PI / 2);
  // prêmios empilhados nos cantos
  presente(fixo, -5.1, 0, -4.9, 0.95, 0x3aa7e0, AMARELO, 0.3); presente(fixo, -3.3, 0, -5.7, 0.7, AMARELO, ROSA, -0.35); presente(fixo, -4.9, 1.62, -5, 0.62, ROSA, CREME, -0.2); presente(fixo, 5, 0, -5, 0.9, 0x53d37e, CREME, -0.35); presente(fixo, 3.2, 0, -5.8, 0.66, ROSA, AMARELO, 0.4); presente(fixo, 5.1, 1.53, -5, 0.66, AMARELO, 0x3aa7e0, 0.5);
  for (const [x, y, z, r, c] of [[-5.6, 0.95, -2.7, -0.35, AMARELO], [5.6, 0.95, -2.5, 0.4, 0x8fd9f2]]) { const m = peca(estrela, c, [x, y, z], 0, fixo, [0.95, 0.95, 0.95]); m.rotation.set(-0.25, -r, r * 0.6); }
  g.add(assar(fixo)); const toldo = assar(pano); g.add(toldo); const c = desenhaGarra(); c.g.scale.setScalar(0.95); g.add(c.g); return espera = { g, garra: c, toldo }; });
}
// pedestal de cada vaga. Vaga vazia fica apagada, esperando alguém
export function enfeitaPodio(pai) { ligado(() => { const g = new THREE.Group(); [['1', 0, 2, 1.12], ['2', -2.35, 1.4, 0.72], ['3', 2.35, 0.9, 0.46]].forEach(([n, x, a, y]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.8), comMapa(tela(1.1, 0.8, (q, w, h) => { q.fillStyle = '#fff6e6'; q.font = `800 ${Math.round(h * 0.8)}px Unbounded, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(n, w / 2, h * 0.54); }, 130))); m.position.set(x, y, 1.115); m.renderOrder = 2; pai.add(m); bloco(2.3, 0.2, 2.3, [0xffd06b, 0xb5e6f8, 0xffb3d3][n - 1], [x, a - 0.02, 0], 0.09, g, 1); }); pai.add(assar(g)); }); }
export function pedestal(x, z, cor, pai, y = 0) { return ligado(() => { const g = new THREE.Group(); peca(torno([[0, -0.02], [1.12, 0], [1.2, 0.08], [1.2, 0.26], [1.08, 0.34], [0, 0.35]], 24), cor ? CREME : 0xd77bb0, [0, 0, 0], 0, g); peca(torno([[0, 0.3], [0.94, 0.3], [0.98, 0.38], [0.96, 0.54], [0.86, 0.6], [0, 0.6]], 24), cor || 0xe995c2, [0, 0, 0], 0, g); if (cor) peca(new THREE.TorusGeometry(1.18, 0.05, 6, 36), AMARELO, [0, 0.17, 0], 0, g).rotation.x = Math.PI / 2; const a = assar(g); a.position.set(x, y, z); pai.add(a); return a; }); }

// ---------- a pista da vez ----------
export let trechos = [], garras = [], checks = [0], META = 100, FIM = 120, yMeta = 0, quadros = [], perfis = [[-20, 0], [400, 0]], ordem = [];
const CORES = [0xff8fc0, 0x53d37e, 0xb9a3ff, 0xffb14a, 0x5fc4ee, 0xff9a7a], TIPOS = ['quadro', 'faixa', 'losango'], DESC = 3.2;
function solta(g) { mundo.remove(g); g.traverse((o) => { if (!o.isMesh || o.geometry === esferaB) return; o.geometry.dispose(); const t = o.material.map; if (t && !Object.values(somb).includes(o.material)) { t.dispose(); o.material.dispose(); } }); }
// monta a pista a partir do número da sala. "lista" serve para testar uma ordem escolhida
export function montar(semente, lista = null) {
  const sorte = semSorteio(semente); sem = (semente * 7919 + 13) >>> 0; for (const m of trechos) if (m !== larg && m !== cheg) solta(m.g); ordem = lista || sorteia(sorte); let d = 10, y = 0, cAnt = -1; trechos = [larg]; garras = []; checks = [0]; perfis = [[-20, 0], [10, 0]]; quadros = [{ d: 0, alt: 5.4, dist: 8.8, frente: 5.2, fov: 60 }];
  ligado(() => ordem.forEach((id, i) => {
    let ic = Math.floor(sorte() * CORES.length); if (ic === cAnt) ic = (ic + 1) % CORES.length; cAnt = ic; const M = MODULOS[id];
    const desc = Object.assign(nada(), { g: G(), est: G(), tex: G(), d0: d, y0: y, comp: DESC, cor: 0xfff0d2 }); emGrupo(desc.est, desc.tex); chao(desc, 0, DESC, { beira: AMARELO, liso: true }); seta(0, DESC / 2, '#f8135b', 0.03); fecha(desc); desc.g.position.set(0, y, -d); mundo.add(desc.g); trechos.push(desc); checks.push(d + DESC / 2); d += DESC;
    const m = Object.assign(nada(), { id, nome: M.nome, dados: M, g: G(), est: G(), tex: G(), d0: d, y0: y, comp: M.comp, cor: CORES[ic], tipo: TIPOS[(i + ic) % 3], acaso }); emGrupo(m.est, m.tex); M.faz(m); fecha(m); m.g.position.set(0, y, -d); mundo.add(m.g); trechos.push(m);
    for (const g of m.garras) { Object.assign(g, { m, y0: y, d: d + g.l, d00: d + g.l00, d0: d + g.l0, d1: d + g.l1, v0: d + g.v0, dVolta: d + g.volta, check: d - DESC / 2 }); garras.push(g); }
    quadros.push({ d: d + 1.5, ...M.cam }, { d: d + M.comp - 2.5, ...M.cam }); if (M.dy) { perfis.push([d + 2, y], [d + M.comp - 2, y + M.dy]); y += M.dy; } d += M.comp;
  }));
  cheg.d0 = d; cheg.y0 = y; cheg.g.position.set(0, y, -d); trechos.push(cheg); checks.push(d - 0.6 > checks[checks.length - 1] + 6 ? d + 1.6 : d); META = d + LINHA; FIM = d + cheg.comp; yMeta = y + 3.2; perfis.push([d - 1, y], [d + 13, yMeta], [d + 80, yMeta]); quadros.push({ d: d + 4, alt: 6, dist: 9.6, frente: 5.4, fov: 60 }, { d: META, alt: 4.8, dist: 9, frente: 5.4, fov: 58 });
  for (const m of trechos) { m.linhas = []; m.g.traverse((o) => { if (o.material === matContorno) m.linhas.push(o); }); m.perto = true; m.g.visible = true; m.dorme = undefined; delete m.g.updateMatrixWorld; } vez = 0;
}
// altura "de referência" da pista: a câmera segue esta linha, e não os pulos
// manda tudo para a placa de vídeo com a tela ainda coberta, para nada chegar atrasado no meio da corrida
export function aquece(rend, cam, extras = []) {
  const vis = [], g = new THREE.Group(); for (const e of extras) g.add(e); mundo.add(g); mundo.traverse((o) => { if (!o.visible) { o.visible = true; vis.push(o); } if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; o.volta = true; } if (o.isMesh && o.material.map) rend.initTexture(o.material.map); });
  const s = rend.shadowMap.autoUpdate; rend.shadowMap.autoUpdate = false; rend.setScissorTest(true); rend.setScissor(0, 0, 4, 4); const zeros = []; mundo.traverse((o) => { if (o.isInstancedMesh) { zeros.push(o, o.count); o.count = 1; if (!o.instanceColor && o.userData.pinta !== false) o.setColorAt(0, new THREE.Color(0xffffff)); } }); rend.render(mundo, cam); for (let i = 0; i < zeros.length; i += 2) zeros[i].count = zeros[i + 1]; rend.setScissorTest(false); rend.shadowMap.autoUpdate = s; mundo.traverse((o) => { if (o.volta) { o.frustumCulled = true; o.volta = false; } }); for (const o of vis) o.visible = false; mundo.remove(g);
}
export function perfil(d) { for (let i = 1; i < perfis.length; i++) if (d < perfis[i][0]) { const [a, ya] = perfis[i - 1], [b, yb] = perfis[i], k = Math.max(0, Math.min(1, (d - a) / (b - a || 1))); return ya + (yb - ya) * k; } return perfis[perfis.length - 1][1]; }
export const trechoEm = (d) => trechos.find((m) => d >= m.d0 && d < m.d0 + m.comp);

// ---------- chão ----------
export function chaoEm(x, d, quem) {
  let h = NADA, em = null;
  for (let i = 0; i < trechos.length; i++) { const m = trechos[i], l = d - m.d0; if (l < (i === 0 ? -9.3 : -0.3) || l > m.comp + 0.3) continue;
    for (let k = 0; k < m.pisos.length; k++) { const p = m.pisos[k]; if (x > p.x0 - 0.2 && x < p.x1 + 0.2 && l > p.l0 - 0.2 && l < p.l1 + 0.2 && p.y + m.y0 > h) { h = p.y + m.y0; em = p.em; } }
    for (let k = 0; k < m.sup.length; k++) { const r = m.sup[k](x, l); if (r !== null && r[0] + m.y0 > h) { h = r[0] + m.y0; em = r[1]; } } }
  if (quem) quem.em = em; return h;
}
export function mexer(t, dt, gente) { for (let i = 0; i < trechos.length; i++) { const l = trechos[i].obs; for (let k = 0; k < l.length; k++) l[k].mexe(dt, t, gente); } }
export function bater(c, K, dt) { for (let i = 0; i < trechos.length; i++) { const m = trechos[i]; if (!m.obs.length) continue; const l = c.d - m.d0; if (l < -2 || l > m.comp + 2) continue; for (let k = 0; k < m.obs.length; k++) { const o = m.obs[k]; if (o.bate && !c.presa) o.bate(c, c.d - m.d0, c.y - m.y0, K, dt); } } }
// ---------- corpo sólido: ninguém entra em degrau, beirada, poste, caixa ou barraca ----------
const ALTO = 1.5, PASSO = 0.34;
function fora(c, m, f, RAIO = Math.min(0.7, corpo(c))) {   // f: círculo (r) ou retângulo (hx, hl), entre as alturas y0 e y1
  const cy = c.y - m.y0; if (cy >= f.y1 - PASSO || cy + ALTO <= f.y0) return; const dx = c.x - f.x, dl = c.d - m.d0 - f.l; let nx, nl, falta;
  if (f.r !== undefined) { const q = Math.hypot(dx, dl); if (q >= f.r + RAIO) return; nx = q > 0.001 ? dx / q : 1; nl = q > 0.001 ? dl / q : 0; falta = f.r + RAIO - q; }
  else { const px = Math.max(-f.hx, Math.min(f.hx, dx)), pl = Math.max(-f.hl, Math.min(f.hl, dl)), ex = dx - px, el = dl - pl, q = Math.hypot(ex, el);
    if (q >= RAIO) return; if (q < 0.001) { const cabeca = cy + ALTO - f.y0; if (cabeca < 0.5 && cy < f.y0) { c.y -= cabeca; c.vy = Math.min(0, c.vy); return; } const a = f.hx - Math.abs(dx), b = f.hl - Math.abs(dl); if (a < b) { nx = Math.sign(dx) || 1; nl = 0; falta = a + RAIO; } else { nx = 0; nl = Math.sign(dl) || 1; falta = b + RAIO; } } else { nx = ex / q; nl = el / q; falta = RAIO - q; } }
  sai(c, nx, nl, falta, 0.13);
}
const ret = { x: 0, l: 0, hx: 0, hl: 0, y0: 0, y1: 0 };
export function solidos(c) {
  if (c.presa) return;
  for (let i = 0; i < trechos.length; i++) { const m = trechos[i], dl = c.d - m.d0; if (dl < -2 || dl > m.comp + 2) continue; for (let k = 0; k < m.solidos.length; k++) { const f = m.solidos[k]; if (Math.abs(f.l - dl) < 3.2) fora(c, m, f); }
    for (let k = 0; k < m.pisos.length; k++) { const p = m.pisos[k]; if (c.y - m.y0 >= p.y - PASSO) continue; ret.x = (p.x0 + p.x1) / 2; ret.l = (p.l0 + p.l1) / 2; ret.hx = (p.x1 - p.x0) / 2; ret.hl = (p.l1 - p.l0) / 2; ret.y1 = p.y; ret.y0 = p.y - 3.4; fora(c, m, ret, c.y < p.y + m.y0 - 0.9 ? 0.75 : 0.5); }
    for (let k = 0; k < m.obs.length; k++) { const o = m.obs[k]; if (o.forma && c.em !== o) { const f = o.forma(c.x); if (f) fora(c, m, f, 0.5); } if (o.formas) { const l = o.formas(); for (let q = 0; q < l.length; q++) fora(c, m, l[q]); } } }
}
export const desviaBarraca = (g) => { for (let i = 0; i < 2; i++) for (const [a, l] of g.m.abrigos || []) if (Math.abs(g.d - g.m.d0 - l) < 3.1 && Math.abs(g.x - a) < 3.5) g.x = a - Math.sign(a) * 3.5; };
export const muroEm = (d) => { for (const m of trechos) if (m.muro && d > m.d0 + m.muro.l0 && d < m.d0 + m.muro.l1) return m.muro.x; return 0; };
export const abrigado = (g, x, d) => !!g.m.abrigos?.some(([a, l]) => Math.abs(x - a) < 2.1 && Math.abs(d - g.m.d0 - l) < 1.75);

// ---------- desenho ----------
// foco: onde a câmera está olhando. O que fica entre a câmera e a personagem encolhe até sumir, sem piscar.
const some = (o, d, foco, dt) => { const alvo = d < foco.d - 2.6 && d > foco.d - foco.dist - 3 ? 0 : 1; o.vis = (o.vis ?? 1) + (alvo - (o.vis ?? 1)) * Math.min(1, 14 * dt); return o.vis < 0.02 ? 0.0001 : o.vis; };
let vez = 0; const nadinha = () => {};
export function desenhaPista(tempo, dt, foco) {
  const z = foco.d || 0; if (vez++ % 10 === 0) { for (const m of trechos) { const a = m.d0 - z, b = m.d0 + m.comp - z; const v = b > -16 && a < 62; if (v !== m.g.visible || m.dorme === undefined) { m.g.visible = v; m.dorme = !v; if (v) delete m.g.updateMatrixWorld; else m.g.updateMatrixWorld = nadinha; }   // trecho longe: nem as contas de posição são feitas
     const p = a < 27; if (p !== m.perto) { m.perto = p; for (const o of m.linhas) o.visible = p; } } for (const o of plateia) { const f = -o.position.z - z; o.visible = f < 74 && f > -16; } }
  for (const m of trechos) if (m.g.visible) for (const o of m.obs) o.desenha(dt, o.some ? some(o, m.d0 + o.l, foco, dt) : 1);
  for (const g of garras) { g.g.position.set(g.x, g.h, -(g.d - g.m.d0)); poseGarra(g.dedos, g.abre); const s = g.minha ? 1 : some(g, g.d, foco, dt); g.g.scale.set(1.2 * s, 1.2, 1.2 * s); g.g.visible = s > 0.01; const v = g.est === 'mira' || g.est === 'trava' || g.est === 'desce'; g.alvo.visible = v; g.alvo.position.x = g.x; g.alvo.position.z = -(g.d - g.m.d0); const q = g.est === 'mira' ? 1.3 : 1.02 + Math.sin(tempo * 30) * 0.05; g.alvo.scale.set(q, 1, q); if (v) { const u = g.est === 'mira' ? 0 : g.est === 'trava' ? 1 - Math.max(0, g.t) / g.trava : 1; g.pisca = (g.pisca || 0) + dt * (3 + 11 * u); const liga = g.pisca % 1 < 0.55; if (liga && !g.liga) avisa('pisca', g.m, g.x, g.d - g.m.d0, 0, u); g.liga = liga; g.anel.material.opacity = liga ? 1 : 0.3; g.anel.material.color.setHex(liga && u > 0.25 ? 0xff1f3d : ROSA); } else g.pisca = 0; }
  for (const e of enfeite) { e.g.position.x = e.x + Math.sin(tempo * 0.7 + e.i * 2) * 0.9; e.g.rotation.z = Math.cos(tempo * 0.7 + e.i * 2) * 0.03; e.g.visible = z < 40; }
  desenhaBandos(tempo, z);
  for (const q of nuvens) { if (q.fixa || (q.g || q.boneco.raiz).visible === false) continue; if (q.boneco) { const b = q.boneco; b.cab.rotation.z = Math.sin(tempo * 1.3 + q.f) * 0.08; b.bracos.forEach((p, i) => { p.rotation.x = -2.4; p.rotation.z = (i ? 1 : -1) * (0.45 + Math.sin(tempo * 3 + q.f + i) * 0.25); }); continue; } q.g.position.x = q.x + Math.sin(tempo * 0.3 + q.f) * 0.7; if (q.gira) q.g.rotation.y = tempo * 0.9 + q.f; if (q.balao) { q.g.position.y = q.y + Math.sin(tempo * 0.5 + q.f) * 0.5; q.g.rotation.y = tempo * 0.12 + q.f; } }
}
montar(1);
