import { describe, expect, it } from 'vitest';
import { ajustarNivel, escolherProximaProgressivo, estadoInicialProgressivo, registrarNoProgressivo } from '../src/lib/progressivo';
import { avancar, confirmar, criarSessao, escolher, finalizarSimulado, temProxima } from '../src/lib/sessao';
import { Letra, NivelId, Questao } from '../src/lib/tipos';

const mk = (id: string, nivel: NivelId): Questao => ({
  id,
  categoria: 'reforma',
  tema: 't',
  nivel,
  enunciado: 'e',
  alternativas: { A: '1', B: '2', C: '3', D: '4', E: '5' },
  resposta: 'A',
  explicacao: 'x',
  base_legal: 'y',
  pode_mudar: false,
  embaralhar_alternativas: true,
});

const banco: Questao[] = (['facil', 'media', 'dificil', 'muito_dificil'] as NivelId[]).flatMap((n) =>
  Array.from({ length: 8 }, (_, i) => mk(`${n}-${i}`, n)),
);
const porId = new Map(banco.map((q) => [q.id, q]));

describe('regras do modo Progressivo', () => {
  it('começa no Fácil', () => {
    expect(estadoInicialProgressivo().nivel).toBe('facil');
  });

  it('sobe com 80% ou mais, desce com menos de 50%, mantém no meio', () => {
    expect(ajustarNivel('facil', 4, 5)).toBe('media');
    expect(ajustarNivel('facil', 5, 5)).toBe('media');
    expect(ajustarNivel('media', 3, 5)).toBe('media');
    expect(ajustarNivel('media', 2, 5)).toBe('facil');
    expect(ajustarNivel('dificil', 0, 5)).toBe('media');
  });

  it('não passa dos limites', () => {
    expect(ajustarNivel('muito_dificil', 5, 5)).toBe('muito_dificil');
    expect(ajustarNivel('facil', 0, 5)).toBe('facil');
  });

  it('só ajusta ao fechar um bloco de 5', () => {
    let e = estadoInicialProgressivo();
    for (let i = 0; i < 4; i++) {
      e = registrarNoProgressivo(e, true);
      expect(e.nivel).toBe('facil');
    }
    e = registrarNoProgressivo(e, true);
    expect(e).toMatchObject({ nivel: 'media', bloco: [], ultimaMudanca: 'subiu' });
    for (let i = 0; i < 5; i++) e = registrarNoProgressivo(e, i === 0);
    expect(e).toMatchObject({ nivel: 'facil', ultimaMudanca: 'desceu' });
  });

  it('sorteia do nível atual e, se acabar, do mais próximo', () => {
    const usadas = new Set(banco.filter((q) => q.nivel === 'media').map((q) => q.id));
    expect(escolherProximaProgressivo(banco, new Set(), 'media')!.nivel).toBe('media');
    expect(escolherProximaProgressivo(banco, usadas, 'media')!.nivel).toBe('facil');
    expect(escolherProximaProgressivo(banco, new Set(banco.map((q) => q.id)), 'media')).toBeUndefined();
  });

  it('numa sessão, 5 acertos seguidos levam a questões de nível Média', () => {
    const r = criarSessao(banco, {
      modo: 'progressivo',
      filtro: { categoria: 'todas', niveis: [] },
      quantidade: 20,
      cronometro: false,
      descricao: '',
    });
    if ('erro' in r) throw new Error(r.erro);
    let s = r.sessao;
    for (let i = 0; i < 5; i++) {
      expect(porId.get(s.itens[s.indice].id)!.nivel).toBe('facil');
      s = confirmar(escolher(s, 'A'), porId.get(s.itens[s.indice].id)!);
      s = avancar(s, porId);
    }
    expect(s.progressivo!.nivel).toBe('media');
    expect(porId.get(s.itens[s.indice].id)!.nivel).toBe('media');
    expect(new Set(s.itens.map((i) => i.id)).size).toBe(s.itens.length);
  });
});

describe('sessões', () => {
  const op = (quantidade: number) => ({
    modo: 'treino' as const,
    filtro: { categoria: 'todas' as const, niveis: [] as NivelId[] },
    quantidade,
    cronometro: false,
    descricao: '',
  });

  it('não repete questões dentro da sessão e respeita a quantidade', () => {
    const r = criarSessao(banco, op(0));
    if ('erro' in r) throw new Error();
    expect(r.sessao.itens).toHaveLength(banco.length);
    expect(new Set(r.sessao.itens.map((i) => i.id)).size).toBe(banco.length);
    const r10 = criarSessao(banco, op(10));
    if ('erro' in r10) throw new Error();
    expect(r10.sessao.itens).toHaveLength(10);
  });

  it('filtra por nível', () => {
    const r = criarSessao(banco, { ...op(0), filtro: { categoria: 'todas', niveis: ['dificil'] } });
    if ('erro' in r) throw new Error();
    expect(r.sessao.itens.every((i) => porId.get(i.id)!.nivel === 'dificil')).toBe(true);
  });

  it('caderno vazio dá erro claro', () => {
    expect(criarSessao(banco, { ...op(0), modo: 'caderno', caderno: [] })).toHaveProperty('erro');
  });

  it('confirmar compara a letra original escolhida com a resposta', () => {
    const r = criarSessao(banco, op(2));
    if ('erro' in r) throw new Error();
    let s = confirmar(escolher(r.sessao, 'B' as Letra), porId.get(r.sessao.itens[0].id)!);
    expect(s.itens[0].correta).toBe(false);
    s = avancar(s, porId);
    s = confirmar(escolher(s, 'A'), porId.get(s.itens[1].id)!);
    expect(s.itens[1].correta).toBe(true);
    expect(temProxima(s)).toBe(false);
  });

  it('simulado corrige tudo no fim; sem resposta conta como erro', () => {
    const r = criarSessao(banco, { ...op(3), modo: 'simulado' });
    if ('erro' in r) throw new Error();
    const s = finalizarSimulado(escolher(r.sessao, 'A'), porId);
    expect(s.itens.map((i) => i.correta)).toEqual([true, false, false]);
    expect(s.finalizada).toBe(true);
  });
});
