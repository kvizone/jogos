// Câmera do Plushover. Regras que valem sempre:
// 1. Ela nunca corta nem gira de repente: toda mudança é uma mistura entre dois enquadramentos.
// 2. Cada trecho tem o seu enquadramento, e a troca é feita aos poucos conforme a pessoa avança.
// 3. Ela segue a altura da PISTA, não a da personagem. Pular não balança a tela.
// 4. Quando a pessoa cai, a câmera para e olha. A volta acontece com a tela coberta.
import { THREE, AMARELO } from './base.js?v=2';
import { perfil, META } from './pista.js?v=2';

// d: onde vale. alt/dist: altura e distância. frente: quantos metros à frente ela olha. fov: abertura.
const TRECHOS = [
  { d: 0, alt: 5.4, dist: 8.8, frente: 5.2, fov: 60 },     // largada
  { d: 16, alt: 6.6, dist: 9.4, frente: 5, fov: 60 },      // barras: um pouco mais alto, para ler o giro
  { d: 34, alt: 8.2, dist: 8.6, frente: 3.6, fov: 58 },    // dois caminhos: de cima, para acertar o pulo
  { d: 45, alt: 7.6, dist: 8.8, frente: 4.2, fov: 58 },
  { d: 54, alt: 5.8, dist: 9.8, frente: 5.8, fov: 60 },    // bolas: baixa, para ver o balanço
  { d: 66, alt: 6.2, dist: 9.6, frente: 6.4, fov: 62 },
  { d: 76, alt: 6.4, dist: 9.6, frente: 6.6, fov: 66 },    // escorregador: abre, dá sensação de velocidade
  { d: 90, alt: 8.4, dist: 9.2, frente: 4.4, fov: 60 },    // cogumelos: de cima
  { d: 111, alt: 9.2, dist: 10, frente: 3.6, fov: 60 },    // garra: alta, para ver as sombras
  { d: 126, alt: 6, dist: 9.6, frente: 5.4, fov: 60 },     // degraus
  { d: 137, alt: 4.8, dist: 9, frente: 5.4, fov: 58 },     // chegada
];
const suave = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
function trecho(d) { let i = 1; while (i < TRECHOS.length - 1 && TRECHOS[i].d < d) i++; const a = TRECHOS[i - 1], b = TRECHOS[i], k = suave((d - a.d) / (b.d - a.d)), r = {}; for (const c of ['alt', 'dist', 'frente', 'fov']) r[c] = a[c] + (b[c] - a[c]) * k; return r; }
// mola sem balanço: chega no alvo rápido, sem passar do ponto
function mola(o, c, alvo, t, dt) { const w = 2 / t, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), v = o['v' + c] || 0, dif = o[c] - alvo, q = (v + w * dif) * dt; o['v' + c] = (v - w * q) * e; o[c] = alvo + (dif + q) * e; }

export const cam = new THREE.PerspectiveCamera(60, 1, 0.3, 260);
export const foco = { x: 0, d: 0, y: 0, dist: 9, extra: 0, tremor: 0, volta: 0 };
let vx = 0;
const P = new THREE.Vector3(), A = new THREE.Vector3(), P2 = new THREE.Vector3(), A2 = new THREE.Vector3();
const emPe = () => cam.aspect < 1;
function enquadra(f, p, a) {   // o enquadramento normal da corrida
  const t = trecho(f.d), k = emPe() ? 1 : 0.86; f.dist = t.dist * k + f.extra * 2.4;
  p.set(f.x * 0.74, f.y + t.alt * (emPe() ? 1 : 0.84) + f.extra * 1.6, -f.d + f.dist); const adiante = f.d + t.frente; a.set(f.x * 0.88, f.y * 0.45 + perfil(adiante) * 0.55 + 0.8, -adiante); return t.fov * (emPe() ? 1.04 : 0.8);
}
let fovA = 60; const fov = (v) => { if (Math.abs(v - fovA) > 0.01) { fovA = v; cam.fov = v; cam.updateProjectionMatrix(); } };
export function grudar(c) { Object.assign(foco, { x: c.x, d: c.d, y: perfil(c.d), vx: 0, vd: 0, vy: 0, extra: 0, vextra: 0, tremor: 0, volta: 0 }); vx = c.x; }
export const voltar = () => { foco.volta = 1; };   // depois de uma queda a câmera desliza até o ponto de volta, sem corte
export function treme(q) { foco.tremor = Math.max(foco.tremor, q); }

