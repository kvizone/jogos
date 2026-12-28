// Plushover: regras da corrida, telas e controles.
import { THREE, AMARELO, ROSA, AZUL, CREME, toon, iluminar } from './base.js?v=12';
import { ELENCO, ROUPAS, criarBoneco, animar, dancar } from './bonecos.js?v=12';
import * as M from './pista.js?v=12';
import { criarJuice } from './juice.js?v=12';
import * as C from './camera.js?v=12';
import * as N from './rede.js?v=12';
const $ = (i) => document.getElementById(i), sorte = (a) => a[Math.floor(Math.random() * a.length)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const VEL = 6.7, PULO = 8.6, GRAV = 23, IDS = ['gata', 'pitu', 'madame', 'pacoca', 'quiabo'], LISTA = ['bone', 'oculos', 'coroa', 'jaqueta', 'abelha'];   // o que está liberado nesta versão
await document.fonts?.load?.('800 40px Unbounded').catch(() => {});

// ---------- o que fica guardado neste aparelho ----------
const CH = 'plushover-1'; let eu = { nome: '', bicho: 'gata', roupa: {} };
try { Object.assign(eu, JSON.parse(localStorage.getItem(CH) || '{}')); } catch {} if (!IDS.includes(eu.bicho)) eu.bicho = 'gata'; for (const l in eu.roupa) if (!LISTA.includes(eu.roupa[l])) delete eu.roupa[l];
const guarda = () => { try { localStorage.setItem(CH, JSON.stringify({ nome: eu.nome, bicho: eu.bicho, roupa: eu.roupa })); } catch {} };

// ---------- desenho ----------
const rend = new THREE.WebGLRenderer({ canvas: $('tela'), antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' }); // tablet tem muito mais pontos na tela do que celular: o teto é o total de pontos desenhados, não só a nitidez
const teto = () => Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1.25e6 / Math.max(1, innerWidth * innerHeight))); let corteN = 1; const nitidez = () => Math.max(0.6, teto() * corteN); rend.setPixelRatio(nitidez()); rend.shadowMap.enabled = true; rend.shadowMap.type = THREE.BasicShadowMap;
const sol = iluminar(M.mundo, rend, 15, 1536);
// se o aparelho não der conta, baixa a qualidade um degrau por vez. Mede já no voo de abertura, para a corrida começar no ponto certo,
// e guarda o degrau para as próximas partidas. "bom" é o tempo normal de um quadro neste aparelho (tela de 60, 90 ou 120 Hz)
let nivel = 0, perdidos = 0, contados = 0, bom = 1 / 60, vagar = 0, preso = false; const DEGRAU = [1, 0.85, 0.85, 0.7, 0.58], CHN = 'plushover-nivel';
function poeNivel(n) { nivel = Math.max(0, Math.min(4, n)); corteN = DEGRAU[nivel]; J.corte = nivel > 1 ? 0.5 : 1; const mapa = nivel > 1 ? 1024 : 1536; if (sol.shadow.mapSize.x !== mapa) { sol.shadow.mapSize.set(mapa, mapa); sol.shadow.map?.dispose(); sol.shadow.map = null; } tamanho(); }
function vigia(dt) {
  if (dt > 0.25 || document.hidden || preso) return; if (dt > 0.004 && dt < bom) bom += (Math.max(1 / 125, dt) - bom) * 0.05; contados++; if (dt > Math.max(bom * 1.45, 0.0195)) perdidos++;
  if (contados < 75) return; const q = perdidos / contados; contados = perdidos = 0; vagar = q > 0.2 ? vagar + 1 : 0;
  if (nivel > 2 && q > 0.93) { preso = true; poeNivel(1); try { localStorage.removeItem(CHN); } catch {} return; }   // baixou tudo e nada mudou: é o aparelho economizando bateria, travado em 30 quadros
  if (q > 0.45 || vagar > 1) { vagar = 0; if (nivel < 4) { poeNivel(nivel + 1); try { localStorage.setItem(CHN, JSON.stringify([nivel, Date.now()])); } catch {} } }
}
function tamanho() { rend.setPixelRatio(nitidez()); rend.setSize(innerWidth, innerHeight, false); C.cam.aspect = innerWidth / innerHeight; C.cam.updateProjectionMatrix(); if (tela !== 'corrida') armaPalco(); }

// ---------- som (sempre ligado, começa no primeiro toque) ----------
let ac = null, mestre = null, proxNota = 0, passoM = 0;
function acorda() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); mestre = ac.createDynamicsCompressor(); mestre.connect(ac.destination); } catch { return; } } if (ac.state !== 'running') ac.resume().catch(() => {}); }
for (const e of ['pointerdown', 'touchend', 'keydown']) addEventListener(e, acorda, { passive: true, capture: true });
function nota(f, ini, dur, { tipo = 'triangle', vol = 0.2, ate } = {}) { if (!ac || ac.state !== 'running') return; const t = Math.max(ac.currentTime, ini), o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(mestre); o.start(t); o.stop(t + dur + 0.02); }
const ag = () => (ac ? ac.currentTime : 0);
const SOM = { nao() { nota(233, 0, 0.16, { tipo: 'square', vol: 0.13, ate: 196 }); nota(165, ag() + 0.17, 0.32, { tipo: 'square', vol: 0.14, ate: 98 }); nota(90, ag() + 0.2, 0.25, { vol: 0.3, ate: 45 }); }, toque() { nota(520, 0, 0.07, { vol: 0.14, ate: 780 }); }, pulo() { nota(330, 0, 0.16, { vol: 0.22, ate: 720 }); }, mergulho() { nota(620, 0, 0.25, { vol: 0.2, ate: 180 }); }, poc() { nota(170, 0, 0.12, { vol: 0.3, ate: 70 }); }, bate(f = 1) { nota(210, 0, 0.28, { tipo: 'square', vol: 0.09 + 0.05 * f, ate: 60 }); nota(900, 0, 0.1, { vol: 0.14, ate: 300 }); }, mola() { SOM.boing(); }, volta() { nota(120, 0, 0.3, { tipo: 'square', vol: 0.15, ate: 48 }); [523, 784].forEach((f, i) => nota(f, ag() + 0.08 + i * 0.07, 0.14, { vol: 0.14 })); }, caiu() { nota(700, 0, 0.6, { vol: 0.18, ate: 90 }); }, conta() { nota(523, 0, 0.16, { tipo: 'square', vol: 0.1 }); }, ja() { nota(1046, 0, 0.4, { tipo: 'square', vol: 0.12 }); }, garra() { nota(130, 0, 0.3, { tipo: 'sawtooth', vol: 0.12, ate: 90 }); nota(1400, 0, 0.12, { vol: 0.12, ate: 900 }); }, vento() { nota(260, 0, 0.18, { vol: 0.2, ate: 620 }); }, empurra() { nota(150, 0, 0.2, { tipo: 'square', vol: 0.16, ate: 55 }); nota(1200, 0, 0.14, { vol: 0.2, ate: 500 }); }, passei() { nota(660, 0, 0.09, { vol: 0.16 }); nota(990, ag() + 0.08, 0.16, { vol: 0.16 }); }, perdi() { nota(520, 0, 0.1, { vol: 0.13 }); nota(370, ag() + 0.09, 0.17, { vol: 0.13 }); }, racha() { for (let i = 0; i < 3; i++) nota(1500 - i * 260, ag() + i * 0.035, 0.03, { tipo: 'square', vol: 0.07 }); }, cai() { nota(320, 0, 0.3, { vol: 0.12, ate: 70 }); }, pisca(u) { nota(560 + u * 620, 0, 0.05, { tipo: 'square', vol: 0.05 + u * 0.05 }); }, boing() { nota(170, 0, 0.09, { tipo: 'sine', vol: 0.3, ate: 420 }); nota(420, ag() + 0.09, 0.12, { tipo: 'sine', vol: 0.26, ate: 250 }); nota(250, ag() + 0.2, 0.14, { tipo: 'sine', vol: 0.2, ate: 380 }); }, fim() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => nota(f, ag() + i * 0.11, 0.24, { tipo: 'square', vol: 0.1 })); } };
const BAIXO = [131, 0, 196, 0, 131, 0, 196, 165, 175, 0, 262, 0, 196, 0, 247, 196], MEL = [523, 0, 659, 784, 0, 659, 0, 523, 698, 0, 880, 0, 784, 698, 659, 587];
// cada bichinho tem a sua voz
const VOZ = {
  gata: (v) => { nota(640, 0, 0.1, { vol: 0.2 * v, ate: 1010 }); nota(1010, ag() + 0.09, 0.27, { vol: 0.2 * v, ate: 500 }); },
  pitu: (v) => { for (const [i, f] of [[0, 1500], [1, 1850]]) nota(f, ag() + i * 0.085, 0.075, { tipo: 'sine', vol: 0.2 * v, ate: f * 1.4 }); },
  madame: (v) => { [784, 988, 1175, 1568].forEach((f, i) => nota(f, ag() + i * 0.055, 0.11, { vol: 0.13 * v })); },
  pacoca: (v) => { nota(210, 0, 0.17, { tipo: 'sawtooth', vol: 0.12 * v, ate: 150 }); nota(165, ag() + 0.17, 0.26, { tipo: 'sawtooth', vol: 0.12 * v, ate: 104 }); },
  quiabo: (v) => { for (let i = 0; i < 6; i++) nota(120 + i * 13, ag() + i * 0.042, 0.032, { tipo: 'square', vol: 0.12 * v }); },
}, voz = (id, v = 1) => VOZ[id]?.(v);
const retaFinal = () => { const m = tela === 'corrida' && fase === 'corre' && minha(); return !!m && !m.fim && m.d > M.META - 42; };
setInterval(() => { if (!ac || ac.state !== 'running' || document.hidden) return; const calma = tela !== 'corrida', reta = retaFinal(), pas = calma ? 0.2 : reta ? 0.116 : 0.15; if (proxNota < ac.currentTime - 0.3) proxNota = ac.currentTime + 0.05; while (proxNota < ac.currentTime + 0.2) { const k = passoM % 16, b = BAIXO[k], m = MEL[k]; if (b) nota(b, proxNota, 0.16, { vol: calma ? 0.08 : 0.13 }); if (m && (reta || Math.floor(passoM / 32) % 2)) nota(m, proxNota, 0.12, { tipo: 'square', vol: calma ? 0.013 : 0.022 }); if (!calma && (k % 4 === 2 || (reta && k % 2))) nota(2400, proxNota, 0.03, { tipo: 'square', vol: 0.02 }); proxNota += pas; passoM++; } }, 60);

