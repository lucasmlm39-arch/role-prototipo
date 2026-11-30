import { describe, expect, it } from 'vitest';
import { aplicarOrdem, embaralharLista, letraExibida, letraOriginal, sortearOrdem } from '../src/lib/embaralhar';
import { LETRAS, Letra, Questao } from '../src/lib/tipos';

/** Gerador determinístico para os testes. */
function semente(s: number) {
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

const q = (embaralhar: boolean): Questao => ({
  id: 'X',
  categoria: 'reforma',
  tema: 't',
  nivel: 'facil',
  enunciado: 'e',
  alternativas: { A: 'um', B: 'dois', C: 'três', D: 'quatro', E: 'cinco' },
  resposta: 'C',
  explicacao: 'x',
  base_legal: 'y',
  pode_mudar: false,
  embaralhar_alternativas: embaralhar,
});

describe('embaralhamento das alternativas', () => {
  it('mantém a ordem original quando embaralhar_alternativas é false', () => {
    for (let i = 0; i < 20; i++) expect(sortearOrdem(q(false), semente(i))).toEqual([...LETRAS]);
  });

  it('é uma permutação das 5 letras', () => {
    for (let i = 0; i < 50; i++) {
      const ordem = sortearOrdem(q(true), semente(i));
      expect([...ordem].sort()).toEqual([...LETRAS]);
    }
  });

  it('chega a mudar a ordem com embaralhar_alternativas true', () => {
    const ordens = new Set(Array.from({ length: 30 }, (_, i) => sortearOrdem(q(true), semente(i)).join('')));
    expect(ordens.size).toBeGreaterThan(5);
  });

  it('renomeia as letras e recalcula a resposta', () => {
    const ordem: Letra[] = ['E', 'C', 'A', 'B', 'D'];
    const r = aplicarOrdem(q(true), ordem);
    expect(r.alternativas).toEqual({ A: 'cinco', B: 'três', C: 'um', D: 'dois', E: 'quatro' });
    expect(r.resposta).toBe('B');
    expect(r.alternativas[r.resposta]).toBe('três');
  });

  it('a resposta exibida sempre aponta para o texto correto', () => {
    for (let i = 0; i < 100; i++) {
      const questao = q(true);
      const ordem = sortearOrdem(questao, semente(i));
      const r = aplicarOrdem(questao, ordem);
      expect(r.alternativas[r.resposta]).toBe(questao.alternativas[questao.resposta]);
      expect(letraOriginal(ordem, r.resposta)).toBe('C');
      expect(letraExibida(ordem, 'C')).toBe(r.resposta);
    }
  });

  it('embaralharLista não repete nem perde itens e não altera a original', () => {
    const lista = Array.from({ length: 103 }, (_, i) => i);
    const copia = [...lista];
    const r = embaralharLista(lista, semente(7));
    expect(lista).toEqual(copia);
    expect(new Set(r).size).toBe(103);
    expect([...r].sort((a, b) => a - b)).toEqual(lista);
  });
});
