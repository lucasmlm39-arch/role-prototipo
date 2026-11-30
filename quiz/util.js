/* Ícones, som, confete, salvamento e funções pequenas usadas pelo jogo. */
(function () {
  "use strict";

  // Ícones em linha (desenhos do conjunto Lucide, licença ISC)
  const ICONES = {
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    coracao: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    estrela: '<path d="M11.53 2.3a.53.53 0 0 1 .94 0l2.31 4.68a2.12 2.12 0 0 0 1.6 1.16l5.16.76a.53.53 0 0 1 .3.9l-3.74 3.64a2.12 2.12 0 0 0-.61 1.88l.88 5.14a.53.53 0 0 1-.77.56l-4.62-2.43a2.12 2.12 0 0 0-1.97 0L6.4 21.01a.53.53 0 0 1-.77-.56l.88-5.14a2.12 2.12 0 0 0-.61-1.88L2.16 9.8a.53.53 0 0 1 .3-.9l5.16-.76a2.12 2.12 0 0 0 1.6-1.16z"/>',
    cadeado: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    som: '<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.41 7.59A1.4 1.4 0 0 1 5.42 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.42a1.4 1.4 0 0 1 .99.41l3.39 3.39a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.36 18.36a9 9 0 0 0 0-12.73"/>',
    mudo: '<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.41 7.59A1.4 1.4 0 0 1 5.42 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.42a1.4 1.4 0 0 1 .99.41l3.39 3.39a.7.7 0 0 0 1.2-.5z"/><path d="m22 9-6 6M16 9l6 6"/>',
    pular: '<path d="M5 4l10 8-10 8z"/><path d="M19 5v14"/>',
    relogio: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3"/>',
    certo: '<path d="M20 6 9 17l-5-5"/>',
    seta: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    direita: '<path d="m9 18 6-6-6-6"/>',
    repetir: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    casa: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    ajuda: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
    chama: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    trofeu: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    alerta: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    livro: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    abrir: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>'
  };
  function ic(nome, classe) {
    return '<svg class="ic ' + (classe || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONES[nome] || "") + "</svg>";
  }

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function embaralhar(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  const fmt = new Intl.NumberFormat("pt-BR");
  function numero(n) { return fmt.format(Math.round(n || 0)); }

  // Salvamento local (fica só neste aparelho)
  const CHAVE = "desafio-questoes-v2";
  function carregar() {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; }
  }
  function salvar(dados) {
    try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (e) { /* sem armazenamento: o jogo segue sem salvar */ }
  }

  // Sons gerados na hora com Web Audio
  const Som = (function () {
    let ctx = null;
    let ligado = true;
    function audio() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { ctx = new AC(); } catch (e) { return null; }
      }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }
    function tom(freq, atraso, dur, tipo, vol) {
      if (!ligado) return;
      const a = audio();
      if (!a) return;
      const o = a.createOscillator();
      const g = a.createGain();
      const t = a.currentTime + (atraso || 0);
      o.type = tipo || "triangle";
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.16, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + dur + 0.03);
    }
    return {
      certo: function () { tom(659, 0, 0.12); tom(988, 0.1, 0.28); },
      errado: function () { tom(196, 0, 0.28, "sawtooth", 0.07); tom(147, 0.14, 0.34, "sawtooth", 0.07); },
      tique: function () { tom(1250, 0, 0.05, "square", 0.035); },
      clique: function () { tom(540, 0, 0.05, "triangle", 0.06); },
      ajuda: function () { tom(440, 0, 0.08); tom(660, 0.07, 0.12); },
      vitoria: function () { [523, 659, 784, 1047].forEach(function (f, i) { tom(f, i * 0.12, 0.3); }); },
      derrota: function () { [392, 330, 262].forEach(function (f, i) { tom(f, i * 0.18, 0.34, "triangle", 0.12); }); },
      destravar: function () { audio(); },
      get ligado() { return ligado; },
      set ligado(v) { ligado = !!v; }
    };
  })();

  function vibrar(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* sem vibração */ }
  }

  // Confete em canvas, para os finais bons
  function confete(cores) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = document.createElement("canvas");
    cv.className = "confete";
    document.body.appendChild(cv);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const L = window.innerWidth, A = window.innerHeight;
    cv.width = L * dpr; cv.height = A * dpr;
    const c = cv.getContext("2d");
    c.scale(dpr, dpr);
    const pecas = [];
    for (let i = 0; i < 140; i++) {
      pecas.push({
        x: L / 2 + (Math.random() - 0.5) * L * 0.3, y: A * 0.35,
        vx: (Math.random() - 0.5) * 11, vy: -Math.random() * 13 - 4,
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
        cor: cores[i % cores.length]
      });
    }
    const inicio = performance.now();
    (function quadro(agora) {
      const t = agora - inicio;
      c.clearRect(0, 0, L, A);
      pecas.forEach(function (p) {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        c.save(); c.translate(p.x, p.y); c.rotate(p.r);
        c.globalAlpha = Math.max(0, 1 - t / 2600);
        c.fillStyle = p.cor; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)));
        c.restore();
      });
      if (t < 2600) requestAnimationFrame(quadro); else cv.remove();
    })(inicio);
  }

  window.Util = { ic: ic, esc: esc, embaralhar: embaralhar, numero: numero, carregar: carregar, salvar: salvar, Som: Som, vibrar: vibrar, confete: confete };
})();
