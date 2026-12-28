// node tecladinho/ferramentas/testar-musicas.js  -> confere a escrita e a montagem das músicas
const { MUSICAS, notas, montar } = require("../musicas.js"); let ruim = 0; const erro = (m, t) => { ruim++; console.log("ERRO", m.t, "|", t); };
if (new Set(MUSICAS.map((m) => m.t)).size !== MUSICAS.length) erro({ t: "lista" }, "título repetido");
for (const m of MUSICAS) {
  const n = notas(m), tam = m.compasso || m.bar * m.pulso, x = montar(m), al = x.pecas.flatMap((p) => p.notas.map((q) => q[1]));
  n.barras.forEach(([a, b], i) => { const d = b - a; if (Math.abs(d - tam) > 1e-6) erro(m, `compasso ${i + 1} tem ${d}, devia ter ${tam}`); });
  if (n.lista.length * (m.r || 1) !== al.length) erro(m, `entraram ${n.lista.length} notas e saíram ${al.length}`);
  if (Math.min(...al) < 52 || Math.max(...al) > 91) erro(m, `altura fora do piano: ${Math.min(...al)} a ${Math.max(...al)}`);
  x.pecas.forEach((p, i) => { const s = x.pecas[i + 1]; if (s && s.s < p.s + p.d) erro(m, `peças em cima uma da outra na batida ${p.s}`); if (p.notas[0][0] !== 0) erro(m, "peça sem nota no toque"); });
  if (!x.acordes[0]) erro(m, "sem acorde");
  console.log(m.t.padEnd(30), String(x.pecas.length).padStart(3), "peças", String(x.batidas).padStart(3), "batidas", String(x.pecas.filter((p) => p.d > 1).length).padStart(3), "compridas ", Math.min(...al) + "-" + Math.max(...al));
}
console.log(MUSICAS.length, "músicas,", ruim, "erros"); process.exit(ruim ? 1 : 0);