// ---------- quem corre ----------
const J = criarJuice(M.mundo); let lentaT = 0, atrasoL = 0;   // câmera lenta da vitória
let gente = [], tempo = 0, relogio = 0, fase = 'fora', chegou = 0, acum = 0, ultimoNum = 9, voo = 0, festaT = 0, tP = 0;
// corrida em sala: null quando a pessoa corre só com o computador
let rede = null; const ABRE = 10.2;   // a pista começa 10,2 s antes do JÁ
const ent = { x: 0, d: 0, pulo: false, segura: false, bote: false }; let apertou = -1, decidiu = true;
const geoS = new THREE.CircleGeometry(0.58, 28), matS = new THREE.MeshBasicMaterial({ color: 0x1b1450, transparent: true, opacity: 0.2, depthWrite: false });
const sombra = () => { const m = new THREE.Mesh(geoS, matS); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m; };
function etiqueta(txt) { const c = document.createElement('canvas'); c.width = 320; c.height = 80; const x = c.getContext('2d'); x.font = '800 38px Unbounded, sans-serif'; const w = Math.min(310, x.measureText(txt).width + 48); x.fillStyle = 'rgba(23,22,20,.82)'; x.beginPath(); x.roundRect(160 - w / 2, 8, w, 62, 31); x.fill(); x.fillStyle = '#fff6e6'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 160, 41, 270); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.scale.set(2.3, 0.575, 1); s.renderOrder = 9; return s; }
// anel no chão que mostra onde a personagem vai cair de volta
const alvoVolta = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.05, 40), new THREE.MeshBasicMaterial({ color: CREME, transparent: true, depthWrite: false })); alvoVolta.rotation.x = -Math.PI / 2; alvoVolta.renderOrder = 4; alvoVolta.visible = false; M.mundo.add(alvoVolta);
const seta = new THREE.Group(); { const m = M.peca(new THREE.ConeGeometry(0.26, 0.42, 4), AMARELO, [0, 0, 0], 0.07, seta); m.rotation.x = Math.PI; } M.mundo.add(seta);
const vazio = () => ({ x: 0, d: 0, y: 0, vx: 0, vd: 0, vy: 0, chao: true, em: null, tombo: 0, barriga: 0, mergulho: false, check: 0, fim: 0, presa: false, gx: 0, gz: 0, rx: 0, rz: 0, rumo: Math.PI, passo: 0, amassa: 0, vamassa: 0, inv: 0, espera: 0, empurra: 0, acertou: false, protegido: 0, festa: 0 });
function formar(sala) {   // sala: [{nome, bicho, roupa, minha}]
  for (const c of gente) { M.mundo.remove(c.b.raiz, c.s); }
  gente = sala.map((j, i) => { const c = { ...j, i, ...vazio(), b: criarBoneco(j.bicho, j.roupa), s: sombra(), ia: {} }; M.mundo.add(c.b.raiz, c.s); return c; });
  for (const c of gente) { for (const h of ['susto', 'tonto', 'alegre', '']) c.b.rosto(h); }   // deixa as carinhas prontas antes da corrida
}
const minha = () => gente.find((c) => c.minha);
function largada() {
  const vagas = [2, 0, 4, 1, 3]; gente.forEach((c, i) => { Object.assign(c, vazio(), { fila: [], sumiu: false, pior: undefined, lag: undefined, cru: null, sobra: undefined, x: (vagas[c.n ?? i] - 2) * 2.6, d: 3.6, ia: { alvo: (vagas[c.n ?? i] - 2) * 2, troca: 0, atento: true, vel: 0.9 + Math.random() * 0.09, lado: Math.random() < 0.5 ? -1 : 1, briga: 5 + Math.random() * 4, max: 0, desde: tempo } }); c.px = c.x; c.pd = c.d; c.py = c.y; });
  tP = 0; J.limpa(); M.recados.length = 0; lentaT = atrasoL = 0; posM = 0; posT = 0; M.montar(rede ? rede.pista : 1 + Math.floor(Math.random() * 1e6), window.__lista || null); { const x = []; for (const c of gente) for (const h of ['susto', 'tonto', 'alegre']) x.push(c.b.caras[h].clone()); M.aquece(rend, C.cam, x); } chegou = 0; relogio = -3.4; ultimoNum = 9; voo = 0; festaT = 0; fase = 'voo'; acum = 0; larga(); $('hud').classList.add('voando'); $('dica').classList.remove('some'); chips();
}
function pular(c) {
  if (c.presa || c.tombo > 0 || c.fim) return;
  if (c.chao) { c.vy = PULO; if (c.em?.mola) { c.vy += Math.max(0, Math.min(2.4, c.em.vy * 0.8)); c.em.vy -= 1.2; } c.chao = false; c.vamassa = -4; if (c.minha) SOM.pulo(); }
  else if (!c.mergulho && c.vy < 6.5) { c.mergulho = true; c.vy = Math.max(c.vy, 2.6); const m = Math.hypot(c.vx, c.vd), vx = m > 0.5 ? c.vx / m : 0, vd = m > 0.5 ? c.vd / m : 1, v = Math.max(9.4, Math.min(11, m + 2)); c.vx = vx * v; c.vd = vd * v; if (c.minha) SOM.mergulho(); }
}
// a força da batida decide a altura do voo, o giro e quanto tempo a pessoa fica no chão
function tomba(c, vx, vd, forca) {
  if (c.longe || c.inv > 0 || c.presa || c.fim) return false; const f = Math.max(0.35, Math.min(1, forca / 10));
  c.vx = vx; c.vd = vd; c.vy = 3.2 + f * 4; c.chao = false; c.tombo = 0.35 + f * 0.6; c.mergulho = false; c.barriga = 0; c.inv = 0.5; c.vamassa = 6 * f; c.gx = -vd * 1.25; c.gz = -vx * 1.25;
  if (c.minha) { SOM.bate(f); if (tempo - (c.falou || -9) > 1.2) { c.falou = tempo; voz(c.bicho); } C.treme(0.16 + f * 0.2); try { navigator.vibrate?.(20 + 40 * f); } catch {} } return true;
}
function renasce(c) { Object.assign(c, { x: Math.max(-4, Math.min(4, ((c.n ?? c.i) - 2) * 1.7)), d: c.check, vx: 0, vd: 0, vy: 0, tombo: 0, barriga: 0, mergulho: false, chao: false, rx: 0, rz: 0, inv: 1.2, presa: false, caindo: 0, rumo: Math.PI }); c.y = M.chaoEm(c.x, c.d) + 9; c.vy = -3; c.caiDoCeu = 1; c.px = c.x; c.pd = c.d; c.py = c.y; }

// ---------- empurrão ----------
const perto = (c, r) => gente.some((o) => o !== c && !o.presa && !o.fim && Math.hypot(o.x - c.x, o.d - c.d) < r && Math.abs(o.y - c.y) < 1.3);
const geoRisco = new THREE.CapsuleGeometry(0.55, 1.6, 4, 8).rotateZ(Math.PI / 2);   // risquinhos de impacto
const poofs = Array.from({ length: 5 }, () => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, m = M.peca(geoRisco, i % 2 ? AMARELO : CREME, [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0], 0, g, [0.17, 0.17, 0.17]); m.rotation.z = a; m.castShadow = false; } g.visible = false; M.mundo.add(g); return { g, t: 0 }; }); let qP = 0;
const poof = (x, y, d) => { const p = poofs[qP++ % 5]; p.t = 0.35; p.g.position.set(x, y, -d); };
function empurrar(c) {
  if (c.presa || c.tombo > 0 || c.fim || c.mergulho || c.espera > 0) return; c.espera = 0.75; c.empurra = 0.28; c.acertou = false; let s = Math.sin(c.rumo), f = -Math.cos(c.rumo), lim = 2.8; const s0 = s, f0 = f;
  for (const o of gente) { if (o === c || o.presa || o.fim || Math.abs(o.y - c.y) > 1.2) continue; const dx = o.x + o.vx * 0.12 - c.x, dd = o.d + o.vd * 0.12 - c.d, q = Math.hypot(dx, dd) || 1; if (q < lim && (dx * s0 + dd * f0) / q > 0.2) { lim = q; s = dx / q; f = dd / q; } }
  c.rumo = Math.atan2(s, -f); c.vx = s * 11; c.vd = f * 11; if (c.minha) SOM.vento();
}
function empurroes(dt) {
  for (const c of gente) {
    if (!c.longe && c.empurra > 0 && c.chao && M.chaoEm(c.x + c.vx * 0.07, c.d + c.vd * 0.07) < c.y - 1) { c.vx *= 0.2; c.vd *= 0.2; c.empurra = 0; }
    c.espera = Math.max(0, c.espera - dt); if (!c.longe) c.empurra = Math.max(0, c.empurra - dt); c.protegido = Math.max(0, c.protegido - dt); if (!c.empurra || c.acertou || c.presa || c.tombo > 0 || c.longe) continue; const s = Math.sin(c.rumo), f = -Math.cos(c.rumo);
    for (const o of gente) { if (o === c || o.presa || o.fim || o.protegido > 0) continue; const dx = o.x - c.x, dd = o.d - c.d, q = Math.hypot(dx, dd) || 0.01; if (q > 1.75 || Math.abs(o.y - c.y) > 1.2 || (dx * s + dd * f) / q < 0.35) continue; const ex = (dx / q * 0.5 + s * 0.5) * 9, ed = (dd / q * 0.5 + f * 0.5) * 9; if (o.longe) { if (c.longe) continue; N.lance('empurra', `${o.n},${ex.toFixed(1)},${ed.toFixed(1)}`); } else if (!tomba(o, ex, ed, 6)) continue; o.protegido = 2.2; c.acertou = true; c.vx *= 0.3; c.vd *= 0.3; poof((c.x + o.x) / 2, Math.max(c.y, o.y) + 0.85, (c.d + o.d) / 2); if (c.minha) { SOM.empurra(); try { navigator.vibrate?.(30); } catch {} } break; }
  }
}

// ---------- quem o computador controla ----------
const AFR = [0.1, 0.18, 0.27], ALT3 = [0.15, 0.35, 0.55], oIA = { x: 0, d: 1, pulo: false }, PARADO = { x: 0, d: 0, pulo: false }, oEU = { x: 0, d: 0, pulo: false };
function pensar(c, dt) {
  const a = c.ia, o = oIA; o.x = 0; o.d = 1; o.pulo = false; a.troca -= dt; if (a.troca < 0) { a.troca = 0.9 + Math.random(); a.solto = (Math.random() * 2 - 1) * 4.6; a.atento = !window.__cego && Math.random() > 0.2; } a.alvo = a.solto ?? a.alvo;
  const m1 = M.trechoEm(c.d + 0.8); if (m1 !== a.m) { a.m = m1; a.rolo = a.esq2 = undefined; a.firme = 0; } if (m1?.dados?.ia && !window.__cego) m1.dados.ia(c, c.d - m1.d0, a, o, tP); let alvo = a.alvo;
  if (a.atento) for (const m of M.trechos) { if (c.d < m.d0 - 6 || c.d > m.d0 + m.comp + 2) continue; const l = c.d - m.d0;
    for (const g of m.bastoes || []) if (c.chao && !(g.H > 1) && Math.abs(l - g.l) < g.R + 1) for (const k of AFR) if (g.dist(g.a + g.w * k, c.x + c.vx * k, l + c.vd * k)[0] < 1) { const alta = m.bastoes.find((q) => q.H > 1); if (!alta || ALT3.every((e) => alta.dist(alta.a + alta.w * e, c.x + c.vx * e, l + c.vd * e)[0] > 0.9)) o.pulo = true; }
    for (const p of m.obs) if (p.martelo !== undefined) { const f = p.l - l, r = p.martelo ? 3 : 2.2; if (f > 0.9 && f < 3.1) { const k = f / VEL, x = p.x + p.vx * k * 0.9; if (Math.abs(x - c.x) < r && p.y < 3.4) o.d = 0; } }
  }
  if (a.atento) for (const g of M.garras) if ((g.est === 'mira' || g.est === 'trava' || g.est === 'desce') && Math.abs(g.x - c.x) < 2 && g.d - c.d > -1 && g.d - c.d < 5) { alvo = c.x + (Math.abs(c.x) > 4 ? -Math.sign(c.x) : c.x > g.x ? 1 : -1) * 3.4; if (g.d - c.d < 2.4 && g.est !== 'mira') o.d = 0.2; }
  o.x = Math.max(-1, Math.min(1, (Math.max(-6, Math.min(6, alvo)) - c.x) * (a.firme || 1.2)));
  if (c.chao) { const h = M.chaoEm(c.x + c.vx * 0.05, c.d + 0.6); if (o.d > 0.3 && (h < c.y - 1.6 || h > c.y + 0.3)) o.pulo = true; }
  if (c.d > a.max + 0.5) { a.max = c.d; a.desde = tempo; } if (tempo - a.desde > 8) { c.inv = 0.2; a.lado *= -1; a.desde = tempo - 5; }
  a.briga -= dt; if (a.briga < 0 && (c.d < 20 || c.d > M.META - 30)) a.briga = 1; if (a.briga < 0) { const s = Math.sin(c.rumo), f = -Math.cos(c.rumo); if (gente.some((q) => q !== c && !q.presa && !q.fim && !(q.protegido > 0) && Math.hypot(q.x - c.x, q.d - c.d) < 1.5 && (q.x - c.x) * s + (q.d - c.d) * f > 0.6)) { empurrar(c); a.briga = 6 + Math.random() * 6; } }
  const m = minha(), dif = m && !m.fim ? m.d - c.d : 0; o.d *= a.vel + Math.max(-0.1, Math.min(0.08, dif * 0.01)); return o;
}