export function cameraCorrida(c, dt, calmo) {
  const h = perfil(c.d), caindo = !c.presa && c.y < h - 1.6;
  if (!caindo) {
    const folga = 0.45; if (c.x > vx + folga) vx = c.x - folga; else if (c.x < vx - folga) vx = c.x + folga;   // passinho para o lado não mexe a tela
    mola(foco, 'x', Math.max(-5.4, Math.min(5.4, vx)), 0.2 + 0.4 * foco.volta, dt); const w = foco.volta; foco.volta = Math.max(0, w - dt * 0.75); mola(foco, 'd', c.d, 0.13 + 0.5 * w, dt); mola(foco, 'y', h + Math.max(0, Math.min(1.6, c.y - h)) * 0.12, 0.3 + 0.2 * w, dt);
  }
  mola(foco, 'extra', c.presa ? 1 : foco.volta * 0.55, 0.45, dt); const v = enquadra(foco, P, A); fov(v); cam.position.copy(P);
  foco.tremor = Math.max(0, foco.tremor - dt); if (foco.tremor && !calmo) { const q = foco.tremor * 0.32; cam.position.x += Math.sin(foco.tremor * 90) * q; cam.position.y += Math.cos(foco.tremor * 70) * q; }
  cam.lookAt(A);
}
// voo de abertura: percorre a pista de trás para a frente, sempre olhando para o mesmo lado, e termina exatamente onde a corrida começa
export function cameraVoo(k, c) {
  const e = suave(k), f = { x: c.x * e, d: 126 * (1 - e) + c.d * e, extra: 0 }; f.y = perfil(f.d); const v = enquadra(f, P, A), q = Math.pow(1 - e, 0.7);
  const tetoLivre = f.d < 26 ? Math.max(0, (f.d - 8) / 18) : 1; P.y += 8.5 * q * tetoLivre; A.y += 1.5 * q; P.x += Math.sin(e * Math.PI) * 5 * tetoLivre; fov(v + 6 * q); cam.position.copy(P); cam.lookAt(A); Object.assign(foco, { x: f.x, d: f.d, y: f.y, dist: f.dist });
}
// chegada: sai de trás e dá a volta até mostrar o rosto
export function cameraFesta(k, c, dt) {
  mola(foco, 'x', c.x, 0.3, dt); mola(foco, 'd', c.d, 0.3, dt); mola(foco, 'y', -0.8, 0.3, dt); const v = enquadra(foco, P, A), e = suave(k), an = e * Math.PI * 0.94, r = foco.dist + ((emPe() ? 7.2 : 6) - foco.dist) * e, lado = foco.x > 0 ? -1 : 1;
  P2.set(foco.x + Math.sin(an) * r * lado, foco.y + 2.4, -foco.d + Math.cos(an) * r); A2.set(foco.x, foco.y + 0.95, -foco.d); const g = suave(k * 1.6);
  P.x += (P2.x - P.x) * g; P.z = -foco.d + Math.cos(an) * r; P.y += (P2.y - P.y) * e; A.lerp(A2, suave(k * 1.3)); fov(v + (46 - v) * e); cam.position.copy(P); cam.lookAt(A);
}
// telas de menu: câmera parada. "sobe" e "lado" abrem espaço para os botões
export function cameraPalco(p, a, f, { sobe = 0, lado = 0 } = {}) { fov(f); cam.position.set(...p); cam.lookAt(...a); const w = innerWidth, h = innerHeight; if (sobe || lado) cam.setViewOffset(w, h, w * lado, h * sobe, w, h); else if (cam.view) cam.clearViewOffset(); }
export function soltaPalco() { if (cam.view) cam.clearViewOffset(); }
