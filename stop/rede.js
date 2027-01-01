/* SALAS DO STOP. Esta é a única parte que conversa com o banco.
   Hoje as salas ficam no aparelho, e as abas do mesmo navegador se enxergam. Quando o banco entrar, só este arquivo muda.
   O jogo usa estas funções:
     agora()               a hora certa, igual para todo mundo (depois, a do servidor)
     existe(codigo)        a sala está aberta?
     entrar(codigo, f)     passa a ouvir a sala; f() é chamada a cada mudança
     sair()                para de ouvir
     ler(codigo)           { sala, jogadores, respostas }
     gravar(codigo, k, v)  muda um registro: "sala", "j/<pessoa>" ou "r/<rodada>_<pessoa>"
     apagar(codigo, k)     apaga os registros que começam com k */
const PRE = "stop:";
export const Rede = (() => {
  let mem = {}, ls = null, cb = null, cod = null;
  try { localStorage.setItem(PRE + "t", "1"); localStorage.removeItem(PRE + "t"); ls = localStorage; } catch {}
  const le = k => { try { return JSON.parse(ls ? ls.getItem(PRE + k) : mem[k] || "null"); } catch { return null; } };
  const poe = (k, v) => { const s = JSON.stringify(v); try { if (ls) return ls.setItem(PRE + k, s); } catch {} mem[k] = s; };
  const chaves = p => (ls ? Object.keys(ls).filter(k => k.startsWith(PRE + p)).map(k => k.slice(PRE.length)) : Object.keys(mem).filter(k => k.startsWith(p)));
  const tira = k => { if (ls) ls.removeItem(PRE + k); delete mem[k]; };
  addEventListener("storage", e => { if (cod && cb && e.key && e.key.startsWith(PRE + cod + "/")) cb(); });
  return {
    agora: () => Date.now(),
    limpaVelhas() { for (const k of chaves("")) if (k.endsWith("/sala")) { const s = le(k); if (!s || Date.now() - s.criadaEm > 6 * 3600e3) chaves(k.slice(0, 5)).forEach(tira); } },
    async existe(c) { const s = le(c + "/sala"); return !!s && Date.now() - s.criadaEm < 6 * 3600e3; },
    entrar(c, f) { cod = c; cb = f; }, sair() { cod = cb = null; },
    ler(c) {
      const o = { sala: le(c + "/sala"), jogadores: [], respostas: [] };
      for (const k of chaves(c + "/j/")) { const v = le(k); if (v) o.jogadores.push({ ...v, id: k.split("/")[2] }); }
      for (const k of chaves(c + "/r/")) { const v = le(k); if (v) o.respostas.push(v); }
      return o;
    },
    async gravar(c, k, v) { poe(c + "/" + k, { ...(le(c + "/" + k) || {}), ...v }); if (cb && c === cod) cb(); },
    async apagar(c, p) { chaves(c + "/" + p).forEach(tira); if (cb && c === cod) cb(); }
  };
})();
