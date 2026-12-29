/* Tecladinho e Tecladinho 2: as músicas. Usado também por /jogos/tecladinho2/.
   REGRA: toda nota da melodia é uma peça para a pessoa tocar. O jogo só toca a bateria (som.js).

   INÉDITAS (feitas para a PRISMO). Cada compasso tem 8 passos:
     c d e f g a b = de dó a si;  C = dó de cima;  - = continua a nota;  . = pausa
     Forma: A A B A. acordes = um por compasso de cada parte. tr = quantos semitons subir ou descer (só no Tecladinho; o 2 usa tudo em dó)
   REMIX: melodias em domínio público, na escrita parecida com ABC (1 unidade = 1 passo, 8 por compasso).
     comp = passos por compasso, quando não são 8. acordes = opcional, um a cada "parte" passos; sem isso, o jogo escolhe sozinho. */
(function (raiz) {
  const INEDITAS = [
    { t: "Sexta à Noite", estilo: "house", timbre: "pluck", tr: 0, acordes: "Am F C G", A: "a.a.C.a.|g.g.a.f.|e.e.g.e.|d.e.d...", B: "C-a.g.a.|C-a.f.g.|e.g.a.g.|d-e-g---" },
    { t: "Passinho", estilo: "funk", timbre: "lead", tr: 3, acordes: "Am Am F G", A: "a.aCa.g.|e.ega.e.|f.faf.e.|d.deg-g.", B: "C.CCa.C.|b.bbg.b.|a.aag.f.|e.e.d.c." },
    { t: "Rolê de Moto", estilo: "piseiro", timbre: "sanfona", tr: 2, acordes: "C G Am F", A: "g.g.e.g.|a.g.d.g.|e.e.c.e.|f.e.d.c.", B: "c.eg.e.g|d.gb.g.b|c.ea.e.a|f.aC-a.." },
    { t: "Chuva na Janela", estilo: "lofi", timbre: "ep", tr: -2, acordes: "F Em Dm C", A: "a..g..e.|g..e..b.|f..e..d.|e...c...", B: "C..b.a..|b..a.g..|a..g.f..|g---e---" },
    { t: "Neon", estilo: "synth", timbre: "lead", tr: -3, acordes: "Am F C G", A: "a.e.a.b.|C.b.a.f.|g.e.g.C.|b---g---", B: "e.a.C.a.|f.a.C.a.|e.g.C.g.|d.g.b.g." },
    { t: "Verão 2099", estilo: "reggaeton", timbre: "marimba", tr: 1, acordes: "Am F C G", A: "a..a..g.|a..f..a.|g..e..g.|d..e..d.", B: "C..C..b.|a..a..g.|e..e..g.|b..a..g." },
    { t: "Sem Sinal", estilo: "trap", timbre: "sino", tr: -1, acordes: "Am Am F Em", A: "e.ee..a.|g.e...d.|c.cc..f.|e---..b.", B: "a.aaC.a.|g.gga.g.|f.ffa.f.|e.e.b---" },
    { t: "Café Gelado", estilo: "bossa", timbre: "ep", tr: 0, acordes: "C Am Dm G", A: "e.g..b.g|a.e..c.e|f.a..C.a|b.g..d..", B: "g-e.g-e.|a-e.a-e.|f-d.f-d.|g-b-C---" },
    { t: "Último Metrô", estilo: "dnb", timbre: "pluck", tr: -4, acordes: "Am G F G", A: "a.C.a.e.|b.g.d.g.|a.f.c.f.|g.a.b.g.", B: "C---a.b.|b---g.a.|a---f.g.|g-a-b---" },
    { t: "Pixel", estilo: "jogo", timbre: "8bit", tr: 0, acordes: "C F G C", A: "c.e.g.C.|a.f.a.C.|b.g.b.C.|g.e.c...", B: "CgegCgeg|CafaCafa|bgdgbgdg|C.g.e.c." },
    { t: "Maré Alta", estilo: "afro", timbre: "marimba", tr: -2, acordes: "Am Am Dm F", A: "a..e.a.C|..a.g.e.|d..f.a.d|..e.f.a.", B: "C.a.C.a.|g.e.g.e.|f.d.f.a.|e---...." },
    { t: "Disco Voador", estilo: "disco", timbre: "piano", tr: 2, acordes: "Dm G C Am", A: "d.f.a.f.|g.b.g.d.|e.g.C.g.|a.g.e...", B: "a.aaC.a.|b.bbg.b.|C.CCg.C.|a-g-e---" },
    { t: "Catraca", estilo: "axe", timbre: "piano", tr: 3, acordes: "C F C G", A: "g.gag.e.|f.fgf.a.|e.efe.c.|d.e.g...", B: "C.C.b.a.|a.a.g.f.|g.g.f.e.|d.e.g..." },
    { t: "Modo Avião", estilo: "pop", timbre: "sino", tr: -1, acordes: "F G Em Am", A: "c.f.a.a.|b.a.g.d.|e.g.b.b.|C.b.a...", B: "a-C-a-f-|g-b-g-d-|g-b-g-e-|a---C---" },
    { t: "Bateria Fraca", estilo: "rock", timbre: "lead", tr: -3, acordes: "C G Am F", A: "ggg.e.g.|ggg.d.g.|aaa.e.a.|aaa.f.a.", B: "C.b.a.g.|b.a.g.d.|C.b.a.e.|f-g-a---" },
    { t: "Bis", estilo: "house", timbre: "piano", tr: 1, acordes: "Am C G F", A: "a.b.C.b.|g.e.g.e.|d.g.b.g.|a.g.f...", B: "Cb.a.Cb.|g.e.gg..|b.g.bb..|a.C.a..." },
  ];
  const REMIX = [
    { t: "Noturno Op. 9 nº 2 (remix)", a: "Chopin", estilo: "valsa", timbre: "piano", tom: "Eb", comp: 12, parte: 3, oit: 0, acordes: "Eb Eb Eb Bb Eb Eb Bb Eb C C Fm Fm Bb G Cm Cm Bb Bb Eb Eb Eb Eb Bb Eb C C Fm Fm Bb G Cm Cm Bb Bb Eb Bb Bb Bb F F Cm Bb Eb Eb Bb F Bb Bb Eb F Bb Bb Eb Eb Bb Eb C C Fm Fm Bb G Cm Cm Bb Bb Eb Eb", n: "z11B|g4fgf3e2B|g2cc'2gb3a2g|f3g2de3c3|Bd'c'bgce3z2B|g4fgf3e2B|g2cc'2gb3a2g|f3g2de3c3|Bd'c'bgce4d=e|f3g2ff3c3|eeeedfe3B3|b3=a2gf3d3|e3dcdB=B=Bccd|g4fgf3e2B|g2cc'2gb3a2g|f3g2de3c3|Bd'c'bgce6" },
    { t: "Marcha Turca (remix)", a: "Mozart", estilo: "house", timbre: "piano", tom: "Am", pulso: 1, bar: 8, n: "z4BA^GA|c2z2dcBc|e2z2fe^de|ba^gaba^ga|c'4a2c'2|b2a2g2a2|b2a2g2a2|b2a2g2^f2|e4BA^GA|c2z2dcBc|e2z2fe^de|ba^gaba^ga|c'4a2c'2|b2a2g2a2|b2a2g2a2|b2a2g2^f2|e4e2f2|g2g2agfe|d4e2f2|g2g2agfe|d4c2d2|e2e2fedc|B4c2d2|e2e2fedc|B4z4" },
    { t: "Na Gruta do Rei da Montanha (remix)", a: "Grieg", estilo: "trap", timbre: "pluck", tom: "Am", pulso: 1, bar: 8, n: "A,B,CDECE2|^DB,D2=D_B,D2|A,B,CDECEA|GECEG4|A,B,CDECE2|^DB,D2=D_B,D2|A,B,CDECEA|GECEG4|E^F^GABGB2|c^Gc2BGB2|E^F^GABGB2|c^Gc2B4|E^F^GABGB2|c^Gc2BGB2|E^F^GABGB2|c^Gc2B4" },
    { t: "Can-can (remix)", a: "Offenbach", estilo: "disco", timbre: "piano", tom: "C", pulso: 1, bar: 8, n: "c4|dfed|g2g2|gaef|d2d2|dfed|cc'ba|gfed|c4|dfed|g2g2|gaef|d2d2|dfed|cc'ba|gfed|c4" },
    { t: "Guilherme Tell (remix)", a: "Rossini", estilo: "dnb", timbre: "lead", tom: "C", pulso: 1, bar: 8, n: "z6GG|G2GGG2GG|c2d2e2GG|G2GGG2GG|c2eed2B2|G2GGG2GG|c2d2e2ce|g4gfed|c2e2c2GG|G2GGG2GG|c2d2e2GG|G2GGG2GG|c2eed2B2|G2GGG2GG|c2d2e2ce|g4gfed|c2e2c4" },
  ];

  const ESCALA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const ARMADURA = { C: "", Am: "", G: "F", Em: "F", D: "FC", F: "b:B", Bb: "b:BE", Eb: "b:BEA" };
  const TONICA = { C: 0, Am: 9, G: 7, Em: 4, D: 2, F: 5, Bb: 10, Eb: 3 };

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

  // as duas escritas viram a mesma coisa: { titulo, autor, estilo, timbre, passos, notas: [{ s: passo, d: duração, m: altura }], acordes: [[raiz, tipo] por compasso] }
  const GRAU = { c: 60, d: 62, e: 64, f: 65, g: 67, a: 69, b: 71, C: 72 }, RAIZ = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const lerAcordes = (t) => t.split(" ").map((a) => [(RAIZ[a[0]] + (a[1] === "b" ? 11 : 0)) % 12, a.endsWith("m") ? "m" : "M"]);
  function inedita(x) {
    const linha = [x.A, x.A, x.B, x.A].join("|").replace(/\|/g, ""), notas = [];
    [...linha].forEach((c, s) => { if (c === "-") notas.at(-1).d++; else if (c !== ".") { if (!GRAU[c]) throw new Error(x.t + ": não entendi " + c); notas.push({ s, d: 1, m: GRAU[c] }); } });
    const ac = lerAcordes(x.acordes);
    return { titulo: x.t, autor: "", estilo: x.estilo, timbre: x.timbre, tr: x.tr, passos: linha.length, comp: 8, parte: 8, notas, acordes: Array.from({ length: linha.length / 8 }, (_, i) => ac[i % ac.length]) };
  }
  function remix(x) {
    const comp = x.comp || 8, l = notas(x), media = l.lista.reduce((a, n) => a + n.m, 0) / l.lista.length; let oit = 12 * Math.round((70 - media) / 12); if (Math.min(...l.lista.map((n) => n.m)) + oit < 55) oit += 12;
    if (x.oit !== undefined) oit = x.oit;
    return { titulo: x.t, autor: x.a, estilo: x.estilo, timbre: x.timbre, tr: 0, passos: Math.ceil(l.fim / comp) * comp, comp, parte: x.parte || comp, notas: l.lista.map((n) => ({ s: n.b, d: n.d, m: n.m + oit })), acordes: x.acordes ? lerAcordes(x.acordes) : harmonia(x, l) };
  }
  raiz.TECLADINHO = { MUSICAS: [...INEDITAS.map(inedita), ...REMIX.map(remix)] };
  if (typeof module !== "undefined") module.exports = raiz.TECLADINHO;
})(typeof window !== "undefined" ? window : globalThis);
