import { useMemo } from 'react';
import { useApp } from '../contexto';
import { agruparDesempenho, desempenhoGeral, pioresTemas, Taxa } from '../lib/progresso';
import { formatarTempo } from '../lib/sessao';
import { CategoriaId, NOMES_CATEGORIA, NOMES_MODO } from '../lib/tipos';
import { formatarDataHora, formatarPct, plural } from '../util';

function Barra({ rotulo, t, extra }: { rotulo: string; t: Taxa; extra?: string }) {
  const pct = t.taxa === null ? 0 : Math.round(t.taxa * 100);
  return (
    <li className="linha-barra">
      <div className="rotulo-barra">
        <span>{rotulo}</span>
        <span className="valor">
          {formatarPct(t.taxa)}
          <small>
            {' '}
            {t.tentativas ? `${t.acertos}/${t.tentativas}` : 'sem respostas'}
            {extra}
          </small>
        </span>
      </div>
      <div className="trilho" aria-hidden="true">
        <span className={pct < 50 ? 'baixo' : pct < 80 ? 'medio' : 'alto'} style={{ width: `${pct}%` }} />
      </div>
    </li>
  );
}

export function Estatisticas() {
  const { banco, progresso, iniciarSessao } = useApp();
  const { questoes } = banco;
  const d = progresso.desempenho;

  const geral = desempenhoGeral(questoes, d);
  const porCategoria = useMemo(() => agruparDesempenho(questoes, d, (q) => q.categoria), [questoes, d]);
  const porNivel = useMemo(() => agruparDesempenho(questoes, d, (q) => q.nivel), [questoes, d]);
  const porTema = useMemo(() => agruparDesempenho(questoes, d, (q) => `${q.categoria}|${q.tema}`), [questoes, d]);
  const piores = useMemo(() => pioresTemas(questoes, d, 3), [questoes, d]);
  const noCaderno = questoes.filter((q) => q.id in progresso.caderno).length;

  const treinarTema = (categoria: CategoriaId, tema: string) =>
    iniciarSessao({
      modo: 'treino',
      filtro: { categoria, niveis: [], tema },
      quantidade: 0,
      cronometro: false,
      descricao: tema,
    });

  return (
    <main className="tela com-nav">
      <header className="cabecalho-tela">
        <h1>Desempenho</h1>
      </header>

      <section className="resumo">
        <div className="numero-grande">
          <strong>{formatarPct(geral.taxa)}</strong>
          <span>de acerto geral</span>
        </div>
        <div className="resumo-lado">
          <span>{plural(geral.tentativas, 'resposta', 'respostas')}</span>
          <span>{plural(Object.keys(d).length, 'questão vista', 'questões vistas')} de {questoes.length}</span>
        </div>
      </section>

      {geral.tentativas === 0 && (
        <p className="alerta info">Responda algumas questões para ver seu desempenho aqui.</p>
      )}

      {piores.length > 0 && (
        <section className="bloco">
          <h2>Temas para reforçar</h2>
          <ul className="lista-piores">
            {piores.map((p) => (
              <li key={`${p.categoria}${p.tema}`}>
                <div>
                  <strong>{p.tema}</strong>
                  <span className="texto-2">
                    {NOMES_CATEGORIA[p.categoria]} · {formatarPct(p.taxa.taxa)} em {p.taxa.tentativas}
                  </span>
                </div>
                <button className="botao pequeno" onClick={() => treinarTema(p.categoria, p.tema)}>
                  Treinar este tema
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bloco">
        <div className="linha-titulo">
          <h2>Caderno de erros</h2>
          <span className="texto-2">{plural(noCaderno, 'questão', 'questões')}</span>
        </div>
        <p className="texto-2 nota">Cada questão sai do caderno depois de 2 acertos seguidos.</p>
        {noCaderno > 0 && (
          <button
            className="botao"
            onClick={() =>
              iniciarSessao({
                modo: 'caderno',
                filtro: { categoria: 'todas', niveis: [] },
                quantidade: 0,
                cronometro: false,
                caderno: Object.keys(progresso.caderno),
                descricao: 'Todas as matérias',
              })
            }
          >
            Refazer o caderno
          </button>
        )}
      </section>

      <section className="bloco">
        <h2>Por matéria</h2>
        <ul className="barras">
          {banco.categorias.map((c) => (
            <Barra key={c.id} rotulo={c.nome} t={porCategoria.get(c.id) ?? { acertos: 0, tentativas: 0, taxa: null }} />
          ))}
        </ul>
      </section>

      <section className="bloco">
        <h2>Por nível</h2>
        <ul className="barras">
          {banco.niveis.map((n) => (
            <Barra key={n.id} rotulo={n.nome} t={porNivel.get(n.id) ?? { acertos: 0, tentativas: 0, taxa: null }} />
          ))}
        </ul>
      </section>

      <section className="bloco">
        <h2>Por tema</h2>
        {banco.categorias.map((c) => {
          const linhas = [...porTema]
            .filter(([k]) => k.startsWith(`${c.id}|`))
            .map(([k, t]) => ({ tema: k.split('|')[1], t }))
            .sort((a, b) => a.tema.localeCompare(b.tema, 'pt-BR'));
          if (!linhas.length) return null;
          return (
            <details key={c.id} className="grupo-tema">
              <summary>{c.nome}</summary>
              <ul className="barras">
                {linhas.map((l) => (
                  <Barra key={l.tema} rotulo={l.tema} t={l.t} />
                ))}
              </ul>
            </details>
          );
        })}
      </section>

      <section className="bloco">
        <h2>Últimas sessões</h2>
        {progresso.historico.length === 0 ? (
          <p className="texto-2">Nenhuma sessão concluída ainda.</p>
        ) : (
          <ul className="historico">
            {progresso.historico.slice(0, 15).map((h) => (
              <li key={h.id}>
                <div>
                  <strong>{NOMES_MODO[h.modo]}</strong>
                  <span className="texto-2">
                    {formatarDataHora(h.fim)} · {h.descricao}
                  </span>
                </div>
                <div className="valor">
                  <strong>
                    {h.acertos}/{h.total}
                  </strong>
                  <span className="texto-2">{formatarTempo(h.duracao)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
