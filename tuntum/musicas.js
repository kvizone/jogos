// Tuntum: as oito músicas. Cada ritmo tem batida, acordes, melodia e som próprios.
// Tudo em 8 colunas (4 batidas). Acorde: [nota do baixo, "M" maior ou "m" menor], em números MIDI. "a" é a parte principal; "b" entra no meio da fase, para a música mudar de assunto.
// melodia: degraus da escala, um por toque. Na batida forte a nota encosta na mais próxima do acorde, então nunca desafina.
(function (raiz) {
  "use strict";
  const MAIOR = [0, 2, 4, 7, 9], MENOR = [0, 3, 5, 7, 10], NORDESTE = [0, 2, 4, 6, 7, 9, 10], DORICO = [0, 2, 3, 5, 7, 9, 10];
  const MUSICAS = {
    baiao: { nome: "Baião", tom: 69, escala: NORDESTE, a: [[33, "M"], [31, "M"], [38, "M"], [33, "M"]], b: [[40, "m"], [38, "M"], [31, "M"], [33, "M"]], melodia: [4, 4, 5, 6, 5, 4, 3, 2, 4, 2, 1, 0, 2, 3, 4, 7],
      bumbo: [0, 3], caixa: [6], baixo: [0, 3, 6], acorde: [2, 5], agudo: "triangulo", solo: "square", cama: "sawtooth", grave: "sawtooth" },
    funk: { nome: "Funk", tom: 64, escala: MENOR, a: [[28, "m"], [28, "m"], [36, "M"], [35, "m"]], b: [[33, "m"], [33, "m"], [28, "m"], [35, "m"]], melodia: [0, 0, 5, 0, 3, 0, 5, 4, 0, 0, 5, 7, 5, 4, 3, 1],
      bumbo: [0, 3, 6], caixa: [4, 7], baixo: [0, 3, 6], acorde: [2], agudo: "chimbal", solo: "sawtooth", cama: "square", grave: "square" },
    samba: { nome: "Samba", tom: 72, escala: MAIOR, a: [[36, "M"], [33, "m"], [38, "m"], [31, "M"]], b: [[41, "M"], [40, "m"], [38, "m"], [31, "M"]], melodia: [7, 6, 5, 7, 4, 3, 5, 2, 4, 6, 5, 3, 2, 4, 3, 5],
      bumbo: [2, 6], caixa: [0, 3, 5], baixo: [0, 2, 6], acorde: [1, 4, 7], agudo: "ganza", solo: "triangle", cama: "triangle", grave: "triangle" },
    xote: { nome: "Xote", tom: 67, escala: MAIOR, a: [[31, "M"], [38, "M"], [40, "m"], [36, "M"]], b: [[36, "M"], [31, "M"], [38, "M"], [31, "M"]], melodia: [2, 3, 4, 3, 2, 1, 0, 2, 5, 4, 3, 2, 3, 4, 6, 5],
      bumbo: [0, 4], caixa: [2, 6], baixo: [0, 3, 4], acorde: [2, 6, 7], agudo: "triangulo", solo: "square", cama: "triangle", grave: "triangle" },
    frevo: { nome: "Frevo", tom: 65, escala: MAIOR, a: [[29, "M"], [38, "m"], [31, "m"], [36, "M"]], b: [[34, "M"], [29, "M"], [36, "M"], [29, "M"]], melodia: [5, 6, 7, 8, 7, 6, 5, 3, 4, 5, 6, 4, 2, 3, 5, 9],
      bumbo: [0, 4], caixa: [1, 3, 5, 6, 7], baixo: [0, 2, 4, 6], acorde: [2, 6], agudo: "ganza", solo: "sawtooth", cama: "sawtooth", grave: "triangle" },
    maracatu: { nome: "Maracatu", tom: 62, escala: DORICO, a: [[38, "m"], [38, "m"], [36, "M"], [38, "m"]], b: [[31, "M"], [38, "m"], [31, "M"], [33, "m"]], melodia: [0, 2, 3, 4, 7, 6, 4, 3, 0, 4, 3, 2, 5, 4, 2, 1],
      bumbo: [0, 3, 5], caixa: [2, 4, 7], baixo: [0, 5], acorde: [0, 6], agudo: "agogo", solo: "triangle", cama: "square", grave: "sawtooth" },
    brega: { nome: "Brega", tom: 74, escala: MENOR, a: [[38, "m"], [34, "M"], [29, "M"], [36, "M"]], b: [[31, "m"], [38, "m"], [34, "M"], [33, "M"]], melodia: [5, 4, 3, 5, 3, 2, 1, 3, 2, 1, 0, 2, 4, 5, 7, 6],
      bumbo: [0, 2, 4, 6], caixa: [2, 6, 7], baixo: [1, 3, 5, 7], acorde: [0, 3, 6], agudo: "chimbal", solo: "square", cama: "sawtooth", grave: "square" },
    axe: { nome: "Axé", tom: 76, escala: MAIOR, a: [[40, "M"], [33, "M"], [35, "M"], [33, "M"]], b: [[37, "m"], [33, "M"], [40, "M"], [35, "M"]], melodia: [0, 2, 3, 5, 3, 5, 6, 5, 0, 2, 3, 2, 4, 3, 1, 2],
      bumbo: [0, 3, 4], caixa: [2, 6], baixo: [0, 3, 6, 7], acorde: [1, 3, 6], agudo: "agogo", solo: "triangle", cama: "sawtooth", grave: "sawtooth" },
  };
  const acorde = ([baixo, tipo]) => [0, tipo === "m" ? 3 : 4, 7].map((x) => 54 + ((baixo + x - 54) % 12 + 12) % 12).sort((a, b) => a - b);
  // a nota do toque número i. forte: na batida 1 ou 3, encosta no acorde
  function nota(M, i, ac, forte) {
    const d = M.melodia[i % 16], n = M.escala.length; let m = M.tom + M.escala[d % n] + 12 * Math.floor(d / n);
    if (forte) for (let q = 0; q < 7; q++) { const v = [m - q, m + q].find((x) => ac.some((y) => (x - y) % 12 === 0)); if (v !== undefined) { m = v; break; } }
    return m;
  }
  const M = { MUSICAS, acorde, nota };
  if (typeof module !== "undefined" && module.exports) module.exports = M; else raiz.TUNTUM_MUSICAS = M;
})(this);
