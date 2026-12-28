// Testes das regras: node toc-da-gata/ferramentas/testes.js
const M = require("../motor.js"), { semente, partida, JOGADORES } = require("./simular.js"), D = M.D, PASSO = 1 / 120;
let ok = 0, ruim = 0; const t = (nome, c, d = "") => { if (c) ok++; else { ruim++; console.log("FALHOU:", nome, d); } };
// monta uma fila escolhida, da frente para trás, com cores alternadas atrás para não atrapalhar
function mesa(frente, s0 = 1200) {
  const j = M.criar({ sorte: semente(3), ajuste: { velocidade: 10, acelera: 0, perto: 0 } }); let id = 9000; j.fila.length = 0;
  const ks = frente.split(""); while (s0 - ks.length * D > -80) ks.push(ks[ks.length - 1] === "c" ? "v" : "c");
  ks.forEach((k, i) => j.fila.push({ id: id++, k, s: s0 - i * D, some: 0 })); return j;
}
const roda = (j, seg) => { const ev = []; for (let i = 0; i < seg / PASSO; i++) { j.passo(PASSO); ev.push(...j.eventos.splice(0)); } return ev; };
const angulo = (j, i) => { const p = M.em(j.fila[i].s); return Math.atan2(p[1], p[0]); };
const cores = (j, n) => j.fila.slice(0, n).map((b) => b.k).join("");
const trios = (ev) => ev.filter((e) => e.tipo === "sumiu");
const colada = (j) => j.fila.every((b, i) => !i || Math.abs(j.fila[i - 1].s - b.s - D) < 1);

{ // pegar
  const j = mesa("razvrazv"); const n = j.fila.length; t("pega a que está na mira", j.quemPega(angulo(j, 2)) === 2); j.tocar(angulo(j, 2)); const ev = roda(j, .5);
  t("bolinha vai para a pata", j.gata.estado === "segura" && j.gata.cor === "z"); t("sai da fila", cores(j, 7) === "ravrazv" && j.fila.length >= n - 1); t("não pontua", !trios(ev).length && j.pontos === 0); roda(j, 1); t("a fila fecha o buraco", colada(j)); }
{ // pegar a do meio junta as pontas: some sem jogar nada
  const j = mesa("avrrzrav"); j.tocar(angulo(j, 4)); const ev = roda(j, 1.6);
  t("pegar junta três e some", trios(ev).length === 1 && j.pontos === 30, j.pontos); t("sobra a azul na pata", j.gata.cor === "z"); t("fila certa depois", cores(j, 4) === "avav", cores(j, 5)); t("fecha de novo", colada(j)); }
