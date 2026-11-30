import { LETRAS, Letra, Questao } from './tipos';

export type Aleatorio = () => number;

/** Fisher–Yates; não altera a lista original. */
export function embaralharLista<T>(lista: readonly T[], rng: Aleatorio = Math.random): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/**
 * Ordem de exibição das alternativas: `ordem[i]` é a letra ORIGINAL que aparece
 * na posição i (exibida como A, B, C...). Se a questão não permite embaralhar,
 * devolve a ordem original.
 */
export function sortearOrdem(q: Questao, rng: Aleatorio = Math.random): Letra[] {
  return q.embaralhar_alternativas ? embaralharLista(LETRAS, rng) : [...LETRAS];
}

export interface QuestaoExibida {
  /** Alternativas já renomeadas na nova ordem (A a E). */
  alternativas: Record<Letra, string>;
  /** Letra correta na nova ordem. */
  resposta: Letra;
}

/** Aplica uma ordem à questão: renomeia as letras e recalcula a resposta. */
export function aplicarOrdem(q: Questao, ordem: readonly Letra[]): QuestaoExibida {
  const alternativas = {} as Record<Letra, string>;
  ordem.forEach((original, i) => {
    alternativas[LETRAS[i]] = q.alternativas[original];
  });
  return { alternativas, resposta: LETRAS[ordem.indexOf(q.resposta)] };
}

/** Converte a letra exibida para a letra original da questão. */
export function letraOriginal(ordem: readonly Letra[], exibida: Letra): Letra {
  return ordem[LETRAS.indexOf(exibida)];
}

/** Converte a letra original para a letra exibida. */
export function letraExibida(ordem: readonly Letra[], original: Letra): Letra {
  return LETRAS[ordem.indexOf(original)];
}
