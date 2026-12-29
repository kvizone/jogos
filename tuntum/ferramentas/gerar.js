// Sorteia as fases do Tuntum e grava tuntum/fases.js.   Uso: node tuntum/ferramentas/gerar.js [quantas por música e nível]
// Cada fase é conferida de dois jeitos:
//   1. um robô joga a fase inteira, com o motor de verdade. Se ele não chega ao fim, a fase vai fora
//   2. a chance de uma pessoa com bom ritmo terminar em uma tentativa precisa cair na faixa do nível
const fs = require("fs"), path = require("path"), M = require("../motor.js");
const QUANTAS = +process.argv[2] || 8;
// faixa de chance por nível, do 1 (mais leve) ao 7
const FAIXA = [0, [.42, .66], [.33, .52], [.25, .42], [.18, .33], [.13, .25], [.08, .18], [.04, .12]];
const ERRO_MS = 70; // quanto a pessoa simulada erra o tempo do toque (desvio padrão)

const erf = (x) => { const t = 1 / (1 + .3275911 * x), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return y; };
const gauss = (r) => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(6.2832 * r());

// meio do túnel um pouco à frente; fora dele, sobe até o meio da tela
const meio = (f, x) => { const k = f.tunel.get(Math.round(x)); return k ? (k.lo + k.hi) / 2 : 3; };
function pilotar(f, E, erro, adiante) { return E.y + E.vy * 1.1 + erro < meio(f, E.X + adiante); }

function robo(f) {
  let i = 0; const E = M.partida(f);
  for (let x = 0; E.estado === "jogo" && x < f.fim + 1; x += .02) {
    E.ir(x);
    if (E.voo) { pilotar(f, E, 0, 1.2) ? E.segura = true : E.soltar(); continue; }
    if (i < f.toques.length && E.X >= f.toques[i].c - .02) { E.tocar(); E.soltar(); i++; }
  }
  return E.estado === "fim";
}
// chance de passar pelo voo: a pessoa olha, demora um pouco para reagir e erra a altura
function chanceVoo(f, t, r, vezes = 160) {
  let ok = 0; const col = 30 / f.bpm;
  for (let v = 0; v < vezes; v++) {
    const E = M.partida(f); E.X = t.c; E.y = 1; E.tocar(); let prox = 0, erro = 0, plano = [];
    while (E.estado === "jogo" && E.voo) {
      if (E.X >= prox) { prox = E.X + .12 / col; erro = gauss(r) * .4; plano.push([E.X + .16 / col, pilotar(f, E, erro, 1.5)]); }
      while (plano.length && plano[0][0] <= E.X) E.segura = plano.shift()[1];
      E.ir(E.X + .05);
    }
    if (E.estado === "jogo") ok++;
  }
  return ok / vezes;
}
function chance(f, r) {
  const janela = (.5 + M.FOLGA) * 30000 / f.bpm, um = erf(janela / ERRO_MS / Math.SQRT2);
  let p = Math.pow(um, f.toques.length); for (const t of f.toques) if (t.tipo === "voa") { const v = chanceVoo(f, t, r); if (v < .4) return 0; p *= v; } return p; // voo impossível de decorar não entra
}
module.exports = { robo, chance, chanceVoo };
if (require.main !== module) return;

const fases = {}, r = M.sorte(18); let fora = 0;
for (let nivel = 1; nivel <= 7; nivel++) {
  const [a, b] = FAIXA[nivel], l = []; fases[nivel] = {};
  M.NOMES.forEach((ritmo, q) => {
    const boas = []; for (let s = nivel * 1e5 + q * 1e4; boas.length < QUANTAS; s++) {
      if (s % 1e4 > 3000) throw new Error(ritmo + " nível " + nivel + ": não achei fases na faixa");
      const f = M.montar(s, nivel, ritmo); if (!robo(f)) { fora++; continue; } const p = chance(f, r); if (p < a || p > b) { fora++; continue; }
      boas.push(s); l.push([p, f.toques.length, f.bpm, f.fim * 30 / f.bpm]);
    }
    fases[nivel][ritmo] = boas;
  });
  const m = (i) => l.reduce((x, y) => x + y[i], 0) / l.length; console.log("nível", nivel, "| termina", Math.round(m(0) * 100) + "% das tentativas |", Math.round(m(1)), "toques |", Math.round(m(2)), "bpm |", Math.round(m(3)), "segundos");
}
fs.writeFileSync(path.join(__dirname, "../fases.js"), "// Gerado por ferramentas/gerar.js: sementes por nível e por música. Não edite à mão.\nwindow.TUNTUM_FASES = " + JSON.stringify(fases) + ";\n");
console.log("Fora:", fora);
