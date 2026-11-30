import { useApp } from '../contexto';
import type { Rota } from '../rotas';
import { IconeAjustes, IconeBusca, IconeGrafico, IconeInicio } from './Icones';

const ITENS: { rota: Rota; rotulo: string; Icone: typeof IconeInicio }[] = [
  { rota: 'inicio', rotulo: 'Início', Icone: IconeInicio },
  { rota: 'busca', rotulo: 'Buscar', Icone: IconeBusca },
  { rota: 'estatisticas', rotulo: 'Desempenho', Icone: IconeGrafico },
  { rota: 'ajustes', rotulo: 'Ajustes', Icone: IconeAjustes },
];

export function NavInferior({ rota }: { rota: Rota }) {
  const { navegar } = useApp();
  const ativa = rota === 'sobre' ? 'ajustes' : rota === 'resultado' ? 'inicio' : rota;
  return (
    <nav className="nav-inferior" aria-label="Navegação principal">
      {ITENS.map(({ rota: r, rotulo, Icone }) => (
        <button
          key={r}
          className={r === ativa ? 'ativo' : ''}
          aria-current={r === ativa ? 'page' : undefined}
          onClick={() => navegar(r)}
        >
          <Icone />
          <span>{rotulo}</span>
        </button>
      ))}
    </nav>
  );
}
