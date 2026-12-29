// node tecladinho/ferramentas/testar-musicas.js  -> confere as músicas
global.window = {}; require("../som.js"); const { TIMBRE, BATE } = window.TECLADINHO_SOM, { MUSICAS } = require("../musicas.js");
let ruim = 0; const erro = (m, t) => { ruim++; console.log("ERRO", m.titulo, "|", t); };
if (new Set(MUSICAS.map((m) => m.titulo)).size !== MUSICAS.length) erro({ titulo: "lista" }, "título repetido");
for (const [n, p] of Object.entries(BATE)) if (p.some((x) => x.length !== p[0].length || ![16, 24].includes(x.length))) erro({ titulo: n }, "bateria com casas a mais ou a menos");
for (const m of MUSICAS) {
  const al = m.notas.map((n) => n.m + m.tr), lo = Math.min(...al), hi = Math.max(...al);
  if (m.passos % m.comp || BATE[m.estilo][0].length !== m.comp * 2) erro(m, "compasso incompleto"); if (m.acordes.length !== m.passos / m.parte) erro(m, `${m.acordes.length} acordes para ${m.passos / m.parte} partes`);
  if (!TIMBRE[m.timbre] || !BATE[m.estilo]) erro(m, "timbre ou bateria não existe"); if (lo < 52 || hi > 91) erro(m, `altura ${lo} a ${hi}`);
  m.notas.forEach((n, i) => { const p = m.notas[i + 1]; if (!Number.isInteger(n.s) || !Number.isInteger(n.d)) erro(m, `nota fora do passo em ${n.s}`); if (p && p.s < n.s + n.d) erro(m, `notas juntas em ${n.s}`); });
  console.log(m.titulo.padEnd(36), m.estilo.padEnd(10), String(m.notas.length).padStart(4), "notas", String(m.passos).padStart(4), "passos", (m.notas.length / m.passos).toFixed(2), lo + "-" + hi, "vão", hi - lo);
}
console.log(MUSICAS.length, "músicas,", ruim, "erros"); process.exit(ruim ? 1 : 0);
