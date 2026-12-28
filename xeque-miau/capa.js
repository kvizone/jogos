/* Cena da capa: a gata de coroa atrás do tabuleiro, cutucando o rei branco, com as peças reagindo.
   A mesma cena serve para a tela inicial (animada) e para o card do site (parada). */
(function () {
  "use strict";
  const PRETO = "#171614", CREME = "#fff6e6", AMARELO = "#ffb11f", AZUL = "#0134a7", IMG = {};
  let base = "img/"; const pronto = {};
  function carregar(dir) { base = dir || base; return Promise.all(["wk", "wr", "wp", "bq", "bp"].map((n) => pronto[n] || (pronto[n] = new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = base + "capa-" + n + ".webp"; IMG[n] = i; })))); }
  let sem = 3; const sort = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }; const TREM = Array.from({ length: 400 }, () => sort() * 2 - 1);
  function linha(c, x0, y0, x1, y1, amp, s) { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14)); for (let i = 0; i <= n; i++) { const t = i / n, r = TREM[(s * 37 + i) % 400] * amp, L = Math.hypot(x1 - x0, y1 - y0) || 1; c.lineTo(x0 + (x1 - x0) * t - (y1 - y0) / L * r, y0 + (y1 - y0) * t + (x1 - x0) / L * r); } }
  function estrela(c, x, y, r) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * 0.3 : r; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } c.closePath(); c.fillStyle = CREME; c.fill(); }

  /* o: {W, H, u (escala do traço), cx, mesa, k, lado (borda de baixo do tabuleiro), topo, pecas: [{n, x, y, t, r, z, medo}], estrelas, raios: [x, y]} */
  function desenhar(c, gata, o, t) {
    const { W, H, u, cx, mesa, k } = o;
    c.fillStyle = "#ff472f"; c.fillRect(0, 0, W, H); const [rx, ry] = o.raios, R = Math.hypot(W, H); c.fillStyle = "#ff6248";
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + t * 0.06, b = a + Math.PI / 14; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + Math.cos(a) * R, ry + Math.sin(a) * R); c.lineTo(rx + Math.cos(b) * R, ry + Math.sin(b) * R); c.closePath(); c.fill(); }
    o.estrelas.forEach(([x, y, r], i) => estrela(c, x, y, r * (0.82 + 0.18 * Math.sin(t * 2.2 + i * 1.9))));
    const ox = cx - 180 * k, oy = mesa - 478 * k; c.save(); c.translate(ox, oy); c.scale(k, k); gata.desenhar(c, false); c.restore();
    // mesa
    c.beginPath(); c.moveTo(-20, H + 30); linha(c, -20, mesa, W + 20, mesa, 1.6 * u, 1); c.lineTo(W + 20, H + 30); c.closePath(); c.fillStyle = AZUL; c.fill(); c.lineWidth = 5.5 * u; c.strokeStyle = PRETO; c.lineJoin = "round"; c.stroke();
    // tabuleiro em perspectiva
    const y0 = mesa + o.recuo, hb = H + 6 * u - y0, a = o.topo / 2, b = o.lado / 2, prof = (v) => { const f = b / a; return y0 + hb * (v / (f - (f - 1) * v)); }, larg = (y) => a + (b - a) * (y - y0) / hb, P = (i, y) => cx0 + (i / 4 - 1) * larg(y), cx0 = o.centro === undefined ? W / 2 : o.centro, F = o.fileiras;
    const borda = () => { c.beginPath(); c.moveTo(cx0 - a, y0); linha(c, cx0 - a, y0, cx0 + a, y0, 1.1 * u, 3); linha(c, cx0 + a, y0, cx0 + b, y0 + hb, 1.1 * u, 5); linha(c, cx0 - b, y0 + hb, cx0 - a, y0, 1.1 * u, 7); c.closePath(); }; borda(); c.fillStyle = CREME; c.fill(); c.save(); c.clip(); c.fillStyle = AMARELO;
    for (let j = 0; j < F; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2) { const p = prof(j / F), q = prof((j + 1) / F); c.beginPath(); c.moveTo(P(i, p), p); c.lineTo(P(i + 1, p), p); c.lineTo(P(i + 1, q), q); c.lineTo(P(i, q), q); c.closePath(); c.fill(); }
    c.restore(); borda(); c.stroke();
    const peca = (p) => { // tremem de medo ou só respiram
      const im = IMG[p.n]; if (!im || !im.width) return; let dx = 0, r = p.r || 0, sy = 1 + Math.sin(t * 2.3 + p.x) * 0.012; if (p.medo) { dx = Math.sin(t * 34 + p.x) * 0.9 * u; } if (p.rei) { const q = window.Gata && gata.vivo ? Math.max(0, -10 - gata.vivo.ex) / 24 : 0; r -= q * 9; dx -= q * 3 * u; }
      c.save(); c.translate(p.x + dx, p.y); c.fillStyle = "rgba(23,22,20,.22)"; c.beginPath(); c.ellipse(p.t * 0.03, -p.t * 0.05, p.t * 0.33, p.t * 0.075, 0, 0, 7); c.fill(); c.translate(-p.t * 0.25 * Math.sign(r), -p.t * 0.1); c.rotate(r * Math.PI / 180); c.translate(p.t * 0.25 * Math.sign(r), p.t * 0.1); c.scale(1, sy); c.drawImage(im, -p.t / 2, -p.t * 0.955, p.t, p.t); c.restore();
    };
    o.pecas.filter((p) => !p.frente).forEach(peca); c.save(); c.translate(ox, oy); c.scale(k, k); gata.desenhar(c, true); c.restore(); o.pecas.filter((p) => p.frente).forEach(peca);
  }
  // tela inicial: H muda em celular baixinho, e tudo desce ou sobe junto
  const tela = (H) => { const d = H - 412; return { W: 352, H, u: 1, cx: 176, mesa: 330 + d, k: 0.395, recuo: 13, topo: 280, lado: 420, fileiras: 3, raios: [176, 235 + d], estrelas: [[30, 178 + d, 9], [322, 170 + d, 8], [328, 28, 9], [296, 214 + d, 5], [56, 232 + d, 5]],
    pecas: [{ n: "wr", x: 26, y: 356 + d, t: 82, medo: 1 }, { n: "bp", x: 327, y: 356 + d, t: 80 }, { n: "wk", x: 82, y: 380 + d, t: 104, r: -7, medo: 1, rei: 1 }, { n: "bq", x: 276, y: 386 + d, t: 104 }, { n: "wp", x: 33, y: 404 + d, t: 72, medo: 1, frente: 1 }] }; };
  const CARD = { W: 1504, H: 752, u: 2.3, cx: 752, mesa: 566, k: 1.0, recuo: 30, topo: 1080, lado: 1560, fileiras: 3, raios: [752, 330], estrelas: [[150, 120, 26], [430, 84, 17], [1096, 96, 20], [1370, 150, 26], [330, 236, 11], [1210, 250, 12]],
    pecas: [{ n: "wr", x: 196, y: 640, t: 262, medo: 1 }, { n: "bp", x: 1330, y: 636, t: 254 }, { n: "wk", x: 470, y: 684, t: 300, r: -8, medo: 1, rei: 1 }, { n: "bq", x: 1072, y: 690, t: 310 }, { n: "wp", x: 306, y: 736, t: 216, medo: 1, frente: 1 }, { n: "bp", x: 1236, y: 742, t: 212, frente: 1 }] };
  window.Capa = { carregar, desenhar, tela, CARD };
})();