// decide 45 vezes por segundo em vez de 90: ninguém nota, e sobra fôlego para o resto
function cabeca(c, dt) { const a = c.ia; a.dt = (a.dt || 0) + dt; if (a.vez === undefined) a.vez = c.i % 2; if (a.vez-- > 0 && a.fez) { a.fez.pulo = false; return a.fez; } a.vez = 1; const o = pensar(c, a.dt); a.dt = 0; a.fez ??= { x: 0, d: 0, pulo: false }; a.fez.x = o.x; a.fez.d = o.d; a.fez.pulo = o.pulo; return a.fez; }

// ---------- física das personagens ----------
function mover(c, o, dt) {
  c.inv -= dt; c.vamassa += (-190 * c.amassa - 15 * c.vamassa) * dt; c.amassa = Math.max(-0.45, Math.min(0.5, c.amassa + c.vamassa * dt)); if (c.presa) return;
  const em = c.chao ? c.em : null, rampa = !!em?.rampa;
  if (c.fim) { const k = Math.min(1, 5 * dt), ax = (c.fim - 3) * 2.3, dx = ax - c.x, dd = M.META + 4 - c.d, q = Math.hypot(dx, dd), v = Math.min(VEL, q * 4); c.vx += ((q > 0.05 ? dx / q * v : 0) - c.vx) * k * 2; c.vd += ((q > 0.05 ? dd / q * v : 0) - c.vd) * k * 2; c.parou = q < 0.4; }
  else if (c.tombo > 0) { c.tombo -= dt; if (c.chao) { const at = rampa ? 1 : 3.4; c.vx *= Math.exp(-at * dt); c.vd *= Math.exp(-at * dt); if (rampa) c.vd += 5 * dt; } if (c.tombo <= 0 && !c.chao) c.tombo = 0.05; }
  else if (c.empurra > 0 && !c.acertou) { if (o.pulo) pular(c); }
  else if (!c.mergulho) {
    if (o.pulo) pular(c); const forca = c.chao ? (rampa ? 17 : 46) : 20, tx = o.x * VEL, td = o.d * VEL + (rampa ? 3.4 : 0), ex = tx - c.vx, ed = td - c.vd, m = Math.hypot(ex, ed), k = m ? Math.min(1, forca * dt / m) : 0; c.vx += ex * k; c.vd += ed * k;
  } else if (o.pulo) pular(c);
  let ax = 0, ad = 0; if (em) { ax = em.tilt ? -em.a * 7 : em.vx || 0; ad = em.vd || 0; if (em.leva) [ax, ad] = em.leva(c); }
  const nx = c.x + (c.vx + ax) * dt, nd = c.d + (c.vd + ad) * dt; if (M.chaoEm(nx, c.d) > c.y + 0.34) c.vx *= -0.2; else c.x = nx; if (M.chaoEm(c.x, nd) > c.y + 0.34) c.vd *= -0.15; else c.d = nd;
  c.d = Math.max(-7.8, Math.min(M.FIM - 1, c.d)); const muro = M.muroEm(c.d); if (muro && Math.abs(c.x) > muro && c.y > M.perfil(c.d) - 1) { c.x = Math.sign(c.x) * muro; c.vx *= -0.5; } if (c.d < 9.4 && Math.abs(c.x) > 6.4) { c.x = Math.sign(c.x) * 6.4; c.vx = 0; }
  const antes = c.y, era = c.chao; c.vy -= GRAV * dt; c.y += c.vy * dt; const h = M.chaoEm(c.x, c.d, c);
  if ((c.vy <= 0 && c.y <= h && antes >= h - 0.4) || (era && c.vy <= 0 && c.y - h < 0.22 && c.y >= h)) {   // o segundo caso mantém o pé no chão na descida
    if (!era) { const q = -c.vy; if (q > 3) { c.vamassa += Math.min(7, q * 0.55); if (c.caiDoCeu) { c.caiDoCeu = 0; c.vamassa += 9; for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5; poof(c.x + Math.sin(a) * 0.9, h + 0.35, c.d + Math.cos(a) * 0.9); } if (c.minha) { SOM.volta(); C.treme(0.2); try { navigator.vibrate?.(35); } catch {} } } if (c.minha) SOM.poc(); if (c.em?.mola) { c.em.vy -= q * 0.3; M.recados.push({ tipo: 'boing', x: c.em.x, d: c.d, y: h + 0.1, almofada: 1 }); if (c.minha) SOM.boing(); } if (c.em?.tilt) c.em.w -= (c.x - c.em.x) * q * 0.03; } if (c.mergulho) { c.mergulho = false; c.tombo = 0.4; c.barriga = 1; c.gx = c.gz = 0; } if (c.tombo > 0 && !c.barriga && q > 5) { c.y = h; c.vy = q * 0.38; c.chao = false; return; } }
    c.y = h; c.vy = 0; c.chao = true;
  } else if (c.y > h + 0.05) c.chao = false;
  if (c.tombo <= 0) c.barriga = 0; 
  if (c.y < M.perfil(c.d) - 8 && !c.caindo) { if (c.minha) { c.caindo = 1; SOM.caiu(); voz(c.bicho); C.voltar(); renasce(c); } else renasce(c); }
  for (let i = 0; i < M.checks.length; i++) { const k = M.checks[i]; if (c.d > k && k > c.check && c.chao && !c.fim) c.check = k; }
}
const K = { tomba, som: SOM, rede: false };
function colisoes(dt) {
  for (const c of gente) { if (c.presa || c.fim || c.longe) continue;
    K.rede = !!rede; M.bater(c, K, dt);
    for (const q of M.garras) if (q.presa !== c && q.h < 2.6 && (q.est === 'desce' || q.est === 'fecha' || q.est === 'sobe') && Math.abs(c.y - q.y0) < 2) { const dx = c.x - q.x, dd = c.d - q.d, e = Math.hypot(dx, dd) || 0.01; M.sai(c, dx / e, dd / e, 1.45 + M.corpo(c) - e); }
  }
  for (let i = 0; i < gente.length; i++) for (let j = i + 1; j < gente.length; j++) {
    const a = gente[i], b = gente[j]; if (a.presa || b.presa || a.sumiu || b.sumiu || (a.longe && b.longe) || Math.abs(a.y - b.y) > 1.38) continue; let dx = b.x - a.x, dd = b.d - a.d, q = Math.hypot(dx, dd); const S2 = M.corpo(a) + M.corpo(b) + 0.06; if (q >= S2) continue; if (q < 0.01) { dx = 0.01; dd = 0; q = 0.01; }
    const nx = dx / q, nd = dd / q, f = Math.min(0.12, S2 - q), pa = a.longe ? 0 : b.longe ? 0.8 : 0.5, pb = b.longe ? 0 : a.longe ? 0.8 : 0.5; a.x -= nx * f * pa; a.d -= nd * f * pa; b.x += nx * f * pb; b.d += nd * f * pb;
    const v = (a.vx - b.vx) * nx + (a.vd - b.vd) * nd; if (v > 0) { if (!a.longe) { a.vx -= nx * v * 0.35; a.vd -= nd * v * 0.35; } if (!b.longe) { b.vx += nx * v * 0.35; b.vd += nd * v * 0.35; } }
  }
  for (const c of gente) if (!c.longe) M.solidos(c);   // por último: o cenário sempre ganha
}
function moverGarras(dt) {
  const m = minha();
  for (const g of M.garras) { g.t -= dt; const vale = (c) => !c.presa && !c.fim && c.d > g.v0 && c.d < g.d1 && c.y > g.y0 - 1.5 && c.y < g.y0 + 3 && !M.abrigado(g, c.x, c.d), pertoDeMim = m && Math.abs(g.d - m.d) < 11;
    if (g.est === 'espera') { g.h += (10 - g.h) * Math.min(1, 4 * dt); g.abre += (1 - g.abre) * Math.min(1, 8 * dt); if (g.t < 0 && fase === 'corre' && (!rede || (mando() && g.t < -(g.pediu || 0)))) { const l = gente.filter((c) => vale(c) && !c.sumiu); if (l.length) { g.quem = sorte(l); if (rede) { g.pediu = 1.5 - g.t; N.lance('garra', `${M.garras.indexOf(g)},${g.quem.n}`); } else { g.est = 'mira'; g.t = g.mira; } } } }
    else if (g.est === 'mira') { const q = g.quem; if (vale(q)) { const k = Math.min(1, 6 * dt); const f = g.trava + 0.52; g.x += (Math.max(-6, Math.min(6, q.x + q.vx * f * 0.8)) - g.x) * k; g.d += (Math.max(g.d0, Math.min(g.d1, q.d + q.vd * f)) - g.d) * k; M.desviaBarraca(g); } g.h += (8 - g.h) * Math.min(1, 6 * dt); if (g.t < 0) { g.est = 'trava'; g.t = g.trava; if (pertoDeMim) SOM.conta(); } }
    else if (g.est === 'trava') { if (g.t < 0) { g.est = 'desce'; g.vh = 0; if (pertoDeMim) SOM.garra(); } }
    else if (g.est === 'desce') { g.vh += 90 * dt; g.h -= g.vh * dt; if (g.h <= 0.6) { g.h = 0.6; g.est = 'fecha'; g.t = 0.3; if (m && Math.abs(g.d - m.d) < 7) C.treme(0.22); const q = gente.filter((c) => !c.presa && !c.fim && c.y < g.y0 + 1.8 && Math.hypot(c.x - g.x, c.d - g.d) < 1.65 && !M.abrigado(g, c.x, c.d))[0]; if (q) { g.presa = q; g.minha = q.minha; if (!q.longe) Object.assign(q, { presa: true, vx: 0, vd: 0, vy: 0, tombo: 0, mergulho: false, barriga: 0, chao: false }); } } }
    else if (g.est === 'fecha') { g.abre += (0 - g.abre) * Math.min(1, 16 * dt); if (g.t < 0) { g.est = 'sobe'; g.t = 1.7; } }
    else if (g.est === 'sobe') { g.h += (5.4 - g.h) * Math.min(1, 3 * dt); if (g.presa && g.h > 4.4) { g.d += (g.dVolta - g.d) * Math.min(1, 4 * dt); M.desviaBarraca(g); } if (g.t < 0) { if (g.presa) { const q = g.presa; if (!q.longe) Object.assign(q, { presa: false, vy: 0, inv: 1, check: Math.max(q.check, g.check) }); g.presa = null; } g.minha = false; g.est = 'espera'; g.t = 1 + Math.random(); g.pediu = 0; } }
    if (g.presa && !g.presa.longe) { const q = g.presa, k = Math.min(1, 18 * dt); q.x += (g.x - q.x) * k; q.d += (g.d - q.d) * k; q.y += (g.y0 + g.h - 0.68 - q.y) * k; }
  }
}
function cruzou(c) { c.fim = ++chegou; c.t = relogio; if (rede && c.minha) N.lance('fim', relogio.toFixed(2)); c.tombo = 0; c.mergulho = false; if (c.minha) { fase = 'festa'; festaT = 0; if (c.fim === 1 && !calmo) lentaT = 1; SOM.fim(); setTimeout(() => voz(c.bicho), 900); festejar(); $('hud').hidden = true; mostra(`${c.fim}º`); larga(); } }
function passo(dt) {
  tempo += dt; for (const c of gente) { c.px = c.x; c.pd = c.d; c.py = c.y; }
  if (rede) relogio = tP - ABRE; tP += dt;
  if (fase === 'conta') { if (!rede) relogio += dt; const n = Math.ceil(-relogio); if (n !== ultimoNum) { ultimoNum = n; if (n <= 3 && n > 0) { mostra(String(n)); SOM.conta(); } } if (relogio >= 0) { fase = 'corre'; mostra('JÁ!'); SOM.ja(); setTimeout(() => $('dica').classList.add('some'), 5000); } }
  else if ((fase === 'corre' || fase === 'festa') && !rede) relogio += dt;
  M.mexer(tP, dt, gente); if (fase !== 'voo') moverGarras(dt); empurroes(dt); const m = minha();
  if (apertou >= 0) { if (!decidiu && !perto(m, 2.5)) { ent.pulo = true; decidiu = true; } if (tempo - apertou > 0.17) { decidiu = true; ent.segura = true; } }
  if ((ent.segura || ent.bote) && fase === 'corre' && (ent.bote || perto(m, 2.5))) { empurrar(m); ent.bote = false; }
  for (const c of gente) { if (c.longe) { segue(c); continue; } let o = PARADO; if ((fase === 'corre' || fase === 'festa') && !c.fim) o = c.minha && !window.__auto ? (oEU.x = ent.x, oEU.d = ent.d, oEU.pulo = ent.pulo, oEU) : cabeca(c, dt); mover(c, o, dt); if (!c.fim && c.d > M.META && c.chao) cruzou(c); }
  ent.pulo = false; if (fase !== 'voo') colisoes(dt);
}

