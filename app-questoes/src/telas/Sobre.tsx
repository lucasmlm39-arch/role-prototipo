import { useApp } from '../contexto';
import { SeloAtualizacao } from '../componentes/Questao';
import { IconeVoltar } from '../componentes/Icones';
import { contarPorCategoriaENivel } from '../lib/validacao';
import { formatarData } from '../util';

export function Sobre() {
  const { banco, navegar } = useApp();
  const voltar = () => (history.length > 1 ? history.back() : navegar('ajustes', true));
  const tabela = contarPorCategoriaENivel(banco.questoes);
  const emAtualizacao = banco.questoes.filter((q) => q.pode_mudar).length;

  return (
    <main className="tela com-nav">
      <header className="cabecalho-tela com-voltar">
        <button className="icone-botao" aria-label="Voltar" onClick={voltar}>
          <IconeVoltar />
        </button>
        <h1>Sobre</h1>
      </header>

      <section className="bloco">
        <dl className="ficha">
          <div>
            <dt>Versão do banco</dt>
            <dd>{banco.versao}</dd>
          </div>
          <div>
            <dt>Conteúdo conferido em</dt>
            <dd>{formatarData(banco.atualizado_em)}</dd>
          </div>
          <div>
            <dt>Questões</dt>
            <dd>{banco.questoes.length}</dd>
          </div>
        </dl>
      </section>

      {banco.aviso && (
        <section className="bloco">
          <h2>Aviso sobre o conteúdo</h2>
          <p className="texto-longo">{banco.aviso}</p>
        </section>
      )}

      <section className="bloco">
        <h2>O selo “Tema em atualização”</h2>
        <p>
          <SeloAtualizacao />
        </p>
        <p className="texto-longo">
          Aparece nas questões sobre pontos que ainda podem mudar com novas leis, regulamentos ou decisões judiciais
          (hoje são {emAtualizacao}). A resposta estava correta na data em que o conteúdo foi conferido, mas vale
          acompanhar as novidades antes de usar o ponto no trabalho.
        </p>
      </section>

      <section className="bloco">
        <h2>Questões por matéria e nível</h2>
        <div className="tabela-rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th>Matéria</th>
                {banco.niveis.map((n) => (
                  <th key={n.id}>{n.nome}</th>
                ))}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {banco.categorias.map((c) => (
                <tr key={c.id}>
                  <th scope="row">{c.nome}</th>
                  {banco.niveis.map((n) => (
                    <td key={n.id}>{tabela[c.id][n.id]}</td>
                  ))}
                  <td>{banco.niveis.reduce((s, n) => s + tabela[c.id][n.id], 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bloco">
        <h2>Privacidade</h2>
        <p className="texto-longo">
          Não há login nem servidor. Suas respostas, favoritos e histórico ficam só neste aparelho, no armazenamento
          do navegador. Depois do primeiro acesso, o app funciona sem internet.
        </p>
      </section>
    </main>
  );
}
