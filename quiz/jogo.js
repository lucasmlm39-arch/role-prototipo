/* Leitura do questoes.json, partida, cronômetro, ajudas e tela da pergunta. */
(function () {
  "use strict";
  const U = window.Util, ic = U.ic, esc = U.esc, numero = U.numero, Som = U.Som;
  const J = (window.Jogo = window.Jogo || {});

  const cfg = Object.assign({
    titulo: "Desafio", subtitulo: "", arquivoQuestoes: "questoes.json", perguntasPorPartida: 10, vidas: 3, tempoExtra: 30,
    liberarTodosOsNiveis: false, embaralharAlternativas: false, niveis: [], escalada: []
  }, window.CONFIG_JOGO || {});
  const LETRAS = ["A", "B", "C", "D", "E", "F"];
  const NIVEIS_PADRAO = [
    { id: "facil", nome: "Fácil" }, { id: "media", nome: "Média" },
    { id: "dificil", nome: "Difícil" }, { id: "muito_dificil", nome: "Muito difícil" }
  ];
  const TEMPO_PADRAO = [60, 75, 90, 120], PONTOS_PADRAO = [100, 200, 300, 500];

  J.cfg = cfg;
  J.LETRAS = LETRAS;
  J.TODAS = "todas";
  J.salvo = U.carregar();
  if (typeof J.salvo.som === "boolean") Som.ligado = J.salvo.som;

  // ---------- dados
  J.prepararDados = function (dados) {
    if (!dados || !Array.isArray(dados.questoes)) throw new Error("o arquivo não tem a lista \"questoes\"");
    const listaNiveis = (Array.isArray(dados.niveis) && dados.niveis.length ? dados.niveis.slice() : NIVEIS_PADRAO.slice())
      .sort(function (a, b) { return (a.ordem || 0) - (b.ordem || 0); });
    J.NIVEIS = listaNiveis.map(function (n, i) {
      const r = cfg.niveis[i] || cfg.niveis[cfg.niveis.length - 1] || {};
      return {
        id: String(n.id), nome: n.nome || String(n.id), indice: i, cor: (i % 5) + 1,
        tempo: Math.max(0, (r.tempo != null ? r.tempo : TEMPO_PADRAO[Math.min(i, 3)]) | 0),
        pontos: Math.max(0, (r.pontos != null ? r.pontos : PONTOS_PADRAO[Math.min(i, 3)]) | 0)
      };
    });
    const porNivel = {};
    J.NIVEIS.forEach(function (n) { porNivel[n.id] = n; });
    J.CATS = (Array.isArray(dados.categorias) ? dados.categorias : []).map(function (c) {
      return { id: String(c.id), nome: c.nome || String(c.id), descricao: c.descricao || "" };
    });
    const porCat = {};
    J.CATS.forEach(function (c) { porCat[c.id] = c; });
    J.META = { versao: dados.versao || "", atualizado: dados.atualizado_em || "", aviso: dados.aviso || "" };

    J.BANCO = [];
    J.PROBLEMAS = [];
    const vistos = {};
    dados.questoes.forEach(function (q, i) {
      const r = normalizar(q, i, porNivel, porCat);
      if (typeof r === "string") { J.PROBLEMAS.push(r); return; }
      if (vistos[r.id]) J.PROBLEMAS.push(r.id + ": o código aparece mais de uma vez");
      vistos[r.id] = true;
      J.BANCO.push(r);
    });
    if (J.CATS.length && J.categoria !== J.TODAS && !porCat[J.categoria]) J.categoria = J.TODAS;
  };

  function normalizar(q, i, porNivel, porCat) {
    const id = q && q.id ? String(q.id) : "Questão " + (i + 1);
    const erro = function (m) { return id + ": " + m; };
    if (!q || typeof q !== "object") return erro("formato inválido");
    const texto = String(q.enunciado || q.pergunta || "").trim();
    if (!texto) return erro("falta o enunciado");

    let alts = [];
    const fonte = q.alternativas;
    if (Array.isArray(fonte)) alts = fonte.slice();
    else if (fonte && typeof fonte === "object") {
      const chaves = Object.keys(fonte).map(function (k) { return k.trim().toUpperCase(); }).sort();
      for (let k = 0; k < chaves.length; k++) if (chaves[k] !== LETRAS[k]) return erro("as alternativas precisam ser A, B, C... em sequência");
      alts = Object.keys(fonte).sort(function (a, b) { return a.trim().toUpperCase() < b.trim().toUpperCase() ? -1 : 1; }).map(function (k) { return fonte[k]; });
    } else {
      LETRAS.forEach(function (l) { if (q[l] != null) alts.push(q[l]); });
    }
    if (alts.length < 2 || alts.length > LETRAS.length) return erro("são aceitas de 2 a " + LETRAS.length + " alternativas");
    for (let k = 0; k < alts.length; k++) {
      if (alts[k] == null || !String(alts[k]).trim()) return erro("a alternativa " + LETRAS[k] + " está vazia");
    }
    const letra = String(q.resposta != null ? q.resposta : (q.correta != null ? q.correta : "")).trim().toUpperCase().replace(/[()]/g, "");
    const certa = LETRAS.indexOf(letra);
    if (letra.length !== 1 || certa < 0 || certa >= alts.length) return erro("a resposta \"" + letra + "\" não é uma das alternativas");

    const nivel = porNivel[String(q.nivel)];
    if (!nivel) return erro("o nível \"" + q.nivel + "\" não está na lista de níveis");
    let cat = q.categoria != null ? String(q.categoria) : "";
    if (J.CATS.length && !porCat[cat]) return erro("a categoria \"" + cat + "\" não está na lista de categorias");

    return {
      id: id, texto: texto, alts: alts.map(function (a) { return String(a).trim(); }), certa: certa,
      explicacao: String(q.explicacao || "").trim(), baseLegal: String(q.base_legal || "").trim(),
      podeMudar: q.pode_mudar === true, embaralhar: typeof q.embaralhar_alternativas === "boolean" ? q.embaralhar_alternativas : !!cfg.embaralharAlternativas,
      nivel: nivel.id, categoria: cat, tema: String(q.tema || "").trim()
    };
  }

  J.categoria = J.salvo.categoria || J.TODAS;
  J.nivelPorId = function (id) { return J.NIVEIS.filter(function (n) { return n.id === id; })[0]; };
  J.catPorId = function (id) { return J.CATS.filter(function (c) { return c.id === id; })[0]; };
  J.pool = function (cat, nivelId) {
    return J.BANCO.filter(function (q) { return q.nivel === nivelId && (cat === J.TODAS || q.categoria === cat); });
  };
  J.trilha = function (cat) {
    J.salvo.trilhas = J.salvo.trilhas || {};
    return (J.salvo.trilhas[cat] = J.salvo.trilhas[cat] || { niveis: {}, escalada: { recorde: 0 } });
  };
  J.liberado = function (cat, i) {
    if (cfg.liberarTodosOsNiveis || i <= 0) return true;
    let ant = i - 1;
    while (ant >= 0 && !J.pool(cat, J.NIVEIS[ant].id).length) ant--;
    if (ant < 0) return true;
    const r = J.trilha(cat).niveis[J.NIVEIS[ant].id];
    return !!(r && r.estrelas >= 1);
  };
  J.anteriorComQuestoes = function (cat, i) {
    let ant = i - 1;
    while (ant >= 0 && !J.pool(cat, J.NIVEIS[ant].id).length) ant--;
    return ant >= 0 ? J.NIVEIS[ant] : null;
  };
  J.qtdEscalada = function (cat) {
    return J.NIVEIS.reduce(function (s, n, i) { return s + Math.min(cfg.escalada[i] || 0, J.pool(cat, n.id).length); }, 0);
  };

  // ---------- partida
  let P = null;
  J.partida = function () { return P; };
  const app = function () { return document.getElementById("app"); };

  function preparar(q) {
    let ordem = q.alts.map(function (a, k) { return k; });
    if (q.embaralhar) ordem = U.embaralhar(ordem);
    return Object.assign({}, q, { alts: ordem.map(function (k) { return q.alts[k]; }), certa: ordem.indexOf(q.certa) });
  }

  J.iniciar = function (modo, nivelIdx) {
    const cat = J.categoria, lista = [], reserva = {};
    const niveis = modo === "nivel" ? [J.NIVEIS[nivelIdx]] : J.NIVEIS;
    niveis.forEach(function (n) {
      const sorteio = U.embaralhar(J.pool(cat, n.id));
      const qtd = Math.min(modo === "nivel" ? cfg.perguntasPorPartida : (cfg.escalada[n.indice] || 0), sorteio.length);
      sorteio.slice(0, qtd).forEach(function (q) { lista.push(preparar(q)); });
      reserva[n.id] = sorteio.slice(qtd);
    });
    if (!lista.length) return;
    pararTimer();
    P = {
      modo: modo, cat: cat, nivelIdx: modo === "nivel" ? nivelIdx : null, lista: lista, reserva: reserva, i: 0,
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
    arco.style.strokeDashoffset = (CIRC * (1 - (P.total ? Math.min(1, P.restante / P.total) : 0))).toFixed(2);
    document.getElementById("segundos").textContent = Math.ceil(P.restante);
    document.getElementById("relogio").classList.toggle("pouco", P.restante <= 10);
  }

  // ---------- tela da pergunta
  function segmentos() {
    return P.lista.map(function (q, j) {
      const r = P.respostas[j];
      return '<i class="seg ' + (r ? (r.acertou ? "certo" : "errado") : (j === P.i ? "atual" : "")) + '"></i>';
    }).join("");
  }
  function coracoes(perdendo) {
    let h = "";
    for (let k = 0; k < Math.max(1, cfg.vidas | 0); k++) {
      h += '<span class="' + (k < P.vidas ? "" : "perdida") + (perdendo && k === P.vidas ? " perdendo" : "") + '">' + ic("coracao", "cheio") + "</span>";
    }
    return h;
  }
  function ajudasHtml() {
    const q = P.lista[P.i];
    const d = function (ok) { return ok ? "" : " disabled"; };
    const tira = q.alts.length - 2;
    let h = "";
    if (tira > 0) h += '<button class="ajuda" data-acao="meio"' + d(P.ajudas.meio) + ' aria-label="Eliminar ' + tira + ' alternativas erradas"><b>50:50</b>Elimina ' + tira + "</button>";
    h += '<button class="ajuda" data-acao="pular"' + d(P.ajudas.pular && (P.reserva[q.nivel] || []).length > 0) + ' aria-label="Trocar por outra pergunta">' + ic("pular") + "Pular</button>";
    if (P.total) h += '<button class="ajuda" data-acao="tempo"' + d(P.ajudas.tempo) + ' aria-label="Ganhar ' + cfg.tempoExtra + ' segundos">' + ic("relogio") + "+" + cfg.tempoExtra + " s</button>";
    return h;
  }
  J.metaQuestao = function (q, comNivel) {
    const cat = J.catPorId(q.categoria);
    const tema = [cat ? cat.nome : "", q.tema].filter(Boolean).join(" · ");
    const nivel = J.nivelPorId(q.nivel);
    return (comNivel ? '<span class="etiqueta-nivel" data-cor="' + nivel.cor + '">' + esc(nivel.nome) + "</span>" : "") +
      (q.podeMudar ? '<span class="pode-mudar">' + ic("alerta") + "Pode mudar</span>" : "") +
      (tema ? '<span class="tema">' + esc(tema) + "</span>" : "") + '<span class="id">' + esc(q.id) + "</span>";
  };

  J.telaPergunta = function () {
    const q = P.lista[P.i], nivel = J.nivelPorId(q.nivel);
    P.total = nivel.tempo;
    P.restante = P.total;
    P.estado = "pergunta";
    const relogio = P.total
      ? '<div class="relogio" id="relogio" role="timer" aria-label="Segundos restantes"><svg viewBox="0 0 54 54" aria-hidden="true"><circle class="trilho" cx="27" cy="27" r="23"/><circle class="arco" id="arco" cx="27" cy="27" r="23" stroke-dasharray="' + CIRC.toFixed(2) + '" stroke-dashoffset="0"/></svg><b class="num" id="segundos">' + P.total + "</b></div>"
      : "";
    app().innerHTML =
      '<section class="tela jogo" data-cor="' + nivel.cor + '">' +
        '<div class="hud">' +
          '<button class="quadrado" data-acao="sair" aria-label="Sair da partida">' + ic("x") + "</button>" +
          '<div class="rotulo"><b>' + esc(P.modo === "escalada" ? "Escalada" : nivel.nome) + "</b><span>Pergunta " + (P.i + 1) + " de " + P.lista.length + "</span></div>" +
          '<div class="placar num" id="placar" aria-label="Pontos">' + ic("estrela", "cheio") + '<span id="pontos">' + numero(P.pontos) + "</span></div>" +
        "</div>" +
        '<div class="linha2"><div class="segmentos" id="segmentos" aria-hidden="true">' + segmentos() + '</div><div class="vidas" id="vidas" aria-label="' + P.vidas + ' vidas">' + coracoes(false) + "</div></div>" +
        '<div class="cartao-pergunta entra' + (P.total ? "" : " sem-tempo") + '">' + relogio +
          '<div class="meta-q">' + J.metaQuestao(q, P.modo === "escalada") + "</div>" +
          '<p class="pergunta-texto" id="pergunta">' + esc(q.texto) + "</p>" +
        "</div>" +
        '<div class="opcoes" role="group" aria-labelledby="pergunta">' +
          q.alts.map(function (t, k) {
            return '<button class="opcao entra entra-' + Math.min(k + 2, 5) + '" data-acao="responder" data-k="' + k + '"><span class="letra">' + LETRAS[k] + '</span><span class="txt">' + esc(t) + '</span><span class="marca"></span></button>';
          }).join("") +
        "</div>" +
        '<div class="ajudas" id="ajudas">' + ajudasHtml() + "</div>" +
      "</section>";
    iniciarTimer();
  };

  J.responder = function (k) {
    if (!P || P.estado !== "pergunta") return;
    const q = P.lista[P.i];
    if (k >= q.alts.length) return;
    const botao = document.querySelector('.opcao[data-k="' + k + '"]');
    if (k >= 0 && (!botao || botao.disabled)) return;
    P.estado = "respondida";
    pararTimer();
    const nivel = J.nivelPorId(q.nivel), acertou = k === q.certa;
    let ganho = 0;
    if (acertou) {
      const bonus = P.total ? Math.round((nivel.pontos * 0.5 * (P.restante / P.total)) / 10) * 10 : 0;
      ganho = nivel.pontos + bonus;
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

    let corpo = "";
    if (!acertou) corpo += '<p class="certa-era">A certa era <strong>' + LETRAS[q.certa] + ") " + esc(q.alts[q.certa]) + "</strong></p>";
    if (q.explicacao) corpo += "<p>" + esc(q.explicacao) + "</p>";
    if (q.baseLegal) corpo += '<p class="base"><b>Base legal:</b> ' + esc(q.baseLegal) + "</p>";
    if (q.podeMudar) corpo += '<p class="mudar">' + ic("alerta") + "<span>Este ponto ainda pode mudar com novas leis, regulamentos ou decisões judiciais.</span></p>";
    if (acertou && P.seq >= 3) corpo += '<span class="sequencia">' + ic("chama") + " " + P.seq + " seguidas</span>";
    if (!acertou && P.vidas <= 0) corpo += "<p><strong>Suas vidas acabaram.</strong></p>";
    else if (!acertou && P.vidas === 1) corpo += "<p><strong>Resta só 1 vida.</strong></p>";

    const painel = document.createElement("div");
    painel.className = "retorno " + (acertou ? "ok" : "ruim");
    painel.id = "retorno";
    painel.setAttribute("role", "status");
    painel.innerHTML = '<div class="titulo"><span class="selo">' + ic(acertou ? "certo" : "x") + "</span><h2>" + (acertou ? "Acertou!" : (k < 0 ? "O tempo acabou" : "Errou")) + "</h2>" +
      (acertou ? '<span class="ganho num">+' + numero(ganho) + "</span>" : "") + "</div>" + corpo;
    const ultima = P.vidas <= 0 || P.i + 1 >= P.lista.length;
    const barra = document.createElement("div");
    barra.className = "barra-acao";
    barra.innerHTML = '<button class="btn cor largo" data-acao="continuar" id="continuar">' + (ultima ? "Ver resultado" : "Próxima") + ic("seta") + "</button>";
    const ajudas = document.getElementById("ajudas");
    ajudas.replaceWith(painel);
    painel.after(barra);
    mostrarPainel(painel, barra);
    const cont = document.getElementById("continuar");
    try { cont.focus({ preventScroll: true }); } catch (e) { cont.focus(); }
  };

  // Rola só o necessário para o começo da explicação aparecer
  function mostrarPainel(painel, barra) {
    const tela = painel.closest(".tela");
    if (!tela) return;
    const t = tela.getBoundingClientRect(), r = painel.getBoundingClientRect();
    const visivel = t.height - barra.offsetHeight;
    const topo = r.top - t.top + tela.scrollTop, base = topo + r.height;
    if (base <= tela.scrollTop + visivel) return;
    const alvo = Math.min(topo - 12, base - visivel + 12);
    const suave = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    tela.scrollTo({ top: Math.max(0, alvo), behavior: suave ? "smooth" : "auto" });
  }

  J.continuar = function () {
    if (!P || P.estado !== "respondida") return;
    if (P.vidas <= 0) return fim(false);
    P.i++;
    if (P.i >= P.lista.length) return fim(true);
    J.telaPergunta();
  };

  // ---------- ajudas
  function atualizarAjudas() {
    const a = document.getElementById("ajudas");
    if (a) a.innerHTML = ajudasHtml();
  }
  J.meio = function () {
    if (!P || P.estado !== "pergunta" || !P.ajudas.meio) return;
    const q = P.lista[P.i];
    if (q.alts.length <= 2) return;
    P.ajudas.meio = false;
    const erradas = q.alts.map(function (a, j) { return j; }).filter(function (j) { return j !== q.certa; });
    U.embaralhar(erradas).slice(0, q.alts.length - 2).forEach(function (j) {
      const b = document.querySelector('.opcao[data-k="' + j + '"]');
      b.disabled = true;
      b.classList.remove("entra");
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
    P.lista[P.i] = preparar(res.shift());
    Som.ajuda();
    J.telaPergunta();
  };
  J.maisTempo = function () {
    if (!P || P.estado !== "pergunta" || !P.ajudas.tempo || !P.total) return;
    P.ajudas.tempo = false;
    P.restante += cfg.tempoExtra;
    if (P.restante > P.total) P.total = P.restante;
    Som.ajuda();
    desenharTimer();
    atualizarAjudas();
  };

  // ---------- fim da partida
  function fim(completou) {
    pararTimer();
    P.estado = "fim";
    const t = J.trilha(P.cat);
    let estrelas = 0, novoRecorde = false, liberou = null;
    if (P.modo === "nivel") {
      const nivel = J.NIVEIS[P.nivelIdx];
      estrelas = completou ? (P.erros === 0 ? 3 : P.erros === 1 ? 2 : 1) : 0;
      const reg = (t.niveis[nivel.id] = t.niveis[nivel.id] || { estrelas: 0, recorde: 0 });
      let prox = P.nivelIdx + 1;
      while (prox < J.NIVEIS.length && !J.pool(P.cat, J.NIVEIS[prox].id).length) prox++;
      const temProx = prox < J.NIVEIS.length;
      const antes = temProx ? J.liberado(P.cat, prox) : true;
      if (P.pontos > (reg.recorde || 0)) { reg.recorde = P.pontos; novoRecorde = true; }
      reg.estrelas = Math.max(reg.estrelas || 0, estrelas);
      if (temProx && !antes && J.liberado(P.cat, prox)) liberou = prox;
      P.proximo = temProx ? prox : null;
    } else if (P.pontos > (t.escalada.recorde || 0)) {
      t.escalada.recorde = P.pontos;
      novoRecorde = true;
    }
    U.salvar(J.salvo);
    J.telaResultado({ completou: completou, estrelas: estrelas, novoRecorde: novoRecorde, liberou: liberou });
  }
})();
