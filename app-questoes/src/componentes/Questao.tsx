import { useApp } from '../contexto';
import { aplicarOrdem, letraExibida, letraOriginal } from '../lib/embaralhar';
import type { ItemSessao } from '../lib/progresso';
import { LETRAS, Letra, NOMES_CATEGORIA, NOMES_NIVEL, Questao } from '../lib/tipos';
import { formatarData } from '../util';
import { IconeEstrela } from './Icones';

export function SeloAtualizacao() {
  return <span className="selo-atualizacao">Tema em atualização</span>;
}

export function Meta({ q }: { q: Questao }) {
  return (
    <p className="meta">
      {NOMES_CATEGORIA[q.categoria]} · {q.tema} · <span className={`nivel n-${q.nivel}`}>{NOMES_NIVEL[q.nivel]}</span>
    </p>
  );
}

export function BotaoFavorito({ id }: { id: string }) {
  const { progresso, atualizar } = useApp();
  const fav = progresso.favoritos.includes(id);
  return (
    <button
      className={`icone-botao favorito ${fav ? 'marcado' : ''}`}
      aria-pressed={fav}
      aria-label={fav ? 'Tirar dos favoritos' : 'Marcar como favorita'}
      onClick={() =>
        atualizar((p) => ({
          ...p,
          favoritos: fav ? p.favoritos.filter((f) => f !== id) : [...p.favoritos, id],
        }))
      }
    >
      <IconeEstrela cheia={fav} />
    </button>
  );
}

interface Props {
  q: Questao;
  item: ItemSessao;
  /** Mostrar certo/errado e comentário. */
  revelar: boolean;
  aoEscolher?: (original: Letra) => void;
}

/** Enunciado + alternativas (A a E) + comentário, quando revelado. */
export function CartaoQuestao({ q, item, revelar, aoEscolher }: Props) {
  const exibida = aplicarOrdem(q, item.ordem);
  const escolhida = item.escolha ? letraExibida(item.ordem, item.escolha) : undefined;
  return (
    <article className="cartao-questao">
      <div className="cabeca-questao">
        <Meta q={q} />
        <BotaoFavorito id={q.id} />
      </div>
      {q.pode_mudar && <SeloAtualizacao />}
      <p className="enunciado">{q.enunciado}</p>

      <div className="alternativas" role="radiogroup" aria-label="Alternativas">
        {LETRAS.map((l) => {
          const certa = revelar && l === exibida.resposta;
          const errada = revelar && l === escolhida && l !== exibida.resposta;
          const classe = ['alternativa', l === escolhida && 'escolhida', certa && 'certa', errada && 'errada']
            .filter(Boolean)
            .join(' ');
          return (
            <button
              key={l}
              className={classe}
              role="radio"
              aria-checked={l === escolhida}
              disabled={revelar || !aoEscolher}
              onClick={() => aoEscolher?.(letraOriginal(item.ordem, l))}
            >
              <span className="letra">{l}</span>
              <span className="texto-alt">{exibida.alternativas[l]}</span>
              {certa && <span className="marca">Correta</span>}
              {errada && <span className="marca">Sua resposta</span>}
            </button>
          );
        })}
      </div>

      {revelar && <Comentario q={q} item={item} respostaExibida={exibida.resposta} />}
    </article>
  );
}

function Comentario({ q, item, respostaExibida }: { q: Questao; item: ItemSessao; respostaExibida: Letra }) {
  const { banco } = useApp();
  const acertou = item.correta;
  return (
    <section className={`comentario ${acertou ? 'ok' : 'nok'}`} aria-live="polite">
      <p className="veredito">
        {acertou
          ? 'Você acertou.'
          : item.escolha
            ? `Não foi dessa vez. A correta é a ${respostaExibida}.`
            : `Sem resposta. A correta é a ${respostaExibida}.`}
      </p>
      <p className="explicacao">{q.explicacao}</p>
      <p className="base-legal">
        <strong>Base legal:</strong> {q.base_legal}
      </p>
      {q.pode_mudar && (
        <p className="nota-atualizacao">
          Este ponto pode mudar com novas regras. Conteúdo conferido em {formatarData(banco.atualizado_em)}.
        </p>
      )}
    </section>
  );
}
