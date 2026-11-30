import { NIVEIS_VALIDOS, NivelId, Questao } from './tipos';
import { Aleatorio } from './embaralhar';

export const TAMANHO_BLOCO = 5;
export const LIMITE_SUBIR = 0.8;
export const LIMITE_DESCER = 0.5;

export interface EstadoProgressivo {
  nivel: NivelId;
  /** Respostas do bloco atual (true = acerto). */
  bloco: boolean[];
  /** Último ajuste aplicado, para mostrar ao usuário. */
  ultimaMudanca?: 'subiu' | 'desceu' | 'manteve';
}

export function estadoInicialProgressivo(): EstadoProgressivo {
  return { nivel: 'facil', bloco: [] };
}

/** Novo nível após um bloco completo, pela regra: ≥ 80% sobe; < 50% desce. */
export function ajustarNivel(nivel: NivelId, acertos: number, total: number): NivelId {
  const i = NIVEIS_VALIDOS.indexOf(nivel);
  const taxa = total ? acertos / total : 0;
  if (taxa >= LIMITE_SUBIR) return NIVEIS_VALIDOS[Math.min(i + 1, NIVEIS_VALIDOS.length - 1)];
  if (taxa < LIMITE_DESCER) return NIVEIS_VALIDOS[Math.max(i - 1, 0)];
  return nivel;
}

/** Registra uma resposta; quando o bloco de 5 fecha, ajusta o nível e zera o bloco. */
export function registrarNoProgressivo(estado: EstadoProgressivo, correta: boolean): EstadoProgressivo {
  const bloco = [...estado.bloco, correta];
  if (bloco.length < TAMANHO_BLOCO) return { ...estado, bloco, ultimaMudanca: undefined };
  const acertos = bloco.filter(Boolean).length;
  const novo = ajustarNivel(estado.nivel, acertos, bloco.length);
  const i0 = NIVEIS_VALIDOS.indexOf(estado.nivel);
  const i1 = NIVEIS_VALIDOS.indexOf(novo);
  return {
    nivel: novo,
    bloco: [],
    ultimaMudanca: i1 > i0 ? 'subiu' : i1 < i0 ? 'desceu' : 'manteve',
  };
}

/**
 * Escolhe a próxima questão ainda não usada no nível atual. Se o nível acabou,
 * usa o nível mais próximo que ainda tenha questões (preferindo o mais fácil
 * em caso de empate). Devolve undefined se tudo já foi usado.
 */
export function escolherProximaProgressivo(
  candidatas: Questao[],
  usadas: ReadonlySet<string>,
  nivel: NivelId,
  rng: Aleatorio = Math.random,
): Questao | undefined {
  const livres = candidatas.filter((q) => !usadas.has(q.id));
  if (!livres.length) return undefined;
  const alvo = NIVEIS_VALIDOS.indexOf(nivel);
  const porDistancia = [...NIVEIS_VALIDOS]
    .map((n, i) => ({ n, d: Math.abs(i - alvo), i }))
    .sort((a, b) => a.d - b.d || a.i - b.i);
  for (const { n } of porDistancia) {
    const doNivel = livres.filter((q) => q.nivel === n);
    if (doNivel.length) return doNivel[Math.floor(rng() * doNivel.length)];
  }
  return undefined;
}
