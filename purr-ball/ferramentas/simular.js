// Mede a dificuldade com jogadores de mentira: node purr-ball/ferramentas/simular.js [partidas]
// Eles enxergam a tela como uma pessoa: só miram no que o tiro alcança, demoram para decidir e erram a mira.
const M = require("../motor.js"), PASSO = 1 / 60;
function semente(n) { let s = n * 7919 + 13; return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const JOGADORES = { // espera: segundos entre tiros. treme: erro da mira (não há linha de mira na tela). distrai: vezes em que não vê a melhor jogada. troca: usa a caixinha
  iniciante: { espera: 1.9, treme: .11, distrai: .38, troca: 0 },
  medio: { espera: 1.25, treme: .065, distrai: .18, troca: .5 },
  bom: { espera: .85, treme: .035, distrai: .06, troca: .9 },
  craque: { espera: .55, treme: .015, distrai: 0, troca: 1 },
};
const TODOS = M.MAPAS.map((m) => Array.from({ length: 60 }, (_, i) => { const a = i / 60 * Math.PI * 2; return [m.GATA.x + Math.cos(a) * 420, 430 + Math.sin(a) * 420]; })), alvos = (j) => TODOS[M.MAPAS.indexOf(j.mapa)];
function valor(j, i, k) { // quanto vale encostar um gato k na posição i
  const f = j.fila, b = f[i]; if (b.t === "rato") return -60; if (b.t === "relogio") return -200;
  let e = i, d = i; const ig = (x) => x && x.t === "gato" && !x.some && x.k === k;
  if (!ig(b)) { if (ig(f[i - 1])) { e = d = i - 1; } else if (ig(f[i + 1])) { e = d = i + 1; } else return (b.preso ? 6 : 0) - 10 + (i > f.length / 2 ? 3 : 0); }
  while (ig(f[e - 1])) e--; while (ig(f[d + 1])) d++; let n = 0; for (let x = e; x <= d; x++) if (!f[x].preso || x === i) n++; else if (x > i) break; else n = 0;
  let v = n >= 2 ? 100 + n * 30 : 20; if (n >= 2) { if (f[e - 1] && f[e - 1].t === "rato" || f[d + 1] && f[d + 1].t === "rato") v += 60; if (f[e - 1] && f[d + 1] && f[e - 1].k === f[d + 1].k) v += 40; v += 30 * (1 - i / f.length); } return v;
}
function escolher(j, k, tipo) {
  let m = null; for (const p of alvos(j)) { const o = j.mirar(p[0], p[1]); if (o.alvo < 0) continue; const v = tipo === "gato" ? valor(j, o.alvo, k) : 50; if (!m || v > m.v) m = { v, p }; } return m;
}
function partida(tipo, n, op = {}) {
  const J = JOGADORES[tipo], r = semente(n), s = semente(n + 5e5), j = M.criar({ sorte: r, ...op }); let t = 0; const fases = [];
  while (!j.fim && j.tempo < 3000) {
    j.passo(PASSO); for (const e of j.eventos.splice(0)) if (e.tipo === "limpou") fases.push({ ...e, pontos: j.pontos });
    t += PASSO; if (j.estado !== "jogo" || t < J.espera * (.7 + s() * .6) || !j.agora || !j.fila.length || j.fila[0].s < 300) continue; t = 0;
    let m = escolher(j, j.agora.k, j.agora.t); if (j.proximo && s() < J.troca && (!m || m.v < 100)) { const o = escolher(j, j.proximo.k, j.proximo.t); if (o && (!m || o.v > m.v + 30)) { j.trocar(); m = o; } }
    if (!m) continue; if (s() < J.distrai) m = { p: alvos(j)[Math.floor(s() * 60)] };
    const o = j.mirar(m.p[0], m.p[1]), a = o.ang + (s() - .5) * 2 * J.treme; j.atirar(o.x + Math.cos(a) * 400, o.y + Math.sin(a) * 400);
  }
  return { j, fases };
}
module.exports = { semente, partida, JOGADORES };
if (require.main === module) {
  const N = +process.argv[2] || 60, q = (l, p) => l[Math.min(l.length - 1, Math.floor(l.length * p))];
  for (const t of Object.keys(JOGADORES)) {
    const l = []; for (let i = 1; i <= N; i++) l.push(partida(t, i)); const o = (f) => l.map(f).sort((a, b) => a - b), p = o((x) => x.j.pontos), f = o((x) => x.j.fase), d = o((x) => x.j.tempo);
    console.log(`${t.padEnd(10)} pontos ${q(p, .1)} / ${q(p, .5)} / ${q(p, .9)} (máx ${p[N - 1]})  fase ${q(f, .1)} / ${q(f, .5)} / ${q(f, .9)}  minutos ${(q(d, .1) / 60).toFixed(1)} / ${(q(d, .5) / 60).toFixed(1)} / ${(q(d, .9) / 60).toFixed(1)}  empates ${N - new Set(p).size}`);
  }
}
