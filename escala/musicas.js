/* Escala e Pianinho: as músicas. Usado também por /jogos/pianinho/.
   REGRA: toda nota da melodia é uma peça para a pessoa tocar. O jogo só toca a bateria (som.js).
   Só melodias em domínio público (autor morto há mais de 70 anos, ou tradicional), com arranjo da PRISMO.
   Escrita parecida com ABC: 1 unidade = 1 passo, 8 por compasso.
     vel = quanto a música anda mais rápido que a velocidade do jogo. oit = semitons somados a tudo.
     comp = passos por compasso, quando não são 8. acordes = opcional, um a cada "parte" passos; sem isso, o jogo escolhe sozinho. */
(function (raiz) {
  const REMIX = [
    { t: "Na Gruta do Rei da Montanha", a: "Grieg", estilo: "trap", timbre: "pluck", tom: "Am", vel: 1, pulso: 1, bar: 8, n: "A,B,CDECE2|^DB,D2=D_B,D2|A,B,CDECEA|GECEG4|A,B,CDECE2|^DB,D2=D_B,D2|A,B,CDECEA|GECEG4|E^F^GABGB2|c^Gc2BGB2|E^F^GABGB2|c^Gc2B4|E^F^GABGB2|c^Gc2BGB2|E^F^GABGB2|c^Gc2B4" },
    { t: "Korobeiniki", a: "tradicional russa", estilo: "house", timbre: "lead", tom: "Am", vel: 1.15, pulso: 1, bar: 8, n: "e2Bcd2cB|A2Ace2dc|B3cd2e2|c2A2A4|zd2fa2gf|e3ce2dc|B2Bcd2e2|c2A2A4|e2Bcd2cB|A2Ace2dc|B3cd2e2|c2A2A4|zd2fa2gf|e3ce2dc|B2Bcd2e2|c2A2A4" },
    { t: "Für Elise", a: "Beethoven", estilo: "giro", timbre: "piano", tom: "Am", vel: 1.25, comp: 12, parte: 6, oit: 0, acordes: "Am Am Am Am E Am Am Am E Am Am Am E Am Am Am E Am C G Am E E E Am Am E Am Am Am E Am", pulso: 1, bar: 8, n: "z10e^d|e^deB=dcA2zCEA|B2zE^GBc2zEe^d|e^deB=dcA2zCEA|B2zEcBA4e^d|e^deB=dcA2zCEA|B2zE^GBc2zEe^d|e^deB=dcA2zCEA|B2zEcBA2zBcd|e3Gfed3Fed|c3EdcB2zEez|zeezz^de2z^de^d|e^deB=dcA2zCEA|B2zE^GBc2zEe^d|e^deB=dcA2zCEA|B2zEcBA6" },
    { t: "Quinta Sinfonia", a: "Beethoven", estilo: "dnb", timbre: "lead", tom: "Cm", vel: 1.3, oit: 0, pulso: 1, bar: 8, n: "zGGGE4|zFFFD4|zGGGEAAA|Geeec4|zGGGDAAA|Gfffd4|dggfe4|dggfe4|dggfe2z2|c2z2g4|zBBBe4|f4B4|B2e2d2e2|f2c2c2B2|B2e2d2e2|f2c2c2B2|zGGGEAAA|Geeec4|zGGGDAAA|Gfffd4|dggfe4|dggfe4|dggfe2z2|c4z4" },
    { t: "Primavera", a: "Vivaldi", estilo: "disco", timbre: "sino", tom: "E", vel: 1.35, oit: 0, pulso: 1, bar: 8, n: "z6e2|g2g2g2fe|b6ba|g2g2g2fe|b6ba|g2aba2g2|f2d2B2e2|g2g2g2fe|b6ba|g2g2g2fe|b6ba|g2aba2g2|f4z2e2|b2aga2b2|c'2b4e2|b2aga2b2|c'2b4e2|c'2b4a2|g2fef4|e4z4" },
    { t: "The Entertainer", a: "Scott Joplin", estilo: "funk", timbre: "piano", tom: "C", vel: 1.35, oit: 0, pulso: 1, bar: 8, n: "z6D^D|Ec2Ec2Ec-|c5cd^d|ecde-eBd2|c6D^D|Ec2Ec2Ec-|c6AG|^FAce-edcA|d6D^D|Ec2Ec2Ec-|c5cd^d|ecde-eBd2|c6cd|ecde-ecdc|ecde-ecdc|ecde-eBd2|c8" },
    { t: "Pequena Serenata Noturna", a: "Mozart", estilo: "reggaeton", timbre: "pluck", tom: "G", vel: 1.1, oit: -12, pulso: 1, bar: 8, n: "g2zdg2zd|gdgbd'2z2|c'2zac'2za|c'afad2z2|gzg3bag|gff3ac'f|agg3bag|gff3ac'f|g2f2g2a2|b2c'2d'4|d'4e'4|c'2c'2b2b2|a2a2gfef|gzazb2z2|d'4e'4|d'c'c'c'c'bbb|baaagfef|g8" },
  ];

  const ESCALA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const ARMADURA = { C: "", Am: "", G: "F", Em: "F", D: "FC", E: "FCGD", Cm: "b:BEA", F: "b:B", Bb: "b:BE", Eb: "b:BEA" };
  const TONICA = { C: 0, Am: 9, G: 7, Em: 4, D: 2, E: 4, Cm: 0, F: 5, Bb: 10, Eb: 3 };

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

  // cada música vira: { titulo, autor, estilo, timbre, passos, notas: [{ s: passo, d: duração, m: altura }], acordes: [[raiz, tipo] por compasso] }
  const RAIZ = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const lerAcordes = (t) => t.split(" ").map((a) => [(RAIZ[a[0]] + (a[1] === "b" ? 11 : 0)) % 12, a.endsWith("m") ? "m" : "M"]);
  function remix(x) {
    const comp = x.comp || 8, l = notas(x), media = l.lista.reduce((a, n) => a + n.m, 0) / l.lista.length; let oit = 12 * Math.round((70 - media) / 12); if (Math.min(...l.lista.map((n) => n.m)) + oit < 55) oit += 12;
    if (x.oit !== undefined) oit = x.oit;
    return { titulo: x.t, autor: x.a, estilo: x.estilo, timbre: x.timbre, tr: 0, vel: x.vel || 1, passos: Math.ceil(l.fim / comp) * comp, comp, parte: x.parte || comp, notas: l.lista.map((n) => ({ s: n.b, d: n.d, m: n.m + oit })), acordes: x.acordes ? lerAcordes(x.acordes) : harmonia(x, l) };
  }
  raiz.TECLADINHO = { MUSICAS: REMIX.map(remix) };
  if (typeof module !== "undefined") module.exports = raiz.TECLADINHO;
})(typeof window !== "undefined" ? window : globalThis);
