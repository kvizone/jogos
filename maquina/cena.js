// Máquina PRISMO: cena 3D (caixa, pelúcias, garra e física simples).
// Não sabe nada de banco de dados. O index.html conversa com ela por eventos.
import * as THREE from 'three';

const K = 0x171614, ROSA = 0xf8135b, AZUL = 0x0134a7, AMARELO = 0xffb11f, CREME = 0xfff6e6;

// ---------- medidas (metros de mentirinha) ----------
export const CAIXA = { meia: 1.0, alto: 2.3 };          // vidro: x,z de -1 a 1; y de 0 a 2.3
const CHUTE = { x: -0.62, z: 0.62, meia: 0.34, alto: 0.42 };   // buraco da saída, canto frente-esquerda
const R_PEL = 0.27;                                     // raio de colisão de cada pelúcia

// ---------- materiais chapados (cor lisa, contorno escuro, 1 tom de sombra) ----------
// A luz anda junto com a câmera: o lado virado pra quem olha fica sempre na cor certinha da marca.
const LUZ = { value: new THREE.Vector3(-0.45, 0.55, 0.7).normalize() };
const cacheMat = new Map();
function toon(cor, extra = {}) {
  const chave = cor + JSON.stringify(extra);
  if (cacheMat.has(chave)) return cacheMat.get(chave);
  const m = new THREE.ShaderMaterial({
    uniforms: { cor: { value: new THREE.Color(cor) }, luz: LUZ, sombra: { value: extra.sombra ?? 0.8 }, opacidade: { value: extra.opacity ?? 1 } },
    vertexShader: `varying vec3 vN; void main() { vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 cor; uniform vec3 luz; uniform float sombra; uniform float opacidade; varying vec3 vN;
      void main() { float l = dot(normalize(vN), luz); gl_FragColor = vec4(cor * (l > -0.1 ? 1.0 : sombra), opacidade);
      #include <colorspace_fragment>
      }`,
    transparent: (extra.opacity ?? 1) < 1, depthWrite: (extra.opacity ?? 1) >= 1, side: extra.side ?? THREE.FrontSide,
  });
  cacheMat.set(chave, m); return m;
}

const matContorno = new THREE.MeshBasicMaterial({ color: K, side: THREE.BackSide });
// contorno preto grosso (casco invertido), pro 3D conversar com o traço da marca
function contorno(mesh, grossura = 0.035) {
  const c = new THREE.Mesh(mesh.geometry, matContorno);
  mesh.geometry.computeBoundingSphere();
  const r = mesh.geometry.boundingSphere.radius || 1;
  const s = 1 + grossura / r;
  c.scale.set(s, s, s); c.position.copy(mesh.geometry.boundingSphere.center).multiplyScalar(1 - s);
  c.renderOrder = -1; mesh.add(c); return mesh;
}
function malha(geo, mat, pos = [0, 0, 0], esc = [1, 1, 1], linha = 0.03) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.scale.set(...esc);
  if (linha) contorno(m, linha / Math.max(...esc));
  return m;
}
function caixaArred(l, a, p, r = 0.08, seg = 4) {
  const s = new THREE.Shape(), x = -l / 2, y = -a / 2;
  s.moveTo(x + r, y); s.lineTo(x + l - r, y); s.quadraticCurveTo(x + l, y, x + l, y + r);
  s.lineTo(x + l, y + a - r); s.quadraticCurveTo(x + l, y + a, x + l - r, y + a);
  s.lineTo(x + r, y + a); s.quadraticCurveTo(x, y + a, x, y + a - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: p - 2 * Math.min(r, p / 3), bevelEnabled: true, bevelThickness: Math.min(r, p / 3), bevelSize: Math.min(r, p / 3) * 0.9, bevelSegments: seg, curveSegments: seg });
  g.center(); return g;
}
const esfera = new THREE.SphereGeometry(1, 28, 20);
const esferaB = new THREE.SphereGeometry(1, 14, 10);

