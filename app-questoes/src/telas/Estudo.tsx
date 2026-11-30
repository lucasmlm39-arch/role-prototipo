import { useEffect, useRef, useState } from 'react';
import { useApp } from '../contexto';
import { CartaoQuestao } from '../componentes/Questao';
import { IconeFechar, IconeRelogio } from '../componentes/Icones';
import { registrarResposta, Sessao } from '../lib/progresso';
import { TAMANHO_BLOCO } from '../lib/progressivo';
import {
  avancar,
  confirmar,
  escolher,
  finalizarSimulado,
  formatarTempo,
  irPara,
  pausar,
  retomar,
  temProxima,
  tempoDecorrido,
} from '../lib/sessao';
import { NOMES_MODO, NOMES_NIVEL } from '../lib/tipos';

export function Estudo() {
  const { progresso, atualizar, porId, navegar, concluirSessao } = useApp();
  const sessao = progresso.sessaoAtual;
  const [agora, setAgora] = useState(Date.now());
  const topo = useRef<HTMLDivElement>(null);

  const mudarSessao = (fn: (s: Sessao) => Sessao) =>
    atualizar((p) => (p.sessaoAtual ? { ...p, sessaoAtual: fn(p.sessaoAtual) } : p));

  // Sem sessão (ex.: abriu o endereço direto): volta ao início.
  useEffect(() => {
    if (!sessao) navegar('inicio', true);
  }, [sessao, navegar]);

  // Cronômetro: conta só enquanto a tela está aberta e visível.
  useEffect(() => {
    mudarSessao((s) => retomar(s));
    const aoMudarVisibilidade = () =>
      mudarSessao((s) => (document.hidden ? pausar(s) : retomar(s)));
    document.addEventListener('visibilitychange', aoMudarVisibilidade);
    const relogio = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => {
      document.removeEventListener('visibilitychange', aoMudarVisibilidade);
      window.clearInterval(relogio);
      mudarSessao((s) => pausar(s));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const indice = sessao?.indice;
  useEffect(() => {
    topo.current?.scrollIntoView({ block: 'start' });
    window.scrollTo(0, 0);
  }, [indice]);

  if (!sessao) return null;
  const item = sessao.itens[sessao.indice];
  const q = item && porId.get(item.id);
  if (!item || !q) {
    return (
      <main className="tela centro">
        <p className="alerta erro">Esta sessão usa uma questão que não existe mais no banco.</p>
        <button className="botao primario" onClick={() => atualizar((p) => ({ ...p, sessaoAtual: null }))}>
          Voltar ao início
        </button>
      </main>
    );
  }

  const simulado = sessao.modo === 'simulado';
  const respondida = item.correta !== undefined;
  const ultima = !temProxima(sessao);

  const aoConfirmar = () => {
    if (!item.escolha) return;
    const correta = item.escolha === q.resposta;
    atualizar((p) => {
      if (!p.sessaoAtual) return p;
      return { ...registrarResposta(p, q.id, correta), sessaoAtual: confirmar(p.sessaoAtual, q) };
    });
  };

  const entregar = () => {
    const faltam = sessao.itens.filter((i) => !i.escolha).length;
    if (faltam && !window.confirm(`Ainda há ${faltam} questão(ões) sem resposta. Entregar mesmo assim?`)) return;
    const final = finalizarSimulado(sessao, porId);
    atualizar((p) => final.itens.reduce((acc, i) => registrarResposta(acc, i.id, !!i.correta), p));
    concluirSessao(final);
  };

  const tempo = tempoDecorrido(sessao, agora);
  const prog = sessao.progressivo;

  // Mensagem do Progressivo quando um bloco de 5 acaba de fechar.
  let avisoBloco: string | null = null;
  if (prog && respondida && prog.bloco.length === 0 && prog.ultimaMudanca && sessao.indice === sessao.itens.length - 1) {
    const bloco = sessao.itens.slice(-TAMANHO_BLOCO);
    const acertos = bloco.filter((i) => i.correta).length;
    const mud =
      prog.ultimaMudanca === 'subiu'
        ? `Você subiu para ${NOMES_NIVEL[prog.nivel]}.`
        : prog.ultimaMudanca === 'desceu'
          ? `Você desceu para ${NOMES_NIVEL[prog.nivel]}.`
          : `Você continua no ${NOMES_NIVEL[prog.nivel]}.`;
    avisoBloco = `Bloco concluído: ${acertos} de ${bloco.length}. ${mud}`;
  }

  return (
    <main className="tela estudo">
      <div ref={topo} />
      <header className="barra-estudo">
        <button className="icone-botao" aria-label="Sair (a sessão fica salva)" onClick={() => navegar('inicio')}>
          <IconeFechar />
        </button>
        <div className="barra-titulo">
          <strong>{NOMES_MODO[sessao.modo]}</strong>
          <span>
            {sessao.indice + 1} de {sessao.limite}
          </span>
        </div>
        {sessao.cronometro ? (
          <span className="cronometro" aria-label="Tempo decorrido">
            <IconeRelogio width={18} height={18} /> {formatarTempo(tempo)}
          </span>
        ) : (
          <span className="espaco-icone" />
        )}
      </header>
      <div
        className="barra-progresso"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={sessao.limite}
        aria-valuenow={sessao.indice + 1}
      >
        <span style={{ width: `${((sessao.indice + 1) / sessao.limite) * 100}%` }} />
      </div>

      {prog && (
        <p className="faixa-nivel">
          Nível atual: <strong>{NOMES_NIVEL[prog.nivel]}</strong>
          <span>
            Bloco {prog.bloco.length}/{TAMANHO_BLOCO} · {prog.bloco.filter(Boolean).length} acerto(s)
          </span>
        </p>
      )}

      <CartaoQuestao
        q={q}
        item={item}
        revelar={!simulado && respondida}
        aoEscolher={(l) => mudarSessao((s) => escolher(s, l))}
      />

      {avisoBloco && <p className="alerta info">{avisoBloco}</p>}

      {simulado && (
        <nav className="grade-simulado" aria-label="Ir para a questão">
          {sessao.itens.map((i, n) => (
            <button
              key={i.id}
              className={`${n === sessao.indice ? 'atual' : ''} ${i.escolha ? 'respondida' : ''}`}
              aria-label={`Questão ${n + 1}${i.escolha ? ', respondida' : ''}`}
              aria-current={n === sessao.indice}
              onClick={() => mudarSessao((s) => irPara(s, n))}
            >
              {n + 1}
            </button>
          ))}
        </nav>
      )}

      {!simulado && !(ultima && respondida) && (
        <p className="rodape">
          <button className="link" onClick={() => concluirSessao(sessao)}>
            Encerrar e ver resultado
          </button>
        </p>
      )}

      <div className="acao-fixa">
        {simulado ? (
          <div className="par-botoes">
            <button
              className="botao"
              disabled={sessao.indice === 0}
              onClick={() => mudarSessao((s) => irPara(s, s.indice - 1))}
            >
              Anterior
            </button>
            {ultima ? (
              <button className="botao primario" onClick={entregar}>
                Entregar
              </button>
            ) : (
              <button className="botao primario" onClick={() => mudarSessao((s) => irPara(s, s.indice + 1))}>
                Próxima
              </button>
            )}
          </div>
        ) : !respondida ? (
          <button className="botao primario grande" disabled={!item.escolha} onClick={aoConfirmar}>
            Confirmar
          </button>
        ) : ultima ? (
          <button className="botao primario grande" onClick={() => concluirSessao(sessao)}>
            Ver resultado
          </button>
        ) : (
          <button className="botao primario grande" onClick={() => mudarSessao((s) => avancar(s, porId))}>
            Próxima
          </button>
        )}
      </div>
    </main>
  );
}
