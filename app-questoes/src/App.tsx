import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Contexto, ContextoApp } from './contexto';
import { useRota } from './rotas';
import { carregarProgresso, salvarProgresso } from './lib/armazenamento';
import { adicionarHistorico, Progresso, resultadoSessao, Sessao } from './lib/progresso';
import { criarSessao, OpcoesSessao, pausar, tempoDecorrido } from './lib/sessao';
import { ResultadoValidacao, validarBanco } from './lib/validacao';
import { Inicio } from './telas/Inicio';
import { Estudo } from './telas/Estudo';
import { Resultado } from './telas/Resultado';
import { Busca } from './telas/Busca';
import { Estatisticas } from './telas/Estatisticas';
import { Configuracoes } from './telas/Configuracoes';
import { Sobre } from './telas/Sobre';
import { NavInferior } from './componentes/NavInferior';

const TAMANHOS = { p: '16px', m: '17px', g: '19px', gg: '21px' } as const;

/** Guarda no histórico uma sessão que teve pelo menos uma resposta. */
function registrarNoHistorico(p: Progresso, s: Sessao): Progresso {
  const r = resultadoSessao(s);
  if (!r.respondidas) return p;
  return adicionarHistorico(p, {
    id: s.id,
    modo: s.modo,
    descricao: s.descricao,
    inicio: s.criadaEm,
    fim: Date.now(),
    total: r.respondidas,
    acertos: r.acertos,
    duracao: Math.round(tempoDecorrido(s)),
  });
}

export default function App() {
  const [validacao, setValidacao] = useState<ResultadoValidacao | null>(null);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [progresso, setProgresso] = useState<Progresso>(carregarProgresso);
  const [salvouOk, setSalvouOk] = useState(true);
  const [ultimoResultado, setUltimoResultado] = useState<Sessao | null>(null);
  const [rota, navegar] = useRota();
  const primeiraCarga = useRef(true);

  useEffect(() => {
    fetch('./questoes.json')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((dados) => setValidacao(validarBanco(dados)))
      .catch((e: Error) =>
        setErroCarga(
          `Não foi possível carregar o arquivo de questões (${e.message}). Se você está sem internet, abra o app uma vez com conexão para que ele fique disponível offline.`,
        ),
      );
  }, []);

  useEffect(() => {
    if (primeiraCarga.current) {
      primeiraCarga.current = false;
      return;
    }
    setSalvouOk(salvarProgresso(progresso));
  }, [progresso]);

  useEffect(() => {
    const raiz = document.documentElement;
    raiz.style.fontSize = TAMANHOS[progresso.config.fonte];
    if (progresso.config.tema === 'auto') raiz.removeAttribute('data-theme');
    else raiz.setAttribute('data-theme', progresso.config.tema === 'escuro' ? 'dark' : 'light');
  }, [progresso.config.fonte, progresso.config.tema]);

  const atualizar = useCallback((fn: (p: Progresso) => Progresso) => setProgresso(fn), []);

  const porId = useMemo(
    () => new Map((validacao?.banco.questoes ?? []).map((q) => [q.id, q])),
    [validacao],
  );

  const iniciarSessao = useCallback(
    (op: OpcoesSessao) => {
      if (!validacao) return 'As questões ainda estão carregando.';
      const r = criarSessao(validacao.banco.questoes, op);
      if ('erro' in r) return r.erro;
      setProgresso((p) => {
        const comHistorico = p.sessaoAtual ? registrarNoHistorico(p, pausar(p.sessaoAtual)) : p;
        return { ...comHistorico, sessaoAtual: r.sessao };
      });
      navegar('estudo');
      return null;
    },
    [validacao, navegar],
  );

  const concluirSessao = useCallback(
    (s: Sessao) => {
      const final = pausar(s);
      setUltimoResultado(final);
      setProgresso((p) => ({ ...registrarNoHistorico(p, final), sessaoAtual: null }));
      navegar('resultado', true);
    },
    [navegar],
  );

  if (erroCarga) {
    return (
      <main className="tela centro">
        <h1>Ops</h1>
        <p className="alerta erro">{erroCarga}</p>
        <button className="botao primario" onClick={() => location.reload()}>
          Tentar de novo
        </button>
      </main>
    );
  }

  if (!validacao) {
    return (
      <main className="tela centro" aria-busy="true">
        <p className="texto-2">Carregando questões…</p>
      </main>
    );
  }

  const ctx: ContextoApp = {
    banco: validacao.banco,
    porId,
    validacao,
    progresso,
    atualizar,
    iniciarSessao,
    concluirSessao,
    ultimoResultado,
    navegar,
    salvouOk,
  };

  const telas = {
    inicio: <Inicio />,
    estudo: <Estudo />,
    resultado: <Resultado />,
    busca: <Busca />,
    estatisticas: <Estatisticas />,
    ajustes: <Configuracoes />,
    sobre: <Sobre />,
  };

  return (
    <Contexto.Provider value={ctx}>
      {telas[rota]}
      {rota !== 'estudo' && <NavInferior rota={rota} />}
    </Contexto.Provider>
  );
}
