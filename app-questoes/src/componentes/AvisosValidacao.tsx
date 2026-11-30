import { useState } from 'react';
import { useApp } from '../contexto';

/** Mostra, de forma clara, quais questões do arquivo têm problema e foram ignoradas. */
export function AvisosValidacao() {
  const { validacao } = useApp();
  const [aberto, setAberto] = useState(false);
  const { errosGerais, errosQuestoes } = validacao;
  if (!errosGerais.length && !errosQuestoes.length) return null;
  return (
    <section className="alerta erro" role="alert">
      <p>
        <strong>Há problemas no arquivo de questões.</strong>{' '}
        {errosQuestoes.length > 0 &&
          `${errosQuestoes.length} questão(ões) foram ignoradas; as demais funcionam normalmente.`}
      </p>
      {errosGerais.map((e) => (
        <p key={e}>{e}</p>
      ))}
      {errosQuestoes.length > 0 && (
        <>
          <button className="link" onClick={() => setAberto(!aberto)}>
            {aberto ? 'Esconder detalhes' : 'Ver quais questões'}
          </button>
          {aberto && (
            <ul>
              {errosQuestoes.map((e) => (
                <li key={e.posicao}>
                  <strong>
                    Nº {e.posicao} ({e.id}):
                  </strong>{' '}
                  {e.mensagens.join('; ')}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