// ---------- sala: receber e contar onde cada um está ----------
const mando = () => rede && gente.filter((c) => !c.sumiu)[0]?.minha;   // quem está na primeira vaga escolhe o alvo das garras
const MARCAS = ['chao', 'tombo', 'barriga', 'mergulho', 'presa', 'empurra', 'caiDoCeu', 'parou'];
let falta = 0; function conta(dt) { falta -= dt; if (falta > 0) return; falta = Math.max(0, falta + 0.09); const c = minha(); if (!c) return; let b = 0; MARCAS.forEach((k, i) => { if (typeof c[k] === 'number' ? c[k] > 0 : c[k]) b |= 1 << i; }); N.manda([Math.round(relogio * 1000), ...[c.x, c.d, c.y].map((v) => Math.round(v * 100)), ...[c.vx, c.vd, c.vy].map((v) => Math.round(v * 10)), Math.round(c.rumo * 100), b].join()); }
// Os outros são mostrados um pouquinho no passado. Esse atraso se ajusta sozinho à internet de cada um, para nunca faltar movimento.
const curva = (p0, v0, p1, v1, h, k) => { const D = p1 - p0; if (Math.abs(v0 * h) > 2 * Math.abs(D) + 0.6 || Math.abs(v1 * h) > 2 * Math.abs(D) + 0.6) return p0 + D * k; const k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * p0 + (k3 - 2 * k2 + k) * h * v0 + (3 * k2 - 2 * k3) * p1 + (k3 - k2) * h * v1; };
function segue(c) {
  if (c.sumiu) { c.y = -200; return; } const f = c.fila; if (!f.length) return; const quer = Math.max(0.16, Math.min(2, (c.pior ?? 0.2) + 0.13)); c.lag ??= quer; c.lag += Math.max(-0.05 / 90, Math.min(0.35 / 90, quer - c.lag));
  const t = relogio - c.lag; while (f.length > 2 && f[1].t <= t) f.shift(); const a = f[0], b = f[1]; let x, d, y, vx, vd, s = a, corte = false;
  if (b && t >= a.t && t <= b.t) { const h = Math.max(0.001, b.t - a.t), k = (t - a.t) / h; corte = Math.hypot(b.x - a.x, b.d - a.d) > 5 || b.y - a.y > 5; if (corte) { ({ x, d, y, vx, vd } = b); s = b; } else { x = curva(a.x, a.vx, b.x, b.vx, h, k); d = curva(a.d, a.vd, b.d, b.vd, h, k); y = !(a.b & 1) && !(b.b & 1) ? curva(a.y, a.vy, b.y, b.vy, h, k) : a.y + (b.y - a.y) * k; vx = a.vx + (b.vx - a.vx) * k; vd = a.vd + (b.vd - a.vd) * k; if (k > 0.5) s = b; } }
  else { const u = b && t > b.t ? b : a, e = Math.max(0, Math.min(0.4, t - u.t)), m = e - e * e * 1.25; s = u; x = u.x + u.vx * m; d = u.d + u.vd * m; y = u.b & 1 ? u.y : u.y + u.vy * m; vx = u.vx * (1 - e * 2.5); vd = u.vd * (1 - e * 2.5); }
  // se a conta der um salto (pacote atrasado), a diferença é desfeita aos poucos em vez de aparecer de uma vez
  const o = c.sobra ??= { x: 0, d: 0, y: 0 }, p = c.cru; if (p && !corte) { const pulo = Math.hypot(x - p.x, d - p.d); if (pulo > 4 || y - p.y > 4) o.x = o.d = o.y = 0; else { if (pulo > Math.hypot(vx, vd) / 90 * 2 + 0.03) { o.x += p.x + vx / 90 - x; o.d += p.d + vd / 90 - d; } if (Math.abs(y - p.y) > 0.3) o.y += p.y - y; } } else o.x = o.d = o.y = 0; c.cru = { x, d, y }; for (const e of ['x', 'd', 'y']) o[e] *= 0.915; x += o.x; d += o.d; y += o.y;
  if (Math.hypot(x - c.x, d - c.d) > 3.5 || Math.abs(y - c.y) > 3.5) { c.px = x; c.pd = d; c.py = y; } const antes = c.tombo > 0, pe = c.chao; Object.assign(c, { x, d, y, vx, vd, vy: s.vy }); MARCAS.forEach((k, i) => { const v = !!(s.b & (1 << i)); c[k] = ['tombo', 'barriga', 'empurra'].includes(k) ? (v ? 0.2 : 0) : v; }); if (c.tombo > 0 && !antes) { c.gx = -s.vd * 1.25; c.gz = -s.vx * 1.25; c.vamassa = 5; } if (c.chao && !pe) c.vamassa += 4; if (s.b & 32 || Math.hypot(vx, vd) < 0.7) c.rumo = s.r;
  c.vamassa += (-190 * c.amassa - 15 * c.vamassa) / 90; c.amassa = Math.max(-0.45, Math.min(0.5, c.amassa + c.vamassa / 90)); M.chaoEm(c.x, c.d, c);
}
N.R.aoPos = (n, txt) => { const c = rede && gente.find((q) => q.n === n && q.longe); if (!c || typeof txt !== 'string') return; const v = txt.split(',').map(Number); if (v.length !== 9 || v.some((q) => !Number.isFinite(q))) return; const t = v[0] / 1000; const ag2 = (N.agora() - rede.zero) / 1000 - ABRE; if (t > ag2 + 3 || t < ag2 - 6 || (c.fila.length && t <= c.fila[c.fila.length - 1].t)) return; c.fila.push({ t, x: v[1] / 100, d: v[2] / 100, y: v[3] / 100, vx: v[4] / 10, vd: v[5] / 10, vy: v[6] / 10, r: v[7] / 100, b: v[8] }); c.pior = Math.max(ag2 - t, (c.pior ?? 0.2) - 0.006); if (c.fila.length > 40) c.fila.shift(); };
N.R.aoLance = (de, tipo, dado) => { if (!rede) return; const v = String(dado).split(',').map(Number), quem = gente.find((c) => c.n === de); if (v.some((q) => !Number.isFinite(q)) || !quem) return;
  if (tipo === 'empurra') { const m = minha(); if (m && m.n === v[0] && !(m.protegido > 0) && relogio > 0 && tomba(m, Math.max(-11, Math.min(11, v[1])), Math.max(-11, Math.min(11, v[2])), 6)) { m.protegido = 2.2; poof(m.x, m.y + 0.85, m.d); } }
  else if (tipo === 'garra') { const g = M.garras[v[0]], q = gente.find((c) => c.n === v[1]); if (g && q && g.est === 'espera') { g.quem = q; g.est = 'mira'; g.t = g.mira; } }
  else if (tipo === 'fim' && quem.longe && !quem.fim) { quem.fim = ++chegou; quem.t = v[0]; if (tela === 'fim') resultado(); } };
// a corrida da sala anda pelo relógio do servidor: se o celular engasgar, a pista alcança os outros
function acompanha() { const alvo = Math.floor(((N.agora() - rede.zero) / 1000 - atrasoL) / DT); let n = 0; if (alvo - rede.passos > 45) { while (rede.passos < alvo - 4) { M.mexer(tP, DT, []); tP += DT; rede.passos++; } relogio = tP - ABRE; } while (rede.passos < alvo && n < 14) { passo(DT); rede.passos++; n++; } return Math.max(0, Math.min(1, ((N.agora() - rede.zero) / 1000 - atrasoL) / DT - rede.passos)); }

// ---------- juices da corrida ----------
const rnd = (a, b) => a + Math.random() * (b - a), giroE = [];
function efeitos(c, dt, v, cor) {
  const { ix: x, id: d, iy: y } = c, foraDoAr = c.chao && c.tombo <= 0, agua = !!c.em?.rampa, po = agua ? 0xd6f5ff : 0xfff3df, vivo = fase !== 'voo' && !c.sumiu && Math.abs(d - C.foco.d) < 24;
  c.tonto = c.tombo > 0 ? 1 : Math.max(0, (c.tonto || 0) - dt); c.b.rosto(c.fim && c.parou ? 'alegre' : c.presa || c.caiDoCeu || (!c.chao && c.vy < -9 && !c.mergulho) ? 'susto' : c.tonto > 0 ? 'tonto' : '');
  if (vivo) {
    const n = Math.floor(c.passo / Math.PI), px = v > 0.1 ? c.vx / v : 0, pd = v > 0.1 ? c.vd / v : 0;
    if (cor && v > 3 && n !== c.pisada) { const l = n % 2 ? 0.2 : -0.2; J.solta('tufo', { x: x - px * 0.35 + pd * l, d: d - pd * 0.35 - px * l, y: y + 0.12, vx: -px * 0.9, vd: -pd * 0.9, vy: 0.9, tam: 0.13, cresce: 0.9, vida: 0.42, gira: 2, cor: po }); } c.pisada = n;
    c.vl = (c.vl ?? v) + (v - (c.vl ?? v)) * Math.min(1, 5 * dt); c.freou = Math.max(0, (c.freou || 0) - dt); if (foraDoAr && c.vl - v > 2.4 && !c.freou && !c.fim) { c.freou = 0.6; for (let i = 0; i < 4; i++) J.solta('tufo', { x: x + rnd(-0.3, 0.3), d: d + 0.3, y: y + 0.12, vx: rnd(-1.2, 1.2), vd: rnd(1, 2.4), vy: rnd(0.8, 1.6), tam: rnd(0.13, 0.2), cresce: 0.8, vida: 0.5, freio: 3, gira: 3, cor: po }); }
    if (!c.chao) c.topo = Math.max(c.topo ?? y, y); else { if (c.noAr && c.topo - y > 0.75) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.4; J.solta('tufo', { x: x + Math.sin(a) * 0.35, d: d + Math.cos(a) * 0.35, y: y + 0.12, vx: Math.sin(a) * 2.8, vd: Math.cos(a) * 2.8, vy: 0.7, tam: 0.17, cresce: 0.7, vida: 0.45, freio: 4, gira: 2, cor: po }); } c.topo = y; } c.noAr = !c.chao;
    if (c.mergulho && !c.chao) { c.rT = (c.rT || 0) - dt; if (c.rT <= 0) { c.rT = 0.022; const f = ELENCO[c.bicho].fundo; for (const l of [-0.26, 0.26]) J.solta('risco', { x: x - px * 0.5 + pd * l, d: d - pd * 0.5 - px * l, y: y + 0.62 + rnd(-0.12, 0.12), dx: px, dy: c.vy * 0.05, dd: pd, tam: 0.12, comp: 0.3, vida: 0.36, cor: f }); } }
    if (c.tombo > 0 && !c.eraT && !c.barriga) { for (let i = 0; i < 7; i++) { const a = rnd(0, 6.28), q = rnd(1.5, 4); J.solta('tufo', { x, d, y: y + 0.8, vx: Math.sin(a) * q + c.vx * 0.25, vd: Math.cos(a) * q + c.vd * 0.25, vy: rnd(2, 5), g: 9, freio: 0.8, tam: rnd(0.12, 0.21), vida: rnd(0.7, 1.05), gira: rnd(3, 7), chao: M.chaoEm(x, d) > -50 ? M.chaoEm(x, d) + 0.1 : -99, cor: i % 3 ? 0xffffff : ELENCO[c.bicho].fundo }); } if (!c.minha) { const m = minha(), q = m ? Math.abs(m.d - d) : 99; if (q < 9) voz(c.bicho, 0.35); } } c.eraT = c.tombo > 0;
  }
  if (c.tonto > 0 && !c.fim && !c.presa && !c.sumiu && c.y > -60) for (let i = 0; i < 3; i++) { const a = tempo * 4.4 + i / 3 * 6.283; giroE.push({ x: x + Math.sin(a) * 0.62, d: d + Math.cos(a) * 0.62, y: y + (c.tombo > 0 ? 1.5 : 1.82) + Math.sin(a * 2) * 0.05, r: -a, s: 0.15 * Math.min(1, c.tonto * 4) }); }
}
let riscoT = 0; function efeitosDaCena(dt, m) {
  const v = Math.hypot(m.vx, m.vd), veloz = !calmo && !m.fim && fase === 'corre' && ((m.chao && (m.em?.rampa || m.em?.vd > 0) && v > 3.5) || (m.tombo > 0 && v > 9)); if (veloz) { riscoT -= dt; while (riscoT < 0) { riscoT += 0.026; const s = Math.random() < 0.5 ? -1 : 1; J.solta('risco', { x: C.foco.x + s * rnd(2.3, 6), y: C.foco.y + rnd(0.2, 4.6), d: m.id + rnd(7, 13), vd: -rnd(15, 21), tam: 0.028, comp: rnd(0.6, 1.2), vida: 0.55, cor: 0xffffff }); } } else riscoT = 0;
  for (const r of M.recados) { const q = Math.abs(r.d - m.id), P = r.cor || AMARELO; if (q > 26 || fase === 'voo') continue;
    if (r.tipo === 'caixa') { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + rnd(-0.2, 0.2), f = rnd(2, 4.4); J.solta('fita', { x: r.x + Math.sin(a), d: r.d + Math.cos(a), y: r.y + 0.3, vx: Math.sin(a) * f, vd: Math.cos(a) * f, vy: rnd(3.4, 6), g: 12, freio: 0.9, gira: rnd(6, 12), tam: rnd(0.2, 0.34), vida: rnd(0.8, 1.1), chao: r.y - 0.1, cor: [P, AMARELO, CREME, ROSA][i % 4] }); } J.anel(r.x, r.y - 0.1, r.d, 2.7); if (q < 7) C.treme(0.09); if (q < 12) SOM.poc(); }
    else if (r.tipo === 'racha') { for (let i = 0; i < 4; i++) J.solta('fita', { x: r.x + rnd(-1, 1), d: r.d + rnd(-1, 1), y: r.y, vx: rnd(-1, 1), vd: rnd(-1, 1), vy: rnd(1.5, 3), g: 10, gira: 8, tam: 0.14, vida: 0.5, cor: P }); if (q < 7) SOM.racha(); }
    else if (r.tipo === 'cai') { for (let i = 0; i < 6; i++) J.solta('fita', { x: r.x + rnd(-1.4, 1.4), d: r.d + rnd(-1.2, 1.2), y: r.y - 0.2, vx: rnd(-1.5, 1.5), vd: rnd(-1.5, 1.5), vy: rnd(0.5, 3), g: 14, gira: 7, tam: rnd(0.16, 0.3), vida: 0.9, cor: P }); if (q < 6) SOM.cai(); }
    else if (r.tipo === 'boing') { J.anel(r.x, r.y, r.d, r.almofada ? 2.2 : 2.6); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; J.solta('tufo', { x: r.x + Math.sin(a) * 1.1, d: r.d + Math.cos(a) * 1.1, y: r.y + 0.1, vx: Math.sin(a) * 2.6, vd: Math.cos(a) * 2.6, vy: 0.8, freio: 4, tam: 0.16, cresce: 0.6, vida: 0.42 }); } }
    else if (r.tipo === 'pisca' && q < 9) SOM.pisca(r.cor); } M.recados.length = 0;
  J.estrelas(giroE); giroE.length = 0; J.anda(dt);
}

