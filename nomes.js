// Nomes reservados da PRISMO.
// Quem tem conta na PRISMO (máquina de bichinhos) é dono do próprio nome de usuário.
// Os jogos chamam PRISMO_NOMES.checar(nome) antes de gravar no ranking: se o nome é de outra
// pessoa, a pontuação não entra. Funciona em qualquer jogo, sem instalar o Firebase:
// é só uma leitura pública em nomes/<NOME> no banco prismo-jogos.
(function () {
  var PROJETO = "prismo-jogos";
  var CHAVE_API = "AIzaSyCWDUfZ_1tgsIdJMxrP-di5BKiy0IPPHO0";

  // mesmo formato dos nomes do ranking: sem acento, maiúsculas, letras, números e espaço, até 12
  function chave(nome) {
    return String(nome || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase()
      .replace(/[^A-Z0-9 ]/g, "").replace(/\s+/g, " ").trim().slice(0, 12);
  }
  function meuNome() { try { return localStorage.getItem("prismo-meu-nome") || ""; } catch (e) { return ""; } }

  var guardado = {};
  // devolve { livre: true } ou { livre: false }. Se a internet falhar, não bloqueia ninguém.
  function checar(nome) {
    var k = chave(nome);
    if (!k || k === meuNome()) return Promise.resolve({ livre: true });
    if (guardado[k]) return guardado[k];
    var url = "https://firestore.googleapis.com/v1/projects/" + PROJETO + "/databases/(default)/documents/nomes/" + encodeURIComponent(k) + "?key=" + CHAVE_API;
    guardado[k] = fetch(url).then(function (r) {
      if (r.status === 404) return { livre: true };
      if (r.ok) return { livre: false };
      delete guardado[k]; return { livre: true };
    }).catch(function () { delete guardado[k]; return { livre: true }; });
    return guardado[k];
  }

  var MSG = "Esse nome já é de outra pessoa. Troque o nome para entrar no ranking.";
  // aviso simples para os jogos que não têm um lugar próprio para mensagens
  function avisar(texto) {
    var el = document.createElement("div");
    el.textContent = texto || MSG;
    el.setAttribute("role", "status");
    el.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;max-width:90vw;padding:12px 18px;border-radius:16px;background:#171614;color:#fff6e6;font:600 13px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.3)";
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 5000);
  }

  // Marca da pessoa, para não perguntar ao banco à toa. Quem já tem uma marca melhor nesta aba não gasta leitura nem gravação.
  // ref: documento do ranking. melhor(nova, antiga): diz se a nova vence. Se pode vencer, confere no banco de verdade.
  function marcaDe(ref) { try { var m = JSON.parse(sessionStorage.getItem("mk:" + ref.path) || "null"); return m && Date.now() - m.t < 21600000 ? m.p : null; } catch (e) { return null; } }
  function anotar(ref, p) { try { sessionStorage.setItem("mk:" + ref.path, JSON.stringify({ p: p, t: Date.now() })); } catch (e) { /* ignora */ } }
  function lerMarca(ref, getDoc, pts, melhor) {
    var p = marcaDe(ref);
    if (p !== null && !melhor(Math.round(pts), p)) return Promise.resolve({ exists: function () { return true; }, data: function () { return { pontos: p }; } });
    return getDoc(ref).then(function (s) { if (s.exists()) anotar(ref, Number(s.data().pontos)); return s; });
  }
  function gravarMarca(ref, dados, setDoc) { return setDoc(ref, dados).then(function () { anotar(ref, dados.pontos); }); }

  window.PRISMO_NOMES = { lerMarca: lerMarca, gravarMarca: gravarMarca, checar: checar, chave: chave, meuNome: meuNome, avisar: avisar, MSG: MSG };
})();