// ---------- pelúcias ----------
// Cada uma tem uns 0,55 de altura, com o centro no meio do corpo.
// As carinhas são desenhadas em 2D (no traço dos jogos) e coladas numa "casca" na frente da cabeça.
function casca(desenho, larg = 2.0, alt = 1.7, tam = 512) {
  const c = document.createElement('canvas'); c.width = tam; c.height = Math.round(tam * alt / larg);
  const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round';
  desenho(x, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const g = new THREE.SphereGeometry(1.012, 40, 30, Math.PI / 2 - larg / 2, larg, Math.PI / 2 - alt / 2, alt);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.renderOrder = 2; return m;
}
const tinta = '#171614';
function oval(x, cx, cy, rx, ry, cor, linha = 0) {
  x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  if (cor) { x.fillStyle = cor; x.fill(); }
  if (linha) { x.lineWidth = linha; x.strokeStyle = tinta; x.stroke(); }
}
function linhaCurva(x, pts, w = 9, cor = tinta) {
  x.beginPath(); x.moveTo(...pts[0]);
  if (pts.length === 3) x.quadraticCurveTo(...pts[1], ...pts[2]); else for (const p of pts.slice(1)) x.lineTo(...p);
  x.lineWidth = w; x.strokeStyle = cor; x.stroke();
}
function bigodes(x, cx, cy, cor = tinta, w = 5) {
  for (const s of [-1, 1]) for (const dy of [-10, 10]) linhaCurva(x, [[cx + s * 60, cy + dy * 0.4], [cx + s * 130, cy + dy * 1.6]], w, cor);
}
function cabeca(g, cor, pos = [0, 0.12, 0], esc = [0.24, 0.21, 0.21], linha = 0.028) {
  const h = malha(esfera, toon(cor), pos, esc, linha); g.add(h); return h;
}
function corpo(g, cor, pos = [0, -0.13, 0], esc = [0.18, 0.16, 0.16]) {
  const b = malha(esfera, toon(cor), pos, esc, 0.028); g.add(b); return b;
}
function rabo(g, cor, pts, raio = 0.022) {
  const curva = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const r = new THREE.Mesh(new THREE.TubeGeometry(curva, 24, raio, 8), toon(cor));
  contornoTubo(r, curva, raio); g.add(r); return r;
}
function contornoTubo(mesh, curva, raio) {
  const c = new THREE.Mesh(new THREE.TubeGeometry(curva, 24, raio + 0.012, 8), matContorno); c.renderOrder = -1; mesh.add(c);
}
function orelhaRedonda(g, cor, dentro, x, y, r = 0.1) {
  const o = malha(esfera, toon(cor), [x, y, -0.02], [r, r, r * 0.35], 0.025); g.add(o);
  g.add(malha(esfera, toon(dentro), [x, y, -0.02 + r * 0.3], [r * 0.62, r * 0.62, r * 0.12], 0));
}
function orelhaPonta(g, cor, dentro, lado) {
  const geo = new THREE.ConeGeometry(0.085, 0.15, 16);
  const o = malha(geo, toon(cor), [lado * 0.14, 0.31, 0], [1, 1, 0.55], 0.025); o.rotation.z = -lado * 0.32; g.add(o);
  const i = malha(geo, toon(dentro), [lado * 0.138, 0.3, 0.03], [0.6, 0.62, 0.2], 0); i.rotation.z = -lado * 0.32; g.add(i);
}
function patas(g, cor, y = -0.27, dx = 0.09, z = 0.07) {
  for (const s of [-1, 1]) g.add(malha(esfera, toon(cor), [s * dx, y, z], [0.065, 0.045, 0.075], 0.022));
}

const FABRICA = {
  gata() {
    const g = new THREE.Group(), preto = 0x2b2733;
    corpo(g, preto, [0, -0.13, -0.01], [0.17, 0.16, 0.15]);
    const peito = casca(x => { oval(x, 256, 250, 120, 150, '#fff6e6'); }, 1.4, 1.5); peito.scale.set(0.17, 0.16, 0.15); peito.position.set(0, -0.13, -0.01); g.add(peito);
    patas(g, preto, -0.26, 0.08, 0.1);
    rabo(g, preto, [[0.1, -0.22, -0.1], [0.22, -0.12, -0.14], [0.24, 0.04, -0.1], [0.18, 0.1, -0.06]], 0.028);
    const h = cabeca(g, preto, [0, 0.11, 0], [0.24, 0.2, 0.2]);
    for (const s of [-1, 1]) orelhaPonta(g, preto, 0xf8135b, s);
    // cara de gata sarcástica: olho amarelo meio fechado, pálpebra reta, pupila fininha
    h.add(casca((x, w, hh) => {
      const cy = hh * 0.5;
      for (const s of [-1, 1]) {
        const cx = 256 + s * 92;
        x.save(); x.beginPath(); x.ellipse(cx, cy, 50, 40, 0, 0, Math.PI * 2); x.clip();
        x.fillStyle = '#ffd23f'; x.fill();
        oval(x, cx + s * 4, cy + 6, 9, 30, tinta);
        x.fillStyle = '#2b2733'; x.fillRect(cx - 60, cy - 60, 120, 52);   // pálpebra
        x.restore();
        x.beginPath(); x.ellipse(cx, cy, 50, 40, 0, 0, Math.PI * 2); x.lineWidth = 10; x.strokeStyle = tinta; x.stroke();
        linhaCurva(x, [[cx - 54, cy - 8], [cx + 54, cy - 8]], 11);
      }
      oval(x, 256, cy + 62, 17, 12, '#ff6f9a', 6);
      linhaCurva(x, [[226, cy + 90], [241, cy + 104], [256, cy + 88]], 7, '#fff6e6');
      linhaCurva(x, [[256, cy + 88], [271, cy + 104], [286, cy + 90]], 7, '#fff6e6');
      bigodes(x, 256, cy + 76, '#fff6e6', 5);
    }));
    return g;
  },
  pitu() {
    const g = new THREE.Group(), cinza = 0xa9a6b8;
    corpo(g, 0xf4f1ea, [0, -0.14, 0], [0.17, 0.16, 0.15]);
    const roupa = casca(x => {
      x.fillStyle = '#7b5cff'; x.fillRect(0, 250, 512, 44);                    // cinto roxo
      x.fillStyle = '#ff472f'; x.fillRect(0, 300, 512, 14);
      x.fillStyle = '#7b5cff'; x.strokeStyle = tinta; x.lineWidth = 8;          // crachá
      x.beginPath(); x.roundRect(196, 120, 120, 86, 12); x.fill(); x.stroke();
      x.fillStyle = '#fff6e6'; x.font = '800 34px Unbounded, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PITÚ', 256, 166);
    }, 1.6, 1.6);
    roupa.scale.set(0.17, 0.16, 0.15); roupa.position.set(0, -0.14, 0); g.add(roupa);
    for (const s of [-1, 1]) g.add(malha(esfera, toon(0x7b5cff), [s * 0.08, -0.28, 0.06], [0.065, 0.05, 0.08], 0.022));   // botas
    for (const s of [-1, 1]) g.add(malha(esfera, toon(0xf4f1ea), [s * 0.17, -0.12, 0.04], [0.05, 0.08, 0.05], 0.02));      // braços
    rabo(g, 0xffa3c0, [[0.08, -0.24, -0.12], [0.2, -0.26, -0.2], [0.28, -0.14, -0.18], [0.27, -0.02, -0.12]], 0.016);
    const h = cabeca(g, cinza, [0, 0.12, 0], [0.22, 0.19, 0.19]);
    for (const s of [-1, 1]) orelhaRedonda(g, cinza, 0xffa3c0, s * 0.19, 0.27, 0.105);
    h.add(casca((x, w, hh) => {
      const cy = hh * 0.52;
      oval(x, 256, cy + 62, 80, 52, '#fff6e6');                                   // focinho claro
      for (const s of [-1, 1]) { oval(x, 256 + s * 82, cy, 22, 27, tinta); oval(x, 256 + s * 82 + 7, cy - 9, 8, 8, '#fff'); oval(x, 256 + s * 128, cy + 40, 24, 13, 'rgba(255,111,154,.75)'); }
      oval(x, 256, cy + 40, 17, 12, '#ff6f9a', 6);
      linhaCurva(x, [[234, cy + 70], [256, cy + 86], [278, cy + 70]], 7);
      bigodes(x, 256, cy + 54, tinta, 4);
    }));
    // capacete de bolha e gola roxa
    const gola = malha(new THREE.TorusGeometry(0.16, 0.03, 10, 28), toon(0x7b5cff), [0, -0.035, 0], [1, 1, 1], 0.018); gola.rotation.x = Math.PI / 2; g.add(gola);
    const bolha = new THREE.Mesh(esfera, new THREE.MeshBasicMaterial({ color: 0xbff0ff, transparent: true, opacity: 0.22, depthWrite: false }));
    bolha.position.set(0, 0.13, 0); bolha.scale.set(0.3, 0.27, 0.27); bolha.renderOrder = 3; g.add(bolha);
    const brilho = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 6, 16, 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
    brilho.position.set(0, 0.13, 0.07); brilho.rotation.z = 1.9; brilho.renderOrder = 4; g.add(brilho);
    return g;
  },
  madame() {
    const g = new THREE.Group(), branca = 0xfffdf8;
    corpo(g, 0x53d37e, [0, -0.14, 0], [0.18, 0.16, 0.15]);
    patas(g, 0xfffdf8, -0.27, 0.08, 0.06);
    rabo(g, 0xffa3c0, [[0.08, -0.24, -0.12], [0.22, -0.24, -0.18], [0.27, -0.1, -0.16], [0.22, 0.0, -0.1]], 0.016);
    // bola de cristal segurada na frente
    g.add(malha(esfera, toon(0x7b5cff), [0, -0.14, 0.16], [0.1, 0.1, 0.1], 0.02));
    const reflexo = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.01, 6, 12, 1.1), new THREE.MeshBasicMaterial({ color: 0xffffff })); reflexo.position.set(0, -0.14, 0.255); reflexo.rotation.z = 1.7; g.add(reflexo);
    for (const s of [-1, 1]) g.add(malha(esfera, toon(branca), [s * 0.1, -0.17, 0.18], [0.045, 0.04, 0.04], 0.018));
    const h = cabeca(g, branca, [0, 0.11, 0], [0.22, 0.19, 0.19]);
    for (const s of [-1, 1]) orelhaRedonda(g, branca, 0xffa3c0, s * 0.2, 0.2, 0.095);
    h.add(casca((x, w, hh) => {
      const cy = hh * 0.6;
      for (const s of [-1, 1]) { linhaCurva(x, [[256 + s * 50, cy - 6], [256 + s * 80, cy + 16], [256 + s * 112, cy - 6]], 11); oval(x, 256 + s * 128, cy + 44, 26, 13, 'rgba(255,111,154,.75)'); }
      oval(x, 256, cy + 42, 18, 13, '#f8135b', 6);
      linhaCurva(x, [[234, cy + 72], [256, cy + 86], [278, cy + 72]], 7);
      bigodes(x, 256, cy + 56, tinta, 4);
    }));
    // turbante roxo com listras, joia laranja e folhinha verde em cima
    const turb = malha(esfera, toon(0x7b5cff), [0, 0.25, -0.01], [0.215, 0.13, 0.2], 0.026); g.add(turb);
    turb.add(casca(x => { x.strokeStyle = '#5a3fd6'; x.lineWidth = 16; for (const y of [150, 230]) { x.beginPath(); x.moveTo(30, y); x.quadraticCurveTo(256, y - 40, 482, y); x.stroke(); } }, 2.4, 1.6));
    const joia = malha(new THREE.OctahedronGeometry(0.035), toon(0xffb11f), [0, 0.2, 0.2], [1, 1.25, 0.5], 0.014); g.add(joia);
    const folha = malha(esfera, toon(0x53d37e), [0.02, 0.41, -0.01], [0.035, 0.07, 0.015], 0.016); folha.rotation.z = -0.35; g.add(folha);
    return g;
  },
  urso() {
    const g = new THREE.Group(), mel = 0xc98a4b, claro = 0xf6dcb0;
    corpo(g, mel, [0, -0.14, 0], [0.18, 0.165, 0.155]);
    const barriga = casca(x => { oval(x, 256, 270, 130, 150, '#f6dcb0'); }, 1.4, 1.5); barriga.scale.set(0.18, 0.165, 0.155); barriga.position.set(0, -0.14, 0); g.add(barriga);
    patas(g, mel, -0.27, 0.09, 0.08);
    for (const s of [-1, 1]) g.add(malha(esfera, toon(claro), [s * 0.09, -0.27, 0.15], [0.035, 0.028, 0.012], 0));        // almofadinhas das patas
    for (const s of [-1, 1]) { const b = malha(esfera, toon(mel), [s * 0.17, -0.11, 0.04], [0.055, 0.085, 0.055], 0.02); b.rotation.z = s * 0.35; g.add(b); }   // braços
    g.add(malha(esfera, toon(mel), [0, -0.25, -0.15], [0.04, 0.04, 0.04], 0.018));                                    // rabinho
    // gravata-borboleta vermelha
    for (const s of [-1, 1]) { const l = malha(new THREE.ConeGeometry(0.045, 0.08, 14), toon(0xf8135b), [s * 0.045, -0.02, 0.14], [1, 1, 0.6], 0.016); l.rotation.z = s * Math.PI / 2; g.add(l); }
    g.add(malha(esfera, toon(0xf8135b), [0, -0.02, 0.145], [0.025, 0.025, 0.02], 0.014));
    const h = cabeca(g, mel, [0, 0.12, 0], [0.24, 0.205, 0.2]);
    for (const s of [-1, 1]) orelhaRedonda(g, mel, claro, s * 0.17, 0.29, 0.085);
    h.add(casca((x, w, hh) => {
      const cy = hh * 0.5;
      oval(x, 256, cy + 62, 74, 54, '#f6dcb0');                                    // focinho claro
      for (const s of [-1, 1]) { oval(x, 256 + s * 84, cy, 18, 22, tinta); oval(x, 256 + s * 84 + 6, cy - 8, 7, 7, '#fff'); oval(x, 256 + s * 128, cy + 42, 24, 13, 'rgba(255,111,154,.75)'); }
      oval(x, 256, cy + 38, 26, 18, tinta);                                         // nariz
      oval(x, 248, cy + 32, 8, 5, 'rgba(255,255,255,.7)');
      linhaCurva(x, [[256, cy + 54], [256, cy + 72]], 7);
      linhaCurva(x, [[226, cy + 78], [241, cy + 92], [256, cy + 74]], 7);
      linhaCurva(x, [[256, cy + 74], [271, cy + 92], [286, cy + 78]], 7);
    }));
    return g;
  },
  capuz() {
    const g = new THREE.Group(), amarelo = 0xffb11f;
    // pernas pretas e tênis vermelho
    for (const s of [-1, 1]) {
      g.add(malha(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 14), toon(0x171614), [s * 0.065, -0.24, 0.01], [1, 1, 1], 0.016));
      g.add(malha(esfera, toon(0xff472f), [s * 0.07, -0.3, 0.05], [0.06, 0.035, 0.08], 0.02));
    }
    corpo(g, amarelo, [0, -0.12, 0], [0.16, 0.14, 0.13]);
    const bolso = casca(x => { x.strokeStyle = tinta; x.lineWidth = 9; x.fillStyle = '#ffa000'; x.beginPath(); x.roundRect(150, 250, 212, 80, 18); x.fill(); x.stroke();
      linhaCurva(x, [[226, 70], [222, 150]], 7); linhaCurva(x, [[286, 70], [290, 150]], 7); }, 1.5, 1.6);
    bolso.scale.set(0.16, 0.14, 0.13); bolso.position.set(0, -0.12, 0); g.add(bolso);
    for (const s of [-1, 1]) {   // braços com mãozinha
      const b = malha(esfera, toon(amarelo), [s * 0.16, -0.11, 0.02], [0.05, 0.09, 0.05], 0.02); b.rotation.z = s * 0.4; g.add(b);
      g.add(malha(esfera, toon(0xfff6e6), [s * 0.2, -0.19, 0.03], [0.037, 0.037, 0.037], 0.016));
    }
    // capuz: bola amarela atrás, rosto creme na frente, orelhinha pontuda em cima
    g.add(malha(esfera, toon(amarelo), [0, 0.12, -0.02], [0.24, 0.22, 0.2], 0.028));
    const ponta = malha(new THREE.ConeGeometry(0.06, 0.11, 14), toon(amarelo), [-0.09, 0.33, -0.03], [1, 1, 0.7], 0.022); ponta.rotation.z = 0.3; g.add(ponta);
    const rosto = malha(esfera, toon(0xfff6e6), [0, 0.1, 0.07], [0.17, 0.155, 0.13], 0.024); g.add(rosto);
    rosto.add(casca((x, w, hh) => {
      // franjinha preta
      x.fillStyle = tinta; x.beginPath(); x.moveTo(0, 0); x.lineTo(512, 0); x.lineTo(512, 215);
      x.quadraticCurveTo(440, 250, 360, 205); x.quadraticCurveTo(300, 255, 240, 208); x.quadraticCurveTo(170, 250, 110, 205); x.quadraticCurveTo(50, 240, 0, 215); x.closePath(); x.fill();
      const cy = hh * 0.7;
      for (const s of [-1, 1]) { oval(x, 256 + s * 66, cy, 14, 19, tinta); oval(x, 256 + s * 112, cy + 36, 22, 11, 'rgba(255,111,154,.75)'); }
      x.fillStyle = '#f8135b'; x.strokeStyle = tinta; x.lineWidth = 8;
      x.beginPath(); x.moveTo(222, cy + 34); x.quadraticCurveTo(256, cy + 92, 290, cy + 34); x.closePath(); x.fill(); x.stroke();
    }, 2.1, 1.8));
    return g;
  },
};

// ---------- bichinhos novos (dez/2026) ----------
const bola = (g, cor, pos, esc, linha = 0.022, rot) => { const m = malha(esfera, toon(cor), pos, esc, linha); if (rot) m.rotation.set(...rot); g.add(m); return m; };
const par = (f) => { for (const s of [-1, 1]) f(s); };
const pinta = (g, pos, esc, f, larg = 1.4, alt = 1.5) => { const c = casca(f, larg, alt); c.scale.set(...esc); c.position.set(...pos); g.add(c); return c; };
const cone = (g, cor, pos, r, a, esc = [1, 1, 1], rot = [0, 0, 0], linha = 0.02) => { const m = malha(new THREE.ConeGeometry(r, a, 18), toon(cor), pos, esc, linha); m.rotation.set(...rot); g.add(m); return m; };
const olho = (x, cx, cy, r = 20) => { oval(x, cx, cy, r, r * 1.25, tinta); oval(x, cx + r * .32, cy - r * .42, r * .38, r * .38, '#fff'); };
const olhos = (x, cy, dx = 84, r = 20) => par((s) => olho(x, 256 + s * dx, cy, r));
const rosado = (x, cy, dx = 130, cor = 'rgba(255,90,140,.7)') => par((s) => oval(x, 256 + s * dx, cy, 25, 13, cor));
const sorriso = (x, cy, l = 24, f = 18, cor = tinta) => linhaCurva(x, [[256 - l, cy], [256, cy + f], [256 + l, cy]], 8, cor);
const dorme = (x, cy, dx = 84) => par((s) => linhaCurva(x, [[256 + s * dx - 26, cy], [256 + s * dx, cy + 18], [256 + s * dx + 26, cy]], 10));
const bracos = (g, cor, x = 0.17, y = -0.11, r = 0.35) => par((s) => bola(g, cor, [s * x, y, 0.04], [0.055, 0.085, 0.055], 0.02, [0, 0, s * r]));
const novo = () => new THREE.Group();
// orelha em triângulo de pontas arredondadas (o cone deixava a ponta fina e esquisita)
const triang = (() => { const q = new THREE.SphereGeometry(1, 22, 18), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 - .62 * Math.pow((y + 1) / 2, 1.15); p.setX(i, p.getX(i) * k * 1.12); p.setZ(i, p.getZ(i) * k); } q.computeVertexNormals(); return q; })();
const orelhaT = (g, cor, dentro, pos, esc, rot) => { const m = malha(triang, toon(cor), pos, esc, 0.022); m.rotation.set(...rot); g.add(m); if (dentro !== null) { const d = new THREE.Mesh(triang, toon(dentro)); d.position.set(0, -.12, .78); d.scale.set(.58, .66, .4); m.add(d); } return m; };
// tubo que afina, com as pontas fechadas
function tubo(g, cor, pts, r0, r1, linha = 0.013, tampa = cor) {
  const cv = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), N = 30, faz = (ex) => { const q = new THREE.TubeGeometry(cv, N, 1, 14), p = q.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3(); for (let i = 0; i <= N; i++) { cv.getPointAt(i / N, c); const r = r0 + (r1 - r0) * i / N + ex; for (let j = 0; j <= 14; j++) { const k = i * 15 + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, v.x, v.y, v.z); } } q.computeVertexNormals(); return q; };
  const m = new THREE.Mesh(faz(0), toon(cor)), k = new THREE.Mesh(faz(linha), matContorno); k.renderOrder = -1; m.add(k); g.add(m);
  bola(g, tampa, pts[pts.length - 1], [r1, r1, r1], linha); return m;
}
const cilios = (x, cy, dx = 84, r = 20) => par((s) => { for (const [a, b] of [[r + 2, -r], [r + 9, -r * .45]]) linhaCurva(x, [[256 + s * (dx + a * .8), cy + b * .8], [256 + s * (dx + a * 1.35), cy + b * 1.35 - 3]], 7); });
const base = (g, c, p = c, b = c) => { corpo(g, c, [0, -0.14, 0], [0.18, 0.16, 0.155]); patas(g, p, -0.27, 0.092, 0.08); bracos(g, b, 0.17); };
const barriga = (g, cor, rx = 118, ry = 155) => pinta(g, [0, -0.14, 0], [0.18, 0.16, 0.155], (x) => oval(x, 256, 250, rx, ry, cor));
const focinho = (g, cor, pos, esc, f) => { const m = bola(g, cor, pos, esc, 0.02); m.add(casca(f)); return m; };
const bocaW = (x, cy, l = 34, w = 11) => { linhaCurva(x, [[256 - l * 2, cy + 6], [256 - l, cy + 26], [256, cy]], w); linhaCurva(x, [[256, cy], [256 + l, cy + 26], [256 + l * 2, cy + 6]], w); };

