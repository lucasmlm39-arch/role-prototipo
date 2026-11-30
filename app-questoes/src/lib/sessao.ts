import { Aleatorio, embaralharLista, sortearOrdem } from './embaralhar';
import { Filtro, ItemSessao, Sessao } from './progresso';
import { escolherProximaProgressivo, estadoInicialProgressivo, registrarNoProgressivo } from './progressivo';
import { Letra, Modo, Questao } from './tipos';

/** Tira acentos e caixa, para a busca. */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function filtrarQuestoes(questoes: Questao[], filtro: Filtro, ignorarNiveis = false): Questao[] {
  const ids = filtro.ids ? new Set(filtro.ids) : null;
  return questoes.filter(
    (q) =>
      (filtro.categoria === 'todas' || q.categoria === filtro.categoria) &&
      (ignorarNiveis || !filtro.niveis.length || filtro.niveis.includes(q.nivel)) &&
      (!filtro.tema || q.tema === filtro.tema) &&
      (!ids || ids.has(q.id)),
  );
}

export interface OpcoesSessao {
  modo: Modo;
  filtro: Filtro;
  /** 0 = todas as do filtro. */
  quantidade: number;
  cronometro: boolean;
  descricao: string;
  /** Ids no Caderno de erros (usado no modo caderno). */
  caderno?: string[];
}

export type ResultadoCriacao = { sessao: Sessao } | { erro: string };

function novoItem(q: Questao, rng: Aleatorio): ItemSessao {
  return { id: q.id, ordem: sortearOrdem(q, rng) };
}

export function criarSessao(
  questoes: Questao[],
  op: OpcoesSessao,
  rng: Aleatorio = Math.random,
  agora = Date.now(),
): ResultadoCriacao {
  const progressivo = op.modo === 'progressivo';
  let candidatas = filtrarQuestoes(questoes, op.filtro, progressivo);
  if (op.modo === 'caderno') {
    const noCaderno = new Set(op.caderno ?? []);
    candidatas = candidatas.filter((q) => noCaderno.has(q.id));
    if (!candidatas.length) return { erro: 'O Caderno de erros está vazio para este filtro. Bom sinal!' };
  }
  if (!candidatas.length) return { erro: 'Nenhuma questão encontrada com esses filtros.' };

  const limite = op.quantidade > 0 ? Math.min(op.quantidade, candidatas.length) : candidatas.length;
  const base: Omit<Sessao, 'itens' | 'pool' | 'progressivo'> = {
    id: `s${agora.toString(36)}${Math.floor(rng() * 1e6).toString(36)}`,
    modo: op.modo,
    descricao: op.descricao,
    filtro: op.filtro,
    limite,
    indice: 0,
    cronometro: op.cronometro,
    inicioTrecho: null,
    criadaEm: agora,
    tempoAcumulado: 0,
    finalizada: false,
  };

  if (progressivo) {
    const estado = estadoInicialProgressivo();
    const primeira = escolherProximaProgressivo(candidatas, new Set(), estado.nivel, rng)!;
    return {
      sessao: { ...base, pool: candidatas.map((q) => q.id), itens: [novoItem(primeira, rng)], progressivo: estado },
    };
  }

  const sorteadas = embaralharLista(candidatas, rng).slice(0, limite);
  return { sessao: { ...base, pool: [], itens: sorteadas.map((q) => novoItem(q, rng)) } };
}

/** Marca a alternativa escolhida (letra original). Só vale antes de confirmar. */
export function escolher(s: Sessao, original: Letra): Sessao {
  const item = s.itens[s.indice];
  if (!item || item.correta !== undefined || s.finalizada) return s;
  const itens = [...s.itens];
  itens[s.indice] = { ...item, escolha: original };
  return { ...s, itens };
}

/** Confirma a resposta da questão atual (Treino, Progressivo, Caderno). */
export function confirmar(s: Sessao, q: Questao): Sessao {
  const item = s.itens[s.indice];
  if (!item?.escolha || item.correta !== undefined) return s;
  const correta = item.escolha === q.resposta;
  const itens = [...s.itens];
  itens[s.indice] = { ...item, correta };
  const progressivo = s.progressivo ? registrarNoProgressivo(s.progressivo, correta) : undefined;
  return { ...s, itens, progressivo };
}

export function temProxima(s: Sessao): boolean {
  if (s.indice < s.itens.length - 1) return true;
  if (s.modo !== 'progressivo') return false;
  const usadas = new Set(s.itens.map((i) => i.id));
  return s.itens.length < s.limite && s.pool.some((id) => !usadas.has(id));
}

/** Vai para a próxima questão; no Progressivo, sorteia conforme o nível atual. */
export function avancar(s: Sessao, porId: Map<string, Questao>, rng: Aleatorio = Math.random): Sessao {
  if (s.indice < s.itens.length - 1) return { ...s, indice: s.indice + 1 };
  if (s.modo !== 'progressivo' || !s.progressivo || !temProxima(s)) return s;
  const usadas = new Set(s.itens.map((i) => i.id));
  const candidatas = s.pool.map((id) => porId.get(id)).filter((q): q is Questao => !!q);
  const q = escolherProximaProgressivo(candidatas, usadas, s.progressivo.nivel, rng);
  if (!q) return s;
  return { ...s, itens: [...s.itens, novoItem(q, rng)], indice: s.indice + 1 };
}

export function irPara(s: Sessao, indice: number): Sessao {
  if (indice < 0 || indice >= s.itens.length) return s;
  return { ...s, indice };
}

/** Simulado: corrige todas as questões de uma vez. Não respondidas contam como erro. */
export function finalizarSimulado(s: Sessao, porId: Map<string, Questao>): Sessao {
  const itens = s.itens.map((i) => ({ ...i, correta: !!i.escolha && i.escolha === porId.get(i.id)?.resposta }));
  return { ...s, itens, finalizada: true };
}

export function retomar(s: Sessao, agora = Date.now()): Sessao {
  return s.inicioTrecho === null ? { ...s, inicioTrecho: agora } : s;
}

export function pausar(s: Sessao, agora = Date.now()): Sessao {
  if (s.inicioTrecho === null) return s;
  return { ...s, inicioTrecho: null, tempoAcumulado: tempoDecorrido(s, agora) };
}

export function tempoDecorrido(s: Sessao, agora = Date.now()): number {
  const trecho = s.inicioTrecho === null ? 0 : Math.max(0, (agora - s.inicioTrecho) / 1000);
  return s.tempoAcumulado + trecho;
}

export function formatarTempo(segundos: number): string {
  const t = Math.floor(segundos);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const ss = String(t % 60).padStart(2, '0');
  return h ? `${h}h${String(m).padStart(2, '0')}min` : `${m}:${ss}`;
}