// ---------- desenho das personagens ----------
const estado = {};
function posar(c, dt, al) {
  const x = c.px + (c.x - c.px) * al, d = c.pd + (c.d - c.pd) * al, y = c.py + (c.y - c.py) * al, v = Math.hypot(c.vx, c.vd), b = c.b; c.ix = x; c.id = d; c.iy = y;
  c.passo += v * dt * 2.25; const cor = c.chao && v > 0.7 && c.tombo <= 0; const alvo = c.fim && c.parou ? Math.PI : v > 0.7 && c.tombo <= 0 && !c.empurra ? Math.atan2(c.vx, -c.vd) : c.rumo; const df = Math.atan2(Math.sin(alvo - c.rumo), Math.cos(alvo - c.rumo)); c.rumo += df * Math.min(1, 14 * dt);
  b.raiz.position.set(x, y, -d); const pe = c.chao && c.em, tz = pe && pe.tilt ? pe.a : pe && pe.rolo ? -Math.asin(Math.max(-0.8, Math.min(0.8, (x - pe.x) / pe.r))) * 0.7 : 0, tx = pe && pe.rampa ? -pe.ang : 0, kt = Math.min(1, 14 * dt); c.tz = (c.tz || 0) + (tz - (c.tz || 0)) * kt; c.tx = (c.tx || 0) + (tx - (c.tx || 0)) * kt; b.raiz.rotation.set(0, 0, 0); b.raiz.rotateX(c.tx); b.raiz.rotateZ(c.tz); b.raiz.rotateY(c.rumo); const g = b.giro, k = Math.min(1, 16 * dt);
  if (c.tombo > 0 && !c.barriga) { c.rx += c.gx * dt; c.rz += c.gz * dt; g.rotation.set(c.rx * 1.2, 0, c.rz * 1.2); } else { c.rx = c.rz = 0; for (const e of ['x', 'z']) g.rotation[e] = Math.atan2(Math.sin(g.rotation[e]), Math.cos(g.rotation[e])); const inc = c.mergulho || c.barriga ? 1.35 : c.empurra ? 0.4 : cor ? 0.12 + Math.min(0.12, v * 0.012) : 0; g.rotation.x += (inc - g.rotation.x) * k; const lado = c.presa ? Math.sin(tempo * 7) * 0.22 : cor ? Math.sin(c.passo) * 0.07 : 0; g.rotation.z += (lado - g.rotation.z) * k; }
  const am = c.amassa; g.scale.set(1 + am * 0.45, 1 - am * 0.6, 1 + am * 0.45); g.position.y = b.base * (1 - am * 0.6) + (cor ? Math.abs(Math.sin(c.passo)) * 0.1 : 0) - (c.barriga ? 0.32 : 0);
  estado.correndo = cor; estado.passo = c.passo; estado.ar = !c.chao && !c.presa; estado.mergulho = c.mergulho || c.barriga; estado.presa = c.presa || !!c.caiDoCeu; estado.festa = false; estado.empurra = c.empurra > 0 || (c.minha && ent.segura && fase === 'corre' && !c.presa); estado.parado = !cor; estado.tempo = tempo + c.i; estado.vy = c.vy; animar(b, estado, dt); if (c.fim && c.parou) dancar(b, tempo + c.i * 0.37, dt); efeitos(c, dt, v, cor);
  const h = M.chaoEm(x, d); if (c.minha) { alvoVolta.visible = !!c.caiDoCeu; if (c.caiDoCeu) { alvoVolta.position.set(x, h + 0.05, -d); const q = 0.75 + Math.min(1.2, (y - h) * 0.14); alvoVolta.scale.set(q, q, 1); alvoVolta.material.opacity = Math.min(1, 1.2 - (y - h) * 0.07); } } c.s.visible = h > -50; if (c.s.visible) { c.s.position.set(x, h + 0.045, -d); const e = Math.max(0.4, 1 - (y - h) * 0.11); c.s.scale.set(e, e, 1); c.s.rotation.x = -Math.PI / 2 - (c.em?.rampa ? c.em.ang : 0); }
}
const confetes = Array.from({ length: 80 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.3), new THREE.MeshBasicMaterial({ color: [ROSA, AMARELO, 0x53d37e, AZUL, 0x7b5cff][i % 5], side: THREE.DoubleSide })); m.visible = false; return { m, v: new THREE.Vector3(), g: Math.random() * 6 }; });
function chover(cena, x, y, z, l) { for (const c of confetes) { cena.add(c.m); c.m.visible = true; c.m.position.set(x + (Math.random() - 0.5) * l, y + Math.random() * 6, z + (Math.random() - 0.5) * 6); c.v.set((Math.random() - 0.5) * 2, -1 - Math.random(), (Math.random() - 0.5) * 2); } }
function festejar() { chover(M.mundo, 0, M.yMeta + 7, -M.META - 4.5, 14); }
function confete(dt, piso) { for (const c of confetes) if (c.m.visible) { c.v.y = Math.max(-2.4, c.v.y - 5 * dt); c.m.position.addScaledVector(c.v, dt); c.m.rotation.set(tempo * 4 + c.g, tempo * 3 + c.g, 0); if (c.m.position.y < piso) c.m.visible = false; } }

// ---------- palco das telas ----------
const palco = new THREE.Scene(), solP = iluminar(palco, rend, 9, 1024), limpa = () => { palco.clear(); palco.add(solP, solP.target); }; let bonecos = [], correChao = null, ritmo = 1, garraP = null, girando = 0, giroV = 0;
const FUNDO = { azul: M.ceu('#8fd9f2', '#a4e2f7', 0.36), roxo: M.ceu('#7b5cff', '#8b70ff', 0.42) };
const poePalco = (id, roupa, x, y, z, rumo, pose) => { const b = criarBoneco(id, roupa); b.raiz.position.set(x, y, z); b.raiz.rotation.y = rumo; palco.add(b.raiz); const s = sombra(); s.position.set(x, y + 0.03, z); palco.add(s); bonecos.push({ b, pose, rumo, i: bonecos.length, passo: Math.random() * 6 }); return b; };
function armaPalco(novo) {
  const pe = innerWidth < innerHeight, est = innerHeight / innerWidth; if (novo) { limpa(); bonecos = []; correChao = null; garraP = null; girando = 0; giroV = 0; confetes.forEach((c) => { c.m.visible = false; }); }
  if (tela === 'inicio') {
    if (novo) { palco.background = FUNDO.azul; { correChao = M.esteiraInicio(palco); correChao(0); [['gata', 0, 4.3, -0.05], ['madame', -1.8, 2.2, 0.15], ['pitu', 1.8, 2, -0.2], ['pacoca', 2.5, -1.4, -0.25], ['quiabo', -2.4, -1.6, 0.25]].forEach(([id, x, z, r]) => poePalco(id, {}, x, 0, z, r, 'correndo')); garraP = M.desenhaGarra(); garraP.g.scale.setScalar(1.15); palco.add(garraP.g); } }
    C.cameraPalco(pe ? [0, 3.4, 15.6] : [0, 3, 13], pe ? [0, 1.9, 0] : [0, 2, 0], pe ? 48 : 38, pe ? { sobe: est < 1.9 ? 0.2 : 0.15 } : { lado: -0.2 });
  } else if (tela === 'bicho') {
    if (novo) { palco.background = FUNDO.azul; M.pedestal(0, 0, AMARELO, palco, -0.27).scale.set(0.86, 0.45, 0.86); poePalco(eu.bicho, eu.roupa, 0, 0, 0, 0, 'festa'); }
    C.cameraPalco([0, 1.55, 7], [0, 0.72, 0], pe ? Math.max(38, 21 * est) : 30, pe ? { sobe: 0.285 } : { lado: 0.2, sobe: 0.02 });
  } else if (tela === 'sala') {
    if (novo) palco.background = new THREE.Color(0x4a2bc4); C.cameraPalco([0, 5.4, 13.8], [0, 1.2, 0], pe ? Math.max(38, 26.5 * est) : 36, pe ? { sobe: -0.09 } : { lado: -0.215 }); meuLugar();
  } else if (tela === 'fim') {
    C.cameraPalco([0, 4.4, 13], [0, 1.5, 0], pe ? Math.max(46, 28 * est) : 42, pe ? { sobe: 0.225 } : { lado: 0.18 });
  }
}
const VAGAS = [[0, 2.5], [-2.15, 0.6], [2.15, 0.6], [-1.3, -2.7], [1.3, -2.7]], CORV = [AMARELO, ROSA, 0x8fd9f2, 0x53d37e, 0xffcf6b];
// botão invisível em cima da própria personagem, com o lapisinho: é por ele que a pessoa troca de bichinho
const vP = new THREE.Vector3(); function meuLugar() { const i = sala.findIndex((j) => j.minha), b = $('b-meu'); b.hidden = i < 0; if (i < 0) return; C.cam.updateMatrixWorld(); const [x, z] = VAGAS[i], tela2 = (y) => { vP.set(x, y, z).project(C.cam); return [(vP.x + 1) / 2 * innerWidth, (1 - vP.y) / 2 * innerHeight]; }, a = tela2(1.95 + ALTO), c = tela2(ALTO - 0.1), h = c[1] - a[1]; b.style.cssText = `left:${a[0]}px;top:${(a[1] + c[1]) / 2}px;width:${Math.max(70, h * 0.86)}px;height:${Math.max(80, h)}px`; }
const ALTO = 0.6; let garraS = null, vistosS = new Set();
function desenhaSala() {
  limpa(); bonecos = []; const s = M.salaDeEspera(); garraS = s.garra; s.toldo.visible = !!bots;   // com o código no alto da tela, o toldo atrapalha a leitura
  palco.add(s.g); const agora = new Set(); let novato = '';
  VAGAS.forEach(([x, z], i) => { const j = sala[i]; M.pedestal(x, z, j ? CORV[i] : 0, palco); if (!j) return; const ch = String(j.n); agora.add(ch); poePalco(j.bicho, j.roupa, x, ALTO, z, 0, i % 2 ? 'parado' : 'festa'); if (vistosS.size && !vistosS.has(ch)) { bonecos[bonecos.length - 1].chega = 0; novato = j.bicho; } const t = etiqueta(j.nome); t.position.set(x, z > 0 ? 0.1 : ALTO + 2.3, z > 0 ? z + 1.35 : z); if (z < 1.5 && z > 0) { t.scale.multiplyScalar(0.8); t.position.x *= 0.97; } palco.add(t); }); vistosS = agora; if (novato) { voz(novato); for (const q of bonecos) q.acena = q.chega === undefined ? -0.25 : -0.9; }   // a turma dá tchauzinho para quem chegou
}
function desenhaPodio(ordem) { limpa(); bonecos = []; palco.background = FUNDO.azul; M.bloco(40, 1.4, 22, CREME, [0, -0.7, 0], 0.4, palco); M.enfeitaPodio(palco); [[0, 2, AMARELO], [-2.35, 1.4, 0x8fd9f2], [2.35, 0.9, 0xff8fc0]].forEach(([x, a, cor], i) => { M.bloco(2.2, a, 2.2, cor, [x, a / 2, 0], 0.25, palco); const c = ordem[i]; if (c) poePalco(c.bicho, c.roupa, x, a, 0, 0, 'danca'); }); if (ordem[3]) poePalco(ordem[3].bicho, ordem[3].roupa, -1.5, 0, 2.7, 0.15, 'parado'); if (ordem[4]) poePalco(ordem[4].bicho, ordem[4].roupa, 1.5, 0, 2.7, -0.15, 'parado'); chover(palco, 0, 5, 0, 12); }