const NOVOS = {
  capivara() {
    const g = novo(), c = 0xb07a45, e = 0x7d5230;
    corpo(g, c, [0, -0.13, 0], [0.2, 0.165, 0.165]); patas(g, e, -0.27, 0.1, 0.08); bracos(g, c, 0.185);
    const h = cabeca(g, c, [0, 0.1, 0], [0.22, 0.18, 0.19]);
    par((s) => bola(g, e, [s * 0.155, 0.25, -0.02], [0.045, 0.05, 0.035], 0.02));
    h.add(casca((x, w, hh) => par((s) => { const cx = 256 + s * 118, cy = hh * .34; oval(x, cx, cy, 20, 22, tinta); oval(x, cx + 6, cy - 6, 7, 7, '#fff'); x.fillStyle = '#b07a45'; x.fillRect(cx - 30, cy - 34, 60, 24); linhaCurva(x, [[cx - 27, cy - 10], [cx + 27, cy - 10]], 9); })));
    const f = bola(g, e, [0, 0.05, 0.14], [0.135, 0.105, 0.1], 0.022);
    f.add(casca((x, w, hh) => { par((s) => oval(x, 256 + s * 62, hh * .32, 20, 14, tinta)); linhaCurva(x, [[256, hh * .5], [256, hh * .66]], 12); linhaCurva(x, [[186, hh * .7], [221, hh * .8], [256, hh * .66]], 12); linhaCurva(x, [[256, hh * .66], [291, hh * .8], [326, hh * .7]], 12); }));
    bola(g, 0xff9a1f, [0, 0.335, 0.01], [0.08, 0.075, 0.08], 0.022); bola(g, 0x3fae5a, [0.045, 0.42, 0.01], [0.05, 0.022, 0.03], 0.014, [0, 0, 0.4]);
    return g;
  },
  sapo() {
    const g = novo(), c = 0x6fd04b, e = 0x4aa832;
    corpo(g, c, [0, -0.14, 0], [0.19, 0.155, 0.155]); pinta(g, [0, -0.14, 0], [0.19, 0.155, 0.155], (x) => oval(x, 256, 270, 150, 160, '#eaf7b0'));
    par((s) => { bola(g, c, [s * 0.17, -0.22, 0.02], [0.08, 0.07, 0.1], 0.022); bola(g, e, [s * 0.15, -0.28, 0.11], [0.075, 0.028, 0.06], 0.02); }); bracos(g, c, 0.17, -0.1);
    const h = cabeca(g, c, [0, 0.08, 0], [0.26, 0.17, 0.2]);
    par((s) => { const o = bola(g, c, [s * 0.14, 0.23, 0.03], [0.09, 0.09, 0.085], 0.024); o.add(casca((x, w, hh) => { oval(x, 256, hh * .5, 165, 165, '#fffdf8', 16); oval(x, 256 - s * 26, hh * .52, 78, 96, tinta); oval(x, 256 - s * 26 + 24, hh * .52 - 38, 30, 30, '#fff'); })); });
    h.add(casca((x, w, hh) => { linhaCurva(x, [[104, hh * .5], [256, hh * .8], [408, hh * .5]], 11); par((s) => oval(x, 256 + s * 22, hh * .36, 6, 8, tinta)); rosado(x, hh * .54, 178); x.beginPath(); x.moveTo(250, hh * .64); x.quadraticCurveTo(262, hh * .88, 312, hh * .62); x.closePath(); x.fillStyle = '#ff6f9a'; x.fill(); x.lineWidth = 7; x.strokeStyle = tinta; x.stroke(); }));
    return g;
  },
  raposa() {
    const g = novo(), c = 0xff7a2f, e = 0x4a2b2b, b = 0xfff6e6;
    // rabão com ponta branca
    bola(g, c, [0.23, -0.07, -0.12], [0.1, 0.17, 0.09], 0.026, [0, 0, -0.45]); bola(g, b, [0.295, 0.065, -0.12], [0.068, 0.072, 0.065], 0.022, [0, 0, -0.45]);
    corpo(g, c, [0, -0.14, 0], [0.165, 0.155, 0.145]); pinta(g, [0, -0.14, 0], [0.165, 0.155, 0.145], (x) => oval(x, 256, 210, 115, 170, '#fff6e6')); patas(g, e, -0.27, 0.085, 0.08);
    par((s) => { cone(g, c, [s * 0.15, 0.29, -0.01], 0.1, 0.19, [1, 1, 0.5], [0, 0, -s * 0.3], 0.026); cone(g, e, [s * 0.148, 0.275, 0.035], 0.055, 0.11, [1, 1, 0.3], [0, 0, -s * 0.3], 0); });
    const h = cabeca(g, c, [0, 0.09, 0], [0.24, 0.185, 0.19]);
    h.add(casca((x, w, hh) => { x.fillStyle = '#fff6e6'; par((s) => { x.beginPath(); x.moveTo(256, hh * .52); x.quadraticCurveTo(256 + s * 120, hh * .42, 256 + s * 256, hh * .62); x.lineTo(256 + s * 256, hh); x.lineTo(256, hh); x.closePath(); x.fill(); }); const cy = hh * .46; par((s) => { const cx = 256 + s * 96; olho(x, cx, cy, 17); linhaCurva(x, [[cx - 24, cy - 24 + s * 5], [cx + 24, cy - 24 - s * 5]].map(([a, d]) => [a, d]), 8); }); oval(x, 256, hh * .56, 20, 15, tinta); linhaCurva(x, [[256, hh * .58], [262, hh * .74], [306, hh * .66]], 8); }));
    return g;
  },
  pinguim() {
    const g = novo(), c = 0x2b3c78, e = 0xff9a1f;
    par((s) => bola(g, e, [s * 0.085, -0.29, 0.07], [0.075, 0.03, 0.09], 0.02));
    bola(g, c, [0, -0.02, 0], [0.225, 0.275, 0.2], 0.028);
    pinta(g, [0, -0.02, 0], [0.225, 0.275, 0.2], (x, w, h) => { x.fillStyle = '#fffdf8'; par((s) => oval(x, 256 + s * 72, h * .3, 92, 92, '#fffdf8')); oval(x, 256, h * .66, 168, h * .32, '#fffdf8'); const cy = h * .3; olhos(x, cy, 78, 19); rosado(x, cy + 50, 122); }, 1.75, 2.3);
    par((s) => bola(g, c, [s * 0.225, -0.05, 0.01], [0.045, 0.14, 0.075], 0.022, [0, 0, s * 0.55]));
    cone(g, e, [0, 0.055, 0.215], 0.042, 0.08, [1.2, 1, 0.8], [Math.PI / 2, 0, 0], 0.016);
    par((s) => bola(g, c, [s * 0.03, 0.275, 0], [0.025, 0.06, 0.02], 0.016, [0, 0, -s * 0.5]));
    return g;
  },
  polvo() {
    const g = novo(), c = 0xb46cff, e = 0x8a3fe0;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .39, sx = Math.sin(a), sz = Math.cos(a); bola(g, c, [sx * 0.13, -0.19, sz * 0.12], [0.062, 0.1, 0.062], 0.022, [sz * -0.5, 0, sx * 0.6]); bola(g, c, [sx * 0.215, -0.26, sz * 0.2], [0.062, 0.045, 0.062], 0.022); }
    const h = cabeca(g, c, [0, 0.08, 0], [0.245, 0.25, 0.225], 0.03);
    h.add(casca((x, w, hh) => { const cy = hh * .58; olhos(x, cy, 82, 24); rosado(x, cy + 50, 136); oval(x, 256, cy + 46, 15, 17, '#5b1fa8', 7); for (const [a, b, r] of [[120, 60, 26], [180, 34, 15], [380, 74, 20]]) oval(x, a, b, r, r, 'rgba(138,63,224,.75)'); }));
    return g;
  },
  axolote() {
    const g = novo(), c = 0xffbfd6, e = 0xf8135b;
    bola(g, c, [0.2, -0.2, -0.14], [0.14, 0.06, 0.05], 0.022, [0, 0.5, 0.5]);
    corpo(g, c, [0, -0.14, 0], [0.155, 0.15, 0.14]); pinta(g, [0, -0.14, 0], [0.155, 0.15, 0.14], (x) => oval(x, 256, 260, 120, 160, '#ffe9f1')); patas(g, c, -0.27, 0.085, 0.07); bracos(g, c, 0.15);
    par((s) => { for (const [y, r, l] of [[0.24, 0.75, 0.1], [0.14, 0.1, 0.115], [0.04, -0.5, 0.1]]) { const m = bola(g, e, [s * (0.27 + (y === 0.14 ? 0.03 : 0)), y, -0.04], [l, 0.04, 0.03], 0.02, [0, 0, s * r]); m.add(malha(esferaB, toon(0xff7fae), [0, 0, 0.75], [0.7, 0.42, 0.4], 0)); } });
    const h = cabeca(g, c, [0, 0.12, 0], [0.25, 0.175, 0.19]);
    h.add(casca((x, w, hh) => { const cy = hh * .48; olhos(x, cy, 122, 17); rosado(x, cy + 44, 160); linhaCurva(x, [[180, cy + 22], [256, cy + 86], [332, cy + 22]], 9); }));
    return g;
  },
  abelha() {
    const g = novo(), c = 0xffcf2f, k = 0x2b2733;
    par((s) => { bola(g, 0xd6f3ff, [s * 0.27, 0.0, -0.1], [0.14, 0.09, 0.02], 0.022, [0, s * 0.2, s * 0.45]); bola(g, 0xd6f3ff, [s * 0.23, -0.13, -0.1], [0.1, 0.062, 0.02], 0.02, [0, s * 0.2, -s * 0.3]); });
    const e = [0.18, 0.165, 0.16]; corpo(g, c, [0, -0.14, 0], e); pinta(g, [0, -0.14, 0], e, (x, w, h) => { x.fillStyle = '#2b2733'; x.fillRect(0, h * .36, 512, h * .16); x.fillRect(0, h * .68, 512, h * .16); }, 6.28, 2.6);
    cone(g, k, [0, -0.2, -0.17], 0.03, 0.08, [1, 1, 1], [-1.9, 0, 0], 0.012); par((s) => bola(g, k, [s * 0.08, -0.29, 0.06], [0.05, 0.03, 0.06], 0.02));
    par((s) => { rabo(g, k, [[s * 0.06, 0.27, 0.04], [s * 0.09, 0.36, 0.05], [s * 0.15, 0.39, 0.07]], 0.011); bola(g, k, [s * 0.16, 0.39, 0.07], [0.032, 0.032, 0.032], 0.012); });
    const h = cabeca(g, c, [0, 0.11, 0], [0.23, 0.19, 0.19]);
    h.add(casca((x, w, hh) => { const cy = hh * .48; olhos(x, cy, 88, 23); rosado(x, cy + 50); sorriso(x, cy + 50, 28, 26); }));
    return g;
  },
  dino() {
    const g = novo(), c = 0x45c4a0, e = 0xffb11f;
    bola(g, c, [0.17, -0.2, -0.13], [0.16, 0.075, 0.075], 0.024, [0, 0.6, 0.35]);
    corpo(g, c, [0, -0.13, 0], [0.18, 0.17, 0.16]); pinta(g, [0, -0.13, 0], [0.18, 0.17, 0.16], (x) => { oval(x, 256, 250, 130, 180, '#fff0c4'); for (const y of [150, 220, 290, 360]) linhaCurva(x, [[150, y], [256, y + 18], [362, y]], 6, '#e0c98a'); }); patas(g, c, -0.27, 0.095, 0.08); par((s) => bola(g, c, [s * 0.16, -0.08, 0.09], [0.04, 0.05, 0.06], 0.018));
    const h = cabeca(g, c, [0, 0.13, 0], [0.215, 0.185, 0.2]);
    for (const [y, z, t, r] of [[0.335, 0.09, .8, 0.35], [0.365, -0.03, 1.1, -0.05], [0.3, -0.16, 1.1, -0.8], [0.15, -0.23, .9, -1.4], [0, -0.17, .8, -1.5]]) cone(g, e, [0, y, z], 0.07 * t, 0.13 * t, [0.75, 1, 1], [r, 0, 0], 0.018); for (const [a, b] of [[.13, -.12], [.2, -.1], [.265, -.075]]) cone(g, e, [a, b, -.13], 0.035, 0.07, [1, 1, .7], [0, 0, -.35], 0.014);
    h.add(casca((x, w, hh) => { const cy = hh * .4; olhos(x, cy, 104, 21); }));
    const f = bola(g, c, [0, 0.085, 0.13], [0.16, 0.095, 0.115], 0.022); f.add(casca((x, w, hh) => { par((s) => oval(x, 256 + s * 40, hh * .22, 10, 8, tinta)); linhaCurva(x, [[90, hh * .5], [256, hh * .84], [422, hh * .5]], 11); par((s) => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(256 + s * 108, hh * .6); x.lineTo(256 + s * 66, hh * .655); x.lineTo(256 + s * 84, hh * .74); x.closePath(); x.fill(); x.lineWidth = 7; x.strokeStyle = tinta; x.stroke(); }); rosado(x, hh * .4, 176); }));
    return g;
  },
  tubarao() {
    const g = novo(), c = 0x5f8fb8;
    bola(g, c, [0.17, -0.2, -0.17], [0.04, 0.1, 0.05], 0.022, [0, 0, -0.9]);
    cone(g, c, [0, 0.29, -0.09], 0.11, 0.2, [0.6, 1, 1], [-0.35, 0.5, 0], 0.024);
    par((s) => { bola(g, c, [s * 0.225, -0.08, 0.02], [0.05, 0.12, 0.06], 0.022, [0, 0, s * 0.8]); bola(g, c, [s * 0.08, -0.29, 0.04], [0.07, 0.035, 0.07], 0.02); });
    const e = [0.215, 0.27, 0.2]; bola(g, c, [0, -0.01, 0], e, 0.028);
    pinta(g, [0, -0.01, 0], e, (x, w, h) => { oval(x, 256, h * .74, 175, h * .33, '#fffdf8'); const cy = h * .27; par((s) => { olho(x, 256 + s * 104, cy, 18); for (const d of [0, 20, 40]) linhaCurva(x, [[256 + s * (196 + d * .3), h * .5 + d], [256 + s * (212 + d * .3), h * .5 + d + 7]], 7); });
      x.beginPath(); x.moveTo(126, h * .41); x.quadraticCurveTo(256, h * .47, 386, h * .41); x.quadraticCurveTo(350, h * .63, 256, h * .63); x.quadraticCurveTo(162, h * .63, 126, h * .41); x.closePath(); x.fillStyle = '#c4003f'; x.fill(); x.save(); x.clip(); x.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(130 + i * 37, h * .38); x.lineTo(167 + i * 37, h * .38); x.lineTo(148 + i * 37, h * .515); x.closePath(); x.fill(); x.lineWidth = 5; x.strokeStyle = tinta; x.stroke(); } oval(x, 256, h * .66, 62, 36, '#ff6f9a'); x.restore(); x.lineWidth = 9; x.strokeStyle = tinta; x.stroke; x.beginPath(); x.moveTo(126, h * .41); x.quadraticCurveTo(256, h * .47, 386, h * .41); x.quadraticCurveTo(350, h * .63, 256, h * .63); x.quadraticCurveTo(162, h * .63, 126, h * .41); x.closePath(); x.stroke(); }, 1.9, 2.3);
    return g;
  },
  caranguejo() {
    const g = novo(), c = 0xff4f3d, e = 0xd62f2a;
    par((s) => { for (const [y, z, r] of [[-0.19, 0.08, .5], [-0.2, -0.01, .6], [-0.2, -0.1, .7]]) bola(g, e, [s * 0.24, y, z], [0.09, 0.026, 0.026], 0.018, [0, 0, -s * r]);
      rabo(g, c, [[s * 0.21, -0.06, 0.06], [s * 0.3, -0.03, 0.09], [s * 0.31, 0.06, 0.1]], 0.026);
      bola(g, c, [s * 0.31, 0.12, 0.1], [0.085, 0.075, 0.05], 0.022); bola(g, c, [s * 0.365, 0.205, 0.1], [0.036, 0.075, 0.036], 0.02, [0, 0, s * 0.35]); bola(g, c, [s * 0.265, 0.205, 0.1], [0.032, 0.066, 0.034], 0.02, [0, 0, -s * 0.35]);
      rabo(g, c, [[s * 0.08, 0.06, 0.08], [s * 0.09, 0.14, 0.1], [s * 0.09, 0.18, 0.11]], 0.02); const o = bola(g, 0xfffdf8, [s * 0.09, 0.21, 0.11], [0.062, 0.066, 0.06], 0.02); o.add(casca((x, w, hh) => { oval(x, 256 - s * 20, hh * .5, 92, 112, tinta); oval(x, 256 - s * 20 + 30, hh * .5 - 46, 36, 36, '#fff'); })); });
    const p = [0, -0.09, 0], v = [0.255, 0.18, 0.19]; bola(g, c, p, v, 0.028);
    pinta(g, p, v, (x, w, hh) => { rosado(x, hh * .46, 160, 'rgba(255,180,160,.9)'); x.beginPath(); x.moveTo(186, hh * .44); x.quadraticCurveTo(256, hh * .5, 326, hh * .44); x.quadraticCurveTo(306, hh * .68, 256, hh * .68); x.quadraticCurveTo(206, hh * .68, 186, hh * .44); x.closePath(); x.fillStyle = '#7a0f26'; x.fill(); x.save(); x.clip(); oval(x, 256, hh * .7, 44, 34, '#ff8fb0'); x.restore(); x.lineWidth = 9; x.strokeStyle = tinta; x.beginPath(); x.moveTo(186, hh * .44); x.quadraticCurveTo(256, hh * .5, 326, hh * .44); x.quadraticCurveTo(306, hh * .68, 256, hh * .68); x.quadraticCurveTo(206, hh * .68, 186, hh * .44); x.closePath(); x.stroke(); for (const [a, b, r] of [[90, .2, 14], [420, .24, 18], [370, .12, 10]]) oval(x, a, hh * b, r, r, 'rgba(214,47,42,.9)'); }, 2.1, 1.7);
    return g;
  },
  coruja() {
    const g = novo(), c = 0x9c6a4c, e = 0x74492f;
    par((s) => { bola(g, 0xff9a1f, [s * 0.075, -0.29, 0.1], [0.055, 0.025, 0.055], 0.018); cone(g, e, [s * 0.14, 0.27, 0], 0.06, 0.14, [1, 1, 0.6], [0, 0, -s * 0.5], 0.022); });
    const p = [0, -0.02, 0], v = [0.225, 0.265, 0.2]; bola(g, c, p, v, 0.028);
    pinta(g, p, v, (x, w, h) => { oval(x, 256, h * .74, 140, h * .24, '#f6dcb0'); for (let l = 0; l < 3; l++) for (let i = -1 - (l < 2); i <= 1 + (l < 2); i++) { const a = 256 + i * 54 + (l === 1 ? 0 : 0), b = h * (.64 + l * .085); linhaCurva(x, [[a - 14, b], [a, b + 16], [a + 14, b]], 7, '#9c6a4c'); }
      par((s) => { oval(x, 256 + s * 84, h * .32, 88, 88, '#f6dcb0', 9); oval(x, 256 + s * 84, h * .32, 54, 54, '#ffd23f', 8); oval(x, 256 + s * 78, h * .32, 30, 34, tinta); oval(x, 256 + s * 78 + 12, h * .3 - 4, 11, 11, '#fff'); }); }, 1.9, 2.3);
    par((s) => bola(g, e, [s * 0.215, -0.07, 0.0], [0.05, 0.15, 0.1], 0.022, [0, 0, s * 0.2])); cone(g, 0xff9a1f, [0, 0.045, 0.205], 0.032, 0.075, [1, 1, 0.8], [Math.PI - .35, 0, 0], 0.016);
    return g;
  },
  tartaruga() {
    const g = novo(), c = 0xa6dc62, s1 = 0x2f9e73, s2 = 0xffd23f;
    bola(g, s1, [0, -0.07, -0.07], [0.285, 0.25, 0.17], 0.028); const aro = malha(new THREE.TorusGeometry(0.19, 0.022, 10, 30), toon(s2), [0, -0.09, 0.03], [1.06, 0.93, 1], 0.016); g.add(aro); for (const [a, b] of [[-.235, .03], [.235, .03], [-.25, -.12], [.25, -.12]]) bola(g, 0x1f7a58, [a, b, -.0], [.03, .038, .03], 0);
    corpo(g, 0xfff0c4, [0, -0.1, 0.0], [0.19, 0.165, 0.13]); par((s) => { bola(g, c, [s * 0.11, -0.27, 0.07], [0.065, 0.045, 0.075], 0.022); bola(g, c, [s * 0.22, -0.06, 0.06], [0.05, 0.085, 0.05], 0.02, [0, 0, s * 0.9]); });
    pinta(g, [0, -0.1, 0], [0.19, 0.165, 0.13], (x) => { for (const y of [250, 330]) linhaCurva(x, [[110, y], [256, y + 20], [402, y]], 7, '#e0c98a'); });
    const h = cabeca(g, c, [0, 0.16, 0.03], [0.195, 0.175, 0.18]);
    h.add(casca((x, w, hh) => { const cy = hh * .47; olhos(x, cy, 90, 22); rosado(x, cy + 50, 134); linhaCurva(x, [[196, cy + 50], [256, cy + 96], [316, cy + 50]], 9); for (const [a, b, r] of [[200, 40, 20], [262, 22, 26], [322, 46, 16]]) oval(x, a, b, r, r * .8, 'rgba(47,158,115,.7)'); }));
    return g;
  },
  preguica() {
    const g = novo(), c = 0xb79c7c, e = 0x8d7355;
    corpo(g, c, [0, -0.14, 0], [0.18, 0.16, 0.155]); patas(g, e, -0.27, 0.1, 0.09);
    par((s) => { bola(g, c, [s * 0.18, -0.13, 0.08], [0.055, 0.15, 0.06], 0.022, [0.2, 0, -s * 0.35]); for (const d of [-0.026, 0, 0.026]) bola(g, 0xfff6e6, [s * 0.125 + d, -0.265, 0.14], [0.011, 0.03, 0.012], 0.01); });
    const h = cabeca(g, c, [0, 0.11, 0], [0.225, 0.195, 0.19]);
    h.add(casca((x, w, hh) => { const cy = hh * .46; oval(x, 256, hh * .55, 186, 150, '#f3e2c4'); par((s) => { x.save(); x.translate(256 + s * 100, cy + 12); x.rotate(s * .45); oval(x, 0, 0, 66, 34, '#8d7355'); x.restore(); const cx = 256 + s * 82; oval(x, cx, cy, 18, 20, tinta); oval(x, cx + 5, cy + 1, 6, 6, '#fff'); x.fillStyle = '#8d7355'; x.fillRect(cx - 26, cy - 28, 52, 22); linhaCurva(x, [[cx - 24, cy - 6], [cx + 24, cy - 6]], 8); }); oval(x, 256, cy + 48, 28, 19, tinta); linhaCurva(x, [[190, cy + 80], [256, cy + 126], [322, cy + 80]], 9); }));
    bola(g, 0xffa0c4, [0.15, 0.26, 0.11], [0.03, 0.03, 0.02], 0.012); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; bola(g, 0xf8135b, [0.15 + Math.cos(a) * 0.04, 0.26 + Math.sin(a) * 0.04, 0.1], [0.028, 0.028, 0.015], 0.012); }
    return g;
  },
};
Object.assign(FABRICA, NOVOS);

