// Máquina PRISMO: telas de conta (cadastro, login, senha, minha conta, avatar, privacidade).
// Usado pela máquina e pelo site, pra quem entra num estar logado no outro também.
import { abrirBanco, Recusa, NOMES, bicharadaCompleta } from './banco.js?v=32';

const BASE = new URL('.', import.meta.url).href;
export const imgBichinho = t => `${BASE}img/${t}.webp?v=2`;
// avatares: só os personagens principais
export const AVATARES = ['gata', 'pitu', 'madame', 'capuz', 'urso'];
export const avatarDe = eu => (eu?.avatar && AVATARES.includes(eu.avatar) ? eu.avatar : 'gata');
const COR_AVATAR = { gata: '#ffb11f', pitu: '#c9f1ff', madame: '#b9a3ff', capuz: '#53d37e', urso: '#ffb3c7', gata_natal: '#53d37e', pitu_natal: '#ffb3c7', madame_natal: '#c9f1ff', capuz_natal: '#ff8f8f', urso_natal: '#53d37e',
  capivara: '#c9f1ff', sapo: '#ffb3c7', raposa: '#8fd9f2', pinguim: '#ffb11f', polvo: '#c8f2a8', axolote: '#b9a3ff', abelha: '#ff8fc0', dino: '#ffb11f', tubarao: '#ffb3c7', caranguejo: '#8fd9f2', coruja: '#b9a3ff', tartaruga: '#ffd9b8', preguica: '#c8f2a8',
  avestruz: '#ffb3c7', aguia: '#8fd9f2', burro: '#ffe08a', borboleta: '#c8f2a8', cachorro: '#8fd9f2', cabra: '#c8f2a8', carneiro: '#b9a3ff', camelo: '#8fd9f2', cobra: '#ffb3c7', coelho: '#c8f2a8', cavalo: '#c9f1ff', elefante: '#ffe08a', galo: '#8fd9f2', gato: '#b9a3ff', jacare: '#ffe08a', leao: '#8fd9f2', macaco: '#c8f2a8', porco: '#c9f1ff', pavao: '#ffe08a', peru: '#c9f1ff', touro: '#ffb3c7', tigre: '#c9f1ff', urso_pardo: '#c8f2a8', veado: '#8fd9f2', vaca: '#ffb3c7' };
// coroa de quem completou o The Animals Game (fica por cima do avatar)
export const temCoroa = eu => bicharadaCompleta(eu);
export const COROA = '<svg class="coroa" viewBox="0 0 60 42" aria-label="The Animals Game completo" role="img"><path d="M6 36 L3 11 L17 21 L30 4 L43 21 L57 11 L54 36 Z" fill="#ffc93b" stroke="#171614" stroke-width="4.5" stroke-linejoin="round"/><circle cx="30" cy="27" r="4" fill="#f8135b"/><circle cx="16" cy="29" r="2.8" fill="#0134a7"/><circle cx="44" cy="29" r="2.8" fill="#0134a7"/></svg>';
export const corAvatar = t => COR_AVATAR[t] || '#ffb11f';