// ---------- telas ----------
let tela = '', sala = [], timers = [], ocupado = false;
const buraco = $('iris'); function iris(meio) {   // a tela fecha em círculo, troca o que precisa e abre de novo
  if (ocupado) { meio(); return; } ocupado = true; const R0 = Math.hypot(innerWidth, innerHeight) / 2 + 20, t0 = performance.now(), F = calmo ? 60 : 260; let foi = false; buraco.hidden = false;
  const q = (t) => { const k = (t - t0) / F; let r; if (k < 1) r = R0 * (1 - k * k); else if (k < 1.35) { r = 0; if (!foi) { foi = true; meio(); } } else r = R0 * Math.pow((k - 1.35), 1.6); if (k > 1 && !foi) { foi = true; meio(); } const m = `radial-gradient(circle at 50% 50%, transparent ${Math.max(0, r - 1)}px, #000 ${r}px)`; buraco.style.webkitMaskImage = m; buraco.style.maskImage = m; if (k < 2.35) requestAnimationFrame(q); else { buraco.hidden = true; ocupado = false; } }; requestAnimationFrame(q);
}
function abre(t) { timers.forEach(clearTimeout); timers = []; tela = t; for (const s of document.querySelectorAll('.tl')) s.hidden = s.id !== 't-' + t; $('hud').hidden = t !== 'corrida'; pintaCheia(); if (t === 'corrida') { C.soltaPalco(); return; } armaPalco(true); if (t === 'bicho') { aba = 'bichos'; pintaBicho(); } if (t === 'sala') { deRede(); desenhaSala(); pintaSala(); meuLugar(); } }
const vai = (t) => { SOM.toque(); iris(() => abre(t)); };
for (const b of document.querySelectorAll('.vol')) b.onclick = () => { if (!b.dataset.v) return; if (tela === 'sala') sairDaSala(); vai(b.dataset.v); };
// algo faltou ou deu errado: os campos dizem não com a cabeça, e a turma leva um tombo junto
let pedida = ''; const aviso = (id, t) => { $(id).textContent = t; };
function negou(texto) { const f = $('f-sala'), t = $('tela'); aviso('s-erro', texto); f.classList.remove('nao'); t.classList.remove('treme'); void f.offsetWidth; f.classList.add('nao'); t.classList.add('treme'); setTimeout(() => f.classList.remove('nao'), 1500); SOM.nao(); try { navigator.vibrate?.([40, 50, 70]); } catch {} bonecos.forEach((q, i) => { q.susto = -i * 0.07; q.b.rosto('tonto'); q.lado = i % 2 ? 1 : -1; }); }
function temNome() { eu.nome = $('s-nome').value.trim().replace(/\s+/g, ' ').slice(0, 12); if (eu.nome) { guarda(); return true; } negou('Escreva o seu nome.'); $('s-nome').focus(); return false; }
$('s-nome').value = eu.nome; $('s-nome').addEventListener('input', () => aviso('s-erro', '')); $('s-nome').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('s-nome').blur(); } });
// ---------- criar sala ou entrar com código ----------
let online = false, bots = null; const FRASE = { nao: 'Não achei essa sala. Confira o código.', cheia: 'Essa sala já está cheia.', fora: 'Não deu para conectar. Tente de novo.' };
const cartao = () => ({ nome: eu.nome, bicho: eu.bicho, roupa: { ...eu.roupa } }), novoCod = () => Array.from({ length: 4 }, () => sorte([...'BCDFGHJLMNPRSTVZAEIOU'])).join('');
// sem sala: quatro bots, cada um com o nome da própria personagem
function montaBots() { const outros = IDS.filter((b) => b !== eu.bicho); sala = [{ n: 0, ...cartao(), nome: eu.nome || 'Você', minha: true }, ...outros.map((b, i) => ({ n: i + 1, nome: ELENCO[b].nome, bicho: b, roupa: bots[b] || {} }))]; }
$('b-bots').onclick = () => { eu.nome = $('s-nome').value.trim().replace(/\s+/g, ' ').slice(0, 12); guarda(); document.activeElement?.blur(); aviso('s-erro', ''); bots = {}; const l = [...LISTA].sort(() => Math.random() - 0.5); IDS.forEach((b, i) => { bots[b] = i % 5 < 3 ? { [ROUPAS[l[i]].lugar]: l[i] } : {}; }); montaBots(); vai('sala'); };
function sairDaSala() { clearTimeout(semDona); semDona = 0; N.sai(); online = false; bots = null; vistosS = new Set(); rede = null; sala = []; fase = 'fora'; }
async function conecta(b, texto, faz) { const t = b.querySelector('span') || b, antes = t.textContent; aviso('s-erro', ''); for (const q of [$('b-criar'), $('b-entrar')]) q.disabled = true; t.textContent = texto; let q; try { q = await faz(); } catch { N.sai(); q = 'fora'; } t.textContent = antes; for (const k of [$('b-criar'), $('b-entrar')]) k.disabled = false; if (q !== 'ok') { negou(FRASE[q]); return; } online = true; codSala = N.R.cod; $('s-cod').value = ''; deRede(); vai('sala'); }
$('b-criar').onclick = () => { if (!temNome()) return; document.activeElement?.blur(); SOM.toque(); conecta($('b-criar'), 'CRIANDO', async () => { await N.cria(novoCod, cartao()); return 'ok'; }); };
$('s-cod').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); aviso('s-erro', ''); });
function entrarNa() { if (!temNome()) return; const c = $('s-cod').value; if (c.length < 4) { negou('O código tem 4 letras.'); $('s-cod').focus(); return; } document.activeElement?.blur(); SOM.toque(); conecta($('b-entrar'), '...', async () => { const q = await N.olha(c); if (q !== 'ok') return q; if (N.R.vistos.includes(eu.bicho)) { const livres = IDS.filter((x) => !N.R.vistos.includes(x)); if (livres.length) { eu.bicho = sorte(livres); guarda(); } } return await N.entra(c, cartao()) ? 'ok' : 'cheia'; }); }
$('f-sala').addEventListener('submit', (e) => { e.preventDefault(); if (!$('b-entrar').disabled) entrarNa(); });
// tela cheia: some sozinho onde o navegador não deixa (iPhone)
const raizT = document.documentElement, podeCheia = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !matchMedia('(display-mode: standalone)').matches, emCheia = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function pintaCheia() { const c = emCheia(), b = $('b-cheia'); b.hidden = !podeCheia || !['inicio', 'sala'].includes(tela); b.setAttribute('aria-pressed', String(c)); b.setAttribute('aria-label', c ? 'Sair da tela cheia' : 'Tela cheia'); b.firstElementChild.firstElementChild.setAttribute('d', c ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'); }
$('b-cheia').onclick = async () => { SOM.toque(); try { if (emCheia()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); else await (raizT.requestFullscreen || raizT.webkitRequestFullscreen).call(raizT, { navigationUI: 'hide' }); } catch {} pintaCheia(); };
for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => { pintaCheia(); tamanho(); });
$('b-meu').onclick = () => vai('bicho');
// personagem e guarda-roupa
let aba = 'bichos'; const fotos = {};
function fotografa() { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(150, 150); const c = new THREE.PerspectiveCamera(22, 1, 0.1, 30), s = new THREE.Scene(), luz = new THREE.DirectionalLight(0xfff1dc, 3.14), amb = new THREE.HemisphereLight(0xffffff, 0xe8d4ff, 0), clica = (b, y, z) => { s.clear(); luz.position.set(-3, 4.5, 5); s.add(b.raiz, luz, amb); c.position.set(0, y + 0.05, z); c.lookAt(0, y, 0); r.render(s, c); return r.domElement.toDataURL(); }; for (const id of IDS) fotos[id] = clica(criarBoneco(id), 1.08, 3.9); for (const id of IDS) for (const p of LISTA) { const R = ROUPAS[p], b = criarBoneco(id, { [R.lugar]: p }); if (R.lugar === 'costas') b.raiz.rotation.y = 2.5; fotos[id + p] = clica(b, R.lugar === 'cabeca' ? 1.28 : R.lugar === 'corpo' ? 0.78 : R.lugar === 'costas' ? 0.6 : 1.0, R.lugar === 'corpo' ? 4.6 : R.lugar === 'costas' ? 4.4 : 4.1); } r.dispose(); r.forceContextLoss?.(); }
function pintaBicho() {
  $('n-bicho').textContent = ELENCO[eu.bicho].nome; $('b-armario').setAttribute('aria-pressed', String(aba === 'roupas')); const g = $('grade'); g.innerHTML = ''; g.className = 'grade ' + aba;
  const op = (id, sel, nome, fundo, de, faz) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'op'; b.setAttribute('aria-pressed', String(sel)); b.setAttribute('aria-label', nome); b.style.background = fundo; const im = document.createElement('img'); im.src = fotos[id]; im.alt = ''; b.append(im); if (de) { const t = document.createElement('em'); t.textContent = de; b.append(t); } b.onclick = () => { SOM.toque(); if (aba === 'bichos') voz(id); faz(); guarda(); N.atualiza(cartao()); armaPalco(true); pintaBicho(); }; g.append(b); };
  if (aba === 'bichos') for (const id of IDS) op(id, eu.bicho === id, ELENCO[id].nome, ELENCO[id].fundo, '', () => { eu.bicho = id; });
  else for (const p of LISTA) { const l = ROUPAS[p].lugar; op(eu.bicho + p, eu.roupa[l] === p, ROUPAS[p].nome, '#fff6e6', ROUPAS[p].nome, () => { if (eu.roupa[l] === p) delete eu.roupa[l]; else eu.roupa[l] = p; }); }
}
$('b-armario').onclick = () => { aba = aba === 'roupas' ? 'bichos' : 'roupas'; SOM.toque(); pintaBicho(); };
$('b-pronto').onclick = () => vai('sala');
// sala: quem entra com o código aparece aqui na hora. 
function deRede() { if (bots) { montaBots(); return; } sala = N.R.lista.map((j) => { const roupa = {}; for (const p of String(j.roupa || '').split(',')) if (ROUPAS[p]) roupa[ROUPAS[p].lugar] = p; return { n: j.n, nome: String(j.nome).slice(0, 14), bicho: ELENCO[j.bicho] ? j.bicho : 'gata', roupa, minha: j.minha, longe: !j.minha }; }); }
// a dona precisa ficar 8 s fora para a sala fechar: a internet dela pode só ter piscado
let semDona = 0; function donaSumiu() { semDona = 0; if (!online || N.temDona() || N.souDona()) return; if (tela === 'corrida' || tela === 'fim') { semDona = setTimeout(donaSumiu, 4000); return; } sairDaSala(); iris(() => { abre('inicio'); aviso('s-erro', 'Quem criou a sala saiu.'); }); }
N.R.aoMudar = () => { if (!online) return; const tinha = sala.length; if (rede && tela === 'corrida') { for (const c of gente) if (c.longe && !N.R.lista.some((j) => j.n === c.n)) { c.sumiu = true; if (c.chip) c.chip.parentElement.hidden = true; } return; } deRede(); if (!['sala', 'bicho'].includes(tela) || !N.R.info) return; if (N.temDona() || N.souDona()) { clearTimeout(semDona); semDona = 0; } else if (!semDona) semDona = setTimeout(donaSumiu, 8000); if (tela !== 'sala') return; desenhaSala(); pintaSala(); meuLugar(); if (sala.length > tinha) SOM.mola(); };
N.R.aoLargar = (l, pista) => { if (!online || !['sala', 'bicho', 'fim', 'corrida'].includes(tela)) return; deRede(); if (sala.length < 2) return; iris(() => { rede = { zero: l - ABRE * 1000, passos: 0, pista }; formar(sala); abre('corrida'); montaChips(); largada(); }); };
let codSala = '';
const caixas = (e, t) => { e.innerHTML = ''; for (const l of t) { const q = document.createElement('span'); q.textContent = l; e.append(q); } };
function pintaSala() { $('t-sala').classList.toggle('bots', !!bots); if (bots) { $('q-sala').textContent = ''; $('b-comecar').disabled = false; $('b-comecar').textContent = 'COMEÇAR'; return; } caixas($('cx-sala'), codSala); const dona = N.souDona(), n = sala.length; $('b-comecar').disabled = !dona || n < 2; $('b-comecar').textContent = dona ? 'COMEÇAR' : 'AGUARDE A LARGADA'; $('q-sala').textContent = n < 2 ? '' : `${n} de 5`; }
$('b-mandar').onclick = async () => { let ok = false; const url = `${location.origin}${location.pathname}?sala=${codSala}`; if (online && navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: 'Plushover', text: `Vem correr comigo no Plushover! Código da sala: ${codSala}`, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(codSala); ok = true; } catch {} $('b-mandar').lastChild.textContent = ok ? 'CÓDIGO COPIADO' : codSala; setTimeout(() => { $('b-mandar').lastChild.textContent = 'MANDAR CÓDIGO'; }, 1600); };
$('b-comecar').onclick = async () => { SOM.toque(); if (bots) { if (!ocupado) iris(() => { rede = null; montaBots(); formar(sala); abre('corrida'); montaChips(); largada(); }); return; } const b = $('b-comecar'); b.disabled = true; await N.larga().catch(() => { b.disabled = false; }); };
const praSala = () => { if (online && !semDona && !N.temDona() && !N.souDona()) semDona = setTimeout(donaSumiu, 1500); fase = 'fora'; rede = null; vai(online || bots ? 'sala' : 'inicio'); }; $('b-sair').onclick = praSala; $('b-denovo').onclick = praSala; $('b-fimsair').onclick = () => { sairDaSala(); vai('inicio'); };
function terminou() { iris(() => {   // quem ainda estava correndo termina a corrida com a tela coberta
  if (rede) { fase = 'fora'; abre('fim'); resultado(); return; } let n = 0; const mudo = ac; ac = null; while (gente.some((c) => !c.fim) && n++ < 90 * 90) passo(1 / 90); ac = mudo; for (const c of [...gente].filter((q) => !q.fim).sort((a, b) => b.d - a.d)) { c.fim = ++chegou; c.t = null; } fase = 'fora'; abre('fim'); resultado(); }); }
