/* Tecladinho: as 30 músicas, todas livres de direitos (tradicionais, ou de autores mortos há mais de 70 anos).
   A melodia usa uma escrita parecida com a notação ABC:
     C D E F G A B = oitava do dó central; c d e = uma acima; c' = duas acima; C, = uma abaixo; z = pausa
     número depois da nota = duração (G2 = o dobro, G/ = metade); ^ sustenido, _ bemol, = natural (valem até a barra)
     A>B = nota pontuada e a seguinte curta; - liga duas notas iguais; | = compasso
   tom: armadura e acompanhamento. pulso: quantas unidades cabem em UMA peça do jogo. bar: quantas peças por compasso. */
(function (raiz) {
  const M = [
    { t: "Ode à Alegria", a: "Beethoven", tom: "C", pulso: 1, bar: 4, n: "EEFG|GFED|CCDE|E3/2D/2D2|EEFG|GFED|CCDE|D3/2C/2C2|DDEC|DE/2F/2EC|DE/2F/2ED|CDG,2|EEFG|GFED|CCDE|D3/2C/2C2" },
    { t: "Für Elise", a: "Beethoven", tom: "Am", pulso: 2, bar: 3, n: "z4e^d|e^deB=dc|A2zCEA|B2zE^GB|c2zEe^d|e^deB=dc|A2zCEA|B2zEcB|A2z2e^d|e^deB=dc|A2zCEA|B2zE^GB|c2zEe^d|e^deB=dc|A2zCEA|B2zEcB|A2zBcd|e3Gfe|d3Fed|c3Edc|B2zEe2|e^de^de^d|e^deB=dc|A2zCEA|B2zE^GB|c2zEe^d|e^deB=dc|A2zCEA|B2zEcB|A6" },
    { t: "Minueto em Sol", a: "Petzold", tom: "G", pulso: 2, bar: 3, n: "d2GABc|d2G2G2|e2cdef|g2G2G2|c2dcBA|B2cBAG|F2GABG|A6|d2GABc|d2G2G2|e2cdef|g2G2G2|c2dcBA|B2cBAG|A2BAGF|G6|b2gabg|a2defd|g2efgd|^c2B^cA2|AB^cdef|g2f2e2|f2A2^c2|d6" },
    { t: "Cânone em Ré", a: "Pachelbel", tom: "D", pulso: 1, bar: 4, n: "fedc|BABc|dcBA|GFGE|d/c/d/D/C/A/E/F/|D/d/c/B/c/F/A/B/|G/F/E/G/F/E/D/c/|B/A/G/F/E/G/F/E/|D4" },
    { t: "Marcha Turca", a: "Mozart", tom: "Am", pulso: 4, bar: 2, n: "z4BA^GA|c2z2dcBc|e2z2fe^de|ba^gaba^ga|c'4a2c'2|b2a2g2a2|b2a2g2a2|b2a2g2^f2|e4BA^GA|c2z2dcBc|e2z2fe^de|ba^gaba^ga|c'4a2c'2|b2a2g2a2|b2a2g2a2|b2a2g2^f2|e4e2f2|g2g2agfe|d4e2f2|g2g2agfe|d4c2d2|e2e2fedc|B4c2d2|e2e2fedc|B4z4" },
    { t: "Pequena Serenata Noturna", a: "Mozart", tom: "G", pulso: 2, bar: 4, n: "G2zDG2zD|GDGBd2z2|c2zAc2zA|cAFAD2z2|G2G3BAG|GFF3AcF|AGG3BAG|GFF3AcF|GGFE/F/GGAG/A/|BBcB/c/d2z2" },
    { t: "Canção de Ninar", a: "Brahms", tom: "G", pulso: 2, bar: 3, n: "z4BB|d3BB2|d4Bd|g2f3e|e2d2AB|c2A2AB|c4Ac|fed2f2|g4GG|g4ec|d4BG|c2d2e2|d4GG|g4ec|d4BG|cd/c/B2A2|G6" },
    { t: "O Lago dos Cisnes", a: "Tchaikovsky", tom: "Am", pulso: 4, bar: 2, r: 2, n: "e4ABcd|e3ce3c|e3AcAFc|A6dc|e4ABcd|e3ce3c|e3AcAFc|A8" },
    { t: "Na Gruta do Rei da Montanha", a: "Grieg", tom: "Am", pulso: 2, bar: 4, n: "A,B,CDECE2|^DB,D2=D_B,D2|A,B,CDECEA|GECEG4|A,B,CDECE2|^DB,D2=D_B,D2|A,B,CDECEA|GECEG4|E^F^GABGB2|c^Gc2BGB2|E^F^GABGB2|c^Gc2B4|E^F^GABGB2|c^Gc2BGB2|E^F^GABGB2|c^Gc2B4" },
    { t: "Can-can", a: "Offenbach", tom: "C", pulso: 2, bar: 2, n: "c4|dfed|g2g2|gaef|d2d2|dfed|cc'ba|gfed|c4|dfed|g2g2|gaef|d2d2|dfed|cc'ba|gfed|c4" },
    { t: "Marcha do Toureador", a: "Bizet", tom: "F", pulso: 4, bar: 2, r: 2, n: "c4d3c|A4A4|A3GA3B|A8|B4G3c|A8|F4D3G|C8|G8|GdcBAGAB|A8" },
    { t: "La donna è mobile", a: "Verdi", tom: "Bb", pulso: 3, bar: 2, compasso: 3, n: "ddd|f3/4e/4c2|ccc|e3/4d/4B2|dcB|B3/4A/4A2|cBG|G3/4F/4F2|ddd|f3/4e/4c2|ccc|e3/4d/4B2|dcB|B3/4A/4A2|cBG|G3/4F/4F2", r: 2 },
    { t: "Danúbio Azul", a: "Johann Strauss II", tom: "C", pulso: 1, bar: 3, n: "zzC|CEG|G2g|gze|ezC|CEG|G2g|gzf|fzB,|B,DA|A2a|azf|fzB,|B,DA|A2a|aze|ezC|CEG|c2c'|c'zg|gzC|CEG|c2c'|c'za|azD|DFA|A3|A^FG|e3|ecE|E2D|A2G|C3" },
    { t: "Guilherme Tell", a: "Rossini", tom: "C", pulso: 4, bar: 2, n: "z6GG|G2GGG2GG|c2d2e2GG|G2GGG2GG|c2eed2B2|G2GGG2GG|c2d2e2ce|g4gfed|c2e2c2GG|G2GGG2GG|c2d2e2GG|G2GGG2GG|c2eed2B2|G2GGG2GG|c2d2e2ce|g4gfed|c2e2c4" },
    { t: "Sinfonia do Novo Mundo", a: "Dvořák", tom: "C", pulso: 2, bar: 2, n: "E3/2G/2G2|E3/2D/2C2|D3/2E/2G3/2E/2|D4|E3/2G/2G2|E3/2D/2C2|D3/2E/2D3/2C/2|C4" , r: 2 },
    { t: "The Entertainer", a: "Scott Joplin", tom: "C", pulso: 4, bar: 2, n: "z6D^D|Ec2Ec2Ec-|c5c'd'^d'|e'c'd'e'2bd'2|c'6D^D|Ec2Ec2Ec-|c6ag|^fac'e'2d'c'a|d'6D^D|Ec2Ec2Ec-|c5c'd'^d'|e'c'd'e'2bd'2|c'6c'd'|e'c'd'e'2c'd'c'|e'c'd'e'2c'd'c'|e'c'd'e'2bd'2|c'8" },
    { t: "Noite Feliz", a: "Gruber", tom: "G", pulso: 2, bar: 3, n: "d3ed2|B6|d3ed2|B6|a4a2|f6|g4g2|d6|e4e2|g3fe2|d3ed2|B6|e4e2|g3fe2|d3ed2|B6|a4a2|c'3af2|g6|b6|g2d2B2|d3cA2|G6" },
    { t: "Jingle Bells", a: "Pierpont", tom: "C", pulso: 1, bar: 4, n: "EEE2|EEE2|EGC>D|E4|FFF>F|FEEE/E/|EDDE|D2G2|EEE2|EEE2|EGC>D|E4|FFF>F|FEEE/E/|GGFD|C4" },
    { t: "Brilha, Brilha, Estrelinha", a: "tradicional francesa", tom: "C", pulso: 1, bar: 4, n: "CCGG|AAG2|FFEE|DDC2|GGFF|EED2|GGFF|EED2|CCGG|AAG2|FFEE|DDC2" },
    { t: "Frère Jacques", a: "tradicional francesa", tom: "C", pulso: 1, bar: 4, n: "CDEC|CDEC|EFG2|EFG2|G/A/G/F/EC|G/A/G/F/EC|CG,C2|CG,C2", r: 2 },
    { t: "Greensleeves", a: "tradicional inglesa", tom: "Em", pulso: 3, bar: 2, n: "z5E|G2AB>cB|A2FD>EF|G2EE>^DE|F3B,2E|G2AB>cB|A2FD>EF|G>FE^D>^C^D|E6|d3d>cB|A2FD>EF|G2EE>^DE|F2^DB,3|d3d>cB|A2FD>EF|G>FE^D>^C^D|E6" },
    { t: "Amazing Grace", a: "tradicional", tom: "G", pulso: 1, bar: 3, n: "zzD|G2B/G/|B2A|G2E|D2D|G2B/G/|B2A|d3|d2B|d2B/G/|B2A|G2E|D2D|G2B/G/|B2A|G3" },
    { t: "Oh! Susanna", a: "Stephen Foster", tom: "C", pulso: 1, bar: 4, n: "z3C/D/|EGG>A|GEC>D|EEDC|D3C/D/|EGG>A|GEC>D|EEDD|C4|F2F2|AA2A|GGEC|D3C/D/|EGG>A|GEC>D|EEDD|C4" },
    { t: "When the Saints", a: "tradicional americana", tom: "C", pulso: 1, bar: 4, n: "zCEF|G4|zCEF|G4|zCEF|G2E2|C2E2|D4|zEED|C3C|E2G2|GF3|zzEF|G2E2|C2D2|C4" },
    { t: "Ciranda, Cirandinha", a: "tradicional brasileira", tom: "G", pulso: 1, bar: 4, n: "z3D|GGBB|ddcB|AdBA|G2Bd|cBAG|FDcA|BGAF|G3D|GGBB|ddcB|AdBA|G2Bd|cBAG|FDcA|BGAF|G4" },
    { t: "Atirei o Pau no Gato", a: "tradicional brasileira", tom: "C", pulso: 2, bar: 2, n: "G3F|EDEF|G2G2|G2AG|F2F2|F2GF|E2E2|E2CC|A2A2|A2BA|G2G2|G2EF|GGEF|GFED|C4|c4" },
    { t: "Amigos de Jó", a: "tradicional brasileira", tom: "C", pulso: 2, bar: 2, n: "z3G|c2BA|G3A|GAGF|E4|G2E2|G2E2|GEGc|e2ed|c3G|AGEG|AGEG|AGAB|c3G|AGEG|AGEG|AGAB|c4" },
    { t: "A Canoa Virou", a: "tradicional brasileira", tom: "C", pulso: 2, bar: 2, n: "z2GG|G2GF|E2GG|c2cB|A2AA|dddc|BBBA|G2GF|E2GG|G2GF|E2GG|c2cB|A2AA|dddc|BBBA|G2GF|c4" },
    { t: "Samba Lelê", a: "tradicional brasileira", tom: "C", pulso: 4, bar: 2, n: "CC2EGE2C|D4F4|B,B,2DFD2B,|C4E4|CC2EGE2C|D4F4|B,B,2DFD2B,|C4E4|C2E2C2E2|DF2FF4|B,B,2DFD2B,|CE2EE4|C2E2C2E2|DF2FF4|B,B,2DFD2B,|CE2EC4" },
    { t: "Caranguejo Não É Peixe", a: "tradicional brasileira", tom: "C", pulso: 2, bar: 2, n: "z3E/F/|GGFE|AA2D/E/|FFED|G3E/F/|GcGE|DAFD|B,GGG|C3E/F/|GGFE|AA2D/E/|F2D2|G3E/F/|GcGE|DAFD|B,GGG|C4" },
  ];

  const ESCALA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const ARMADURA = { C: "", Am: "", G: "F", Em: "F", D: "FC", F: "b:B", Bb: "b:BE" };
  const TONICA = { C: 0, Am: 9, G: 7, Em: 4, D: 2, F: 5, Bb: 10 };

  // texto -> notas { b: início, d: duração, m: altura (MIDI) }, em unidades da escrita
  function notas(mus) {
    const arm = ARMADURA[mus.tom], bemol = arm.startsWith("b:"), base = {}; for (const l of arm.replace("b:", "")) base[l] = bemol ? -1 : 1;
    const saida = [], barras = []; let b = 0;
    for (const comp of mus.n.split("|")) {
      const local = {}, ini = b; let ligado = null, pont = 1;
      const re = /([\^_=]?)([A-Ga-gz])([,']*)(\d*)(\/?)(\d*)(-?)(>?)/g; let x, resto = comp.replace(re, ""); if (resto.trim()) throw new Error(mus.t + ": não entendi " + resto);
      while ((x = re.exec(comp))) {
        let d = (x[4] ? +x[4] : 1) / (x[5] ? (x[6] ? +x[6] : 2) : 1); if (pont !== 1) { d *= pont; pont = 1; } if (x[8]) { d *= 1.5; pont = .5; }
        if (x[2] !== "z") {
          const L = x[2].toUpperCase(), oit = (x[2] === L ? 4 : 5) + (x[3].match(/'/g) || []).length - (x[3].match(/,/g) || []).length;
          if (x[1]) local[L] = x[1] === "^" ? 1 : x[1] === "_" ? -1 : 0;
          const m = 12 * (oit + 1) + ESCALA[L] + (local[L] ?? base[L] ?? 0), ult = saida.at(-1);
          if (ult && ult.liga && ult.m === m) { ult.d += d; ult.liga = !!x[7]; } else saida.push({ b, d, m, liga: !!x[7] });
        }
        b += d;
      }
      barras.push([ini, b]);
    }
    return { lista: saida, barras, fim: b };
  }

  // acorde de cada compasso: o que tem mais notas em comum com a melodia
  function harmonia(mus, fim) {
    const t = TONICA[mus.tom], menor = mus.tom.endsWith("m"), tam = mus.bar * mus.pulso, qtd = Math.ceil(fim.fim / tam - 1e-9);
    const AC = menor ? [[0, "m", 1.6], [7, "M", 1.1], [5, "m", .6], [3, "M", .3], [10, "M", .2]] : [[0, "M", 1.6], [7, "M", 1.1], [5, "M", .7], [2, "m", .1], [9, "m", .1]];
    return Array.from({ length: qtd }, (_, i) => {
      if (i === qtd - 1) return [t, menor ? "m" : "M"];
      let melhor = null, nota = -1e9;
      for (const [g, tipo, extra] of AC) {
        const r = (t + g) % 12, tons = [r, (r + (tipo === "m" ? 3 : 4)) % 12, (r + 7) % 12]; if (g === 7) tons.push((r + 10) % 12);
        let s = extra; for (const n of fim.lista) { const a = Math.max(n.b, i * tam), z = Math.min(n.b + n.d, (i + 1) * tam); if (z <= a) continue; const peso = (z - a) / mus.pulso * (Math.abs(a - i * tam) < 1e-9 ? 1.8 : 1); s += tons.includes(n.m % 12) ? peso : -peso * .9; }
        if (s > nota) { nota = s; melhor = [r, tipo]; }
      }
      return melhor;
    });
  }

  // música -> peças do jogo: { s: batida, d: 1 ou 2, notas: [[atraso em batidas, altura], ...] }
  function montar(mus) {
    const lidas = notas(mus), P = mus.pulso, pecas = [], media = lidas.lista.reduce((a, n) => a + n.m, 0) / lidas.lista.length, baixa = Math.min(...lidas.lista.map((n) => n.m));
    let oit = 12 * Math.round((70 - media) / 12); if (baixa + oit < 55) oit += 12; // nada grave demais para o alto-falante do celular
    const total = Math.ceil(lidas.fim / P - 1e-9), vezes = mus.r || 1; let ult = null;
    for (let p = 0; p < total; p++) {
      const aqui = lidas.lista.filter((n) => n.b >= p * P - 1e-9 && n.b < (p + 1) * P - 1e-9).map((n) => [n.b / P - p, n.m + oit, n]);
      if (!aqui.length) continue;
      if (aqui[0][0] > 1e-9 && ult && ult.s === p - 1 && ult.d === 1) { ult.d = 2; aqui.forEach(([o, m]) => ult.notas.push([o + 1, m])); } // nota no meio da batida: a peça anterior fica comprida e toca as duas
      else { const o0 = aqui[0][0]; ult = { s: p, d: 1, notas: aqui.map(([o, m]) => [o - o0, m]) }; pecas.push(ult); const n = aqui.at(-1)[2]; if (aqui.length === 1 && n.b + n.d >= (p + 2) * P - 1e-9) ult.d = 2; }
    }
    const h = harmonia(mus, lidas), todas = [], acordes = [];
    for (let v = 0; v < vezes; v++) { pecas.forEach((q) => todas.push({ ...q, s: q.s + v * total })); for (let i = 0; i < total; i++) if (i % mus.bar === 0) acordes[v * total + i] = h[i / mus.bar]; }
    return { titulo: mus.t, autor: mus.a, bar: mus.bar, batidas: total * vezes, pecas: todas, acordes };
  }

  raiz.TECLADINHO = { MUSICAS: M, notas, montar };
  if (typeof module !== "undefined") module.exports = raiz.TECLADINHO;
})(typeof window !== "undefined" ? window : globalThis);
