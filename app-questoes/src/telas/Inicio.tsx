import { useMemo, useState } from 'react';
import { useApp } from '../contexto';
import { desempenhoGeral, resultadoSessao } from '../lib/progresso';
import { filtrarQuestoes } from '../lib/sessao';
import { CategoriaId, Modo, NIVEIS_VALIDOS, NOMES_CATEGORIA, NOMES_MODO, NOMES_NIVEL, NivelId } from '../lib/tipos';
import { formatarPct, gravarLocal, lerLocal, plural } from '../util';
import { AvisosValidacao } from '../componentes/AvisosValidacao';

const CHAVE_OPCOES = 'estudo-tributario:opcoes-inicio';
const QUANTIDADES = [5, 10, 20, 0] as const;

interface Opcoes {
  categoria: CategoriaId | 'todas';
  niveis: NivelId[];
  quantidade: number;
  modo: Modo;
  soFavoritas: boolean;
  cronometro: boolean;
}

const DESCRICAO_MODO: Record<Modo, string> = {
  treino: 'Responde e vê o comentário na hora.',
  simulado: 'Resposta só no fim, com nota e tempo.',
  progressivo: 'Começa no Fácil e sobe ou desce a cada 5.',
  caderno: 'Refaz só as que você errou.',
};

export function Inicio() {
  const { banco, progresso, iniciarSessao, navegar } = useApp();
  const [op, setOp] = useState<Opcoes>(() =>
    lerLocal<Opcoes>(CHAVE_OPCOES, {
      categoria: 'todas',
      niveis: [],
      quantidade: 10,
      modo: 'treino',
      soFavoritas: false,
      cronometro: progresso.config.cronometroPadrao,
    }),
  );
  const [erro, setErro] = useState<string | null>(null);

  const mudar = (parcial: Partial<Opcoes>) => {
    setErro(null);
    setOp((o) => {
      const novo = { ...o, ...parcial };
      gravarLocal(CHAVE_OPCOES, novo);
      return novo;
    });
  };

  const progressivo = op.modo === 'progressivo';
  const geral = desempenhoGeral(banco.questoes, progresso.desempenho);
  const noCaderno = Object.keys(progresso.caderno).filter((id) => banco.questoes.some((q) => q.id === id));
  const sessao = progresso.sessaoAtual;

  const disponiveis = useMemo(() => {
    let lista = filtrarQuestoes(
      banco.questoes,
      { categoria: op.categoria, niveis: op.niveis, ids: op.soFavoritas ? progresso.favoritos : undefined },
      progressivo,
    );
    if (op.modo === 'caderno') lista = lista.filter((q) => q.id in progresso.caderno);
    return lista.length;
  }, [banco.questoes, op, progressivo, progresso.favoritos, progresso.caderno]);

  const contarCategoria = (c: CategoriaId | 'todas') =>
    c === 'todas' ? banco.questoes.length : banco.questoes.filter((q) => q.categoria === c).length;

  const alternarNivel = (n: NivelId) =>
    mudar({ niveis: op.niveis.includes(n) ? op.niveis.filter((x) => x !== n) : [...op.niveis, n] });

  const comecar = () => {
    const partes = [
      op.categoria === 'todas' ? 'Todas as matérias' : NOMES_CATEGORIA[op.categoria],
      !progressivo && op.niveis.length
        ? NIVEIS_VALIDOS.filter((n) => op.niveis.includes(n)).map((n) => NOMES_NIVEL[n]).join(', ')
        : null,
      op.soFavoritas ? 'favoritas' : null,
    ].filter(Boolean);
    const e = iniciarSessao({
      modo: op.modo,
      filtro: {
        categoria: op.categoria,
        niveis: progressivo ? [] : op.niveis,
        ids: op.soFavoritas ? progresso.favoritos : undefined,
      },
      quantidade: op.quantidade,
      cronometro: op.modo === 'simulado' && op.cronometro,
      caderno: Object.keys(progresso.caderno),
      descricao: partes.join(' · '),
    });
    setErro(e);
  };

  const quantos = op.quantidade ? Math.min(op.quantidade, disponiveis) : disponiveis;

  return (
    <main className="tela com-nav">
      <header className="cabecalho-inicio">
        <h1>Questões</h1>
        <p className="texto-2">Reforma Tributária, IRPJ/CSLL e Contabilidade</p>
      </header>

      <AvisosValidacao />

      <section className="resumo" aria-label="Resumo">
        <div className="numero-grande">
          <strong>{formatarPct(geral.taxa)}</strong>
          <span>de acerto geral</span>
        </div>
        <div className="resumo-lado">
          <span>{plural(geral.tentativas, 'resposta', 'respostas')}</span>
          <button className="link" onClick={() => navegar('estatisticas')}>
            {plural(noCaderno.length, 'questão', 'questões')} no caderno
          </button>
        </div>
      </section>

      {sessao && !sessao.finalizada && (
        <button className="botao continuar" onClick={() => navegar('estudo')}>
          <span>Continuar de onde parei</span>
          <small>
            {NOMES_MODO[sessao.modo]} · questão {sessao.indice + 1} de {sessao.limite} ·{' '}
            {resultadoSessao(sessao).respondidas} respondidas
          </small>
        </button>
      )}

      <section className="bloco">
        <h2>Modo</h2>
        <div className="grade-modos" role="radiogroup" aria-label="Modo de estudo">
          {(Object.keys(NOMES_MODO) as Modo[]).map((m) => (
            <button
              key={m}
              role="radio"
              aria-checked={op.modo === m}
              className={`opcao-modo ${op.modo === m ? 'ativo' : ''}`}
              onClick={() => mudar({ modo: m })}
            >
              <strong>
                {NOMES_MODO[m]}
                {m === 'caderno' && noCaderno.length > 0 && <span className="contador">{noCaderno.length}</span>}
              </strong>
              <span>{DESCRICAO_MODO[m]}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="bloco">
        <h2>Matéria</h2>
        <div className="chips" role="radiogroup" aria-label="Matéria">
          {(['todas', 'reforma', 'irpj_csll', 'contabilidade'] as const).map((c) => (
            <button
              key={c}
              role="radio"
              aria-checked={op.categoria === c}
              className={`chip ${op.categoria === c ? 'ativo' : ''}`}
              onClick={() => mudar({ categoria: c })}
            >
              {c === 'todas' ? 'Todas' : (banco.categorias.find((x) => x.id === c)?.nome ?? NOMES_CATEGORIA[c])}
              <span className="qtd">{contarCategoria(c)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="bloco">
        <h2>Nível</h2>
        {progressivo ? (
          <p className="texto-2 nota">
            No Progressivo o nível é automático: começa no Fácil, sobe com 80% de acerto em um bloco de 5 e desce
            com menos de 50%.
          </p>
        ) : (
          <>
            <div className="chips">
              {banco.niveis.map((n) => (
                <button
                  key={n.id}
                  aria-pressed={op.niveis.includes(n.id)}
                  className={`chip ${op.niveis.includes(n.id) ? 'ativo' : ''}`}
                  onClick={() => alternarNivel(n.id)}
                >
                  {n.nome}
                </button>
              ))}
            </div>
            <p className="texto-2 nota">{op.niveis.length ? 'Toque de novo para desmarcar.' : 'Nenhum marcado: vale todos.'}</p>
          </>
        )}
      </section>

      <section className="bloco">
        <h2>Quantidade</h2>
        <div className="chips" role="radiogroup" aria-label="Quantidade">
          {QUANTIDADES.map((n) => (
            <button
              key={n}
              role="radio"
              aria-checked={op.quantidade === n}
              className={`chip ${op.quantidade === n ? 'ativo' : ''}`}
              onClick={() => mudar({ quantidade: n })}
            >
              {n || 'Todas'}
            </button>
          ))}
        </div>
      </section>

      <section className="bloco opcoes-extra">
        <label className="interruptor">
          <input type="checkbox" checked={op.soFavoritas} onChange={(e) => mudar({ soFavoritas: e.target.checked })} />
          <span>
            Só as favoritas <small className="texto-2">({progresso.favoritos.length})</small>
          </span>
        </label>
        {op.modo === 'simulado' && (
          <label className="interruptor">
            <input type="checkbox" checked={op.cronometro} onChange={(e) => mudar({ cronometro: e.target.checked })} />
            <span>Mostrar cronômetro</span>
          </label>
        )}
      </section>

      {erro && <p className="alerta erro">{erro}</p>}

      <div className="acao-fixa">
        <button className="botao primario grande" disabled={!disponiveis} onClick={comecar}>
          {disponiveis
            ? `Começar · ${plural(quantos, 'questão', 'questões')}`
            : op.modo === 'caderno'
              ? 'Caderno vazio para este filtro'
              : 'Nenhuma questão neste filtro'}
        </button>
      </div>

      <p className="rodape">
        <button className="link" onClick={() => navegar('sobre')}>
          Sobre o banco de questões
        </button>
      </p>
    </main>
  );
}
