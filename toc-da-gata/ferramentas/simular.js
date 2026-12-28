// Joga sozinho para medir a dificuldade: node toc-da-gata/ferramentas/simular.js [partidas]
const M = require("../motor.js"), N = +process.argv[2] || 40;
const semente = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ANG = Array.from({ length: 120 }, (_, i) => i * Math.PI / 60);
const JOGADORES = { bom: { calma: .55, erro: .03, olha: 1 }, medio: { calma: 1.1, erro: .1, olha: .6 }, distraido: { calma: 1.8, erro: .25, olha: .3 } };
const corrida = (l, i) => { let a = i, b = i; while (a > 0 && l[a - 1] === l[i]) a--; while (b < l.length - 1 && l[b + 1] === l[i]) b++; return b - a + 1; };
function pensar(j, p, sorte) {
  const ks = j.fila.map((b) => b.some ? "-" : b.k), g = j.gata, l = ANG.filter(() => sorte() < p.olha); if (!l.length) return null;
  if (sorte() < p.erro) return l[0];
  let melhor = null, nota = -1;
  if (g.estado === "segura") {
    for (const a of l) { const o = j.ondeEntra(a); if (!o) continue; const q = ks.slice(); q.splice(o.i, 0, g.cor); const n = corrida(q, o.i) + sorte() * .1 + (q.length - o.i) / 1e4; if (n > nota) { nota = n; melhor = a; } }
  } else {
    const alcanca = new Set(ANG.map((a) => j.quemPega(a)));
    for (const a of l) {
      const i = j.quemPega(a); if (i < 0) continue; const q = ks.slice(), k = q[i]; q.splice(i, 1); let n = 0;
      if (i > 0 && q[i] === q[i - 1] && corrida(q, i) >= 3) n = 10; // some só de pegar
      else for (const m of alcanca) if (m >= 0 && m !== i && ks[m] === k && corrida(ks, m) >= 2 && Math.abs(m - i) > 1) { n = 5; break; }
      n += sorte() * .5; if (n > nota) { nota = n; melhor = a; }
    }
  }
  return melhor;
}
function partida(p, s, ajuste) {
  const sorte = semente(s), j = M.criar({ sorte, ajuste }); let q = 2.5;
  while (!j.fim && j.tempo < 1200) { j.passo(1 / 60); q -= 1 / 60; if (q <= 0 && (j.gata.estado === "vazia" && !j.voo || j.gata.estado === "segura")) { const a = pensar(j, p, sorte); if (a !== null) j.tocar(a); q = p.calma * (.7 + sorte() * .6); } j.eventos.length = 0; }
  return j;
}
module.exports = { partida, JOGADORES, semente };
if (require.main === module) for (const nome in JOGADORES) {
  const l = Array.from({ length: N }, (_, i) => partida(JOGADORES[nome], i + 1)), med = (f) => { const v = l.map(f).sort((a, b) => a - b); return [v[N * .1 | 0], v[N / 2 | 0], v[N * .9 | 0]].map(Math.round).join(" / "); };
  console.log(nome.padEnd(10), "segundos", med((j) => j.tempo), "| pontos", med((j) => j.pontos), "| maior sequência", med((j) => j.maiorCadeia));
}
