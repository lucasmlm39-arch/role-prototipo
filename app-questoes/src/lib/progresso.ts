import { CategoriaId, Letra, Modo, NivelId, Questao } from './tipos';
import { EstadoProgressivo } from './progressivo';

export const ACERTOS_PARA_SAIR_DO_CADERNO = 2;
export const MAX_HISTORICO = 30;

export interface DesempenhoQuestao {
  tentativas: number;
  acertos: number;
  ultimaEm: number;
}

export interface HistoricoSessao {
  id: string;
  modo: Modo;
  inicio: number;
  fim: number;
  total: number;
  acertos: number;
  /** Segundos efetivamente estudando. */
  duracao: number;
  descricao: string;
}

export interface ItemSessao {
  id: string;
  /** Ordem das alternativas: letra original em cada posição exibida. */
  ordem: Letra[];
  /** Letra ORIGINAL escolhida (undefined = ainda não respondida). */
  escolha?: Letra;
  /** Preenchido quando a resposta foi confirmada (ou no fim do simulado). */
  correta?: boolean;
}

export interface Filtro {
  categoria: CategoriaId | 'todas';
  niveis: NivelId[];
  tema?: string;
  ids?: string[];
}

export interface Sessao {
  id: string;
  modo: Modo;
  descricao: string;
  filtro: Filtro;
  /** Quantidade-alvo de questões. */
  limite: number;
  itens: ItemSessao[];
  /** Progressivo: ids que podem ser sorteados (todos os níveis). */
  pool: string[];
  indice: number;
  cronometro: boolean;
  /** Momento em que o trecho atual de estudo começou (null = pausado). */
  inicioTrecho: number | null;
  criadaEm: number;
  /** Segundos acumulados nos trechos anteriores. */
  tempoAcumulado: number;
  /** Simulado: true depois de entregar. */
  finalizada: boolean;
  progressivo?: EstadoProgressivo;
}

export type TamanhoFonte = 'p' | 'm' | 'g' | 'gg';
export type Tema = 'auto' | 'claro' | 'escuro';

export interface Configuracoes {
  fonte: TamanhoFonte;
  tema: Tema;
  cronometroPadrao: boolean;
}

export interface Progresso {
  formato: 1;
  desempenho: Record<string, DesempenhoQuestao>;
  /** id → acertos seguidos desde que entrou no caderno. */
  caderno: Record<string, number>;
  favoritos: string[];
  historico: HistoricoSessao[];
  sessaoAtual: Sessao | null;
  config: Configuracoes;
}

export function progressoVazio(): Progresso {
  return {
    formato: 1,
    desempenho: {},
    caderno: {},
    favoritos: [],
    historico: [],
    sessaoAtual: null,
    config: { fonte: 'm', tema: 'auto', cronometroPadrao: false },
  };
}

/** Atualiza desempenho e Caderno de erros após uma resposta. Não altera o objeto original. */
export function registrarResposta(
  p: Progresso,
  questaoId: string,
  correta: boolean,
  agora = Date.now(),
): Progresso {
  const anterior = p.desempenho[questaoId] ?? { tentativas: 0, acertos: 0, ultimaEm: 0 };
  const desempenho = {
    ...p.desempenho,
    [questaoId]: {
      tentativas: anterior.tentativas + 1,
      acertos: anterior.acertos + (correta ? 1 : 0),
      ultimaEm: agora,
    },
  };
  return { ...p, desempenho, caderno: atualizarCaderno(p.caderno, questaoId, correta) };
}

/** Errou → entra (ou volta a zero); acertou e está no caderno → soma; 2 seguidos → sai. */
export function atualizarCaderno(
  caderno: Record<string, number>,
  questaoId: string,
  correta: boolean,
): Record<string, number> {
  const novo = { ...caderno };
  if (!correta) {
    novo[questaoId] = 0;
  } else if (questaoId in novo) {
    const seguidos = novo[questaoId] + 1;
    if (seguidos >= ACERTOS_PARA_SAIR_DO_CADERNO) delete novo[questaoId];
    else novo[questaoId] = seguidos;
  }
  return novo;
}

export function alternarFavorito(p: Progresso, id: string): Progresso {
  const favoritos = p.favoritos.includes(id)
    ? p.favoritos.filter((f) => f !== id)
    : [...p.favoritos, id];
  return { ...p, favoritos };
}

export function adicionarHistorico(p: Progresso, h: HistoricoSessao): Progresso {
  return { ...p, historico: [h, ...p.historico].slice(0, MAX_HISTORICO) };
}

export interface Taxa {
  tentativas: number;
  acertos: number;
  /** 0 a 1; null quando não há tentativas. */
  taxa: number | null;
}

export function taxa(acertos: number, tentativas: number): Taxa {
  return { acertos, tentativas, taxa: tentativas ? acertos / tentativas : null };
}

/** Soma o desempenho das questões, agrupando pela chave escolhida. */
export function agruparDesempenho(
  questoes: Questao[],
  desempenho: Record<string, DesempenhoQuestao>,
  chave: (q: Questao) => string,
): Map<string, Taxa> {
  const mapa = new Map<string, { a: number; t: number }>();
  for (const q of questoes) {
    const d = desempenho[q.id];
    const k = chave(q);
    const atual = mapa.get(k) ?? { a: 0, t: 0 };
    if (d) {
      atual.a += d.acertos;
      atual.t += d.tentativas;
    }
    mapa.set(k, atual);
  }
  return new Map([...mapa].map(([k, v]) => [k, taxa(v.a, v.t)]));
}

export function desempenhoGeral(questoes: Questao[], desempenho: Record<string, DesempenhoQuestao>): Taxa {
  return agruparDesempenho(questoes, desempenho, () => 'geral').get('geral') ?? taxa(0, 0);
}

/** Os temas com pior taxa de acerto (só temas já respondidos). */
export function pioresTemas(
  questoes: Questao[],
  desempenho: Record<string, DesempenhoQuestao>,
  quantos = 3,
): { tema: string; categoria: CategoriaId; taxa: Taxa }[] {
  const grupos = agruparDesempenho(questoes, desempenho, (q) => `${q.categoria}|${q.tema}`);
  return [...grupos]
    .filter(([, t]) => t.tentativas > 0)
    .map(([k, t]) => {
      const [categoria, tema] = k.split('|');
      return { tema, categoria: categoria as CategoriaId, taxa: t };
    })
    .sort((a, b) => a.taxa.taxa! - b.taxa.taxa! || b.taxa.tentativas - a.taxa.tentativas)
    .slice(0, quantos);
}

/** Resultado de uma sessão: total respondido e acertos. */
export function resultadoSessao(s: Pick<Sessao, 'itens'>) {
  const respondidas = s.itens.filter((i) => i.correta !== undefined);
  const acertos = respondidas.filter((i) => i.correta).length;
  return { total: s.itens.length, respondidas: respondidas.length, acertos, taxa: taxa(acertos, respondidas.length) };
}
