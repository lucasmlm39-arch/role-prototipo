import { useMemo, useState } from 'react';
import { useApp } from '../contexto';
import { BotaoFavorito, SeloAtualizacao } from '../componentes/Questao';
import { normalizar } from '../lib/sessao';
import { CategoriaId, NOMES_CATEGORIA, NOMES_NIVEL, NivelId } from '../lib/tipos';
import { formatarPct, plural } from '../util';

const POR_PAGINA = 30;

export function Busca() {
  const { banco, progresso, iniciarSessao } = useApp();
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState<CategoriaId | 'todas'>('todas');
  const [tema, setTema] = useState('');
  const [nivel, setNivel] = useState<NivelId | ''>('');
  const [soFavoritas, setSoFavoritas] = useState(false);
  const [mostrar, setMostrar] = useState(POR_PAGINA);

  const temas = useMemo(() => {
    const vistos = new Map<string, Set<string>>();
    for (const q of banco.questoes) {
      if (categoria !== 'todas' && q.categoria !== categoria) continue;
      if (!vistos.has(q.categoria)) vistos.set(q.categoria, new Set());
      vistos.get(q.categoria)!.add(q.tema);
    }
    return [...vistos].map(([c, s]) => ({ categoria: c as CategoriaId, temas: [...s].sort((a, b) => a.localeCompare(b, 'pt-BR')) }));
  }, [banco.questoes, categoria]);

  const resultados = useMemo(() => {
    const termos = normalizar(texto).split(/\s+/).filter(Boolean);
    return banco.questoes.filter((q) => {
      if (categoria !== 'todas' && q.categoria !== categoria) return false;
      if (tema && q.tema !== tema) return false;
      if (nivel && q.nivel !== nivel) return false;
      if (soFavoritas && !progresso.favoritos.includes(q.id)) return false;
      if (!termos.length) return true;
      const alvo = normalizar(`${q.enunciado} ${q.tema} ${q.id}`);
      return termos.every((t) => alvo.includes(t));
    });
  }, [banco.questoes, texto, categoria, tema, nivel, soFavoritas, progresso.favoritos]);

  const estudar = (ids: string[], descricao: string) =>
    iniciarSessao({
      modo: 'treino',
      filtro: { categoria: 'todas', niveis: [], ids },
      quantidade: 0,
      cronometro: false,
      descricao,
    });

  const limpar = () => {
    setTexto('');
    setCategoria('todas');
    setTema('');
    setNivel('');
    setSoFavoritas(false);
  };

  return (
    <main className="tela com-nav">
      <header className="cabecalho-tela">
        <h1>Buscar</h1>
      </header>

      <div className="campo-busca">
        <input
          type="search"
          inputMode="search"
          placeholder="Palavra no enunciado (ex.: cashback)"
          aria-label="Buscar no enunciado"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            setMostrar(POR_PAGINA);
          }}
        />
      </div>

      <div className="filtros">
        <label>
          <span>Matéria</span>
          <select
            value={categoria}
            onChange={(e) => {
              setCategoria(e.target.value as CategoriaId | 'todas');
              setTema('');
            }}
          >
            <option value="todas">Todas</option>
            {banco.categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Tema</span>
          <select value={tema} onChange={(e) => setTema(e.target.value)}>
            <option value="">Todos</option>
            {temas.map((g) => (
              <optgroup key={g.categoria} label={NOMES_CATEGORIA[g.categoria]}>
                {g.temas.map((t) => (
                  <option key={`${g.categoria}${t}`} value={t}>
                    {t}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label>
          <span>Nível</span>
          <select value={nivel} onChange={(e) => setNivel(e.target.value as NivelId | '')}>
            <option value="">Todos</option>
            {banco.niveis.map((n) => (
              <option key={n.id} value={n.id}>
                {n.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="interruptor">
          <input type="checkbox" checked={soFavoritas} onChange={(e) => setSoFavoritas(e.target.checked)} />
          <span>Só favoritas ({progresso.favoritos.length})</span>
        </label>
      </div>

      <div className="linha-titulo">
        <p className="texto-2">{plural(resultados.length, 'questão encontrada', 'questões encontradas')}</p>
        <button className="link" onClick={limpar}>
          Limpar filtros
        </button>
      </div>

      {resultados.length > 0 && (
        <button
          className="botao primario"
          onClick={() => estudar(resultados.map((q) => q.id), soFavoritas ? 'Favoritas' : 'Resultado da busca')}
        >
          Estudar {resultados.length === 1 ? 'esta questão' : `estas ${resultados.length}`}
        </button>
      )}

      <ul className="lista-questoes">
        {resultados.slice(0, mostrar).map((q) => {
          const d = progresso.desempenho[q.id];
          return (
            <li key={q.id}>
              <button className="item-questao" onClick={() => estudar([q.id], `Questão ${q.id}`)}>
                <span className="meta">
                  {q.id} · {q.tema} · {NOMES_NIVEL[q.nivel]}
                  {d && ` · ${formatarPct(d.acertos / d.tentativas)} em ${d.tentativas}`}
                </span>
                <span className="resumo-enunciado">{q.enunciado}</span>
                {q.pode_mudar && <SeloAtualizacao />}
              </button>
              <BotaoFavorito id={q.id} />
            </li>
          );
        })}
      </ul>
      {resultados.length > mostrar && (
        <button className="botao" onClick={() => setMostrar((m) => m + POR_PAGINA)}>
          Mostrar mais
        </button>
      )}
    </main>
  );
}
