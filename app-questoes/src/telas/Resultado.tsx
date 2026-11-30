import { useEffect, useState } from 'react';
import { useApp } from '../contexto';
import { CartaoQuestao } from '../componentes/Questao';
import { resultadoSessao } from '../lib/progresso';
import { formatarTempo, tempoDecorrido } from '../lib/sessao';
import { NOMES_MODO } from '../lib/tipos';
import { formatarPct } from '../util';

export function Resultado() {
  const { ultimoResultado: s, porId, navegar, iniciarSessao } = useApp();
  const [aberta, setAberta] = useState<number | null>(null);
  const [soErradas, setSoErradas] = useState(false);

  useEffect(() => {
    if (!s) navegar('inicio', true);
  }, [s, navegar]);
  if (!s) return null;

  const r = resultadoSessao(s);
  const respondidos = s.itens.filter((i) => i.correta !== undefined);
  const erradas = respondidos.filter((i) => !i.correta);
  const lista = soErradas ? erradas : respondidos;

  const refazerErradas = () =>
    iniciarSessao({
      modo: 'treino',
      filtro: { categoria: 'todas', niveis: [], ids: erradas.map((i) => i.id) },
      quantidade: 0,
      cronometro: false,
      descricao: 'Refazendo as erradas',
    });

  return (
    <main className="tela com-nav">
      <header className="cabecalho-tela">
        <h1>Resultado</h1>
        <p className="texto-2">
          {NOMES_MODO[s.modo]}
          {s.descricao && ` · ${s.descricao}`}
        </p>
      </header>

      <section className="placar">
        <div className="numero-grande">
          <strong>{formatarPct(r.taxa.taxa)}</strong>
          <span>
            {r.acertos} de {r.respondidas} {r.respondidas === 1 ? 'acerto' : 'acertos'}
          </span>
        </div>
        <dl className="dados-placar">
          <div>
            <dt>Tempo</dt>
            <dd>{formatarTempo(tempoDecorrido(s))}</dd>
          </div>
          {s.modo === 'simulado' && (
            <div>
              <dt>Nota</dt>
              <dd>{r.respondidas ? ((r.acertos / r.respondidas) * 10).toFixed(1).replace('.', ',') : '0'}</dd>
            </div>
          )}
          {r.respondidas < r.total && (
            <div>
              <dt>Não respondidas</dt>
              <dd>{r.total - r.respondidas}</dd>
            </div>
          )}
        </dl>
      </section>

      <div className="par-botoes">
        {erradas.length > 0 && (
          <button className="botao" onClick={refazerErradas}>
            Refazer as {erradas.length} erradas
          </button>
        )}
        <button className="botao primario" onClick={() => navegar('inicio')}>
          Nova sessão
        </button>
      </div>

      {respondidos.length > 0 && (
        <section className="bloco">
          <div className="linha-titulo">
            <h2>Revisão</h2>
            {erradas.length > 0 && erradas.length < respondidos.length && (
              <label className="interruptor pequeno">
                <input type="checkbox" checked={soErradas} onChange={(e) => setSoErradas(e.target.checked)} />
                <span>Só as erradas</span>
              </label>
            )}
          </div>
          <ol className="lista-revisao">
            {lista.map((item) => {
              const q = porId.get(item.id);
              if (!q) return null;
              const n = s.itens.indexOf(item);
              const aberto = aberta === n;
              return (
                <li key={item.id} className={item.correta ? 'ok' : 'nok'}>
                  <button className="linha-revisao" aria-expanded={aberto} onClick={() => setAberta(aberto ? null : n)}>
                    <span className="marcador">{item.correta ? 'Certo' : 'Errado'}</span>
                    <span className="resumo-enunciado">
                      {n + 1}. {q.enunciado}
                    </span>
                  </button>
                  {aberto && <CartaoQuestao q={q} item={item} revelar />}
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </main>
  );
}