const CSS = `
.pc-d { padding: 0; border: 0; background: transparent; width: min(440px, 100vw); max-width: 100vw; max-height: 100dvh; margin: auto auto 0; color: #171614; font-family: Unbounded, U, system-ui, sans-serif; font-weight: 600; overflow: visible; }
.pc-d::backdrop { background: rgba(15, 10, 45, .62); }
.pc-d[open] { animation: pc-sobe .3s cubic-bezier(.2, .9, .3, 1.05); }
@keyframes pc-sobe { from { translate: 0 50px; opacity: 0; } }
@media (min-width: 560px) { .pc-d { margin: auto; } .pc-d .pc-f { border-radius: 30px; } }
.pc-f { position: relative; max-height: 92dvh; overflow: auto; padding: 16px 24px calc(28px + env(safe-area-inset-bottom)); background: #fff6e6; border-radius: 30px 30px 0 0; }
.pc-f.pc-com-pel { overflow: visible; padding-top: 0; margin-top: 90px; }
.pc-d.pc-modal { margin: auto; width: min(380px, calc(100vw - 32px)); }
.pc-d.pc-modal .pc-f { border-radius: 30px; text-align: center; padding: 26px 22px 22px; overflow: visible; }
.pc-alca { width: 44px; height: 5px; border-radius: 9px; background: #d9cec2; margin: 0 auto 14px; }
.pc-x { position: absolute; top: 18px; right: 18px; width: 40px; height: 40px; border: 0; border-radius: 50%; background: #efe6dc; color: #171614; font: 800 15px/1 system-ui; cursor: pointer; }
.pc-d h2 { margin: 6px 48px 6px 0; font-size: 25px; line-height: 1.12; font-weight: 800; }
.pc-d .pc-centro h2, .pc-d.pc-modal h2 { margin: 8px auto 6px; }
.pc-d p { margin: 0; font-size: 13px; line-height: 1.5; }
.pc-sub { opacity: .72; margin-bottom: 14px !important; }
.pc-centro { text-align: center; }
.pc-d label { display: block; margin: 12px 0 6px 4px; font-size: 11px; font-weight: 800; letter-spacing: .5px; opacity: .7; }
.pc-campo { position: relative; }
.pc-d input { width: 100%; height: 52px; padding: 0 16px; font: 600 16px Unbounded, U, system-ui, sans-serif; color: #171614; background: #fff; border: 0; border-radius: 14px; box-shadow: inset 0 0 0 2px #ece2d7; outline: none; }
.pc-d input:focus { box-shadow: inset 0 0 0 2px #0134a7; }
.pc-d input[aria-invalid="true"] { box-shadow: inset 0 0 0 2px #f8135b; }
.pc-olho { position: absolute; right: 6px; top: 6px; width: 40px; height: 40px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 10px; background: none; color: #171614; opacity: .55; cursor: pointer; }
.pc-olho:hover, .pc-olho[aria-pressed="true"] { opacity: .9; }
.pc-d input[type="password"], .pc-d input[data-senha] { padding-right: 50px; }
.pc-dica { font-size: 11px !important; margin: 6px 4px 0 !important; opacity: .6; }
.pc-erro { min-height: 18px; margin: 8px 4px 0 !important; font-size: 12px !important; font-weight: 800; color: #c4003c; }
.pc-erro.pc-ok { color: #0a7a3c; }
.pc-btn { display: block; width: 100%; height: 56px; margin-top: 14px; border: 0; border-radius: 99px; font: 800 15px Unbounded, U, system-ui, sans-serif; color: #fff6e6; background: #f8135b; cursor: pointer; }
.pc-btn:active:not(:disabled) { translate: 0 2px; }
.pc-btn:disabled { opacity: .55; cursor: default; }
.pc-btn.az { background: #0134a7; } .pc-btn.cl { background: #efe6dc; color: #171614; } .pc-btn.v { background: #53d37e; color: #171614; }
.pc-lk { display: block; margin: 14px auto 0; padding: 4px; border: 0; background: none; text-align: center; font: 800 13px Unbounded, U, system-ui, sans-serif; color: #171614; cursor: pointer; }
.pc-lk u, .pc-mini u { text-underline-offset: 3px; }
.pc-lk span { font-weight: 600; }
.pc-mini { text-align: center; font-size: 11px !important; opacity: .65; margin-top: 12px !important; }
.pc-mini button { padding: 0; border: 0; background: none; font: inherit; color: inherit; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.pc-pel { display: block; width: 170px; height: 170px; margin: -86px auto 0; object-fit: contain; }
.pc-selo { display: inline-block; padding: 5px 12px; border-radius: 99px; background: #ffb11f; font-size: 11px; font-weight: 800; }
.pc-balao { position: relative; margin: 10px 0 14px; padding: 16px; text-align: left; font-size: 16px; line-height: 1.35; font-weight: 800; background: #fff; border-radius: 22px; }
.pc-balao::after { content: ""; position: absolute; left: 50%; top: -12px; translate: -50% 0; border: 12px solid transparent; border-top: 0; border-bottom-color: #fff; }
.pc-ilu { display: block; width: 150px; height: 150px; margin: 4px auto 0; object-fit: contain; }
.pc-topo { display: flex; align-items: center; gap: 14px; margin: 4px 48px 0 0; }
.pc-av { position: relative; flex: none; width: 72px; height: 72px; padding: 0; border: 0; border-radius: 50%; cursor: pointer; }
.pc-av span { display: block; width: 100%; height: 100%; border-radius: 50%; overflow: hidden; }
.pc-av img { display: block; width: 100% !important; height: 100% !important; max-width: none; object-fit: contain; transform: scale(1.5); transform-origin: 50% 36%; margin: 0 !important; }   /* bichinho centralizado e maior, igual em qualquer aparelho */
.pc-av .coroa { position: absolute; left: 50%; top: -20px; width: 42px; translate: -50% 0; rotate: -8deg; }
.pc-av i { position: absolute; right: -2px; bottom: -2px; width: 26px; height: 26px; border-radius: 50%; background: #fff; display: grid; place-items: center; box-shadow: 0 2px 8px rgba(23, 22, 20, .18); }
.pc-av i svg { width: 13px; height: 13px; }
.pc-topo h2 { margin: 0; word-break: break-word; }
.pc-topo p { opacity: .65; word-break: break-all; }
.pc-card { display: flex; align-items: center; gap: 12px; width: 100%; margin-top: 10px; padding: 14px 16px; border: 0; border-radius: 18px; background: #fff; text-align: left; font: 600 12px Unbounded, U, system-ui, sans-serif; color: #171614; cursor: pointer; }
.pc-card b { display: block; font-size: 14px; margin-bottom: 2px; } .pc-card span { opacity: .65; } .pc-card em { margin-left: auto; font-style: normal; font-weight: 800; opacity: .4; }
.pc-perigo { display: block; margin: 20px auto 0; padding: 4px; border: 0; background: none; font: 800 12px Unbounded, U, system-ui, sans-serif; color: #c4003c; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.pc-discreto { display: block; margin: 6px auto 0; padding: 6px; border: 0; background: none; font: 600 12px Unbounded, U, system-ui, sans-serif; color: #171614; opacity: .55; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.pc-discreto:first-of-type { margin-top: 18px; }
.pc-nomel { display: flex; align-items: center; gap: 8px; min-width: 0; }
.pc-nomel h2 { min-width: 0; }
.pc-nomel input { height: 38px; padding: 0 10px; font-size: 16px; font-weight: 800; min-width: 0; flex: 1; }
.pc-lapis { flex: none; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 50%; background: #fff; display: grid; place-items: center; box-shadow: 0 2px 8px rgba(23, 22, 20, .18); cursor: pointer; }
.pc-lapis svg { width: 14px; height: 14px; }
.pc-lapis:disabled { opacity: .5; }
.pc-grade { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-top: 14px; }
.pc-op { padding: 10px 6px; border: 0; border-radius: 20px; background: #fff; font: 800 12px Unbounded, U, system-ui, sans-serif; color: #171614; cursor: pointer; }
.pc-op span { display: block; width: 96px; height: 96px; margin: 0 auto 6px; border-radius: 50%; overflow: hidden; }
.pc-op img { display: block; width: 100% !important; height: 100% !important; max-width: none; object-fit: contain; transform: scale(1.5); transform-origin: 50% 36%; margin: 0 !important; }
.pc-op[aria-pressed="true"] { box-shadow: inset 0 0 0 3px #0134a7; }
.pc-op[aria-pressed="true"]::after { content: " ✓"; color: #0134a7; }
.pc-lista { margin: 12px 0 0; padding: 0; list-style: none; display: grid; gap: 10px; }
.pc-lista li { padding: 12px 14px; font-size: 12px; line-height: 1.5; background: #fff; border-radius: 14px; }
.pc-lista b { display: block; font-size: 13px; margin-bottom: 2px; }
.pc-choro { display: block; width: 160px; margin: -96px auto 0; }
.pc-modal .pc-pel { width: 130px; height: 130px; margin-top: -90px; }
@media (max-width: 559px) and (max-height: 860px) {
  .pc-f { max-height: calc(100dvh - 12px); padding-top: 12px; padding-bottom: calc(18px + env(safe-area-inset-bottom)); }
  .pc-f.pc-com-pel { margin-top: 0; padding-top: 14px; overflow: auto; }
  .pc-d:not(.pc-modal) .pc-pel { width: 96px; height: 96px; margin: 0 auto -4px; }
  .pc-d h2 { font-size: 21px; }
  .pc-sub { margin-bottom: 8px !important; }
  .pc-d label { margin: 8px 0 4px 4px; }
  .pc-d input { height: 46px; }
  .pc-btn { height: 50px; margin-top: 12px; }
  .pc-lk { margin-top: 8px; }
}
@media (prefers-reduced-motion: reduce) { .pc-d[open] { animation: none; } }
`;
const OLHO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const OLHO_FECHADO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>';
const ICONE_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="#171614" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
const ICONE_LAPIS = '<svg viewBox="0 0 24 24" fill="none" stroke="#171614" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16z"/></svg>';
const CHORO = `<svg class="pc-choro" viewBox="0 0 220 200" aria-hidden="true"><g stroke="#171614" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
<path d="M58 70 L66 26 L88 48" fill="#ffb11f"/><path d="M30 190 C26 150 40 120 110 118 C180 120 194 150 190 190 Z" fill="#ffb11f"/>
<ellipse cx="110" cy="92" rx="74" ry="70" fill="#ffb11f"/><ellipse cx="110" cy="102" rx="52" ry="50" fill="#fff6e6"/>
<path d="M58 92 C60 62 82 50 110 50 C140 50 162 62 162 92 C150 80 140 92 130 82 C120 94 104 84 96 94 C86 84 74 96 58 92 Z" fill="#171614"/>
<path d="M78 112 Q88 104 98 112" fill="none"/><path d="M122 112 Q132 104 142 112" fill="none"/><path d="M96 140 Q103 130 110 140 Q117 150 124 140" fill="none"/></g>
<path d="M84 118 C80 135 76 150 82 168 C88 152 90 136 88 118 Z" fill="#8fd3ff" stroke="#171614" stroke-width="4"/>
<path d="M136 118 C140 135 144 150 138 168 C132 152 130 136 132 118 Z" fill="#8fd3ff" stroke="#171614" stroke-width="4"/>
<ellipse cx="72" cy="128" rx="10" ry="6" fill="#ff8fb0"/><ellipse cx="148" cy="128" rx="10" ry="6" fill="#ff8fb0"/></svg>`;

