/* Desafio ABCD: leitura das questões, partida, cronômetro, ajudas e tela da pergunta. */
(function () {
  "use strict";
  const U = window.Util, ic = U.ic, esc = U.esc, numero = U.numero, Som = U.Som;
  const J = (window.Jogo = window.Jogo || {});

  // ---------- configuração e questões
  const cfg = Object.assign({
    titulo: "Desafio ABCD", subtitulo: "", questoesDeExemplo: false, perguntasPorPartida: 10, vidas: 3,
    embaralharAlternativas: false, liberarTodosOsNiveis: false, niveis: {}, escalada: {}
  }, window.CONFIG_JOGO || {});
  const ORDEM = ["facil", "medio", "dificil", "muitoDificil"];
  const PADRAO = {
    facil: { nome: "Fácil", tempo: 20, pontos: 100 },
    medio: { nome: "Médio", tempo: 25, pontos: 200 },
    dificil: { nome: "Difícil", tempo: 35, pontos: 300 },
    muitoDificil: { nome: "Muito difícil", tempo: 45, pontos: 500 }
  };
  const NIVEL = {};
  ORDEM.forEach(function (n) { NIVEL[n] = Object.assign({}, PADRAO[n], cfg.niveis[n] || {}); });
  const LETRAS = ["A", "B", "C", "D"];

  function normalizar(q) {
    if (!q || typeof q !== "object") return "formato inválido";
    const texto = q.pergunta || q.enunciado;
    if (!texto || !String(texto).trim()) return "falta o texto da pergunta";
    const alts = Array.isArray(q.alternativas)
      ? q.alternativas.slice(0, 4)
      : LETRAS.map(function (l) { return q[l] !== undefined ? q[l] : q[l.toLowerCase()]; });
    const faltam = LETRAS.filter(function (l, i) { return alts[i] == null || String(alts[i]).trim() === ""; });
    if (faltam.length) return "falta a alternativa " + faltam.join(", ");
    const c = String(q.correta != null ? q.correta : (q.resposta != null ? q.resposta : "")).trim().toUpperCase().replace(/^\(/, "");
    const certa = LETRAS.indexOf(c.charAt(0));
    if (certa < 0 || (c.length > 1 && /[A-Z]/.test(c.charAt(1)))) return "a resposta certa precisa ser A, B, C ou D";
    return { texto: String(texto).trim(), alts: alts.map(function (a) { return String(a).trim(); }), certa: certa, explicacao: q.explicacao ? String(q.explicacao).trim() : "" };
  }

  const BANCO = {};
  const PROBLEMAS = [];
  ORDEM.forEach(function (n) {
    BANCO[n] = [];
    const lista = (window.QUESTOES && window.QUESTOES[n]) || [];
    lista.forEach(function (q, i) {
      const r = normalizar(q);
      if (typeof r === "string") PROBLEMAS.push(NIVEL[n].nome + ", questão " + (i + 1) + ": " + r);
      else BANCO[n].push(r);
    });
  });

  J.cfg = cfg; J.ORDEM = ORDEM; J.NIVEL = NIVEL; J.BANCO = BANCO; J.PROBLEMAS = PROBLEMAS; J.LETRAS = LETRAS;
  J.salvo = U.carregar();
  if (typeof J.salvo.som === "boolean") Som.ligado = J.salvo.som;

  J.liberado = function (n) {
    const i = ORDEM.indexOf(n);
    if (cfg.liberarTodosOsNiveis || i <= 0) return true;
    const ant = ORDEM[i - 1];
    if (!BANCO[ant].length) return J.liberado(ant);
    const r = (J.salvo.niveis || {})[ant];
    return !!(r && r.estrelas >= 1);
  };
  J.tamanhoEscalada = function () {
    return ORDEM.reduce(function (s, n) { return s + Math.min(cfg.escalada[n] || 0, BANCO[n].length); }, 0);
  };

  // ---------- partida
  let P = null;
  J.partida = function () { return P; };
  const app = function () { return document.getElementById("app"); };

  function preparar(q, nivel) {
    let ordem = [0, 1, 2, 3];
    if (cfg.embaralharAlternativas) ordem = U.embaralhar(ordem);
    return { texto: q.texto, alts: ordem.map(function (i) { return q.alts[i]; }), certa: ordem.indexOf(q.certa), explicacao: q.explicacao, nivel: nivel, original: q };
  }

  J.iniciar = function (modo, nivel) {
    const lista = [], reserva = {};
    const niveis = modo === "nivel" ? [nivel] : ORDEM;
    niveis.forEach(function (n) {
      const sorteio = U.embaralhar(BANCO[n]);
      const qtd = Math.min(modo === "nivel" ? cfg.perguntasPorPartida : (cfg.escalada[n] || 0), sorteio.length);
      sorteio.slice(0, qtd).forEach(function (q) { lista.push(preparar(q, n)); });
      reserva[n] = sorteio.slice(qtd);
    });
    if (!lista.length) return;
    pararTimer();
    P = {
      modo: modo, nivel: modo === "nivel" ? nivel : null, lista: lista, reserva: reserva, i: 0,
      vidas: Math.max(1, cfg.vidas | 0), pontos: 0, acertos: 0, erros: 0, seq: 0, melhorSeq: 0,
      ajudas: { meio: true, pular: true, tempo: true }, respostas: [], estado: "pergunta", restante: 0, total: 0, timer: null
    };
    J.telaPergunta();
  };

  J.encerrar = function () { pararTimer(); P = null; };

  // ---------- cronômetro
  const CIRC = 2 * Math.PI * 23;
  function iniciarTimer() {
    pararTimer();
    if (!P.total) return;
    let ultimo = performance.now();
    P.timer = setInterval(function () {
      const agora = performance.now(), dt = (agora - ultimo) / 1000;
      ultimo = agora;
      if (!P || document.hidden || P.estado !== "pergunta" || J.pausado) return;
      const antes = Math.ceil(P.restante);
      P.restante = Math.max(0, P.restante - dt);
      const depois = Math.ceil(P.restante);
      if (depois < antes && depois <= 5 && depois > 0) Som.tique();
      desenharTimer();
      if (P.restante <= 0) J.responder(-1);
    }, 100);
  }
  function pararTimer() { if (P && P.timer) { clearInterval(P.timer); P.timer = null; } }
  function desenharTimer() {
    const arco = document.getElementById("arco");
    if (!arco) return;
    const frac = P.total ? Math.min(1, P.restante / P.total) : 0;
    arco.style.strokeDashoffset = (CIRC * (1 - frac)).toFixed(2);
    document.getElementById("segundos").textContent = Math.ceil(P.restante);
    document.getElementById("relogio").classList.toggle("pouco", P.restante <= 5);
  }

  // ---------- tela da pergunta
  function segmentos() {
    return P.lista.map(function (q, j) {
      const r = P.respostas[j];
      const c = r ? (r.acertou ? "certo" : "errado") : (j === P.i ? "atual" : "");
      return '<i class="seg ' + c + '"></i>';
    }).join("");
  }
  function coracoes(perdendo) {
    let h = "";
    for (let k = 0; k < Math.max(1, cfg.vidas | 0); k++) {
      const viva = k < P.vidas;
      h += '<span class="' + (viva ? "" : "perdida") + (perdendo && k === P.vidas ? " perdendo" : "") + '">' + ic("coracao", "cheio") + "</span>";
    }
    return h;
  }
  function ajudasHtml() {
    const q = P.lista[P.i];
    const temReserva = (P.reserva[q.nivel] || []).length > 0;
    const d = function (ok) { return ok ? "" : " disabled"; };
    let h = '<button class="ajuda" data-acao="meio"' + d(P.ajudas.meio) + ' aria-label="Eliminar duas alternativas erradas"><b>50:50</b>Eliminar 2</button>' +
      '<button class="ajuda" data-acao="pular"' + d(P.ajudas.pular && temReserva) + ' aria-label="Trocar por outra pergunta">' + ic("pular") + "Pular</button>";
    if (P.total) h += '<button class="ajuda" data-acao="tempo"' + d(P.ajudas.tempo) + ' aria-label="Ganhar 15 segundos">' + ic("relogio") + "+15 s</button>";
    return h;
  }

  J.telaPergunta = function () {
    const q = P.lista[P.i], info = NIVEL[q.nivel];
    P.total = Math.max(0, info.tempo | 0);
    P.restante = P.total;
    P.estado = "pergunta";
    const relogio = P.total
      ? '<div class="relogio" id="relogio" role="timer" aria-label="Segundos restantes"><svg viewBox="0 0 54 54" aria-hidden="true"><circle class="trilho" cx="27" cy="27" r="23"/><circle class="arco" id="arco" cx="27" cy="27" r="23" stroke-dasharray="' + CIRC.toFixed(2) + '" stroke-dashoffset="0"/></svg><b class="num" id="segundos">' + P.total + "</b></div>"
      : "";
    app().innerHTML =
      '<section class="tela jogo" data-nivel="' + q.nivel + '">' +
        '<div class="hud">' +
          '<button class="quadrado" data-acao="sair" aria-label="Sair da partida">' + ic("x") + "</button>" +
          '<div class="rotulo"><b>' + esc(P.modo === "escalada" ? "Escalada" : info.nome) + "</b><span>Pergunta " + (P.i + 1) + " de " + P.lista.length + "</span></div>" +
          '<div class="placar num" id="placar" aria-label="Pontos">' + ic("estrela", "cheio") + '<span id="pontos">' + numero(P.pontos) + "</span></div>" +
        "</div>" +
        '<div class="linha2"><div class="segmentos" id="segmentos" aria-hidden="true">' + segmentos() + '</div><div class="vidas" id="vidas" aria-label="' + P.vidas + ' vidas">' + coracoes(false) + "</div></div>" +
        '<div class="cartao-pergunta entra' + (P.total ? "" : " sem-tempo") + '">' + relogio +
          (P.modo === "escalada" ? '<span class="etiqueta-nivel">' + esc(info.nome) + "</span>" : "") +
          '<p class="pergunta-texto" id="pergunta">' + esc(q.texto) + "</p>" +
        "</div>" +
        '<div class="opcoes" role="group" aria-labelledby="pergunta">' +
          q.alts.map(function (t, k) {
            return '<button class="opcao entra entra-' + (k + 2) + '" data-acao="responder" data-k="' + k + '"><span class="letra">' + LETRAS[k] + '</span><span class="txt">' + esc(t) + '</span><span class="marca"></span></button>';
          }).join("") +
        "</div>" +
        '<div class="ajudas" id="ajudas">' + ajudasHtml() + "</div>" +
      "</section>";
    iniciarTimer();
  };

  J.responder = function (k) {
    if (!P || P.estado !== "pergunta") return;
    const botao = document.querySelector('.opcao[data-k="' + k + '"]');
    if (k >= 0 && (!botao || botao.disabled)) return;
    P.estado = "respondida";
    pararTimer();
    const q = P.lista[P.i], info = NIVEL[q.nivel];
    const acertou = k === q.certa;
    let ganho = 0;
    if (acertou) {
      const bonus = P.total ? Math.round((info.pontos * 0.5 * (P.restante / P.total)) / 10) * 10 : 0;
      ganho = info.pontos + bonus;
      P.pontos += ganho; P.acertos++; P.seq++;
      P.melhorSeq = Math.max(P.melhorSeq, P.seq);
      Som.certo();
    } else {
      P.erros++; P.seq = 0; P.vidas = Math.max(0, P.vidas - 1);
      Som.errado(); U.vibrar(120);
    }
    P.respostas[P.i] = { q: q, escolha: k, acertou: acertou, ganho: ganho };

    document.querySelectorAll(".opcao").forEach(function (b, j) {
      b.disabled = true;
      b.classList.remove("entra");
      if (j === q.certa) { b.classList.add("certa"); b.querySelector(".marca").innerHTML = ic("certo"); }
      else if (j === k) { b.classList.add("errada", "tremer"); b.querySelector(".marca").innerHTML = ic("x"); }
      else if (!b.classList.contains("eliminada")) b.classList.add("apagada");
    });
    document.getElementById("pontos").textContent = numero(P.pontos);
    if (acertou) document.getElementById("placar").classList.add("subiu");
    document.getElementById("segmentos").innerHTML = segmentos();
    const vidas = document.getElementById("vidas");
    vidas.innerHTML = coracoes(!acertou);
    vidas.setAttribute("aria-label", P.vidas + " vidas");

    const ultima = P.vidas <= 0 || P.i + 1 >= P.lista.length;
    const titulo = acertou ? "Acertou!" : (k < 0 ? "O tempo acabou" : "Errou");
    let corpo = "";
    if (!acertou) corpo += "<p>A certa era <strong>" + LETRAS[q.certa] + ") " + esc(q.alts[q.certa]) + "</strong></p>";
    if (q.explicacao) corpo += "<p>" + esc(q.explicacao) + "</p>";
    if (acertou && P.seq >= 3) corpo += '<span class="sequencia">' + ic("chama") + " " + P.seq + " seguidas</span>";
    if (!acertou && P.vidas <= 0) corpo += "<p><strong>Suas vidas acabaram.</strong></p>";
    else if (!acertou && P.vidas === 1) corpo += "<p>Resta só 1 vida.</p>";

    const painel = document.createElement("div");
    painel.className = "retorno " + (acertou ? "ok" : "ruim");
    painel.setAttribute("role", "status");
    painel.innerHTML =
      '<div class="titulo"><span class="selo">' + ic(acertou ? "certo" : "x") + "</span><h2>" + titulo + "</h2>" +
      (acertou ? '<span class="ganho num">+' + numero(ganho) + "</span>" : "") + "</div>" + corpo +
      '<button class="btn cor largo" data-acao="continuar" id="continuar">' + (ultima ? "Ver resultado" : "Próxima") + ic("seta") + "</button>";
    document.getElementById("ajudas").replaceWith(painel);
    const cont = document.getElementById("continuar");
    try { cont.focus({ preventScroll: true }); } catch (e) { cont.focus(); }
  };

  J.continuar = function () {
    if (!P || P.estado !== "respondida") return;
    if (P.vidas <= 0) return fim(false);
    P.i++;
    if (P.i >= P.lista.length) return fim(true);
    J.telaPergunta();
    const tela = document.querySelector(".tela");
    if (tela) tela.scrollTop = 0;
  };

  // ---------- ajudas
  function atualizarAjudas() {
    const a = document.getElementById("ajudas");
    if (a) a.innerHTML = ajudasHtml();
  }
  J.meio = function () {
    if (!P || P.estado !== "pergunta" || !P.ajudas.meio) return;
    P.ajudas.meio = false;
    const q = P.lista[P.i];
    U.embaralhar([0, 1, 2, 3].filter(function (j) { return j !== q.certa; })).slice(0, 2).forEach(function (j) {
      const b = document.querySelector('.opcao[data-k="' + j + '"]');
      b.disabled = true;
      b.classList.add("eliminada");
    });
    Som.ajuda();
    atualizarAjudas();
  };
  J.pular = function () {
    if (!P || P.estado !== "pergunta" || !P.ajudas.pular) return;
    const q = P.lista[P.i], res = P.reserva[q.nivel] || [];
    if (!res.length) return;
    P.ajudas.pular = false;
    P.lista[P.i] = preparar(res.shift(), q.nivel);
    Som.ajuda();
    J.telaPergunta();
  };
  J.maisTempo = function () {
    if (!P || P.estado !== "pergunta" || !P.ajudas.tempo || !P.total) return;
    P.ajudas.tempo = false;
    P.restante += 15;
    if (P.restante > P.total) P.total = P.restante;
    Som.ajuda();
    desenharTimer();
    atualizarAjudas();
  };

  // ---------- fim da partida
  function fim(completou) {
    pararTimer();
    P.estado = "fim";
    const s = J.salvo;
    let estrelas = 0, novoRecorde = false, liberou = null;
    if (P.modo === "nivel") {
      estrelas = completou ? (P.erros === 0 ? 3 : P.erros === 1 ? 2 : 1) : 0;
      s.niveis = s.niveis || {};
      const reg = (s.niveis[P.nivel] = s.niveis[P.nivel] || { estrelas: 0, recorde: 0 });
      const proximo = ORDEM[ORDEM.indexOf(P.nivel) + 1];
      const antes = proximo ? J.liberado(proximo) : true;
      if (P.pontos > (reg.recorde || 0)) { reg.recorde = P.pontos; novoRecorde = true; }
      reg.estrelas = Math.max(reg.estrelas || 0, estrelas);
      if (proximo && !antes && J.liberado(proximo) && BANCO[proximo].length) liberou = proximo;
    } else {
      s.escalada = s.escalada || { recorde: 0 };
      if (P.pontos > (s.escalada.recorde || 0)) { s.escalada.recorde = P.pontos; novoRecorde = true; }
    }
    U.salvar(s);
    J.telaResultado({ completou: completou, estrelas: estrelas, novoRecorde: novoRecorde, liberou: liberou });
  }
})();