// ---------- versões de Natal ----------
// Cada bichinho de Natal é o mesmo bichinho com um enfeite: gorro de Papai Noel, cachecol ou azevinho.
const VERMELHO = 0xe8253f, NEVE = 0xfffdf8, FOLHA = 0x2fa35a;
function gorro(g, pos, tam = 1, inclina = -0.35) {
  const gr = new THREE.Group();
  gr.add(malha(new THREE.ConeGeometry(0.12, 0.22, 20), toon(VERMELHO), [0, 0.11, 0], [1, 1, 1], 0.02));
  const aba = malha(new THREE.TorusGeometry(0.115, 0.035, 10, 24), toon(NEVE), [0, 0, 0], [1, 1, 1], 0.016); aba.rotation.x = Math.PI / 2; gr.add(aba);
  gr.add(malha(esfera, toon(NEVE), [0, 0.23, 0], [0.042, 0.042, 0.042], 0.014));
  gr.position.set(...pos); gr.scale.setScalar(tam); gr.rotation.z = inclina; g.add(gr); return gr;
}
function cachecol(g, y = -0.03, raio = 0.15) {
  const c = malha(new THREE.TorusGeometry(raio, 0.036, 10, 28), toon(VERMELHO), [0, y, 0], [1, 1, 1], 0.016); c.rotation.x = Math.PI / 2; g.add(c);
  const ponta = malha(esfera, toon(VERMELHO), [0.08, y - 0.08, raio * 0.78], [0.04, 0.075, 0.02], 0.014); ponta.rotation.z = 0.25; g.add(ponta);
  for (const dy of [-0.03, -0.1]) g.add(malha(esfera, toon(NEVE), [0.085 + dy * 0.25, y + dy, raio * 0.8], [0.036, 0.01, 0.012], 0));
}
function azevinho(g, pos) {
  for (const s of [-1, 1]) { const f = malha(esfera, toon(FOLHA), [pos[0] + s * 0.035, pos[1], pos[2]], [0.04, 0.02, 0.01], 0.01); f.rotation.z = s * 0.5; g.add(f); }
  for (const [dx, dy] of [[-0.012, 0.012], [0.012, 0.012], [0, -0.006]]) g.add(malha(esfera, toon(VERMELHO), [pos[0] + dx, pos[1] + dy, pos[2] + 0.01], [0.014, 0.014, 0.014], 0.008));
}
const NATAL = {
  gata_natal:   () => { const g = FABRICA.gata();   gorro(g, [0.05, 0.27, 0.01], 1, -0.4); return g; },
  pitu_natal:   () => { const g = FABRICA.pitu();   gorro(g, [0.03, 0.39, 0], 0.85, -0.3); cachecol(g, -0.06, 0.16); return g; },
  madame_natal: () => { const g = FABRICA.madame(); cachecol(g, -0.03, 0.155); azevinho(g, [0.09, 0.27, 0.17]); return g; },
  capuz_natal:  () => { const g = FABRICA.capuz();  gorro(g, [0.05, 0.31, -0.01], 1, -0.35); return g; },
  urso_natal:   () => { const g = FABRICA.urso();   gorro(g, [0.03, 0.3, 0], 1, -0.3); cachecol(g, -0.03, 0.165); return g; },
};
Object.assign(FABRICA, NATAL);