const campo = (id, rotulo, tipo = 'text', extra = '') => `<label for="${id}">${rotulo}</label><div class="pc-campo"><input id="${id}" type="${tipo}" ${extra}>${tipo === 'password' ? `<button type="button" class="pc-olho" data-olho="${id}" aria-label="Mostrar senha" aria-pressed="false">${OLHO}</button>` : ''}</div>`;
const CAMPOS_CADASTRO = campo('pc-email', 'E-MAIL', 'email', 'autocomplete="email" inputmode="email" required') +
  campo('pc-senha', 'SENHA', 'password', 'autocomplete="new-password" minlength="6" required') + '<p class="pc-dica">Mínimo de 6 caracteres</p>' +
  campo('pc-nome', 'NOME DE USUÁRIO', 'text', 'maxlength="12" autocomplete="nickname" placeholder="Até 12 letras"');
const limpaNome = s => s.trim().replace(/\s+/g, ' ').slice(0, 12);
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
export function tempoBonito(s = 0) { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}h${String(m).padStart(2, '0')}` : `${m} min`; }

let instancia = null;
// guarda o e-mail de quem já entrou neste aparelho, para oferecer o login em vez de criar conta de novo
const LEMBRA = 'prismo-conta';
export function contaLembrada() { try { return localStorage.getItem(LEMBRA) || ''; } catch { return ''; } }
function lembrar(email) { try { email ? localStorage.setItem(LEMBRA, email) : localStorage.removeItem(LEMBRA); } catch {} }
// opcoes.aoAbrirColecao(): o que fazer quando a pessoa toca em "Minha coleção"
export async function iniciarConta(opcoes = {}) {
  if (instancia) return instancia;
  const B = await abrirBanco(opcoes);
  if (!document.getElementById('pc-css')) { const st = document.createElement('style'); st.id = 'pc-css'; st.textContent = CSS; document.head.append(st); }
  const d = document.createElement('dialog'); d.className = 'pc-d'; d.setAttribute('aria-label', 'Conta');
  document.body.append(d);
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  let aoFechar = null;   // quem abriu pode querer saber quando a janela fechou
  d.addEventListener('close', () => { const f = aoFechar; aoFechar = null; f?.(); });
  let eu = null, conta = null, telaAtual = null, antes = null;
  B.aoMudarEu(p => { eu = p; if (d.open && telaAtual === 'conta') abrir('conta'); });
  B.aoMudarConta(c => { conta = c; if (c && !c.anonima && c.email) lembrar(c.email); });

  const $ = s => d.querySelector(s);
  function montar(html, { modal = false, comPel = false } = {}) {
    d.classList.toggle('pc-modal', modal);
    d.innerHTML = `<div class="pc-f${comPel ? ' pc-com-pel' : ''}">${modal || comPel ? '' : '<div class="pc-alca"></div>'}${modal ? '' : '<button type="button" class="pc-x" aria-label="Fechar">✕</button>'}${html}</div>`;
    $('.pc-x')?.addEventListener('click', () => d.close());
    d.querySelectorAll('[data-olho]').forEach(b => b.addEventListener('click', () => {
      const i = d.querySelector('#' + b.dataset.olho), ver = i.type === 'password';
      i.type = ver ? 'text' : 'password'; b.innerHTML = ver ? OLHO_FECHADO : OLHO;
      b.setAttribute('aria-label', ver ? 'Esconder senha' : 'Mostrar senha'); b.setAttribute('aria-pressed', String(ver));
    }));
    d.querySelectorAll('[data-ir]').forEach(b => b.addEventListener('click', () => abrir(b.dataset.ir)));
    if (!d.open) d.showModal();
    d.querySelector('input')?.focus({ preventScroll: true });
  }
  async function enviar(btn, acao, okMsg) {
    const erro = $('.pc-erro'); erro.textContent = ''; erro.classList.remove('pc-ok');
    d.querySelectorAll('input').forEach(i => i.removeAttribute('aria-invalid'));
    btn.disabled = true;
    try { await acao(); if (okMsg) { erro.textContent = okMsg; erro.classList.add('pc-ok'); } return true; }
    catch (e) {
      erro.textContent = e instanceof Recusa ? e.motivo : 'Não deu certo agora. Tente de novo.';
      const m = erro.textContent;
      const alvo = /senha/i.test(m) ? '#pc-senha' : /e-mail/i.test(m) ? '#pc-email' : null;
      if (alvo) $(alvo)?.setAttribute('aria-invalid', 'true');
      return false;
    } finally { btn.disabled = false; }
  }
  const bichinhosSemConta = () => (conta?.anonima && eu ? Object.values(eu.colecao || {}).reduce((a, b) => a + b, 0) : 0);

  function abrir(tela, dados = {}) {
    antes = telaAtual; telaAtual = tela;
    if (tela === 'salvar' || tela === 'criar') {
      const salvar = tela === 'salvar', t = dados.tipo || eu?.ultimo || 'gata';
      if (dados.aoFechar) aoFechar = dados.aoFechar;
      montar((salvar ? `<img class="pc-pel" src="${imgBichinho(t)}" alt=""><div class="pc-centro"><span class="pc-selo">${dados.pendente ? 'VOCÊ PEGOU!' : 'NOVO NA COLEÇÃO'}</span><h2>Salve seu bichinho na coleção!</h2><p class="pc-sub">${dados.pendente ? 'Crie uma conta para guardar. Se sair sem salvar, ele volta para a máquina.' : 'Crie uma conta e seus bichinhos ficam guardados.'}</p></div>`
        : '<h2 style="margin-bottom:8px">Criar conta</h2>') +
        `<form novalidate>${CAMPOS_CADASTRO}<p class="pc-erro" role="alert"></p><button class="pc-btn" type="submit">${salvar ? 'CRIAR CONTA E SALVAR' : 'CRIAR CONTA'}</button></form>
        <button type="button" class="pc-lk" data-ir="entrar"><span>Já tem conta?</span> <u>Entrar</u></button>
        ${salvar ? `<p class="pc-mini"><button type="button" data-fecha>${dados.pendente ? 'Sair sem salvar' : 'Agora não'}</button></p>` : '<p class="pc-mini">Ao criar a conta você concorda com a <button type="button" data-ir="privacidade">privacidade</button>. Nada de e-mail de propaganda.</p>'}`, { comPel: salvar });
      if (dados.email) $('#pc-email').value = dados.email;
      if (eu?.apelido) $('#pc-nome').value = eu.apelido;
      $('[data-fecha]')?.addEventListener('click', () => d.close());
      $('form').addEventListener('submit', async e => {
        e.preventDefault();
        const ok = await enviar(e.submitter || $('.pc-btn'), () => B.criarConta($('#pc-email').value.trim(), $('#pc-senha').value, limpaNome($('#pc-nome').value)));
        if (ok) { d.close(); opcoes.aviso?.(salvar ? 'Bichinho salvo na sua coleção!' : 'Conta criada!'); }
      });
    } else if (tela === 'entrar') {
      const convite = !!dados.convite;
      montar(`<h2>Oi de novo!</h2><p class="pc-sub">${convite ? 'Entre na sua conta para jogar e guardar os bichinhos na sua coleção.' : 'Entre para ver sua coleção e continuar jogando.'}</p>
        <form novalidate>${campo('pc-email', 'E-MAIL', 'email', 'autocomplete="email" inputmode="email" required')}${campo('pc-senha', 'SENHA', 'password', 'autocomplete="current-password" required')}
        <p class="pc-erro" role="alert"></p><button class="pc-btn az" type="submit">ENTRAR</button></form>
        <button type="button" class="pc-lk" data-ir="esqueci"><u>Esqueci a senha</u></button>
        <button type="button" class="pc-lk" style="margin-top:6px" data-ir="criar"><span>Não tem conta?</span> <u>Criar conta</u></button>
        ${convite ? '<p class="pc-mini"><button type="button" data-fecha>Jogar sem entrar</button></p>' : ''}`);
      const email0 = dados.email || contaLembrada();
      if (email0) { $('#pc-email').value = email0; $('#pc-senha').focus({ preventScroll: true }); }
      $('[data-fecha]')?.addEventListener('click', () => d.close());
      $('form').addEventListener('submit', async e => {
        e.preventDefault();
        const email = $('#pc-email').value.trim(), senha = $('#pc-senha').value;
        if (!dados.confirmado && bichinhosSemConta() > 0) { abrir('aviso', { email, senha }); return; }
        const ok = await enviar($('.pc-btn'), () => B.entrar(email, senha));
        if (ok) { d.close(); opcoes.aviso?.('Oi de novo!'); }
      });
    } else if (tela === 'aviso') {
      const n = bichinhosSemConta();
      montar(`<img class="pc-pel" src="${imgBichinho('pitu')}" alt=""><h2>Você tem ${plural(n, 'bichinho', 'bichinhos')} mas não temos onde guardar.</h2><p class="pc-sub">Crie uma conta para guardar na sua coleção.</p>
        <button class="pc-btn" type="button" id="pc-guardar">CRIAR CONTA E GUARDAR</button><button class="pc-btn cl" type="button" id="pc-sair" style="margin-top:10px">SAIR</button>
        <p class="pc-erro" role="alert"></p>`, { modal: true });
      $('#pc-guardar').addEventListener('click', () => abrir('criar', { email: dados.email }));
      $('#pc-sair').addEventListener('click', async () => {   // segue pro login e deixa o bichinho pra trás
        const ok = await enviar($('#pc-sair'), () => B.entrar(dados.email, dados.senha));
        if (ok) { d.close(); opcoes.aviso?.('Oi de novo!'); }
      });
    } else if (tela === 'esqueci') {
      montar(`<h2>Aff... esqueceu a senha é?</h2><p class="pc-sub">Enviaremos um link para o seu email e faz favor de criar uma senha que não vá perder.</p>
        <form novalidate>${campo('pc-email', 'E-MAIL', 'email', 'autocomplete="email" inputmode="email" required')}<p class="pc-erro" role="alert"></p><button class="pc-btn az" type="submit">ENVIAR LINK</button></form>
        <button type="button" class="pc-lk" data-ir="entrar"><u>Voltar para o login</u></button>`);
      if (dados.email) $('#pc-email').value = dados.email;
      $('form').addEventListener('submit', async e => {
        e.preventDefault();
        const email = $('#pc-email').value.trim();
        if (!email) { $('.pc-erro').textContent = 'Escreva seu e-mail primeiro.'; return; }
        if (await enviar($('.pc-btn'), () => B.esqueci(email))) abrir('enviado', { email });
      });
    } else if (tela === 'enviado') {
      montar(`<div class="pc-centro"><img class="pc-ilu" src="${imgBichinho('madame')}" alt=""><div class="pc-balao">Humm... estou sentindo aqui que chegou um e-mail para você de extrema importância...</div>
        <p class="pc-sub">Enviamos para <b id="pc-para"></b>. Se não chegar em alguns minutos, olhe o spam.</p>
        <p class="pc-erro" role="status"></p><button class="pc-btn cl" type="button" id="pc-de-novo">ENVIAR DE NOVO</button>
        <button type="button" class="pc-lk" data-ir="entrar"><u>Voltar para o login</u></button></div>`);
      $('#pc-para').textContent = dados.email;
      $('#pc-de-novo').addEventListener('click', () => enviar($('#pc-de-novo'), () => B.esqueci(dados.email), 'Enviamos de novo!'));
    } else if (tela === 'conta') {
      if (!conta || conta.anonima) return abrir('entrar');
      const av = avatarDe(eu);
      montar(`<div class="pc-topo"><button type="button" class="pc-av" data-ir="avatar" aria-label="Trocar avatar"><span style="background:${corAvatar(av)}"><img src="${imgBichinho(av)}" alt=""></span>${temCoroa(eu) ? COROA : ''}<i>${ICONE_LAPIS}</i></button>
        <div style="min-width:0;flex:1"><div class="pc-nomel"><h2 id="pc-nome-t"></h2><input id="pc-nome" type="text" maxlength="12" autocomplete="nickname" aria-label="Nome de usuário" hidden><button type="button" class="pc-lapis" id="pc-nome-b" aria-label="Editar nome">${ICONE_LAPIS}</button></div><p id="pc-email-t"></p></div></div>
        <p class="pc-erro" role="status"></p>
        <button class="pc-btn cl" type="button" id="pc-sair" style="margin-top:20px">SAIR DA CONTA</button>
        <button type="button" class="pc-discreto" data-ir="privacidade">Privacidade</button>
        <button type="button" class="pc-discreto" data-ir="apagar">Apagar minha conta</button>`);
      $('#pc-nome-t').textContent = eu?.apelido || 'Sem nome'; $('#pc-email-t').textContent = conta.email;
      // nome: o mesmo botãozinho edita e salva, como o do avatar
      const tNome = $('#pc-nome-t'), iNome = $('#pc-nome'), bNome = $('#pc-nome-b');
      let editando = false;
      const editar = (sim) => {
        editando = sim; tNome.hidden = sim; iNome.hidden = !sim;
        bNome.innerHTML = sim ? ICONE_OK : ICONE_LAPIS; bNome.setAttribute('aria-label', sim ? 'Salvar nome' : 'Editar nome');
        if (sim) { iNome.value = eu?.apelido || ''; iNome.focus(); iNome.select(); }
      };
      const salvarNome = async () => {
        const novo = limpaNome(iNome.value);
        if (!novo || novo === (eu?.apelido || '')) { editar(false); return; }
        if (await enviar(bNome, () => B.mudarApelido(novo))) { tNome.textContent = novo; editar(false); }
      };
      bNome.addEventListener('click', () => (editando ? salvarNome() : editar(true)));
      iNome.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); salvarNome(); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); editar(false); } });
      $('#pc-sair').addEventListener('click', async () => { await B.sair(); d.close(); opcoes.aviso?.('Você saiu da conta.'); });
    } else if (tela === 'avatar') {
      let esc = avatarDe(eu);
      montar(`<h2>Escolha seu avatar</h2><div class="pc-grade">${AVATARES.map(t => `<button type="button" class="pc-op" data-t="${t}" aria-pressed="${t === esc}"><span style="background:${corAvatar(t)}"><img src="${imgBichinho(t)}" alt=""></span>${NOMES[t]}</button>`).join('')}</div>
        <p class="pc-erro" role="status"></p><button class="pc-btn az" type="button" id="pc-salvar-av">SALVAR</button>`);
      d.querySelectorAll('.pc-op').forEach(b => b.addEventListener('click', () => { esc = b.dataset.t; d.querySelectorAll('.pc-op').forEach(o => o.setAttribute('aria-pressed', o === b)); }));
      $('#pc-salvar-av').addEventListener('click', async () => { if (await enviar($('#pc-salvar-av'), () => B.mudarAvatar(esc))) abrir('conta'); });
    } else if (tela === 'apagar') {
      const total = Object.values(eu?.colecao || {}).reduce((a, b) => a + b, 0);
      montar(`${CHORO}<h2>Apagar tudo mesmo?</h2><p class="pc-sub">Sua conta, a coleção com ${plural(total, 'bichinho', 'bichinhos')} e as fichas somem para sempre. Os bichinhos não voltam para a máquina.</p>
        <p class="pc-erro" role="alert"></p><button class="pc-btn" type="button" id="pc-sim">SIM, APAGAR</button><button class="pc-btn cl" type="button" style="margin-top:10px" data-ir="conta">CANCELAR</button>`, { modal: true });
      $('#pc-sim').addEventListener('click', async () => { if (await enviar($('#pc-sim'), () => B.apagarConta())) { lembrar(''); d.close(); opcoes.aviso?.('Conta apagada.'); } });
    } else if (tela === 'privacidade') {
      const volta = antes && antes !== 'privacidade' ? antes : null;
      montar(`<h2>Seus dados</h2><p class="pc-sub">Sem letra miúda.</p><ul class="pc-lista">
        <li><b>O que guardamos</b>E-mail, senha (criptografada, nem nós vemos), nome de usuário, bichinhos, fichas e tempo de máquina.</li>
        <li><b>Para quê</b>Só para a máquina funcionar e sua coleção não sumir.</li>
        <li><b>Quem vê</b>Os outros só veem seu nome de usuário quando você pega um bichinho.</li>
        <li><b>E-mail</b>Só para recuperar a senha. Nada de propaganda.</li>
        <li><b>Apagar</b>Em Minha conta, a qualquer hora. Apaga tudo.</li></ul>
        <button class="pc-btn cl" type="button" id="pc-entendi">ENTENDI</button>`);
      $('#pc-entendi').addEventListener('click', () => (volta ? abrir(volta) : d.close()));
    }
  }
  instancia = { B, abrir, fechar: () => d.close(), get conta() { return conta; }, get eu() { return eu; } };
  return instancia;
}
