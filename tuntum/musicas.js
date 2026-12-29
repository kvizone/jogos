// Tuntum: as músicas do teste. Percussão e cordas, sem batida eletrônica reta.
// Tudo em 8 colunas (4 batidas). Acorde: [nota do baixo, "M" maior ou "m" menor], em números MIDI.
//
// O arranjo (CAMADAS) começa com pouca coisa e vai enchendo: palma, depois percussão, baixo, cordas, e no refrão tudo junto.
// Antes de cada refrão o som quase some e uma virada chama a volta. No final a música sobe um tom.
// gancho e refrao: a melodia que a pessoa toca. São 16 colunas que se repetem, então o mesmo lugar tem sempre a mesma nota e a frase gruda.
//   Os números são degraus da escala. Na batida forte a nota encosta na mais próxima do acorde, então nunca desafina.
// Para voltar com outros ritmos, acrescente aqui e no RITMOS do motor.js, e rode o gerador.
(function (raiz) {
  "use strict";
  const MAIOR = [0, 2, 4, 7, 9], MENOR = [0, 3, 5, 7, 10], NORDESTE = [0, 2, 4, 5, 7, 9, 10], DORICO = [0, 2, 3, 5, 7, 9, 10];
  // grave e tapa: os dois sons do tambor. miudo: o chocalho ou pandeiro que preenche entre as batidas. sino: triângulo ou agogô. corda: quando o violão bate
  const MUSICAS = {
    baiao: { nome: "Baião", tom: 69, escala: NORDESTE, a: [[33, "M"], [31, "M"], [38, "M"], [33, "M"]], b: [[38, "M"], [33, "M"], [31, "M"], [33, "M"]],
      gancho: [4, 4, 5, 6, 5, 5, 4, 4, 2, 2, 4, 2, 1, 1, 0, 0], refrao: [7, 7, 6, 5, 4, 5, 6, 6, 7, 7, 8, 7, 5, 5, 4, 4],
      grave: [0, 3], tapa: [6], miudo: "ganza", sino: "triangulo", sinoEm: [0, 1, 2, 3, 4, 5, 6, 7], baixo: [0, 3, 4], corda: [2, 5, 7], solo: "sanfona" },
    funk: { nome: "Funk", tom: 64, escala: MENOR, a: [[28, "m"], [28, "m"], [36, "M"], [35, "m"]], b: [[33, "m"], [28, "m"], [36, "M"], [35, "m"]],
      gancho: [0, 0, 0, 3, 3, 2, 0, 0, 0, 0, 5, 3, 4, 3, 2, 2], refrao: [5, 5, 4, 5, 7, 7, 5, 5, 4, 4, 3, 4, 5, 3, 2, 2],
      grave: [0, 3, 6], tapa: [2, 5, 7], miudo: "palma", sino: "agogo", sinoEm: [0, 3, 6], baixo: [0, 3, 6], corda: [4], solo: "marimba" },
    samba: { nome: "Samba", tom: 72, escala: MAIOR, a: [[36, "M"], [33, "m"], [38, "m"], [31, "M"]], b: [[41, "M"], [36, "M"], [38, "m"], [31, "M"]],
      gancho: [3, 3, 4, 5, 4, 4, 3, 3, 2, 2, 3, 4, 2, 2, 1, 1], refrao: [7, 7, 6, 5, 6, 5, 4, 4, 5, 5, 6, 7, 5, 4, 3, 3],
      grave: [2, 6], tapa: [0, 3, 5], miudo: "ganza", sino: "tamborim", sinoEm: [0, 2, 3, 5, 7], baixo: [0, 2, 4, 6], corda: [1, 3, 6], solo: "marimba" },
    maracatu: { nome: "Maracatu", tom: 62, escala: DORICO, a: [[38, "m"], [38, "m"], [36, "M"], [38, "m"]], b: [[31, "M"], [38, "m"], [36, "M"], [33, "m"]],
      gancho: [0, 0, 2, 3, 4, 4, 3, 3, 2, 2, 3, 2, 0, 0, 1, 1], refrao: [7, 7, 7, 8, 9, 9, 7, 7, 6, 6, 4, 6, 7, 4, 3, 3],
      grave: [0, 3, 5], tapa: [2, 7], miudo: "ganza", sino: "agogo", sinoEm: [0, 2, 3, 5, 6], baixo: [0, 3, 5], corda: [4, 6], solo: "sanfona" },
    axe: { nome: "Axé", tom: 64, escala: MAIOR, a: [[40, "M"], [33, "M"], [35, "M"], [33, "M"]], b: [[37, "m"], [33, "M"], [40, "M"], [35, "M"]],
      gancho: [2, 2, 3, 4, 3, 3, 2, 2, 5, 5, 4, 3, 4, 4, 3, 3], refrao: [5, 5, 6, 7, 6, 5, 7, 7, 8, 8, 7, 6, 5, 6, 5, 5],
      grave: [0, 3, 4], tapa: [2, 6], miudo: "palma", sino: "agogo", sinoEm: [0, 2, 4, 5, 7], baixo: [0, 3, 6], corda: [1, 3, 5, 7], solo: "marimba" },
  };
  // o que toca em cada parte. O número é a força
  const CAMADAS = {
    abre: { palma: 1 }, intro: { palma: 1, miudo: .6, grave: .6 },
    verso: { grave: 1, tapa: .8, miudo: .7, baixo: .8 }, verso2: { grave: 1, tapa: 1, miudo: .9, sino: .6, baixo: 1, corda: .6 },
    voa: { corda: .5, sobe: 1 }, gira: { grave: 1, tapa: .9, miudo: .8, baixo: 1, sino: .8 },
    refrao: { grave: 1.1, tapa: 1.1, miudo: 1, baixo: 1.1, sino: .9, corda: 1, cama: 1 }, ponte: { palma: 1, baixo: .8 },
    sobe: { grave: .9, miudo: 1, baixo: .8, sobe: 1 }, final: { grave: 1.15, tapa: 1.15, miudo: 1.1, baixo: 1.15, sino: 1, corda: 1.1, cama: 1.2, palma: .8 },
  };
  const acorde = ([baixo, tipo]) => [0, tipo === "m" ? 3 : 4, 7].map((x) => 54 + ((baixo + x - 54) % 12 + 12) % 12).sort((a, b) => a - b);
  // a nota do toque que está na coluna q. forte: na batida, encosta no acorde
  function nota(M, q, ac, forte, refrao) {
    const d = (refrao ? M.refrao : M.gancho)[((q % 16) + 16) % 16], n = M.escala.length; let m = M.tom + M.escala[d % n] + 12 * Math.floor(d / n);
    if (forte) for (let x = 0; x < 7; x++) { const v = [m - x, m + x].find((y) => ac.some((z) => (y - z) % 12 === 0)); if (v !== undefined) { m = v; break; } }
    return m;
  }
  const M = { MUSICAS, CAMADAS, acorde, nota };
  if (typeof module !== "undefined" && module.exports) module.exports = M; else raiz.TUNTUM_MUSICAS = M;
})(this);