function resultado() { const o = gente.filter((c) => c.fim || !c.sumiu).sort((a, b) => (a.fim ? 0 : 1) - (b.fim ? 0 : 1) || (a.fim && b.fim ? (rede ? a.t - b.t : a.fim - b.fim) : b.d - a.d)); desenhaPodio(o); armaPalco(); const r = $('res'); r.innerHTML = ''; o.forEach((c, i) => { const p = document.createElement('p'); if (c.minha) p.className = 'eu'; const a = document.createElement('i'), b = document.createElement('b'), t = document.createElement('s'); a.textContent = `${i + 1}º`; b.textContent = c.nome; t.textContent = c.t ? c.t.toFixed(1).replace('.', ',') + ' s' : ''; if (rede && !c.fim) a.textContent = '...'; p.append(a, b, t); r.append(p); }); }

// ---------- corrida: textos por cima ----------
function mostra(t) { const e = $('num'); e.firstElementChild.textContent = t; e.classList.remove('vai'); void e.getBoundingClientRect(); e.classList.add('vai'); }
function montaChips() { const q = $('chips'); q.innerHTML = ''; for (const c of gente) { const d = document.createElement('div'); d.className = 'chip' + (c.minha ? ' eu' : ''); const s = document.createElement('span'); s.style.background = ELENCO[c.bicho].fundo; const im = document.createElement('img'); im.src = fotos[c.bicho]; im.alt = c.nome; s.append(im); const e = document.createElement('em'); d.append(s, e); q.append(d); c.chip = e; } }
let posM = 0, posT = 0; const passou = $('passou');
function avisaPosicao(p) {   // só avisa quando a troca se confirma, para não piscar numa disputa lado a lado
  if (fase !== 'corre' || relogio < 2.5) { posM = p; posT = 0; return; } if (p === posM) { posT = 0; return; } if (++posT < 3) return; const sobe = p < posM; posM = p; posT = 0;
  passou.className = sobe ? 'sobe' : 'desce'; passou.lastElementChild.textContent = `${p}º`; void passou.offsetWidth; passou.classList.add('vai'); if (sobe) SOM.passei(); else SOM.perdi();
}
function chips() { const o = [...gente].sort((a, b) => (a.fim || 9) - (b.fim || 9) || b.d - a.d); o.forEach((c, i) => { if (c.chip) c.chip.textContent = fase === 'voo' || fase === 'conta' ? '' : `${i + 1}º`; }); avisaPosicao(o.findIndex((c) => c.minha) + 1); }

// ---------- controles: toque, teclado e controle USB ----------
let dedo = null, ox = 0, oy = 0; const joy = $('joy'), bol = $('bol'), area = $('tela');
// tocar num bichinho da tela inicial faz ele pular
const tV = new THREE.Vector3(); function cutuca(e) { let q = null, m = 1e9; C.cam.updateMatrixWorld(); for (const o of bonecos) { tV.copy(o.b.raiz.position); const y = tV.y; tV.y = y + 0.8; tV.project(C.cam); const px = (tV.x + 1) / 2 * innerWidth, py = (1 - tV.y) / 2 * innerHeight; tV.copy(o.b.raiz.position); tV.y = y + 1.6; tV.project(C.cam); const r = Math.abs((1 - tV.y) / 2 * innerHeight - py) * 1.25, d = Math.hypot(e.clientX - px, e.clientY - py) / r; if (d < 1 && d < m) { m = d; q = o; } } if (q && !(q.salta < 0.72)) { q.salta = 0; q.b.rosto('alegre'); SOM.pulo(); voz(q.b.id); try { navigator.vibrate?.(12); } catch {} } }
area.addEventListener('pointerdown', (e) => { if (tela === 'inicio') { cutuca(e); return; }  if (tela === 'corrida' && fase === 'voo') { voo = Math.max(voo, 0.999); return; } if (tela === 'bicho') { dedo = e.pointerId; ox = e.clientX; try { area.setPointerCapture(dedo); } catch {} return; } if (dedo !== null || tela !== 'corrida') return; dedo = e.pointerId; try { area.setPointerCapture(dedo); } catch {} ox = e.clientX; oy = e.clientY; joy.style.cssText = `left:${ox}px;top:${oy}px;bottom:auto`; joy.classList.add('on'); });
area.addEventListener('pointermove', (e) => { if (e.pointerId !== dedo) return; if (tela === 'bicho') { giroV = (e.clientX - ox) * 0.012; girando += giroV; ox = e.clientX; return; } let dx = e.clientX - ox, dy = e.clientY - oy; const m = Math.hypot(dx, dy), R = 52; if (m > R) { dx *= R / m; dy *= R / m; } bol.style.transform = `translate(${dx}px, ${dy}px)`; const z = m / R < 0.16 ? 0 : 1; ent.x = z * dx / R; ent.d = z * -dy / R; });
const solta = (e) => { if (e.pointerId !== dedo) return; dedo = null; ent.x = ent.d = 0; bol.style.transform = ''; joy.classList.remove('on'); joy.style.cssText = ''; }; area.addEventListener('pointerup', solta); area.addEventListener('pointercancel', solta);
const aperta = () => { apertou = tempo; decidiu = false; ent.segura = false; }; function larga() { if (apertou < 0) return; if (!decidiu) ent.pulo = true; apertou = -1; decidiu = true; ent.segura = false; }
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) $('pulo').addEventListener(n, larga); $('pulo').addEventListener('pointerdown', (e) => { e.preventDefault(); try { $('pulo').setPointerCapture(e.pointerId); } catch {} if (fase === 'voo') { voo = Math.max(voo, 0.999); return; } aperta(); }); $('pulo').addEventListener('contextmenu', (e) => e.preventDefault());
const tec = new Set(), le = () => { if (dedo !== null) return; const x = (tec.has('arrowright') || tec.has('d')) - (tec.has('arrowleft') || tec.has('a')), y = (tec.has('arrowup') || tec.has('w')) - (tec.has('arrowdown') || tec.has('s')), m = Math.hypot(x, y) || 1; ent.x = x / m; ent.d = y / m; };
addEventListener('keydown', (e) => { if (tela !== 'corrida') { return; } const k = e.key.toLowerCase(); if (k === ' ' || k.startsWith('arrow')) e.preventDefault(); if (e.repeat) return; if (fase === 'voo') { voo = Math.max(voo, 0.999); return; } if (k === ' ') aperta(); else if (k === 'shift' || k === 'e') ent.bote = true; else { tec.add(k); le(); } });
addEventListener('keyup', (e) => { if (e.key === ' ') larga(); tec.delete(e.key.toLowerCase()); if (tela === 'corrida') le(); }); addEventListener('blur', () => { larga(); tec.clear(); ent.x = ent.d = 0; });
const ant = {}; let usb = false; function controleUSB() { let p = null; try { p = [...(navigator.getGamepads?.() || [])].find((q) => q && q.connected); } catch { return; } if (!p) { if (usb) { usb = false; ent.x = ent.d = 0; larga(); document.body.classList.remove('usb'); } return; }
  const b = (i) => !!p.buttons[i]?.pressed, novo = (n, v) => { const r = v && !ant[n]; ant[n] = v; return r; }; let x = p.axes[0] || 0, y = p.axes[1] || 0; if (b(14)) x = -1; if (b(15)) x = 1; if (b(12)) y = -1; if (b(13)) y = 1; const m = Math.hypot(x, y), a = novo('a', b(0)), f = novo('f', b(1) || b(2)), st = novo('st', b(9)), mexe = m > 0.25 || a || f || st; if (mexe && !usb) { usb = true; document.body.classList.add('usb'); }
  if (!usb) return; if (tela === 'corrida') { if (fase === 'voo' && (a || st)) voo = Math.max(voo, 0.999); else { if (dedo === null) { ent.x = m > 0.25 ? x / Math.max(1, m) : 0; ent.d = m > 0.25 ? -y / Math.max(1, m) : 0; } if (a) ent.pulo = true; if (f) ent.bote = true; } } else if (a || st) { const q = document.querySelector('.tl:not([hidden]) .r:not([disabled])'); q?.click(); } }

