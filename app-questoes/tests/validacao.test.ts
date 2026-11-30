import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contarPorCategoriaENivel, validarBanco } from '../src/lib/validacao';

const real = JSON.parse(readFileSync(resolve(__dirname, '../public/questoes.json'), 'utf8'));

const questaoBoa = () => ({
  id: 'T-001',
  categoria: 'reforma',
  tema: 'Teste',
  nivel: 'facil',
  enunciado: 'Pergunta?',
  alternativas: { A: 'a', B: 'b', C: 'c', D: 'd', E: 'e' },
  resposta: 'C',
  explicacao: 'Porque sim.',
  base_legal: 'Lei X',
  pode_mudar: false,
  embaralhar_alternativas: true,
});
const banco = (questoes: unknown[]) => ({ versao: '1', atualizado_em: '2026-01-01', questoes });

describe('validação do banco', () => {
  it('carrega as 103 questões do arquivo real com as contagens do briefing', () => {
    const r = validarBanco(real);
    expect(r.errosGerais).toEqual([]);
    expect(r.errosQuestoes).toEqual([]);
    expect(r.banco.questoes).toHaveLength(103);
    expect(contarPorCategoriaENivel(r.banco.questoes)).toEqual({
      reforma: { facil: 14, media: 15, dificil: 11, muito_dificil: 11 },
      irpj_csll: { facil: 6, media: 8, dificil: 7, muito_dificil: 6 },
      contabilidade: { facil: 7, media: 6, dificil: 6, muito_dificil: 6 },
    });
  });

  it('aceita uma questão bem formada', () => {
    const r = validarBanco(banco([questaoBoa()]));
    expect(r.errosQuestoes).toEqual([]);
    expect(r.banco.questoes).toHaveLength(1);
  });

  it('ignora só a questão com problema e diz qual é', () => {
    const ruim = { ...questaoBoa(), id: 'T-002', nivel: 'impossivel' };
    const r = validarBanco(banco([questaoBoa(), ruim]));
    expect(r.banco.questoes.map((q) => q.id)).toEqual(['T-001']);
    expect(r.errosQuestoes).toHaveLength(1);
    expect(r.errosQuestoes[0]).toMatchObject({ posicao: 2, id: 'T-002' });
    expect(r.errosQuestoes[0].mensagens.join()).toMatch(/nível inválido/);
  });

  it('detecta id repetido', () => {
    const r = validarBanco(banco([questaoBoa(), questaoBoa()]));
    expect(r.banco.questoes).toHaveLength(1);
    expect(r.errosQuestoes[0].mensagens.join()).toMatch(/repetido/);
  });

  it('exige exatamente 5 alternativas de A a E', () => {
    const q4 = { ...questaoBoa(), alternativas: { A: 'a', B: 'b', C: 'c', D: 'd' } };
    const q6 = { ...questaoBoa(), id: 'T-6', alternativas: { A: 'a', B: 'b', C: 'c', D: 'd', E: 'e', F: 'f' } };
    const r = validarBanco(banco([q4, q6]));
    expect(r.banco.questoes).toHaveLength(0);
    expect(r.errosQuestoes[0].mensagens.join()).toMatch(/faltando: E/);
    expect(r.errosQuestoes[1].mensagens.join()).toMatch(/a mais: F/);
  });

  it('exige resposta existente e categoria válida', () => {
    const r = validarBanco(
      banco([
        { ...questaoBoa(), resposta: 'F' },
        { ...questaoBoa(), id: 'T-3', categoria: 'icms' },
      ]),
    );
    expect(r.errosQuestoes[0].mensagens.join()).toMatch(/resposta inválida/);
    expect(r.errosQuestoes[1].mensagens.join()).toMatch(/categoria inválida/);
  });

  it('acusa arquivo sem lista de questões', () => {
    const r = validarBanco({ versao: '1' });
    expect(r.errosGerais.join()).toMatch(/questoes/);
    expect(r.banco.questoes).toEqual([]);
  });
});
