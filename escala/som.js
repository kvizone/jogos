/* Som do Escala e do Pianinho. Tudo sintetizado, sem gravação.
   nota() só é chamada quando a pessoa toca. A única coisa que o jogo toca sozinho é a bateria. */
(function () {
  // timbre: [forma, múltiplo da nota, volume, quanto dura]; filtro = brilho no ataque
  const TIMBRE = {
    piano: { o: [["triangle", 1, .5, 1], ["sine", 2, .2, .7], ["sine", 3, .1, .5], ["sine", 4, .05, .35]], dura: 1.7 },
    ep: { o: [["sine", 1, .55, 1], ["sine", 2, .16, .8], ["sine", 7, .05, .12]], dura: 1.6 },
    sino: { o: [["sine", 1, .45, 1], ["sine", 2.76, .16, .6], ["sine", 5.4, .07, .3]], dura: 1.5 },
    marimba: { o: [["sine", 1, .7, 1], ["sine", 4, .16, .25], ["sine", 9.2, .05, .1]], dura: .6 },
    pluck: { o: [["sawtooth", 1, .26, 1], ["sawtooth", 1.006, .22, 1]], dura: .8, filtro: 3800, alto: 1.6 },
    lead: { o: [["square", 1, .17, 1], ["sawtooth", 1.007, .15, 1]], dura: .85, filtro: 2900, alto: 1.4 },
    sanfona: { o: [["sawtooth", 1, .17, 1], ["sawtooth", 1.012, .15, 1], ["square", 2, .04, 1]], dura: .85, filtro: 3200, alto: 1.8 },
    "8bit": { o: [["square", 1, .22, 1]], dura: .5, alto: 1.6 },
  };
  // bateria: 16 casas por compasso (24 na valsa e no giro, que têm 12 passos). K bumbo, S caixa ou palma, H chimbal
  const BATE = {
    house: ["x...x...x...x...", "....x.......x...", "..x...x...x...x."], disco: ["x...x...x...x...", "....x.......x...", "x.xxx.xxx.xxx.xx"],
    funk: ["x..x..x...x.x...", "....x..x....x..x", "x.x.x.x.x.x.x.x."], piseiro: ["x..x..x.x..x..x.", "....x.......x...", "x.xxx.xxx.xxx.xx"],
    lofi: ["x.....x.x.......", "....x.......x...", "x.x.x.x.x.x.x.x."], synth: ["x...x...x...x...", "....x.......x...", "x.x.x.x.x.x.x.x."],
    reggaeton: ["x...x...x...x...", "...x..x....x..x.", "x.x.x.x.x.x.x.x."], trap: ["x......x..x.....", "........x.......", "x.x.xxx.x.xxx.xx"],
    bossa: ["x..xx..xx..xx..x", "x..x..x...x..x..", "x.x.x.x.x.x.x.x."], dnb: ["x.........x.....", "....x.......x...", "x.x.x.x.x.x.x.x."],
    jogo: ["x...x...x...x...", "....x.......x...", "..x...x...x...x."], afro: ["x...x...x...x...", "...x..x...x.x...", "x.xxx.xxx.xxx.xx"],
    giro: ["x.....x.....x.....x.....", "......x...........x.....", "..x.x...x.x...x.x...x.x."],
    valsa: ["x.........x.x...........", "......x...........x.....", "x.x.x.x.x.x.x.x.x.x.x.x."],
    axe: ["x..x..x.x..x..x.", "....x..x..x.x...", "x.xxx.xxx.xxx.xx"], pop: ["x.....x.x.......", "....x.......x...", "x.x.x.x.x.x.x.x."], rock: ["x.....x.x.x.....", "....x.......x...", "x.x.x.x.x.x.x.x."],
  };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  function criar(volume) {
    let ac, saida, ruido;
    function ligar() {
      try {
        if (!ac) {
          ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" });
          const c = ac.createDynamicsCompressor(); saida = ac.createGain(); saida.gain.value = volume; saida.connect(c).connect(ac.destination);
          ruido = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        if (ac.state !== "running") ac.resume().catch(() => {});
      } catch (e) { ac = null; }
    }
    // toca uma nota e devolve o abafador
    function nota(m, nome = "piano", forca = 1, quando = 0, estica = 1) {
      if (!ac) return null;
      const T = TIMBRE[nome] || TIMBRE.piano, t = ac.currentTime + quando, v = ac.createGain(), D = T.dura * estica, os = []; v.gain.value = forca * (T.alto || 1);
      if (T.filtro) { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 1; f.frequency.setValueAtTime(T.filtro, t); f.frequency.exponentialRampToValueAtTime(Math.max(300, T.filtro * .25), t + D); v.connect(f).connect(saida); } else v.connect(saida);
      for (const [forma, mult, vol, q] of T.o) { const o = ac.createOscillator(), g = ac.createGain(), d = D * q; o.type = forma; o.frequency.value = hz(m) * mult; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(v); o.start(t); o.stop(t + d + .03); os.push(o); }
      return () => { const x = Math.max(ac.currentTime, t + .16); v.gain.setTargetAtTime(0, x, .1); os.forEach((o) => { try { o.stop(x + .7); } catch (e) { /* já parou */ } }); };
    }
    function onda(forma, f0, f1, vol, dura, quando) { const t = ac.currentTime + quando, o = ac.createOscillator(), g = ac.createGain(); o.type = forma; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dura * .6); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dura); o.connect(g).connect(saida); o.start(t); o.stop(t + dura + .02); }
    function chiado(tipo, freq, vol, dura, quando) { const t = ac.currentTime + quando, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; f.type = tipo; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dura); s.connect(f).connect(g).connect(saida); s.start(t, 0, dura + .02); }
    // baixo e acorde: saem junto com a peça que a pessoa tocou
    function base([raiz, tipo], tr, quando = 0) { if (!ac) return; const r = (((raiz + tr) % 12) + 12) % 12, m = (x) => 52 + (((r + x - 52) % 12) + 12) % 12; onda("triangle", hz(36 + r) * 1.01, hz(36 + r), .38, .7, quando); onda("sine", hz(48 + r) * 1.005, hz(48 + r), .16, .6, quando); for (const x of [0, tipo === "m" ? 3 : 4, 7]) onda("triangle", hz(m(x)) * 1.002, hz(m(x)), .075, .9, quando); }
    function bateria(estilo, casa, quando = 0) {
      if (!ac) return; const [k, s, h] = BATE[estilo] || BATE.pop;
      if (k[casa] === "x") onda("sine", 150, 45, .55, .22, quando);
      if (s[casa] === "x") { if (estilo === "bossa") onda("triangle", 900, 700, .1, .05, quando); else { chiado("bandpass", 1900, .3, .14, quando); onda("triangle", 210, 140, .13, .09, quando); } }
      if (h[casa] === "x") chiado("highpass", 8000, casa % 4 === 2 ? .1 : .055, .045, quando);
    }
    const erro = () => { if (!ac) return; onda("sawtooth", 130, 60, .22, .28, 0); chiado("lowpass", 700, .18, .15, 0); };
    return { ligar, nota, base, bateria, erro };
  }
  window.TECLADINHO_SOM = { criar, TIMBRE, BATE };
})();