// ---------- laço ----------
let antes = 0, chipT = 0, botao = false; const DT = 1 / 90;
// plushover/?medir mostra um quadradinho com os números do aparelho: serve para achar travada em celular que não está na nossa mão
let medidor = null; if (new URLSearchParams(location.search).has('medir')) { const e = document.createElement('pre'); e.style.cssText = 'position:fixed;left:8px;top:150px;z-index:9;margin:0;padding:8px 10px;border-radius:10px;background:#171614d9;color:#fff6e6;font:600 11px/1.45 monospace;pointer-events:none'; document.body.append(e); let n = 0, s = 0, pior = 0, conta = 0, trava = 0, total = 0; medidor = (dt, ms) => { if (dt > 0.5) return; n++; s += dt; conta += ms; pior = Math.max(pior, dt); if (tela === 'corrida' && dt > 0.034) trava++; if (tela === 'corrida') total++; if (s < 1) return; const g = rend.domElement; e.textContent = `${Math.round(n / s)} quadros por segundo\npior quadro: ${Math.round(pior * 1000)} ms\ncontas: ${(conta / n).toFixed(1)} ms\ntravadas na corrida: ${trava} em ${total}\nqualidade: ${nivel} (${g.width}x${g.height})\ntela: ${innerWidth}x${innerHeight} x${devicePixelRatio}`; n = s = pior = conta = 0; }; }
let vezS = 0;
export function quadro(ms) { const real = Math.max(0, (ms - antes) / 1000 || 0), dt = Math.min(0.1, real); antes = ms; if (tela === 'corrida' && !ocupado) vigia(real); const t0 = medidor ? performance.now() : 0; cena(dt); medidor?.(real, performance.now() - t0); if (!window.__teste) requestAnimationFrame(quadro); }
function cena(dt) {
  if (lentaT > 0) { const f = 0.25 + 0.75 * (1 - lentaT) ** 2; lentaT -= dt; if (rede) atrasoL += dt * (1 - f); dt *= f; } else if (atrasoL > 0) atrasoL = Math.max(0, atrasoL - dt * 0.4);   // câmera lenta de quem chega em 1º; na sala, a pista alcança os outros logo depois
  controleUSB(); if (tela !== 'corrida') { tempo += dt; desenhaPalco(dt); return; }
  const m = minha(); if (fase === 'voo') { voo += dt / (calmo ? 0.4 : 6.2); if (voo >= 1) { fase = 'conta'; C.grudar(m); $('hud').classList.remove('voando'); } } if (fase === 'festa') { festaT += dt; if (festaT > 4.6 && !ocupado) { festaT = -99; terminou(); return; } }
  let al; if (rede) { al = acompanha(); if (fase !== 'voo') conta(dt); } else { acum += dt; let n = 0; while (acum >= DT && n < 12) { passo(DT); acum -= DT; n++; } if (n === 12) acum = 0; al = acum / DT; }   // desenha entre dois passos da física: é o que tira a tremedeira
  for (const c of gente) posar(c, dt, al); const e = { x: m.ix, d: m.id, y: m.iy, presa: m.presa };
  if (fase === 'voo') C.cameraVoo(Math.min(1, voo), e); else if (m.fim) C.cameraFesta(Math.max(0, Math.min(1, festaT / 3.1)), e, dt); else C.cameraCorrida(e, dt, calmo);
  M.desenhaPista(tempo, dt, C.foco); for (const c of gente) if (!c.minha) { const p = c.b.raiz.position, q = C.cam.position.distanceTo(p); c.perto = (c.perto ?? 1) + ((q < 4.6 ? 0 : 1) - (c.perto ?? 1)) * Math.min(1, 12 * dt); c.b.raiz.scale.setScalar(Math.max(0.001, c.perto)); } else c.b.raiz.scale.setScalar(1);
  efeitosDaCena(dt, m); seta.visible = !m.fim && fase !== 'voo'; seta.position.set(m.ix, m.iy + 2.3 + Math.sin(tempo * 5) * 0.08, -m.id); seta.rotation.y = tempo * 2;
  for (const p of poofs) { p.t -= dt; p.g.visible = p.t > 0; if (p.t > 0) { const k = 1 - p.t / 0.35; p.g.scale.setScalar(0.6 + k * 1.9); p.g.quaternion.copy(C.cam.quaternion); for (const q of p.g.children) q.scale.setScalar(0.17 * (1 - k)); } } confete(dt, -0.8);
  const sg = ent.segura && fase === 'corre'; if (sg !== botao) { botao = sg; $('pulo').classList.toggle('emp', sg); $('pulo').textContent = sg ? 'EMPURRAR' : 'PULAR'; } chipT -= dt; if (chipT < 0) { chipT = 0.2; chips(); } // aparelho apertado: a sombra é refeita quadro sim, quadro não (a luz só anda junto com ela, senão a sombra escorrega)
  const refaz = nivel < 1 || !(vezS++ % 2); rend.shadowMap.autoUpdate = false; if (refaz) { rend.shadowMap.needsUpdate = true; sol.segue(C.foco.x * 0.5, C.foco.y, -(C.foco.d + 4)); }
  rend.render(M.mundo, C.cam); rend.shadowMap.autoUpdate = true;
}
function desenhaPalco(dt) {
  if (tela === 'bicho') { if (dedo === null) { giroV *= Math.exp(-3 * dt); girando += giroV * 0.5; if (Math.abs(giroV) < 0.002) girando += Math.sin(tempo * 0.6) * 0.0016; } }
  if (correChao) { const caido = bonecos.some((q) => q.susto > 0 && q.susto < 1.15); ritmo += ((caido ? 0 : 1) - ritmo) * Math.min(1, (caido ? 14 : 5) * dt); correChao(calmo ? 0 : 4.9 * ritmo * dt); }   // quando a turma cai, o chão para junto
  for (const q of bonecos) { const f = q.pose === 'correndo'; q.passo += dt * 11; animar(q.b, { correndo: f, festa: q.pose === 'festa' && Math.sin(tempo * 0.8 + q.i * 2) > (tela === 'bicho' ? 0.55 : 0), parado: !f, passo: q.passo, tempo: tempo + q.i }, dt); q.b.raiz.rotation.y = q.rumo + (tela === 'bicho' ? girando : 0); q.b.giro.rotation.x = f ? 0.14 : 0; q.b.giro.position.y = q.b.base + (f ? Math.abs(Math.sin(q.passo)) * 0.1 : 0); const r = Math.sin(tempo * 3 + q.i) * 0.012; q.b.giro.scale.set(1 + r, 1 - r, 1 + r); q.b.giro.rotation.z = 0;
    if (q.susto !== undefined) { q.susto += dt; const t = q.susto; if (t > 1.5) { q.susto = undefined; q.b.rosto(''); } else if (t > 0) { const cai = t < 0.22 ? (t / 0.22) ** 2 : t < 0.95 ? 1 : Math.max(0, 1 - (t - 0.95) / 0.35), bate = t > 0.22 && t < 0.5 ? Math.sin((t - 0.22) / 0.28 * Math.PI) * 0.12 : 0; q.b.giro.rotation.z = q.lado * (cai * 1.42 - bate); q.b.giro.position.y = q.b.base * (1 - cai * 0.36) + Math.max(0, Math.sin(Math.min(1, t / 0.22) * Math.PI)) * 0.5; q.b.cab.rotation.y = 0; } else q.b.cab.rotation.y = 0; }
    if (q.pose === 'danca') { q.b.rosto('alegre'); dancar(q.b, tempo + q.i * 0.41, dt); }
    if (q.acena !== undefined) { q.acena += dt; const t = q.acena; if (t > 1.8) { q.acena = undefined; q.b.rosto(''); } else if (t > 0) { q.b.rosto('alegre'); const p = q.b.bracos[1]; p.rotation.x = -2.75; p.rotation.z = 0.45 + Math.sin(t * 15) * 0.42; } }
    if (q.salta !== undefined) { q.salta += dt; const u = q.salta / 0.72; if (u > 1.5) { q.salta = undefined; q.b.rosto(q.susto > 0 ? 'tonto' : ''); } else if (u < 1) { const am = u < 0.1 || u > 0.93 ? 0.2 : -0.09; q.b.giro.position.y = q.b.base * (1 - Math.max(0, am) * 0.6) + Math.sin(u * Math.PI) * 1.15; q.b.giro.scale.set(1 + am * 0.6, 1 - am, 1 + am * 0.6); q.b.bracos.forEach((p, i) => { p.rotation.x = -2.6; p.rotation.z = (i ? 1 : -1) * 0.5; }); } } }
  for (const q of bonecos) if (q.chega !== undefined) { q.chega += dt; const t = q.chega, c = 0.42; if (t > 0.95) { q.chega = undefined; q.b.raiz.position.y = ALTO; } else { q.b.raiz.position.y = ALTO + (t < c ? 7 * (1 - (t / c) ** 2) : 0); const a = t < c ? -0.12 : Math.sin((t - c) / 0.53 * Math.PI * 3) * 0.3 * (1 - (t - c) / 0.53); q.b.giro.scale.set(1 + a * 0.6, 1 - a, 1 + a * 0.6); } }   // quem entra na sala cai da garra
  if (tela === 'sala' && garraS) { const x = Math.sin(tempo * 0.55) * 2.6; garraS.g.position.set(x, (bots || innerWidth > innerHeight ? 5.9 : 3.9) + Math.sin(tempo * 1.1) * 0.25, -3.6); garraS.g.rotation.z = -Math.cos(tempo * 0.55) * 0.05; M.poseGarra(garraS.dedos, 0.55 + Math.sin(tempo * 1.1) * 0.35); }
  if (garraP) { const pe = innerWidth < innerHeight; garraP.g.position.set(Math.sin(tempo * 0.7) * 1.5 + 0.2, (pe ? 3.5 : 3.2) + Math.sin(tempo * 1.4) * 0.35, -1.8); garraP.g.rotation.z = Math.cos(tempo * 0.7) * 0.05; M.poseGarra(garraP.dedos, 0.6 + Math.sin(tempo * 1.4) * 0.4); } confete(dt, 0); rend.render(palco, C.cam);
}
rend.compile(M.mundo, C.cam); addEventListener('resize', tamanho); fotografa(); tamanho(); { const q = (new URLSearchParams(location.search).get('sala') || '').toUpperCase(); if (/^[A-Z]{4}$/.test(q)) { pedida = q; try { history.replaceState(null, '', location.pathname); } catch {} } }
try { const [n, q] = JSON.parse(localStorage.getItem(CHN) || '[0,0]'); if (n > 0 && Date.now() - q < 7 * 864e5) poeNivel(n); } catch {} abre('inicio'); if (pedida) { $('s-cod').value = pedida; pedida = ''; if (eu.nome) entrarNa(); else aviso('s-erro', 'Escreva o seu nome para entrar.'); } { const c = $('carrega'); requestAnimationFrame(() => { c.classList.add('foi'); setTimeout(() => c.remove(), 280); }); }
window.__jogo = { treino(l, n = 5) { rede = null; window.__lista = l; formar(IDS.slice(0, n).map((bicho, i) => ({ n: i, nome: 'B' + i, bicho, roupa: {}, minha: !i }))); abre('corrida'); montaChips(); largada(); }, get gente() { return gente; }, ent, passo, cena, C, M, aperta, larga, get fase() { return fase; }, set voo(v) { voo = v; }, get relogio() { return relogio; }, get tela() { return tela; }, get rede() { return rede; }, get sala() { return sala; }, N, rend, eu };
requestAnimationFrame(quadro);
