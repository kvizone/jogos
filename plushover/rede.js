// Salas do Plushover (Firebase Realtime Database, projeto só do jogo).
// Cada aparelho cuida da própria personagem e conta aos outros onde ela está, dez vezes por segundo.
// A pista não passa pela rede: todos partem do mesmo relógio e do mesmo sorteio, então ela se mexe igual para todo mundo.
const CONFIG = { apiKey: 'AIzaSyDmYtcPwR0YpBvEHur92tO2g41tUS0HcMg', authDomain: 'plushover-2fcc0.firebaseapp.com', databaseURL: 'https://plushover-2fcc0-default-rtdb.firebaseio.com', projectId: 'plushover-2fcc0', storageBucket: 'plushover-2fcc0.firebasestorage.app', messagingSenderId: '123870046575', appId: '1:123870046575:web:1cdb19934e44628d05609a' };
const V = 'https://www.gstatic.com/firebasejs/10.12.2/', VELHA = 7200000;
export const R = { cod: '', n: -1, lista: [], info: null, aoMudar() {}, aoPos() {}, aoLance() {}, aoLargar() {} };
let F = null, db = null, uid = null, defasa = 0, abrindo = null, soltar = [], eu = null, largou = 0, ligado = false;
const espera = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('demorou')), ms))]);
export const agora = () => Date.now() + defasa;
function conecta() {
  return abrindo ??= espera((async () => {
    const [A, B, D] = await Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js'), import(V + 'firebase-database.js')]); F = D; const app = A.initializeApp(CONFIG, 'plushover');
    if (db) { /* já ligado numa tentativa anterior */ } else if (window.__redeTeste) { db = D.getDatabase(app); D.connectDatabaseEmulator(db, '127.0.0.1', window.__redeTeste.porta, { mockUserToken: { sub: window.__redeTeste.uid } }); uid = window.__redeTeste.uid; }
    else { uid = (await B.signInAnonymously(B.getAuth(app))).user.uid; db = D.getDatabase(app); }
    if (!ligado) D.onValue(D.ref(db, '.info/serverTimeOffset'), (s) => { defasa = s.val() || 0; });
    ligado = true; await new Promise((ok) => { D.onValue(D.ref(db, '.info/connected'), (s) => { if (s.val()) { ok(); if (R.n >= 0) ocupa(); } }); });   // se a internet piscar, a vaga volta sozinha
  })(), 9000).catch((e) => { abrindo = null; throw e; });
}
const r = (p) => F.ref(db, `salas/${R.cod}/${p}`);
const cartao = () => ({ uid, nome: eu.nome, bicho: eu.bicho, roupa: Object.values(eu.roupa).join(',') });
function ocupa() { const v = r('vagas/' + R.n); F.onDisconnect(v).remove().catch(() => {}); return F.set(v, cartao()).catch(() => {}); }
const viva = (i) => i && agora() - i.criada < VELHA;
const cheia = (v) => Object.values(v || {}).filter(Boolean).length >= 5;
export async function olha(cod) { await conecta(); R.cod = cod; const [i, v] = await espera(Promise.all([F.get(r('info')), F.get(r('vagas'))]), 8000); R.vistos = Object.values(v.val() || {}).map((j) => j?.bicho); return !viva(i.val()) || !v.val() ? 'nao' : cheia(v.val()) ? 'cheia' : 'ok'; }
export async function cria(sorteia, quem) {
  await conecta(); eu = quem; for (let k = 0; k < 6; k++) { R.cod = sorteia(); const i = (await espera(F.get(r('info')), 8000)).val(); if (viva(i)) continue; await espera(F.set(r('info'), { dono: uid, criada: F.serverTimestamp(), fase: 'sala' }), 8000);
    if (i) await Promise.all([0, 1, 2, 3, 4].map((n) => F.remove(r('vagas/' + n)).catch(() => {})).concat(F.remove(r('lances')).catch(() => {}))); await senta(); return R.cod; } throw new Error('sem código livre');
}
export async function entra(cod, quem) { await conecta(); eu = quem; R.cod = cod; if (await olha(cod) !== 'ok') return false; return senta(); }
async function senta() {
  for (let n = 0; n < 5; n++) { const t = await espera(F.runTransaction(r('vagas/' + n), (v) => (v ? undefined : cartao()), { applyLocally: false }), 8000).catch(() => null); if (!t?.committed) continue; R.n = n; F.onDisconnect(r('vagas/' + n)).remove().catch(() => {}); escuta(); return true; } return false;
}
function escuta() {
  largou = null; const o = (s) => soltar.push(s);
  o(F.onValue(r('info'), (s) => { const i = s.val(); R.info = i; if (!i) { R.aoMudar(); return; } const l = i.largada || 0, nova = largou !== null && l > largou && i.fase === 'corre'; largou = l; if (nova) R.aoLargar(l, i.pista || 1); else R.aoMudar(); }));
  o(F.onValue(r('vagas'), (s) => { const v = s.val() || {}; R.lista = [0, 1, 2, 3, 4].filter((n) => v[n]).map((n) => ({ n, ...v[n], minha: n === R.n })); R.aoMudar(); }));
  const pos = (s) => { if (+s.key !== R.n) R.aoPos(+s.key, s.val()); }; o(F.onChildAdded(r('pos'), pos)); o(F.onChildChanged(r('pos'), pos));
  o(F.onChildAdded(r('lances'), (s) => { const v = s.val(); R.aoLance(+v.de, v.tipo, v.dado); }));
}
export function atualiza(quem) { eu = quem; if (R.n >= 0) F.set(r('vagas/' + R.n), cartao()).catch(() => {}); }
export const ocupados = () => R.lista.filter((j) => j.n !== R.n).map((j) => j.bicho);
export const souDona = () => !!R.info && R.info.dono === uid;
export const temDona = () => !!R.info && R.lista.some((j) => j.uid === R.info.dono);
export async function larga() { await F.remove(r('lances')).catch(() => {}); return F.update(r('info'), { fase: 'corre', largada: Math.round(agora() + 11000), pista: 1 + Math.floor(Math.random() * 1e6) }); }
export const manda = (txt) => { if (R.n >= 0) F.set(r('pos/' + R.n), txt).catch(() => {}); };
export const lance = (tipo, dado) => { if (R.n >= 0) F.push(r('lances'), { de: String(R.n), tipo, dado: String(dado) }).catch(() => {}); };
export function sai() { if (R.n < 0) return; for (const f of soltar) f(); soltar = []; const v = r('vagas/' + R.n); R.n = -1; F.onDisconnect(v).cancel().catch(() => {}); F.remove(v).catch(() => {}); R.lista = []; R.info = null; }
