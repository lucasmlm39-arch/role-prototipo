/* Desafio ABCD: tela inicial, resultado, janelas, cliques e teclado. */
(function () {
  "use strict";
  const U = window.Util, ic = U.ic, esc = U.esc, numero = U.numero, Som = U.Som;
  const J = window.Jogo;
  const cfg = J.cfg, ORDEM = J.ORDEM, NIVEL = J.NIVEL, BANCO = J.BANCO, LETRAS = J.LETRAS;
  const app = document.getElementById("app");
  let ultimaPartida = null;

  if (cfg.titulo) document.title = cfg.titulo;

  function vidasTexto() {
    const v = Math.max(1, cfg.vidas | 0);
    return v === 1 ? "1 vida" : v + " vidas";
  }
  function estrelinhas(qtd) {
    let h = "";
    for (let k = 0; k < 3; k++) h += ic("estrela", "cheio" + (k < qtd ? "" : " vazia"));
    return h;
  }

  // ---------- início
  J.telaInicio = function () {
    J.encerrar();
    J.pausado = false;
    const s = J.salvo, niveisSalvos = s.niveis || {};
    const logo = '<div class="logo" aria-hidden="true">' + ORDEM.map(function (n, i) { return '<span data-nivel="' + n + '">' + LETRAS[i] + "</span>"; }).join("") + "</div>";
    const nEsc = J.tamanhoEscalada();
    const recEsc = (s.escalada || {}).recorde || 0;
    let estrelasTotal = 0;

    const cartoes = ORDEM.map(function (n, i) {
      const info = NIVEL[n], qtd = BANCO[n].length, reg = niveisSalvos[n] || {};
      const barras = '<span class="barras" aria-hidden="true">' + [6, 10, 14, 18].map(function (h, k) { return '<i style="height:' + h + 'px" class="' + (k <= i ? "on" : "") + '"></i>'; }).join("") + "</span>";
      estrelasTotal += reg.estrelas || 0;
      if (!qtd) {
        return '<button class="nivel trancado" data-nivel="' + n + '" disabled>' + barras + "<h3>" + esc(info.nome) + '</h3><div class="rodape-card"><span class="cadeado">Sem questões ainda</span></div></button>';
      }
      if (!J.liberado(n)) {
        let ant = ORDEM[i - 1];
        while (ant && !BANCO[ant].length) ant = ORDEM[ORDEM.indexOf(ant) - 1];
        return '<button class="nivel trancado" data-nivel="' + n + '" disabled aria-label="' + esc(info.nome) + ', fechado">' + barras + "<h3>" + esc(info.nome) + '</h3><div class="rodape-card"><span class="cadeado">' + ic("cadeado") + "Termine o " + esc(NIVEL[ant].nome) + " para abrir</span></div></button>";
      }
      const porPartida = Math.min(cfg.perguntasPorPartida, qtd);
      const tempo = info.tempo ? info.tempo + " s cada" : "sem tempo";
      return '<button class="nivel" data-nivel="' + n + '" data-acao="jogar-nivel" aria-label="Jogar o nível ' + esc(info.nome) + '">' + barras +
        "<h3>" + esc(info.nome) + '</h3><span class="meta">' + porPartida + " perguntas · " + tempo + "</span>" +
        '<div class="rodape-card"><span class="estrelinhas" aria-label="' + (reg.estrelas || 0) + ' de 3 estrelas">' + estrelinhas(reg.estrelas || 0) + "</span>" +
        (reg.recorde ? '<span class="rec num">Recorde ' + numero(reg.recorde) + "</span>" : '<span class="rec">Ainda não jogado</span>') + "</div></button>";
    }).join("");

    const degraus = ORDEM.map(function (n, i) { return '<i data-nivel="' + n + '" style="height:' + (25 * (i + 1)) + '%"></i>'; }).join("");
    const problemas = J.PROBLEMAS.length
      ? '<div class="problemas"><b>' + J.PROBLEMAS.length + (J.PROBLEMAS.length === 1 ? " questão ficou de fora" : " questões ficaram de fora") + "</b><ul>" + J.PROBLEMAS.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul></div>"
      : "";

    app.innerHTML =
      '<section class="tela inicio">' +
        '<header class="cabeca entra">' + logo + "<h1>" + esc(cfg.titulo) + "</h1>" + (cfg.subtitulo ? "<p>" + esc(cfg.subtitulo) + "</p>" : "") + "</header>" +
        (cfg.questoesDeExemplo ? '<span class="aviso entra entra-2">' + ic("alerta") + "Questões de exemplo</span>" : "") +
        problemas +
        '<div class="escalada entra entra-2">' +
          '<div class="topo"><div class="degraus" aria-hidden="true">' + degraus + "</div><div><h2>Escalada</h2><p>" +
          (nEsc ? nEsc + " perguntas, do fácil ao muito difícil, com " + vidasTexto() : "Ainda não há questões") + "</p></div></div>" +
          (recEsc ? '<span class="recorde num">' + ic("trofeu") + "Recorde " + numero(recEsc) + "</span>" : "") +
          '<button class="btn largo" data-acao="jogar-escalada"' + (nEsc ? "" : " disabled") + ">Jogar a escalada" + ic("seta") + "</button>" +
        "</div>" +
        '<div class="secao entra entra-3"><h2>Níveis</h2><small class="num">' + estrelasTotal + " de " + ORDEM.length * 3 + " estrelas</small></div>" +
        '<div class="niveis entra entra-3">' + cartoes + "</div>" +
        '<div class="rodape entra entra-4">' +
          '<button class="link" data-acao="som" id="botao-som" aria-pressed="' + Som.ligado + '">' + ic(Som.ligado ? "som" : "mudo") + (Som.ligado ? "Som ligado" : "Som desligado") + "</button>" +
          '<button class="link" data-acao="como-jogar">' + ic("ajuda") + "Como jogar</button>" +
        "</div>" +
      "</section>";
  };

  // ---------- resultado
  J.telaResultado = function (r) {
    const P = J.partida();
    ultimaPartida = { modo: P.modo, nivel: P.nivel };
    const respondidas = P.respostas.filter(Boolean);
    const corNivel = P.modo === "nivel" ? P.nivel : P.lista[Math.min(P.i, P.lista.length - 1)].nivel;
    const nomeNivel = P.modo === "nivel" ? NIVEL[P.nivel].nome : "";
    let titulo, sub;
    if (r.completou) {
      titulo = P.modo === "nivel" ? nomeNivel + " concluído!" : "Escalada concluída!";
      sub = P.erros === 0 ? "Nenhum erro. Perfeito." : "Você acertou " + P.acertos + " de " + respondidas.length;
    } else {
      titulo = "Fim de jogo";
      sub = "Você chegou até a pergunta " + (P.i + 1) + " de " + P.lista.length;
    }

    const emblema = P.modo === "nivel"
      ? '<div class="estrelas" aria-label="' + r.estrelas + ' de 3 estrelas">' + [0, 1, 2].map(function (k) { return ic("estrela", "cheio" + (k < r.estrelas ? " ganha" : "")); }).join("") + "</div>"
      : '<div class="estrelas" aria-hidden="true">' + ic("trofeu", r.completou ? "ganha" : "") + "</div>";

    let acoes;
    const proximo = P.modo === "nivel" ? ORDEM[ORDEM.indexOf(P.nivel) + 1] : null;
    if (proximo && r.completou && J.liberado(proximo) && BANCO[proximo].length) {
      acoes = '<button class="btn cor largo" data-nivel="' + proximo + '" data-acao="jogar-nivel">Jogar o ' + esc(NIVEL[proximo].nome) + ic("seta") + "</button>" +
        '<div class="par"><button class="btn sec" data-acao="repetir">' + ic("repetir") + 'De novo</button><button class="btn sec" data-acao="inicio">' + ic("casa") + "Início</button></div>";
    } else {
      acoes = '<button class="btn largo" data-acao="repetir">' + ic("repetir") + "Jogar de novo</button>" +
        '<button class="btn sec largo" data-acao="inicio">' + ic("casa") + "Início</button>";
    }

    const revisao = respondidas.length
      ? '<details class="revisao"><summary>Revisar respostas' + ic("direita") + "</summary><ol>" + respondidas.map(function (a) {
          const q = a.q;
          const sua = a.escolha < 0 ? "<b>sem resposta, o tempo acabou</b>" : "<b>" + LETRAS[a.escolha] + ") " + esc(q.alts[a.escolha]) + "</b>";
          return '<li class="' + (a.acertou ? "ok" : "ruim") + '"><span class="q">' + esc(q.texto) + '</span><span class="r">Sua resposta: ' + sua + "</span>" +
            (a.acertou ? "" : '<span class="r">Certa: ' + LETRAS[q.certa] + ") " + esc(q.alts[q.certa]) + "</span>") +
            (q.explicacao ? '<span class="e">' + esc(q.explicacao) + "</span>" : "") + "</li>";
        }).join("") + "</ol></details>"
      : "";

    app.innerHTML =
      '<section class="tela resultado" data-nivel="' + corNivel + '">' +
        emblema +
        "<h1>" + esc(titulo) + '</h1><p class="sub">' + esc(sub) + "</p>" +
        '<div class="total"><b class="num" id="total">0</b><span>pontos</span></div>' +
        (r.novoRecorde ? '<span class="novo-recorde">' + ic("trofeu") + "Novo recorde</span>" : "") +
        '<div class="numeros"><div><b class="num">' + P.acertos + "/" + respondidas.length + "</b><span>Acertos</span></div><div><b class=\"num\">" + P.erros + "</b><span>Erros</span></div><div><b class=\"num\">" + P.melhorSeq + "</b><span>Maior sequência</span></div></div>" +
        (r.liberou ? '<div class="liberou" data-nivel="' + r.liberou + '">' + ic("abrir") + "<span>Nível " + esc(NIVEL[r.liberou].nome) + " aberto</span></div>" : "") +
        '<div class="acoes">' + acoes + "</div>" +
        revisao +
      "</section>";

    contar(document.getElementById("total"), P.pontos);
    const foiBem = r.completou || r.novoRecorde;
    if (foiBem) {
      Som.vitoria();
      if (r.estrelas >= 2 || (P.modo === "escalada" && r.completou) || r.novoRecorde) {
        setTimeout(function () { U.confete(["#3DDC84", "#FFC83D", "#FF7A45", "#B57BFF", "#F4F6FF"]); }, 250);
      }
    } else {
      Som.derrota();
    }
    const primeiro = app.querySelector(".acoes .btn");
    if (primeiro) try { primeiro.focus({ preventScroll: true }); } catch (e) { /* sem foco */ }
  };

  function contar(el, alvo) {
    if (!el) return;
    const reduzir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzir || alvo <= 0) { el.textContent = numero(alvo); return; }
    const t0 = performance.now(), dur = 900;
    (function passo(t) {
      const f = Math.min(1, (t - t0) / dur);
      el.textContent = numero(alvo * (1 - Math.pow(1 - f, 3)));
      if (f < 1 && document.body.contains(el)) requestAnimationFrame(passo);
    })(t0);
  }

  // ---------- janelas
  J.modal = function (html) {
    J.fecharModal();
    J.pausado = true;
    const f = document.createElement("div");
    f.className = "fundo-modal";
    f.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + html + "</div>";
    f.addEventListener("click", function (e) { if (e.target === f) J.fecharModal(); });
    app.appendChild(f);
    const b = f.querySelector("button");
    if (b) b.focus();
  };
  J.fecharModal = function () {
    const f = app.querySelector(".fundo-modal");
    if (f) f.remove();
    J.pausado = false;
  };
  J.pedirSaida = function () {
    const P = J.partida();
    if (!P || P.estado === "fim") return J.telaInicio();
    J.modal("<h2>Sair da partida?</h2><p>Os pontos desta partida não vão ser salvos.</p>" +
      '<div class="acoes"><button class="btn largo" data-acao="fechar-modal">Continuar jogando</button><button class="btn sec largo" data-acao="sair-confirmado">Sair</button></div>');
  };
  function comoJogar() {
    const pontos = ORDEM.map(function (n) { return NIVEL[n].pontos; }).join(", ");
    J.modal("<h2>Como jogar</h2><ul>" +
      "<li><b>Responda</b> tocando em A, B, C ou D antes de o tempo acabar.</li>" +
      "<li><b>Vidas:</b> você começa com " + vidasTexto() + ". Errar ou deixar o tempo acabar custa uma.</li>" +
      "<li><b>Pontos:</b> um acerto vale " + pontos + " do fácil ao muito difícil, e responder rápido dá até 50% a mais.</li>" +
      "<li><b>Ajudas:</b> 50:50 tira duas erradas, Pular troca a pergunta e +15 s dá mais tempo. Cada uma vale uma vez por partida.</li>" +
      "<li><b>Estrelas:</b> sem erros são 3, com um erro são 2. Terminar um nível abre o próximo.</li>" +
      "<li><b>Escalada:</b> perguntas de todos os níveis, ficando mais difíceis a cada passo.</li>" +
      "<li><b>No computador</b> dá para responder com as teclas A a D ou 1 a 4.</li>" +
      '</ul><button class="btn largo" data-acao="fechar-modal">Entendi</button>');
  }
  function alternarSom() {
    Som.ligado = !Som.ligado;
    J.salvo.som = Som.ligado;
    U.salvar(J.salvo);
    const b = document.getElementById("botao-som");
    if (b) {
      b.setAttribute("aria-pressed", Som.ligado);
      b.innerHTML = ic(Som.ligado ? "som" : "mudo") + (Som.ligado ? "Som ligado" : "Som desligado");
    }
    if (Som.ligado) Som.clique();
  }

  // ---------- cliques
  app.addEventListener("click", function (e) {
    const b = e.target.closest("[data-acao]");
    if (!b || b.disabled) return;
    Som.destravar();
    const a = b.dataset.acao;
    if (a === "responder") J.responder(+b.dataset.k);
    else if (a === "continuar") J.continuar();
    else if (a === "meio") J.meio();
    else if (a === "pular") J.pular();
    else if (a === "tempo") J.maisTempo();
    else if (a === "sair") J.pedirSaida();
    else if (a === "sair-confirmado") { J.fecharModal(); J.telaInicio(); }
    else if (a === "fechar-modal") J.fecharModal();
    else if (a === "jogar-nivel") { Som.clique(); J.iniciar("nivel", b.dataset.nivel); }
    else if (a === "jogar-escalada") { Som.clique(); J.iniciar("escalada"); }
    else if (a === "repetir" && ultimaPartida) { Som.clique(); J.iniciar(ultimaPartida.modo, ultimaPartida.nivel); }
    else if (a === "inicio") J.telaInicio();
    else if (a === "som") alternarSom();
    else if (a === "como-jogar") comoJogar();
  });

  // ---------- teclado
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (app.querySelector(".fundo-modal")) {
      if (e.key === "Escape") J.fecharModal();
      return;
    }
    const P = J.partida();
    if (!P) return;
    if (P.estado === "pergunta") {
      const tecla = (e.key || "").toUpperCase();
      let k = "ABCD".indexOf(tecla);
      if (k < 0) k = "1234".indexOf(tecla);
      if (k >= 0 && tecla.length === 1) { e.preventDefault(); J.responder(k); }
      else if (e.key === "Escape") J.pedirSaida();
    } else if (P.estado === "respondida" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      J.continuar();
    } else if (P.estado === "respondida" && e.key === "Escape") {
      J.pedirSaida();
    }
  });

  J.telaInicio();
})();
