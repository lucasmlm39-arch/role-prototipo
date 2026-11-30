import { describe, expect, it } from 'vitest';
import {
  agruparDesempenho,
  atualizarCaderno,
  desempenhoGeral,
  pioresTemas,
  progressoVazio,
  registrarResposta,
  resultadoSessao,
} from '../src/lib/progresso';
import { gerarExportacao, lerImportacao } from '../src/lib/armazenamento';
import { Questao } from '../src/lib/tipos';

const mk = (id: string, tema: string, categoria: Questao['categoria'] = 'reforma'): Questao => ({
  id,
  categoria,
  tema,
  nivel: 'facil',
  enunciado: 'e',
  alternativas: { A: '1', B: '2', C: '3', D: '4', E: '5' },
  resposta: 'A',
  explicacao: 'x',
  base_legal: 'y',
  pode_mudar: false,
  embaralhar_alternativas: true,
});

describe('cálculo de acertos', () => {
  it('soma tentativas e acertos por questão', () => {
    let p = progressoVazio();
    p = registrarResposta(p, 'Q1', true);
    p = registrarResposta(p, 'Q1', false);
    p = registrarResposta(p, 'Q2', true);
    expect(p.desempenho.Q1).toMatchObject({ tentativas: 2, acertos: 1 });
    const g = desempenhoGeral([mk('Q1', 'a'), mk('Q2', 'b')], p.desempenho);
    expect(g).toEqual({ tentativas: 3, acertos: 2, taxa: 2 / 3 });
  });

  it('taxa é null sem respostas', () => {
    expect(desempenhoGeral([mk('Q1', 'a')], {}).taxa).toBeNull();
  });

  it('agrupa por tema e acha os piores', () => {
    const qs = [mk('1', 'Alíquotas'), mk('2', 'Alíquotas'), mk('3', 'Cashback'), mk('4', 'DRE', 'contabilidade'), mk('5', 'Nunca')];
    let p = progressoVazio();
    p = registrarResposta(p, '1', true);
    p = registrarResposta(p, '2', true);
    p = registrarResposta(p, '3', false);
    p = registrarResposta(p, '4', true);
    p = registrarResposta(p, '4', false);
    const porTema = agruparDesempenho(qs, p.desempenho, (q) => q.tema);
    expect(porTema.get('Alíquotas')?.taxa).toBe(1);
    expect(porTema.get('Nunca')?.taxa).toBeNull();
    const piores = pioresTemas(qs, p.desempenho, 3);
    expect(piores.map((x) => x.tema)).toEqual(['Cashback', 'DRE', 'Alíquotas']);
  });

  it('resultado da sessão conta só as respondidas', () => {
    const r = resultadoSessao({
      itens: [
        { id: 'a', ordem: ['A', 'B', 'C', 'D', 'E'], escolha: 'A', correta: true },
        { id: 'b', ordem: ['A', 'B', 'C', 'D', 'E'], escolha: 'B', correta: false },
        { id: 'c', ordem: ['A', 'B', 'C', 'D', 'E'] },
      ],
    });
    expect(r).toMatchObject({ total: 3, respondidas: 2, acertos: 1 });
    expect(r.taxa.taxa).toBe(0.5);
  });
});

describe('Caderno de erros', () => {
  it('entra ao errar', () => {
    expect(atualizarCaderno({}, 'Q', false)).toEqual({ Q: 0 });
  });

  it('acerto em questão fora do caderno não faz nada', () => {
    expect(atualizarCaderno({}, 'Q', true)).toEqual({});
  });

  it('sai depois de 2 acertos seguidos', () => {
    let c = atualizarCaderno({}, 'Q', false);
    c = atualizarCaderno(c, 'Q', true);
    expect(c).toEqual({ Q: 1 });
    c = atualizarCaderno(c, 'Q', true);
    expect(c).toEqual({});
  });

  it('errar de novo zera a sequência', () => {
    let c = atualizarCaderno({}, 'Q', false);
    c = atualizarCaderno(c, 'Q', true);
    c = atualizarCaderno(c, 'Q', false);
    c = atualizarCaderno(c, 'Q', true);
    expect(c).toEqual({ Q: 1 });
  });

  it('registrarResposta também atualiza o caderno', () => {
    let p = registrarResposta(progressoVazio(), 'Q', false);
    expect(p.caderno).toEqual({ Q: 0 });
    p = registrarResposta(registrarResposta(p, 'Q', true), 'Q', true);
    expect(p.caderno).toEqual({});
  });
});

describe('exportar e importar', () => {
  it('ida e volta preserva o progresso', () => {
    let p = registrarResposta(progressoVazio(), 'Q', false);
    p = { ...p, favoritos: ['Q'], config: { ...p.config, tema: 'escuro' } };
    const r = lerImportacao(gerarExportacao(p));
    expect('progresso' in r && r.progresso).toEqual(p);
  });

  it('recusa arquivo estranho', () => {
    expect(lerImportacao('não é json')).toHaveProperty('erro');
    expect(lerImportacao('{"qualquer": 1}')).toHaveProperty('erro');
  });
});