// ---------- juntar peças ----------
// Uma pelúcia tem dezenas de pecinhas (e cada uma com contorno). Desenhar tudo separado pesa no celular.
// Aqui as pecinhas de cor lisa viram uma peça só (cor guardada em cada vértice) e os contornos viram outra.
const matVC = new THREE.ShaderMaterial({
  uniforms: { luz: LUZ, sombra: { value: 0.8 } }, vertexColors: true,
  vertexShader: `varying vec3 vN; varying vec3 vC; void main() { vN = normalize(mat3(modelMatrix) * normal); vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform vec3 luz; uniform float sombra; varying vec3 vN; varying vec3 vC;
    void main() { float l = dot(normalize(vN), luz); gl_FragColor = vec4(vC * (l > -0.1 ? 1.0 : sombra), 1.0);
    #include <colorspace_fragment>
    }`,
});
function juntar(lista, inv, comCor) {
  let n = 0; const partes = [];
  for (const o of lista) {
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone());
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    partes.push([g, o]); n += g.attributes.position.count;
  }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), cor = comCor ? new Float32Array(n * 3) : null;
  let k = 0;
  for (const [g, o] of partes) {
    pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3);
    if (cor) { const c = o.material.uniforms.cor.value; for (let i = 0; i < g.attributes.position.count; i++) cor.set([c.r, c.g, c.b], (k + i) * 3); }
    k += g.attributes.position.count; g.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (cor) geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  geo.computeBoundingSphere();
  return new THREE.Mesh(geo, comCor ? matVC : matContorno);
}
function assar(grupo) {
  grupo.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(grupo.matrixWorld).invert();
  const cores = [], linhas = [], outros = [];
  grupo.traverse(o => {
    if (!o.isMesh) return;
    if (o.material === matContorno) linhas.push(o);
    else if (o.material.isShaderMaterial && o.material.uniforms?.cor && !o.material.transparent) cores.push(o);
    else outros.push(o);
  });
  const novo = new THREE.Group();
  if (cores.length) novo.add(juntar(cores, inv, true));
  if (linhas.length) novo.add(juntar(linhas, inv, false));
  const mats = outros.map(o => new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
  for (const o of [...linhas, ...cores]) o.removeFromParent();
  outros.forEach((o, i) => { o.removeFromParent(); o.children.length = 0; mats[i].decompose(o.position, o.quaternion, o.scale); novo.add(o); });
  return novo;
}
const moldes = new Map();
const pronta = t => { if (!moldes.has(t)) moldes.set(t, assar(FABRICA[t]())); return moldes.get(t).clone(); };
export const TIPOS = {
  gata:   { nome: 'Gata', fazer: () => pronta('gata') },
  pitu:   { nome: 'Pitú', fazer: () => pronta('pitu') },
  madame: { nome: 'Madame Ratô', fazer: () => pronta('madame') },
  capuz:  { nome: 'Pamonha', fazer: () => pronta('capuz') },
  urso:   { nome: 'Ursinho', fazer: () => pronta('urso') },
  gata_natal:   { nome: 'Gata Noel', fazer: () => pronta('gata_natal') },
  pitu_natal:   { nome: 'Pitú Noel', fazer: () => pronta('pitu_natal') },
  madame_natal: { nome: 'Madame Natalina', fazer: () => pronta('madame_natal') },
  capuz_natal:  { nome: 'Pamonha Noel', fazer: () => pronta('capuz_natal') },
  urso_natal:   { nome: 'Ursinho Noel', fazer: () => pronta('urso_natal') },
  capivara: { nome: 'Paçoca', fazer: () => pronta('capivara') },
  sapo: { nome: 'Quiabo', fazer: () => pronta('sapo') },
  raposa: { nome: 'Páprica', fazer: () => pronta('raposa') },
  pinguim: { nome: 'Picolé', fazer: () => pronta('pinguim') },
  polvo: { nome: 'Jujuba', fazer: () => pronta('polvo') },
  axolote: { nome: 'Chiclete', fazer: () => pronta('axolote') },
  abelha: { nome: 'Melado', fazer: () => pronta('abelha') },
  dino: { nome: 'Pistache', fazer: () => pronta('dino') },
  tubarao: { nome: 'Sardinha', fazer: () => pronta('tubarao') },
  caranguejo: { nome: 'Pimentinha', fazer: () => pronta('caranguejo') },
  coruja: { nome: 'Rapadura', fazer: () => pronta('coruja') },
  tartaruga: { nome: 'Brócolis', fazer: () => pronta('tartaruga') },
  preguica: { nome: 'Mingau', fazer: () => pronta('preguica') },
};


// ---------- texturas da máquina ----------
function texturaPlaca(texto, fundo, cor, w = 512, h = 128, tam = 64) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.fillStyle = fundo; x.fillRect(0, 0, w, h);
  x.font = `800 ${tam}px Unbounded, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cor;
  x.fillText(texto, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function brilhos(x, lista, cor) {
  x.fillStyle = cor; x.strokeStyle = '#171614'; x.lineWidth = 6; x.lineJoin = 'round';
  for (const [sx, sy, r] of lista) {
    x.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r * 0.3 : r; x.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); }
    x.closePath(); x.fill(); x.stroke();
  }
}
function texturaLogo() {   // logo "prismo" em minúsculas, azul, no painel do topo
  const c = document.createElement('canvas'); c.width = 1024; c.height = 300;
  const x = c.getContext('2d');
  x.fillStyle = '#fff6e6'; x.fillRect(0, 0, 1024, 300);
  x.font = '800 168px Unbounded, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#0134a7'; x.fillText('prismo', 512, 140);
  brilhos(x, [[905, 70, 34], [960, 165, 18], [104, 228, 22]], '#ffd23f');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function texturaLateral() {   // adesivo do lado: gata sarcástica e brilhos
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d'); x.lineWidth = 12; x.strokeStyle = '#171614'; x.lineJoin = 'round';
  x.fillStyle = '#2b2733';
  x.beginPath(); x.moveTo(160, 260); x.lineTo(178, 140); x.lineTo(240, 200); x.lineTo(300, 200); x.lineTo(362, 140); x.lineTo(380, 260);
  x.bezierCurveTo(400, 380, 140, 380, 160, 260); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#f8135b'; x.beginPath(); x.moveTo(188, 172); x.lineTo(222, 206); x.lineTo(194, 220); x.fill(); x.beginPath(); x.moveTo(352, 172); x.lineTo(318, 206); x.lineTo(346, 220); x.fill();
  for (const s of [-1, 1]) {
    const cx = 270 + s * 55, cy = 270;
    x.save(); x.beginPath(); x.ellipse(cx, cy, 30, 24, 0, 0, 7); x.clip(); x.fillStyle = '#ffd23f'; x.fill();
    x.fillStyle = '#171614'; x.beginPath(); x.ellipse(cx, cy + 4, 6, 18, 0, 0, 7); x.fill(); x.fillStyle = '#2b2733'; x.fillRect(cx - 40, cy - 40, 80, 34); x.restore();
    x.lineWidth = 8; x.beginPath(); x.moveTo(cx - 32, cy - 6); x.lineTo(cx + 32, cy - 6); x.stroke();
  }
  x.fillStyle = '#ff6f9a'; x.beginPath(); x.ellipse(270, 312, 11, 8, 0, 0, 7); x.fill();
  brilhos(x, [[100, 150, 44], [430, 370, 32], [420, 110, 24], [120, 400, 24]], '#ffd23f');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- a máquina ----------
function montarMaquina(cena) {
  const M = new THREE.Group(); cena.add(M);
  const { meia, alto } = CAIXA;
  const azul = toon(AZUL), rosa = toon(ROSA), amarelo = toon(AMARELO), creme = toon(CREME), azulEsc = toon(0x0a2370);
  const L = 2 * meia + 0.06;                     // largura do gabinete (a borda arredondada soma uns 0,16)
  const frente = meia + 0.1;
  // ---- base rosa ----
  M.add(malha(caixaArred(L, 1.2, L, 0.1), rosa, [0, -0.66, 0], [1, 1, 1], 0.025));
  M.add(malha(caixaArred(L + 0.04, 0.14, L + 0.04, 0.05), azulEsc, [0, -1.3, 0], [1, 1, 1], 0.02));
  // bancada creme saindo pra frente, com botões e alavanca
  M.add(malha(caixaArred(L, 0.16, 0.5, 0.06), creme, [0, -0.02, frente + 0.2], [1, 1, 1], 0.025));
  M.add(malha(caixaArred(L - 0.04, 0.34, 0.34, 0.05), rosa, [0, -0.25, frente + 0.12], [1, 1, 1], 0.02));
  const botoes = [];
  for (const [bx, cor] of [[-0.22, 0xff472f], [0.02, AMARELO]]) {
    const bt = malha(new THREE.CylinderGeometry(0.075, 0.08, 0.07, 24), toon(cor), [bx, 0.1, frente + 0.22], [1, 1, 1], 0.016); M.add(bt); botoes.push(bt);
  }
  const alav = new THREE.Group(); alav.position.set(0.42, 0.08, frente + 0.22);
  alav.add(malha(new THREE.CylinderGeometry(0.12, 0.13, 0.04, 24), toon(K), [0, 0, 0], [1, 1, 1], 0));
  alav.add(malha(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 10), toon(0xdfd5cd), [0, 0.12, 0], [1, 1, 1], 0.012));
  alav.add(malha(esfera, rosa, [0, 0.26, 0], [0.085, 0.085, 0.085], 0.02));
  // saída do prêmio (esquerda): moldura creme com buraco escuro
  M.add(malha(caixaArred(0.72, 0.6, 0.06, 0.07), creme, [-0.5, -0.82, frente + 0.01], [1, 1, 1], 0.02));
  const nicho = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.42), new THREE.MeshBasicMaterial({ color: 0x5c0a2a })); nicho.position.set(-0.5, -0.82, frente + 0.06); M.add(nicho);
  const nichoFundo = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.12), new THREE.MeshBasicMaterial({ color: 0x8a0f3c })); nichoFundo.position.set(-0.5, -0.97, frente + 0.062); M.add(nichoFundo);
  // moedeiro (direita): painel azul com fenda
  M.add(malha(caixaArred(0.46, 0.34, 0.06, 0.06), azul, [0.5, -0.88, frente + 0.01], [1, 1, 1], 0.02));
  M.add(malha(caixaArred(0.04, 0.16, 0.03, 0.015), toon(K), [0.42, -0.88, frente + 0.06], [1, 1, 1], 0));
  M.add(malha(caixaArred(0.12, 0.08, 0.03, 0.02), amarelo, [0.56, -0.88, frente + 0.06], [1, 1, 1], 0.012));
  // adesivo nas laterais
  const ad = texturaLateral();
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: ad, transparent: true }));
    p.position.set(s * (L / 2 + 0.085), -0.66, 0); p.rotation.y = s * Math.PI / 2; M.add(p);
  }
  // ---- aquário ----
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M.add(malha(caixaArred(0.1, alto, 0.1, 0.035), azul, [x * (meia + 0.05), alto / 2, z * (meia + 0.05)], [1, 1, 1], 0.02));
  const chao = new THREE.Mesh(new THREE.BoxGeometry(2 * meia, 0.06, 2 * meia), new THREE.MeshBasicMaterial({ color: 0x8fd3ff })); chao.position.y = -0.03; M.add(chao);
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(2 * meia, alto), new THREE.MeshBasicMaterial({ color: 0xc9f1ff }));
  fundo.position.set(0, alto / 2, -meia + 0.005); M.add(fundo);
  // piscina de bolinhas
  const corBola = [toon(0x0134a7), toon(0x8fd3ff), toon(0x4a7bff), toon(0x0134a7), toon(0x8fd3ff), toon(CREME)];
  const geoBola = new THREE.SphereGeometry(0.085, 14, 10);
  let semente = 99; const r = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 130; i++) {
    const bx = (r() * 2 - 1) * (meia - 0.09), bz = (r() * 2 - 1) * (meia - 0.09);
    if (Math.abs(bx - CHUTE.x) < CHUTE.meia + 0.06 && Math.abs(bz - CHUTE.z) < CHUTE.meia + 0.06) continue;
    M.add(malha(geoBola, corBola[i % corBola.length], [bx, 0.06 + r() * 0.1, bz], [1, 1, 1], 0.012));
  }
  // ---- topo azul com painel do logo e a gata espiando ----
  M.add(malha(caixaArred(L, 0.62, L, 0.12), azul, [0, alto + 0.31, 0], [1, 1, 1], 0.025));
  M.add(malha(caixaArred(1.6, 0.4, 0.04, 0.08), creme, [0, alto + 0.31, meia + 0.07], [1, 1, 1], 0.018));
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.44), new THREE.MeshBasicMaterial({ map: texturaLogo() }));
  logo.position.set(0, alto + 0.31, meia + 0.1); logo.scale.y = 0.8; M.add(logo);
  const gata = FABRICA.gata(); gata.scale.setScalar(1.2); gata.position.set(-0.62, alto + 0.84, 0.55); gata.rotation.y = 0.15; M.add(gata);
  for (const s of [-1, 1]) M.add(malha(esfera, toon(0x2b2733), [-0.62 + s * 0.12, alto + 0.64, 0.78], [0.075, 0.045, 0.08], 0.02));   // patinhas na beirada
  const estrela = new THREE.Shape();
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? 0.05 : 0.17; estrela[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, -Math.sin(a) * rr); }
  M.add(malha(new THREE.ExtrudeGeometry(estrela, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), amarelo, [0.72, alto + 0.85, 0.7], [1, 1, 1], 0.02));
  // trilhos da garra
  for (const s of [-1, 1]) M.add(malha(new THREE.BoxGeometry(2 * meia, 0.05, 0.05), toon(0xdfd5cd), [0, alto - 0.08, s * (meia - 0.06)], [1, 1, 1], 0.012));
  // saída por dentro: buraco com acrílico e borda amarela
  const ch = new THREE.Group(); ch.position.set(CHUTE.x, 0, CHUTE.z);
  const acr = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide });
  const m = CHUTE.meia, h = CHUTE.alto;
  for (const [x, z, ry] of [[m, 0, Math.PI / 2], [0, -m, 0]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2 * m, h), acr); p.position.set(x, h / 2, z); p.rotation.y = ry; ch.add(p);
    ch.add(malha(new THREE.BoxGeometry(ry ? 0.05 : 2 * m + 0.05, 0.05, ry ? 2 * m + 0.05 : 0.05), amarelo, [x, h, z], [1, 1, 1], 0.012));
  }
  const buraco = new THREE.Mesh(new THREE.PlaneGeometry(2 * m, 2 * m), new THREE.MeshBasicMaterial({ color: 0x5c0a2a }));
  buraco.rotation.x = -Math.PI / 2; buraco.position.y = 0.005; ch.add(buraco);
  M.add(ch);
  // vidro azulado com dois riscos de brilho, como nas referências
  const vidroMat = new THREE.MeshBasicMaterial({ color: 0xc9f1ff, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
  const risco = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
  for (const [x, z, ry] of [[0, meia, 0], [meia, 0, Math.PI / 2], [-meia, 0, -Math.PI / 2], [0, -meia, Math.PI]]) {
    const v = new THREE.Group(); v.position.set(x, alto / 2, z); v.rotation.y = ry;
    v.add(new THREE.Mesh(new THREE.PlaneGeometry(2 * meia, alto), vidroMat));
    if (z !== -meia) for (const [ox, oy, comp] of [[-0.6, 0.72, 0.4], [-0.47, 0.58, 0.2]]) {
      const rk = new THREE.Mesh(new THREE.PlaneGeometry(0.035, comp), risco); rk.position.set(ox, oy, 0.004); rk.rotation.z = -0.75; v.add(rk);
    }
    M.add(v);
  }
  cena.remove(M);
  const pronto = assar(M); cena.add(pronto); cena.add(alav);
  // lâmpadas em volta do letreiro (piscam em sequência quando alguém ganha ou a máquina chama)
  const lampadas = [], geoLamp = new THREE.SphereGeometry(0.034, 10, 8);
  const zL = L / 2 + 0.03, yL = alto + 0.31;
  const pontos = [];
  for (let i = 0; i < 12; i++) { const x = -0.88 + i * 0.16; pontos.push([x, yL + 0.245]); }
  pontos.push([0.92, yL + 0.08], [0.92, yL - 0.08]);
  for (let i = 11; i >= 0; i--) { const x = -0.88 + i * 0.16; pontos.push([x, yL - 0.245]); }
  pontos.push([-0.92, yL - 0.08], [-0.92, yL + 0.08]);
  for (const [x, y] of pontos) {
    const l = new THREE.Mesh(geoLamp, new THREE.MeshBasicMaterial({ color: 0xfff6e6 })); l.position.set(x, y, zL); cena.add(l); lampadas.push(l);
  }
  // portinha da saída: abre para fora quando o bichinho cai
  const porta = new THREE.Group(); porta.position.set(-0.5, -0.61, frente + 0.075);
  const folha = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.42), new THREE.MeshBasicMaterial({ color: 0xf8135b, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
  folha.position.y = -0.21; porta.add(folha);
  const puxador = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.035), new THREE.MeshBasicMaterial({ color: 0xfff6e6, side: THREE.DoubleSide }));
  puxador.position.set(0, -0.38, 0.002); porta.add(puxador);
  cena.add(porta);
  return { M: pronto, lampadas, alavanca: alav, botao: botoes[0], porta };
}


// ---------- garra ----------
function montarGarra() {
  const G = new THREE.Group();
  const metal = toon(0xdfd5cd), escuro = toon(0x0a2370);
  G.add(malha(caixaArred(0.34, 0.1, 0.34, 0.04), toon(ROSA), [0, 0, 0], [1, 1, 1], 0.022));   // carrinho no trilho
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), toon(K)); cabo.position.y = -0.5; G.add(cabo);
  const cabeca = new THREE.Group(); G.add(cabeca);
  cabeca.add(malha(new THREE.CylinderGeometry(0.11, 0.13, 0.13, 20), toon(AZUL), [0, 0, 0], [1, 1, 1], 0.02));
  cabeca.add(malha(new THREE.SphereGeometry(0.11, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(AZUL), [0, 0.06, 0], [1, 0.7, 1], 0.02));
  cabeca.add(malha(new THREE.TorusGeometry(0.125, 0.025, 8, 24), toon(ROSA), [0, -0.06, 0], [1, 1, 1], 0.015));
  cabeca.children.at(-1).rotation.x = Math.PI / 2;
  cabeca.add(malha(new THREE.SphereGeometry(0.035, 12, 8), toon(AMARELO), [0, 0.15, 0], [1, 1, 1], 0.012));
  // dedos curvos, em forma de gancho, que giram na junta presa na cabeça
  const curva = new THREE.CatmullRomCurve3([[0, 0, 0], [0, -0.1, 0.07], [0, -0.23, 0.08], [0, -0.33, 0.02], [0, -0.37, -0.05]].map(p => new THREE.Vector3(...p)));
  const geoDedo = new THREE.TubeGeometry(curva, 24, 0.028, 10);
  const dedos = [];
  for (let i = 0; i < 3; i++) {
    const piv = new THREE.Group(); piv.rotation.y = i * Math.PI * 2 / 3; piv.position.y = -0.07; cabeca.add(piv);
    const junta = new THREE.Group(); junta.position.set(0, 0, 0.1); piv.add(junta);
    junta.add(malha(new THREE.SphereGeometry(0.035, 10, 8), escuro, [0, 0, 0], [1, 1, 1], 0.012));
    const dedo = new THREE.Mesh(geoDedo, metal);
    const borda = new THREE.Mesh(new THREE.TubeGeometry(curva, 24, 0.04, 10), matContorno); borda.renderOrder = -1; dedo.add(borda);
    junta.add(dedo);
    junta.add(malha(new THREE.SphereGeometry(0.034, 10, 8), toon(AMARELO), [0, -0.37, -0.05], [1, 1, 1], 0.012));
    dedos.push(junta);
  }
  return { G, cabo, cabeca, dedos };
}

// ---------- o que a cena expõe ----------
const APERTO = { forte: 0.3, fraco: 0.42 };   // quanto os dedos ficam abertos abraçando o bichinho
const PENDURADO = -0.47;
const OCIOSO = 20;                              // segundos parada até começar a chamar                        // altura do bichinho em relação à cabeça da garra
export function criarCena(canvas, opcoes = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opcoes.foto });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  cena.add(new THREE.HemisphereLight(0xfff6e6, 0x3a2a9a, 1.6));
  const sol = new THREE.DirectionalLight(0xffffff, 1.8); sol.position.set(3, 6, 5); cena.add(sol);
  const dentro = new THREE.PointLight(0xffffff, 0.9, 4, 1.5); dentro.position.set(0, CAIXA.alto - 0.3, 0.3); cena.add(dentro);
  // sombra no chão
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sx = sc.getContext('2d'); const sg = sx.createRadialGradient(64, 64, 10, 64, 64, 64); sg.addColorStop(0, 'rgba(23,22,20,.45)'); sg.addColorStop(1, 'rgba(23,22,20,0)');
  sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = -1.45; cena.add(sombra);

  const maq = montarMaquina(cena);
  const garra = montarGarra(); cena.add(garra.G);

  // ----- estado -----
  const pels = [];          // {tipo, obj, p: Vector3, v: Vector3, presa, id}
  const S = {
    angulo: opcoes.angulo ?? -0.32, alvoAngulo: opcoes.angulo ?? -0.32, zoom: 1,
    gx: 0.55, gz: -0.55,        // posição da garra (começa no canto de trás-direita)
    gy: CAIXA.alto - 0.18,      // altura da cabeça da garra
    abertura: 0.12, alvoAbertura: 0.12,   // 1 aberta, 0 fechada
    fase: 'parada',             // parada | mirando | descendo | fechando | subindo | levando | soltando | voltando
    forte: false, presa: null, escorregaEm: 0, t: 0, mexer: { x: 0, z: 0 },
    aoFim: null,
    tremor: 0, lento: 0, festa: 0, ocioso: 0, porta: 0, portaAte: 0, tempo: 0,
  };
  const CASA = { x: 0.55, z: -0.55 };
  const topoY = CAIXA.alto - 0.18, limite = CAIXA.meia - 0.18;

  function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function encher(lista, seed = 7) {
    for (const p of pels) cena.remove(p.obj);
    pels.length = 0;
    const r = rand(seed);
    lista.forEach((tipo, i) => {
      const obj = TIPOS[tipo].fazer(); obj.scale.setScalar(1);
      let x, z, tent = 0;
      do { x = (r() * 2 - 1) * (CAIXA.meia - 0.3); z = (r() * 2 - 1) * (CAIXA.meia - 0.3); tent++; }
      while (dentroChute(x, z, 0.32) && tent < 80);
      const p = { tipo, obj, id: i, p: new THREE.Vector3(x, R_PEL + (i % 6) * 0.35 + Math.floor(i / 6) * 0.12, z), v: new THREE.Vector3(), giro: r() * 6.28, solta: false };
      obj.rotation.y = p.giro - 0.3 + r() * 0.6;
      obj.rotation.z = (r() - 0.5) * 0.5; obj.rotation.x = (r() - 0.5) * 0.4;
      p.rot0 = obj.rotation.clone(); p.amassa = 0; p.treme = 0; p.balanco = 0;
      cena.add(obj); pels.push(p);
    });
    for (let i = 0; i < 600; i++) passoFisica(1 / 60);   // deixa assentar antes de mostrar
    for (const p of pels) { p.dorme = true; p.quieto = 0; }
    for (const p of pels) p.v.set(0, 0, 0);
    sincronizar();
  }
  function dentroChute(x, z, folga = 0) {
    return Math.abs(x - CHUTE.x) < CHUTE.meia + folga && Math.abs(z - CHUTE.z) < CHUTE.meia + folga;
  }
  function passoFisica(dt) {
    const g = -9.8;
    for (const p of pels) {
      if (p === S.presa || p.saindo || p.dorme) continue;
      p.v.y += g * dt;
      p.v.multiplyScalar(0.985);
      p.p.addScaledVector(p.v, dt);
      // chão (com o buraco da saída)
      if (!dentroChute(p.p.x, p.p.z, -R_PEL * 0.6) && p.p.y < R_PEL + 0.1) { if (p.v.y < -1.6) p.amassa = Math.max(p.amassa || 0, Math.min(0.8, -p.v.y / 5)); p.p.y = R_PEL + 0.1; p.v.y = Math.max(0, p.v.y) * 0.2; p.v.x *= 0.85; p.v.z *= 0.85; }
      // paredes
      const lim = CAIXA.meia - 0.3;   // o corpo da pelúcia tem uns 0,3 de raio: assim ninguém atravessa o vidro
      if (p.p.x < -lim) { p.p.x = -lim; p.v.x = Math.abs(p.v.x) * 0.3; }
      if (p.p.x > lim) { p.p.x = lim; p.v.x = -Math.abs(p.v.x) * 0.3; }
      if (p.p.z < -lim) { p.p.z = -lim; p.v.z = Math.abs(p.v.z) * 0.3; }
      if (p.p.z > lim) { p.p.z = lim; p.v.z = -Math.abs(p.v.z) * 0.3; }
      // saída: uma coluna invisível em volta do buraco, de baixo até o teto.
      // Só entra quem a garra soltou lá em cima. Os outros são empurrados para os dois lados de dentro
      // (direita ou fundo), nunca para o lado da parede da máquina, que empurraria de volta e faria tremer.
      if (!p.caindo) {
        const m = CHUTE.meia + 0.3, dentroX = p.p.x - CHUTE.x < m, dentroZ = CHUTE.z - p.p.z < m;
        if (dentroX && dentroZ) {
          const paraDireita = CHUTE.x + m - p.p.x, paraFundo = p.p.z - (CHUTE.z - m);
          if (paraDireita < paraFundo) { p.p.x = CHUTE.x + m; p.v.x = Math.max(0, p.v.x); }
          else { p.p.z = CHUTE.z - m; p.v.z = Math.min(0, p.v.z); }
        }
      }
      if (p.caindo && p.p.y < -0.9) { p.saindo = true; S.lento = 0; S.portaAte = S.tempo + 2.2; S.evento?.('saiu', p); }
    }
    // pelúcia com pelúcia
    for (let i = 0; i < pels.length; i++) for (let j = i + 1; j < pels.length; j++) {
      const a = pels[i], b = pels[j];
      if (a.saindo || b.saindo || a.caindo || b.caindo) continue;
      if (a.dorme && b.dorme) continue;   // dois quietinhos não se empurram (era isso que fazia tremer)
      const d = b.p.clone().sub(a.p), dist = d.length(), min = R_PEL * 1.75;
      if (dist < min - 0.004 && dist > 1e-5) {
        const n = d.divideScalar(dist), empurra = (min - dist) / 2;
        const aFixa = a === S.presa || a.dorme, bFixa = b === S.presa || b.dorme;
        if (!aFixa) a.p.addScaledVector(n, bFixa ? -empurra * 2 : -empurra);
        if (!bFixa) b.p.addScaledVector(n, aFixa ? empurra * 2 : empurra);
        // choque de pelúcia: absorve todo o empurrão (não quica) e tem atrito, pra assentar de vez
        const vr = b.v.clone().sub(a.v).dot(n);
        if (vr < 0) {
          if (aFixa && !bFixa) b.v.addScaledVector(n, -vr);
          else if (bFixa && !aFixa) a.v.addScaledVector(n, vr);
          else { a.v.addScaledVector(n, vr * 0.5); b.v.addScaledVector(n, -vr * 0.5); }
        }
        if (!aFixa) a.v.multiplyScalar(0.9);
        if (!bFixa) b.v.multiplyScalar(0.9);
      }
    }
    // parede e chão valem por último: nenhum empurrão entre pelúcias joga alguém pra fora do vidro
    // ou pra dentro do chão (era esse sobe e desce que fazia tremer)
    const lim = CAIXA.meia - 0.3, chao = R_PEL + 0.1;
    for (const p of pels) {
      if (p.saindo || p.caindo || p === S.presa) continue;
      p.p.x = THREE.MathUtils.clamp(p.p.x, -lim, lim);
      p.p.z = THREE.MathUtils.clamp(p.p.z, -lim, lim);
      if (p.p.y < chao) { p.p.y = chao; if (p.v.y < 0) p.v.y = 0; }
    }
    // quem parou de mexer dorme: fica parado até a garra ou um vizinho mexer nele
    for (const p of pels) {
      if (p.dorme || p.saindo || p.caindo || p === S.presa) continue;
      // A cada 20 passos, mede quanto andou de verdade. Numa pilha, quem está acordado fica num
      // vai e vem de 1 a 2 mm que nunca zera; se em 20 passos andou menos de 4 mm, é só isso: dorme.
      if (!p.ancora) { p.ancora = p.p.clone(); p.quieto = 0; }
      if (++p.quieto >= 20) {
        if (p.p.distanceToSquared(p.ancora) < 0.004 * 0.004) { p.dorme = true; p.v.set(0, 0, 0); }
        p.ancora.copy(p.p); p.quieto = 0;
      }
    }
  }
  function acordar(x, z, raio) {
    for (const p of pels) if (!p.saindo && Math.hypot(p.p.x - x, p.p.z - z) < raio) { p.dorme = false; p.quieto = 0; p.ancora = null; }
  }
  function sincronizar(dt = 0) {
    for (const p of pels) {
      p.obj.position.copy(p.p); p.obj.visible = !p.saindo;
      if (!p.rot0) continue;
      // amassadinho de pelúcia: achata e volta, como mola
      if (p.amassa > 0) {
        const e = p.amassa * Math.cos((1 - p.amassa) * 14);
        p.obj.scale.set(1 + 0.12 * e, 1 - 0.15 * e, 1 + 0.12 * e);
        p.amassa = Math.max(0, p.amassa - dt * 2.4); if (!p.amassa) p.obj.scale.setScalar(1);
      }
      // vizinho tremendo quando a garra encosta perto
      let rx = 0, rz = 0;
      if (p.treme > 0) { rz = Math.sin(S.tempo * 38) * 0.09 * p.treme; rx = Math.cos(S.tempo * 31) * 0.05 * p.treme; p.treme = Math.max(0, p.treme - dt * 2.2); }
      if (p === S.presa) rz += (p.balanco || 0) * 4;
      p.obj.rotation.set(p.rot0.x + rx, p.rot0.y, p.rot0.z + rz);
    }
  }

  // ----- garra: posição e dedos -----
  function poseGarra() {
    garra.G.position.set(S.gx, CAIXA.alto - 0.08, S.gz);
    const desce = CAIXA.alto - 0.08 - S.gy;
    garra.cabeca.position.y = -desce - 0.12;
    garra.cabo.scale.y = desce + 0.12; garra.cabo.position.y = -(desce + 0.12) / 2;
    const ang = 0.12 - S.abertura * 0.72;   // negativo abre os dedos pra fora
    for (const d of garra.dedos) d.rotation.x = ang;
  }
  function pelucaEmbaixo() {
    let melhor = null, md = 0.25;
    for (const p of pels) {
      if (p.saindo || p.caindo) continue;
      const d = Math.hypot(p.p.x - S.gx, p.p.z - S.gz);
      if (d < md) { md = d; melhor = p; }
    }
    return { pel: melhor, dist: md };
  }
  function alturaDoMonte() {
    let h = 0.05;
    for (const p of pels) {
      if (p.saindo || p.caindo) continue;
      const d = Math.hypot(p.p.x - S.gx, p.p.z - S.gz);
      if (d < R_PEL * 1.1) h = Math.max(h, p.p.y + R_PEL * Math.sqrt(Math.max(0, 1 - (d / (R_PEL * 1.1)) ** 2)));
    }
    return h;
  }

  // ----- máquina de estados da jogada -----
  function atualizarGarra(dt) {
    const vel = 0.9;
    switch (S.fase) {
      case 'parada': {
        S.ocioso += dt;
        if (S.ocioso > OCIOSO) {   // ninguém mexe faz tempo: a garra dança pra chamar
          const t = S.ocioso - OCIOSO;
          S.gx += (CASA.x - 0.32 + Math.cos(t * 1.1) * 0.32 - S.gx) * Math.min(1, dt * 2);
          S.gz += (CASA.z + 0.2 + Math.sin(t * 2.2) * 0.2 - S.gz) * Math.min(1, dt * 2);
          S.alvoAbertura = Math.sin(t * 3) > 0.2 ? 0.75 : 0.12;
        } else {
          S.gx += (CASA.x - S.gx) * Math.min(1, dt * 1.5); S.gz += (CASA.z - S.gz) * Math.min(1, dt * 1.5);
          S.alvoAbertura = 0.12;
        }
        break;
      }
      case 'mirando': {
        // joystick relativo à câmera: "pra direita" é a direita da tela
        const c = Math.cos(S.angulo), s = Math.sin(S.angulo);
        const dx = S.mexer.x * c + S.mexer.z * s, dz = -S.mexer.x * s + S.mexer.z * c;
        S.gx = THREE.MathUtils.clamp(S.gx + dx * vel * dt, -limite, limite);
        S.gz = THREE.MathUtils.clamp(S.gz + dz * vel * dt, -limite, limite);
        break;
      }
      case 'descendo': {
        if (S.alvo && !S.alvo.saindo) {   // ajudinha na mira: escorrega de leve até o bichinho mais perto
          const k = Math.min(1, dt * 3);
          S.gx += (S.alvo.p.x - S.gx) * k; S.gz += (S.alvo.p.z - S.gz) * k;
        }
        const chao = alturaDoMonte() + 0.12;
        S.gy -= 1.1 * dt;
        if (S.gy <= chao) {
          S.gy = chao; S.fase = 'fechando'; S.t = 0;
          // se tem bichinho embaixo, os dedos param quando encostam nele (ficam abraçando) em vez de fechar no vazio
          const { pel, dist } = pelucaEmbaixo();
          S.aperto = pel && dist < 0.2 ? (S.forte ? APERTO.forte : APERTO.fraco) : 0;
          for (const p of pels) if (!p.saindo && !p.caindo && Math.hypot(p.p.x - S.gx, p.p.z - S.gz) < 0.7) p.treme = 1;
          S.evento?.('encostou', { x: S.gx, z: S.gz });
        }
        break;
      }
      case 'fechando': {
        S.t += dt; S.alvoAbertura = S.aperto ?? 0;
        if (S.t > 0.7) {
          S.alvo = null;
          const { pel, dist } = pelucaEmbaixo();
          const pegou = pel && dist < 0.2 && Math.abs(pel.p.y - (S.gy - 0.12)) < 0.3;
          if (pegou) {
            S.presa = pel; pel.v.set(0, 0, 0); pel.dorme = false;
            acordar(pel.p.x, pel.p.z, 0.75);   // quem estava apoiado nele pode escorregar
            // o bichinho sobe encaixado entre os dedos: centralizado e com a cabeça na altura das pontas
            S.ofs = pel.p.clone().sub(new THREE.Vector3(S.gx, S.gy, S.gz));
            pel.amassa = 1;
            // garra fraca: escorrega no meio da subida ou lá em cima balançando
            S.escorregaEm = S.forte ? Infinity : (Math.random() < 0.55 ? topoY - 0.45 - Math.random() * 0.5 : topoY - 0.02);
          }
          if (!pegou) S.alvoAbertura = 0;
          S.fase = 'subindo';
          S.evento?.('fechou', { pegou: !!pegou });
        }
        break;
      }
      case 'subindo': {
        S.gy += 0.8 * dt;
        if (S.presa && S.gy >= S.escorregaEm) soltarPresa(true);
        if (S.gy >= topoY) {
          S.gy = topoY;
          if (S.presa) { S.fase = 'levando'; S.t = 0; }
          else { S.fase = 'voltando'; S.t = 0; }
        }
        break;
      }
      case 'levando': {   // vai até a saída
        S.t += dt;
        const ax = CHUTE.x, az = CHUTE.z, d = Math.hypot(ax - S.gx, az - S.gz);
        if (!S.forte && S.t > 0.25 && S.presa && Math.random() < dt * 1.6) { soltarPresa(true); break; }
        if (d < 0.02) { S.fase = 'soltando'; S.t = 0; break; }
        const k = Math.min(1, 0.7 * dt / d); S.gx += (ax - S.gx) * k; S.gz += (az - S.gz) * k;
        break;
      }
      case 'soltando': {
        S.t += dt; S.alvoAbertura = 1;
        if (S.presa && S.t > 0.15) { const p = S.presa; soltarPresa(false); p.caindo = true; p.dorme = false; p.v.set(0, -0.5, 0); S.lento = 0.75; S.evento?.('soltou', p); }
        if (S.t > 0.8) { S.fase = 'voltando'; S.t = 0; }
        break;
      }
      case 'voltando': {
        S.alvoAbertura = 0.12;
        const ax = CASA.x, az = CASA.z, d = Math.hypot(ax - S.gx, az - S.gz);
        if (d < 0.02) { S.fase = 'parada'; const f = S.aoFim; S.aoFim = null; f?.(); break; }
        const k = Math.min(1, 0.9 * dt / d); S.gx += (ax - S.gx) * k; S.gz += (az - S.gz) * k;
        break;
      }
    }
    S.abertura += (S.alvoAbertura - S.abertura) * Math.min(1, dt * 7);
    if (S.presa) {
      const p = S.presa; const bal = Math.sin(performance.now() / 120) * (S.forte ? 0.01 : 0.03);
      const k = Math.min(1, dt * 5);
      S.ofs.x += (0 - S.ofs.x) * k; S.ofs.z += (0 - S.ofs.z) * k; S.ofs.y += (PENDURADO - S.ofs.y) * k;
      p.p.set(S.gx + S.ofs.x + bal, S.gy + S.ofs.y, S.gz + S.ofs.z);
      p.balanco = bal;
    }
  }
  function soltarPresa(escorregou) {
    const p = S.presa; if (!p) return;
    S.presa = null; p.dorme = false; p.quieto = 0; p.ancora = null; p.balanco = 0; p.v.set((Math.random() - 0.5) * 0.6, -0.2, (Math.random() - 0.5) * 0.6);
    if (escorregou) { S.alvoAbertura = 0.05; S.tremor = 1; }   // escapou: os dedos fecham no vazio e a máquina dá um tranco
    if (escorregou) S.evento?.('escorregou', p);
  }

  // ----- câmera e giro com o dedo -----
  let arrasto = null;
  canvas.addEventListener('pointerdown', e => { if (opcoes.semGiro) return; arrasto = { x: e.clientX, a: S.alvoAngulo, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    S.alvoAngulo = arrasto.a - (e.clientX - arrasto.x) / canvas.clientWidth * Math.PI * 1.6;
  });
  const fimArrasto = () => { arrasto = null; };
  canvas.addEventListener('pointerup', fimArrasto); canvas.addEventListener('pointercancel', fimArrasto);
  canvas.style.touchAction = 'pan-y';

  function posicionarCamera() {
    const dist = 10 / S.zoom, alvoY = 1.25;
    camera.position.set(Math.sin(S.angulo) * dist, alvoY + 1.6, Math.cos(S.angulo) * dist);
    camera.lookAt(0, alvoY, 0);
    if (S.tremor > 0) {   // tranco: a câmera treme um pouco e para
      const k = S.tremor * S.tremor * 0.07;
      camera.position.x += (Math.random() - 0.5) * k; camera.position.y += (Math.random() - 0.5) * k;
      S.tremor = Math.max(0, S.tremor - 0.05);
    }
    LUZ.value.set(-0.45, 0.55, 0.7).normalize().applyQuaternion(camera.quaternion);
  }
  function tamanho() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    // cabe a máquina inteira: o que apertar mais (altura ou largura) manda
    const d = 10, alturaV = 2 * Math.atan(3.05 / d), larguraV = 2 * Math.atan(1.85 / d / (w / h));
    camera.fov = THREE.MathUtils.radToDeg(Math.max(alturaV, larguraV));
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(tamanho).observe(canvas); tamanho();

  let ultimo = performance.now(), rodando = true, quadro = 0;
  function animar(agora) {
    if (!rodando) return;
    const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    passo(dt, agora);
    requestAnimationFrame(animar);
  }
  function passo(dt, agora = performance.now(), semDesenho = false) {
    S.angulo += (S.alvoAngulo - S.angulo) * Math.min(1, dt * 10);
    S.tempo += dt;
    // câmera lenta: só a jogada fica devagar; câmera e luzes seguem no tempo normal
    const jdt = S.lento > 0 ? dt * 0.3 : dt;
    if (S.lento > 0) S.lento = Math.max(0, S.lento - dt);
    const faseAntes = S.fase;
    atualizarGarra(jdt);
    for (let i = 0; i < 2; i++) passoFisica(jdt / 2);
    if (S.fase !== faseAntes) S.evento?.('fase', { de: faseAntes, para: S.fase });
    sincronizar(jdt);
    poseGarra();
    // lâmpadas: festa quando alguém ganha, corrida quando a máquina chama, piscadinha calma no resto
    if (S.festa > 0) S.festa = Math.max(0, S.festa - dt);
    const chamando = S.fase === 'parada' && S.ocioso > OCIOSO;
    const n = maq.lampadas.length;
    if (S.festa > 0) { quadro = Math.floor(S.tempo / 0.07); maq.lampadas.forEach((l, i) => l.material.color.setHex([0xffffff, 0xffb11f, 0xf8135b][(i + quadro) % 3])); }
    else if (chamando) { quadro = Math.floor(S.tempo / 0.12); maq.lampadas.forEach((l, i) => l.material.color.setHex((i - quadro) % 4 === 0 || (i - quadro + n) % 4 === 0 ? 0xffb11f : 0xfff6e6)); }
    else { quadro = Math.floor(S.tempo / 0.8); maq.lampadas.forEach((l, i) => l.material.color.setHex((i + quadro) % 2 ? 0xffe9b8 : 0xfff6e6)); }
    // portinha
    const alvoPorta = S.tempo < S.portaAte ? 1 : 0;
    S.porta += (alvoPorta - S.porta) * Math.min(1, dt * (alvoPorta ? 9 : 4));
    maq.porta.rotation.x = -S.porta * 1.15;
    for (const p of pels) if (p.obj.userData.brilho) p.obj.userData.brilho.scale.setScalar(0.6 + 0.5 * Math.abs(Math.sin(agora / 300)));
    maq.alavanca.rotation.z = -S.mexer.x * 0.35; maq.alavanca.rotation.x = S.mexer.z * 0.35;
    posicionarCamera();
    if (!semDesenho) renderer.render(cena, camera);
  }
  requestAnimationFrame(animar);
  poseGarra();

  return {
    THREE, S, encher,
    pausar() { rodando = false; }, continuar() { if (!rodando) { rodando = true; ultimo = performance.now(); requestAnimationFrame(animar); } },
    passo, render: () => renderer.render(cena, camera),
    set angulo(a) { S.alvoAngulo = S.angulo = a; },
    aoEvento(f) { S.evento = f; },
    mirar() { if (S.fase === 'parada') { S.fase = 'mirando'; S.ocioso = 0; S.alvoAbertura = 0.12; } },
    acordarMaquina() { S.ocioso = 0; },   // alguém mexeu: para de chamar e volta a contar
    festejar(seg = 4) { S.festa = seg; },
    tremer(f = 1) { S.tremor = Math.max(S.tremor, f); },
    get chamando() { return S.fase === 'parada' && S.ocioso > OCIOSO; },
    portaNaTela() { return this.tela(-0.5, -0.82, CAIXA.meia + 0.17); },
    fendaNaTela() { return this.tela(0.42, -0.88, CAIXA.meia + 0.16); },
    mexer(x, z) { S.mexer.x = x; S.mexer.z = z; },
    // forte vem do servidor; aoFim avisa quando a garra volta pro lugar
    pegar(forte, aoFim, ajuda = 0.3) {
      if (S.fase !== 'mirando') return false;
      S.forte = forte; S.aoFim = aoFim; S.mexer.x = S.mexer.z = 0; S.fase = 'descendo'; S.alvoAbertura = 1;
      // garra forte ajuda na mira; a fraca quase não
      const raio = forte ? ajuda : 0.12;
      S.alvo = null; let md = raio;
      for (const p of pels) {
        if (p.saindo || p.caindo) continue;
        const d = Math.hypot(p.p.x - S.gx, p.p.z - S.gz);
        if (d < md) { md = d; S.alvo = p; }
      }
      return true;
    },
    remover(tipo) {   // alguém pegou lá fora: some uma desse tipo (a que está mais no alto)
      const cand = pels.filter(p => p.tipo === tipo && !p.saindo && p !== S.presa).sort((a, b) => b.p.y - a.p.y)[0];
      if (cand) { cand.saindo = true; cand.obj.visible = false; acordar(cand.p.x, cand.p.z, 0.75); }
    },
    // posição na tela (px, relativo ao canvas) de um ponto da cena
    tela(x, y, z) { const v = new THREE.Vector3(x, y, z).project(camera); return { x: (v.x + 1) / 2 * canvas.clientWidth, y: (1 - v.y) / 2 * canvas.clientHeight }; },
    contagem() { const c = {}; for (const p of pels) if (!p.saindo) c[p.tipo] = (c[p.tipo] || 0) + 1; return c; },
    fotoPelucia, pels,
  };
}

// miniatura de uma pelúcia (pra cartela), renderizada uma vez e guardada como imagem
const fotos = new Map();
let rFoto = null;
export function fotoPelucia(tipo, tam = 160) {
  const chave = tipo + tam; if (fotos.has(chave)) return fotos.get(chave);
  if (!rFoto) { const c = document.createElement('canvas'); rFoto = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); rFoto.outputColorSpace = THREE.SRGBColorSpace; }
  rFoto.setSize(tam, tam, false); rFoto.setPixelRatio(1);
  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight(0xfff6e6, 0x8a7ac0, 1.8));
  const sol = new THREE.DirectionalLight(0xffffff, 1.6); sol.position.set(2, 3, 4); cena.add(sol);
  const obj = TIPOS[tipo].fazer(); obj.rotation.y = -0.3; cena.add(obj);
  const natal = tipo.endsWith('_natal');   // o gorro deixa o bichinho mais alto: afasta um pouco a câmera
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 10); cam.position.set(0, natal ? 0.15 : 0.12, natal ? 2.2 : 1.95); cam.lookAt(0, natal ? 0.07 : 0.03, 0);
  LUZ.value.set(-0.45, 0.55, 0.7).normalize();
  rFoto.setClearColor(0x000000, 0); rFoto.render(cena, cam);
  const url = rFoto.domElement.toDataURL('image/png'); fotos.set(chave, url); return url;
}