function joga(frente, cor, alvo, lado = 0) { // põe a cor na pata e joga na posição pedida
  const j = mesa(frente); Object.assign(j.gata, { estado: "segura", cor, t: 0 }); const s = alvo < 0 ? j.fila[0].s + D * .5 : (j.fila[alvo].s + j.fila[alvo + 1].s) / 2 + lado, p = M.em(s + 2), a = Math.atan2(p[1], p[0]); t("toque de jogar aceito", j.tocar(a)); return { j, ev: roda(j, 2.4) }; }
{ const { j, ev } = joga("varrzvaz", "r", 2); t("3 iguais valem 30", j.pontos === 30 && trios(ev)[0].q === 3, j.pontos); t("somem as três", cores(j, 5) === "vazva", cores(j, 5)); t("pata vazia", j.gata.estado === "vazia" && !j.gata.cor); }
{ const { j } = joga("varrvrzv", "z", 3); t("jogar cor errada só entra na fila", j.pontos === 0 && cores(j, 9) === "varrzvrzv", cores(j, 9)); t("sem sobreposição", colada(j)); }
{ const { j } = joga("rravz", "r", -1); t("entra na ponta da frente", j.pontos === 30 && cores(j, 3) === "avz", cores(j, 3)); }
{ // 4 e 5 iguais
  const j = mesa("vrrzrrav"); j.tocar(angulo(j, 3)); roda(j, 1.6); t("4 iguais valem 60", j.pontos === 60, j.pontos);
  const { j: k } = joga("vrrzrrav", "r", 2); t("só um lado: 30", k.pontos === 30, k.pontos); // rr+r | z | rr -> some 3, sobra z e rr
  const q = mesa("vrrrrrav"); roda(q, .6); t("5 iguais valem 100", q.pontos === 100, q.pontos); const s = mesa("vrrrrrrav"); roda(s, .6); t("6 iguais valem 150", s.pontos === 150, s.pontos); }
{ // sequência: some o azul, as rosas se encontram e valem o dobro
  const { j, ev } = joga("vrrzzrav", "z", 3); const l = trios(ev); t("sequência conta em dobro", l.length === 2 && l[1].nivel === 2 && j.pontos === 30 + 60, JSON.stringify(l.map((e) => [e.q, e.nivel, e.ganho]))); t("maior sequência", j.maiorCadeia === 2); t("sobra certo", cores(j, 2) === "va"); }
{ const { j } = joga("vaarrzzraav", "z", 5); t("sequência de três: 30 + 60 + 120... com 4 iguais", j.pontos === 30 + 60 + 60 * 3, j.pontos); }
{ // par que se encontra sem formar trio não vale sequência depois
  const { j } = joga("vazzac", "z", 2); t("par encostado não some", j.pontos === 30 && cores(j, 3) === "vaa", cores(j, 4) + j.pontos); Object.assign(j.gata, { estado: "segura", cor: "a", t: 0 }); const p = M.em((j.fila[1].s + j.fila[2].s) / 2); j.tocar(Math.atan2(p[1], p[0])); roda(j, 2); t("trio seguinte vale 30, sem dobrar", j.pontos === 60, j.pontos); }
{ // derrota
  const j = mesa("ravzcravzc", M.FIM - 5); const ev = roda(j, 1); t("cair no buraco termina", j.fim && ev.some((e) => e.tipo === "caiu")); const p = j.pontos, s = j.fila[0].s; j.passo(1); t("depois do fim nada anda", j.fila[0].s === s && j.pontos === p && !j.tocar(0)); }
{ // toques em horas ruins
  const j = mesa("razvrazv"); t("mira no vazio não faz nada", !mesa("ra", 200).tocar(Math.PI / 2)); j.tocar(angulo(j, 2)); j.tocar(angulo(j, 5)); j.tocar(angulo(j, 5)); roda(j, 1.2); t("toque adiantado vale depois", j.gata.estado === "vazia" && j.fila.length >= 8 && colada(j), j.gata.estado); }
{ // a volta de dentro tampa a de fora
  const j = mesa("ravzc".repeat(8), M.FIM * .8); const c = M.cruzamentos(-1); t("mira cruza mais de uma volta", c.length >= 2); const i = j.quemPega(-1); t("pega a de dentro", Math.abs(j.fila[i].s - c.find((s) => s <= j.fila[0].s + D)) < D, j.fila[i].s); }
// partidas inteiras com toques ao acaso: nada pode quebrar
let menor = 1e9, total = 0;
for (let s = 1; s <= 300; s++) {
  const r = semente(s), j = M.criar({ sorte: r }); let pontos = 0; j.margem = s % 3 ? 0 : 400;
  while (!j.fim && j.tempo < 400) {
    if (r() < .05) j.tocar(r() * 6.3 - 3.15); j.passo(r() < .02 ? .05 : PASSO);
    for (const e of j.eventos.splice(0)) if (e.tipo === "sumiu") pontos += e.ganho;
    const f = j.fila; let bom = f.length > 0 && Number.isFinite(j.pontos) && j.pontos === pontos && new Set(f.map((b) => b.id)).size === f.length; for (let i = 0; i < f.length; i++) if (!M.CORES.includes(f[i].k) || !Number.isFinite(f[i].s)) bom = false; if ((j.gata.estado === "segura") !== (j.gata.cor !== null) && !["traz", "prepara"].includes(j.gata.estado)) bom = false;
    if (!bom) { t("partida ao acaso " + s, false, JSON.stringify([j.gata, f.length, j.pontos, pontos])); break; }
  }
  t("partida ao acaso termina " + s, j.fim, j.tempo); menor = Math.min(menor, j.tempo); total += j.tempo;
}
{ const j = partida(JOGADORES.bom, 5); t("pontuação cabe no ranking (até 99.999)", j.pontos > 0 && j.pontos < 99999 && Number.isInteger(j.pontos), j.pontos); }
console.log(`${ok} testes certos, ${ruim} com problema. Toques ao acaso: ${Math.round(total / 300)} s em média, ${Math.round(menor)} s a mais curta.`); process.exit(ruim ? 1 : 0);
