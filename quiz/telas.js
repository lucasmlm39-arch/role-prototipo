/* Carregamento, tela inicial, resultado, janelas, cliques e teclado. */
(function () {
  "use strict";
  const U = window.Util, ic = U.ic, esc = U.esc, numero = U.numero, Som = U.Som;
  const J = window.Jogo, cfg = J.cfg, LETRAS = J.LETRAS;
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
  function data(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    return m ? m[3] + "/" + m[2] + "/" + m[1] : iso;
  }
  function questoesTexto(n) { return n === 1 ? "1 questão" : numero(n) + " questões"; }
  function logo() {
    return '<div class="logo" aria-hidden="true">' + ["A", "B", "C", "D", "E"].map(function (l, i) { return '<span data-cor="' + (i + 1) + '">' + l + "</span>"; }).join("") + "</div>";
  }

  // ---------- carregamento
  function telaCarregando() {
    app.innerHTML = '<section class="tela centro"><div class="cabeca">' + logo() + "<p>Carregando as questões…</p></div></section>";
  }
  function telaErro(detalhe) {
    const local = location.protocol === "file:";
    app.innerHTML = '<section class="tela centro"><div class="cabeca">' + logo() + "<h1>Não deu para abrir as questões</h1></div>" +
      '<div class="problemas"><p>' + (local
        ? "O jogo foi aberto direto do computador, e o navegador não deixa ler o arquivo " + esc(cfg.arquivoQuestoes) + " assim. Abra pelo link publicado (GitHub Pages) ou por um servidor local."
        : "Confira se o arquivo " + esc(cfg.arquivoQuestoes) + " está na mesma pasta do jogo e se o JSON está bem formado.") +
      "</p><p><b>Detalhe:</b> " + esc(detalhe) + "</p></div>" +
      '<button class="btn largo" data-acao="recarregar">' + ic("repetir") + "Tentar de novo</button></section>";
  }
  function iniciarApp() {
    telaCarregando();
    const pronto = window.BANCO_QUESTOES
      ? Promise.resolve(window.BANCO_QUESTOES)
      : fetch(cfg.arquivoQuestoes, { cache: "no-cache" }).then(function (r) {
          if (!r.ok) throw new Error("o servidor respondeu " + r.status + " ao pedir " + cfg.arquivoQuestoes);
          return r.text();
        }).then(function (t) {
          try { return JSON.parse(t); } catch (e) { throw new Error("o JSON tem um erro de formatação (" + e.message + ")"); }
        });
    pronto.then(function (dados) {
      J.prepararDados(dados);
      J.telaInicio();
    }).catch(function (e) { telaErro(e && e.message ? e.message : String(e)); });
  }

  // ---------- início
  J.telaInicio = function () {
    J.encerrar();
    J.pausado = false;
    const cat = J.categoria, trilha = J.trilha(cat);
    const total = cat === J.TODAS ? J.BANCO.length : J.BANCO.filter(function (q) { return q.categoria === cat; }).length;
    let estrelasTotal = 0, niveisComQuestoes = 0;

    let temas = "";
    if (J.CATS.length) {
      const opcoes = [{ id: J.TODAS, nome: "Todos os temas", n: J.BANCO.length }].concat(J.CATS.map(function (c) {
        return { id: c.id, nome: c.nome, n: J.BANCO.filter(function (q) { return q.categoria === c.id; }).length };
      }));
      const atual = J.catPorId(cat);
      temas = '<div class="secao entra entra-2"><h2>Tema</h2></div>' +
        '<div class="temas entra entra-2" role="group" aria-label="Escolha o tema">' + opcoes.map(function (o) {
          return '<button class="tema-btn" data-acao="tema" data-cat="' + esc(o.id) + '" aria-pressed="' + (o.id === cat) + '"><b>' + esc(o.nome) + "</b><span class=\"num\">" + questoesTexto(o.n) + "</span></button>";
        }).join("") + "</div>" +
        '<p class="tema-desc entra entra-2">' + esc(atual ? atual.descricao : J.CATS.map(function (c) { return c.nome; }).join(", ")) + "</p>";
    }

    const cartoes = J.NIVEIS.map(function (n, i) {
      const qtd = J.pool(cat, n.id).length, reg = trilha.niveis[n.id] || {};
      const barras = '<span class="barras" aria-hidden="true">' + J.NIVEIS.map(function (x, k) { return '<i style="height:' + (6 + k * 4) + 'px" class="' + (k <= i ? "on" : "") + '"></i>'; }).join("") + "</span>";
      if (!qtd) return '<button class="nivel trancado" disabled>' + barras + "<h3>" + esc(n.nome) + '</h3><div class="rodape-card"><span class="cadeado">Sem questões neste tema</span></div></button>';
      niveisComQuestoes++;
      estrelasTotal += reg.estrelas || 0;
      if (!J.liberado(cat, i)) {
        const ant = J.anteriorComQuestoes(cat, i);
        return '<button class="nivel trancado" disabled aria-label="' + esc(n.nome) + ', fechado">' + barras + "<h3>" + esc(n.nome) + '</h3><div class="rodape-card"><span class="cadeado">' + ic("cadeado") + "Conclua " + esc(ant.nome) + " para abrir</span></div></button>";
      }
      const tempo = n.tempo ? n.tempo + " s" : "sem tempo";
      return '<button class="nivel" data-cor="' + n.cor + '" data-acao="jogar-nivel" data-i="' + i + '" aria-label="Jogar o nível ' + esc(n.nome) + '">' + barras +
        "<h3>" + esc(n.nome) + '</h3><span class="meta num">' + Math.min(cfg.perguntasPorPartida, qtd) + " perguntas · " + tempo + "</span>" +
        '<div class="rodape-card"><span class="estrelinhas" aria-label="' + (reg.estrelas || 0) + ' de 3 estrelas">' + estrelinhas(reg.estrelas || 0) + "</span>" +
        (reg.recorde ? '<span class="rec num">Recorde ' + numero(reg.recorde) + "</span>" : '<span class="rec">Ainda não jogado</span>') + "</div></button>";
    }).join("");

    const nEsc = J.qtdEscalada(cat), recEsc = trilha.escalada.recorde || 0;
    const degraus = J.NIVEIS.map(function (n, i) { return '<i data-cor="' + n.cor + '" style="height:' + Math.round(100 * (i + 1) / J.NIVEIS.length) + '%"></i>'; }).join("");
    const problemas = J.PROBLEMAS.length
      ? '<div class="problemas"><b>' + (J.PROBLEMAS.length === 1 ? "1 aviso no arquivo de questões" : J.PROBLEMAS.length + " avisos no arquivo de questões") + "</b><ul>" + J.PROBLEMAS.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul></div>"
      : "";
    const sobre = J.META.atualizado || J.META.aviso
      ? '<button class="aviso entra" data-acao="sobre">' + ic("alerta") + (J.META.atualizado ? "Atualizadas em " + esc(data(J.META.atualizado)) + " · " : "") + "leia o aviso</button>"
      : "";

    app.innerHTML =
      '<section class="tela inicio">' +
        '<header class="cabeca entra">' + logo() + "<h1>" + esc(cfg.titulo) + "</h1>" + (cfg.subtitulo ? "<p>" + esc(cfg.subtitulo) + "</p>" : "") + "</header>" +
        sobre + problemas + temas +
        '<div class="escalada entra entra-3">' +
          '<div class="topo"><div class="degraus" aria-hidden="true">' + degraus + "</div><div><h2>Escalada</h2><p>" +
          (nEsc ? nEsc + " perguntas que ficam mais difíceis a cada passo, com " + vidasTexto() : "Ainda não há questões neste tema") + "</p></div></div>" +
          (recEsc ? '<span class="recorde num">' + ic("trofeu") + "Recorde " + numero(recEsc) + "</span>" : "") +
          '<button class="btn largo" data-acao="jogar-escalada"' + (nEsc ? "" : " disabled") + ">Jogar a escalada" + ic("seta") + "</button>" +
        "</div>" +
        '<div class="secao entra entra-4"><h2>Níveis</h2><small class="num">' + estrelasTotal + " de " + niveisComQuestoes * 3 + " estrelas · " + questoesTexto(total) + "</small></div>" +
        '<div class="niveis entra entra-4">' + cartoes + "</div>" +
        '<div class="rodape entra entra-5">' +
          '<button class="link" data-acao="som" id="botao-som" aria-pressed="' + Som.ligado + '">' + ic(Som.ligado ? "som" : "mudo") + (Som.ligado ? "Som ligado" : "Som desligado") + "</button>" +
          '<button class="link" data-acao="como-jogar">' + ic("ajuda") + "Como jogar</button>" +
          '<button class="link" data-acao="sobre">' + ic("livro") + "Sobre as questões</button>" +
        "</div>" +
      "</section>";
  };

  // ---------- resultado
  J.telaResultado = function (r) {
    const P = J.partida();
    ultimaPartida = { modo: P.modo, nivelIdx: P.nivelIdx };
    const respondidas = P.respostas.filter(Boolean);
    const nivel = P.modo === "nivel" ? J.NIVEIS[P.nivelIdx] : J.nivelPorId(P.lista[Math.min(P.i, P.lista.length - 1)].nivel);
    let titulo, sub;
    if (r.completou) {
      titulo = P.modo === "nivel" ? "Nível " + nivel.nome + " concluído!" : "Escalada concluída!";
      sub = P.erros === 0 ? "Nenhum erro. Perfeito." : "Você acertou " + P.acertos + " de " + respondidas.length;
    } else {
      titulo = "Fim de jogo";
      sub = "Você chegou até a pergunta " + (P.i + 1) + " de " + P.lista.length;
    }
    const cat = J.catPorId(P.cat);
    if (cat) sub += " · " + cat.nome;

    const emblema = P.modo === "nivel"
      ? '<div class="estrelas" aria-label="' + r.estrelas + ' de 3 estrelas">' + [0, 1, 2].map(function (k) { return ic("estrela", "cheio" + (k < r.estrelas ? " ganha" : "")); }).join("") + "</div>"
      : '<div class="estrelas" aria-hidden="true">' + ic("trofeu", r.completou ? "ganha" : "") + "</div>";

    let acoes;
    const prox = P.proximo != null ? J.NIVEIS[P.proximo] : null;
    if (prox && r.completou && J.liberado(P.cat, P.proximo)) {
      acoes = '<button class="btn cor largo" data-cor="' + prox.cor + '" data-acao="jogar-nivel" data-i="' + P.proximo + '">Próximo nível: ' + esc(prox.nome) + ic("seta") + "</button>" +
        '<div class="par"><button class="btn sec" data-acao="repetir">' + ic("repetir") + 'De novo</button><button class="btn sec" data-acao="inicio">' + ic("casa") + "Início</button></div>";
    } else {
      acoes = '<button class="btn largo" data-acao="repetir">' + ic("repetir") + "Jogar de novo</button>" +
        '<button class="btn sec largo" data-acao="inicio">' + ic("casa") + "Início</button>";
    }

    const revisao = respondidas.length
      ? '<details class="revisao"><summary>Revisar respostas' + ic("direita") + "</summary><ol>" + respondidas.map(function (a) {
          const q = a.q;
          const sua = a.escolha < 0 ? "<b>sem resposta, o tempo acabou</b>" : "<b>" + LETRAS[a.escolha] + ") " + esc(q.alts[a.escolha]) + "</b>";
          return '<li class="' + (a.acertou ? "ok" : "ruim") + '"><span class="meta-q">' + J.metaQuestao(q, P.modo === "escalada") + '</span><span class="q">' + esc(q.texto) + "</span>" +
            '<span class="r">Sua resposta: ' + sua + "</span>" +
            (a.acertou ? "" : '<span class="r">Certa: <b class="c">' + LETRAS[q.certa] + ") " + esc(q.alts[q.certa]) + "</b></span>") +
            (q.explicacao ? '<span class="e">' + esc(q.explicacao) + "</span>" : "") +
            (q.baseLegal ? '<span class="b"><b>Base legal:</b> ' + esc(q.baseLegal) + "</span>" : "") + "</li>";
        }).join("") + "</ol></details>"
      : "";

    app.innerHTML =
      '<section class="tela resultado" data-cor="' + nivel.cor + '">' +
        emblema +
        "<h1>" + esc(titulo) + '</h1><p class="sub">' + esc(sub) + "</p>" +
        '<div class="total"><b class="num" id="total">0</b><span>pontos</span></div>' +
        (r.novoRecorde ? '<span class="novo-recorde">' + ic("trofeu") + "Novo recorde</span>" : "") +
        '<div class="numeros"><div><b class="num">' + P.acertos + "/" + respondidas.length + '</b><span>Acertos</span></div><div><b class="num">' + P.erros + '</b><span>Erros</span></div><div><b class="num">' + P.melhorSeq + "</b><span>Maior sequência</span></div></div>" +
        (r.liberou != null ? '<div class="liberou" data-cor="' + J.NIVEIS[r.liberou].cor + '">' + ic("abrir") + "<span>Nível " + esc(J.NIVEIS[r.liberou].nome) + " aberto</span></div>" : "") +
        '<div class="acoes">' + acoes + "</div>" +
        revisao +
      "</section>";

    contar(document.getElementById("total"), P.pontos);
    if (r.completou || r.novoRecorde) {
      Som.vitoria();
      if (r.estrelas >= 2 || (P.modo === "escalada" && r.completou) || r.novoRecorde) {
        setTimeout(function () { U.confete(["#3DDC84", "#FFC83D", "#FF7A45", "#B57BFF", "#4CC9F0", "#F4F6FF"]); }, 250);
      }
    } else {
      Som.derrota();
    }
    const primeiro = app.querySelector(".acoes .btn");
    if (primeiro) try { primeiro.focus({ preventScroll: true }); } catch (e) { /* sem foco */ }
  };

  function contar(el, alvo) {
    if (!el) return;
    if ((window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || alvo <= 0) { el.textContent = numero(alvo); return; }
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
    const pontos = J.NIVEIS.map(function (n) { return n.pontos; }).join(", ");
    const tempos = J.NIVEIS.map(function (n) { return n.tempo; }).join(", ");
    J.modal("<h2>Como jogar</h2><ul>" +
      "<li><b>Escolha o tema</b> e o nível, ou jogue a Escalada, que passa por todos os níveis.</li>" +
      "<li><b>Responda</b> tocando na alternativa antes de o tempo acabar (" + tempos + " segundos, do nível mais fácil ao mais difícil).</li>" +
      "<li><b>Vidas:</b> você começa com " + vidasTexto() + ". Errar ou deixar o tempo acabar custa uma.</li>" +
      "<li><b>Pontos:</b> um acerto vale " + pontos + " conforme o nível, e responder rápido dá até 50% a mais.</li>" +
      "<li><b>Ajudas:</b> 50:50 deixa só duas alternativas, Pular troca a pergunta e +" + cfg.tempoExtra + " s dá mais tempo. Cada uma vale uma vez por partida.</li>" +
      "<li><b>Estrelas:</b> sem erros são 3, com um erro são 2. Concluir um nível abre o próximo do mesmo tema.</li>" +
      "<li><b>Depois de cada resposta</b> aparecem a explicação e a base legal.</li>" +
      "<li><b>No computador</b> dá para responder com as teclas A a E ou 1 a 5.</li>" +
      '</ul><button class="btn largo" data-acao="fechar-modal">Entendi</button>');
  }
  function sobre() {
    const linhas = (J.CATS.length ? J.CATS : [{ id: null, nome: "Questões" }]).map(function (c) {
      const qs = J.BANCO.filter(function (q) { return c.id == null || q.categoria === c.id; });
      return "<tr><th>" + esc(c.nome) + "</th>" + J.NIVEIS.map(function (n) { return '<td class="num">' + qs.filter(function (q) { return q.nivel === n.id; }).length + "</td>"; }).join("") + '<td class="num"><b>' + qs.length + "</b></td></tr>";
    }).join("");
    J.modal("<h2>Sobre as questões</h2>" +
      (J.META.aviso ? '<p class="aviso-texto">' + esc(J.META.aviso) + "</p>" : "") +
      '<p class="aviso-texto">Questões com a marca ' + '<span class="pode-mudar">' + ic("alerta") + "Pode mudar</span> tratam desses pontos.</p>" +
      '<div class="tabela"><table><thead><tr><th></th>' + J.NIVEIS.map(function (n) { return "<th>" + esc(n.nome) + "</th>"; }).join("") + "<th>Total</th></tr></thead><tbody>" + linhas + "</tbody></table></div>" +
      '<p class="versao num">' + [J.META.versao ? "Versão " + esc(J.META.versao) : "", J.META.atualizado ? "atualizada em " + esc(data(J.META.atualizado)) : ""].filter(Boolean).join(", ") + "</p>" +
      '<button class="btn largo" data-acao="fechar-modal">Fechar</button>');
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
    else if (a === "jogar-nivel") { Som.clique(); J.iniciar("nivel", +b.dataset.i); }
    else if (a === "jogar-escalada") { Som.clique(); J.iniciar("escalada"); }
    else if (a === "repetir" && ultimaPartida) { Som.clique(); J.iniciar(ultimaPartida.modo, ultimaPartida.nivelIdx); }
    else if (a === "inicio") J.telaInicio();
    else if (a === "tema") {
      J.categoria = b.dataset.cat;
      J.salvo.categoria = J.categoria;
      U.salvar(J.salvo);
      Som.clique();
      const rolagem = app.querySelector(".tela").scrollTop;
      J.telaInicio();
      app.querySelector(".tela").scrollTop = rolagem;
      app.querySelectorAll(".entra").forEach(function (el) { el.classList.remove("entra"); });
    }
    else if (a === "som") alternarSom();
    else if (a === "como-jogar") comoJogar();
    else if (a === "sobre") sobre();
    else if (a === "recarregar") iniciarApp();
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
      let k = LETRAS.indexOf(tecla);
      if (k < 0) k = "123456".indexOf(tecla);
      if (k >= 0 && tecla.length === 1) { e.preventDefault(); J.responder(k); }
      else if (e.key === "Escape") J.pedirSaida();
    } else if (P.estado === "respondida" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      J.continuar();
    } else if (P.estado === "respondida" && e.key === "Escape") {
      J.pedirSaida();
    }
  });

  iniciarApp();
})();
