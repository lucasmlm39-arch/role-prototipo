import {
  Banco,
  CATEGORIAS_VALIDAS,
  CategoriaId,
  LETRAS,
  NIVEIS_VALIDOS,
  NOMES_CATEGORIA,
  NOMES_NIVEL,
  NivelId,
  Questao,
} from './tipos';

export interface ErroQuestao {
  /** Posição da questão na lista (começa em 1). */
  posicao: number;
  id: string;
  mensagens: string[];
}

export interface ResultadoValidacao {
  banco: Banco;
  /** Problemas no arquivo como um todo (sem questão específica). */
  errosGerais: string[];
  /** Questões com problema (foram ignoradas). */
  errosQuestoes: ErroQuestao[];
}

const ehTexto = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const ehObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function validarQuestao(bruta: unknown): { questao?: Questao; mensagens: string[] } {
  const m: string[] = [];
  if (!ehObjeto(bruta)) return { mensagens: ['não é um objeto JSON válido'] };
  const q = bruta;

  if (!ehTexto(q.id)) m.push('campo "id" ausente ou vazio');
  if (!CATEGORIAS_VALIDAS.includes(q.categoria as CategoriaId))
    m.push(`categoria inválida (${JSON.stringify(q.categoria)}); use ${CATEGORIAS_VALIDAS.join(', ')}`);
  if (!NIVEIS_VALIDOS.includes(q.nivel as NivelId))
    m.push(`nível inválido (${JSON.stringify(q.nivel)}); use ${NIVEIS_VALIDOS.join(', ')}`);
  if (!ehTexto(q.tema)) m.push('campo "tema" ausente ou vazio');
  if (!ehTexto(q.enunciado)) m.push('campo "enunciado" ausente ou vazio');
  if (!ehTexto(q.explicacao)) m.push('campo "explicacao" ausente ou vazio');
  if (!ehTexto(q.base_legal)) m.push('campo "base_legal" ausente ou vazio');
  if (typeof q.pode_mudar !== 'boolean') m.push('campo "pode_mudar" deve ser true ou false');
  if (typeof q.embaralhar_alternativas !== 'boolean')
    m.push('campo "embaralhar_alternativas" deve ser true ou false');

  if (!ehObjeto(q.alternativas)) {
    m.push('campo "alternativas" ausente ou inválido');
  } else {
    const chaves = Object.keys(q.alternativas);
    const faltando = LETRAS.filter((l) => !chaves.includes(l));
    const sobrando = chaves.filter((c) => !(LETRAS as readonly string[]).includes(c));
    if (faltando.length || sobrando.length || chaves.length !== 5) {
      const partes = [`precisa ter exatamente 5 alternativas (A a E); tem ${chaves.length}`];
      if (faltando.length) partes.push(`faltando: ${faltando.join(', ')}`);
      if (sobrando.length) partes.push(`a mais: ${sobrando.join(', ')}`);
      m.push(partes.join('; '));
    }
    for (const l of LETRAS) {
      if (l in q.alternativas && !ehTexto(q.alternativas[l])) m.push(`alternativa ${l} está vazia`);
    }
    if (!(LETRAS as readonly string[]).includes(q.resposta as string)) {
      m.push(`resposta inválida (${JSON.stringify(q.resposta)}); use uma letra de A a E`);
    } else if (!(String(q.resposta) in q.alternativas)) {
      m.push(`a resposta "${q.resposta}" não existe entre as alternativas`);
    }
  }

  if (m.length) return { mensagens: m };
  return { questao: q as unknown as Questao, mensagens: [] };
}

/**
 * Confere o arquivo de questões. Questões com problema são ignoradas
 * (e descritas em `errosQuestoes`); as demais seguem válidas.
 */
export function validarBanco(dados: unknown): ResultadoValidacao {
  const errosGerais: string[] = [];
  const errosQuestoes: ErroQuestao[] = [];

  if (!ehObjeto(dados)) {
    return {
      banco: bancoVazio(),
      errosGerais: ['O arquivo não contém um objeto JSON (esperado: { "versao": ..., "questoes": [...] }).'],
      errosQuestoes,
    };
  }

  if (!ehTexto(dados.versao)) errosGerais.push('Campo "versao" ausente.');
  if (!ehTexto(dados.atualizado_em)) errosGerais.push('Campo "atualizado_em" ausente.');
  if (!Array.isArray(dados.questoes)) {
    errosGerais.push('Campo "questoes" ausente ou não é uma lista.');
  }

  const listaBruta: unknown[] = Array.isArray(dados.questoes) ? dados.questoes : [];
  const vistos = new Set<string>();
  const questoes: Questao[] = [];

  listaBruta.forEach((bruta, i) => {
    const { questao, mensagens } = validarQuestao(bruta);
    const id = ehObjeto(bruta) && ehTexto(bruta.id) ? bruta.id : `(sem id)`;
    if (questao && vistos.has(questao.id)) {
      mensagens.push(`id "${questao.id}" repetido (já usado por outra questão)`);
    }
    if (mensagens.length || !questao) {
      errosQuestoes.push({ posicao: i + 1, id, mensagens });
      return;
    }
    vistos.add(questao.id);
    questoes.push(questao);
  });

  const categorias = Array.isArray(dados.categorias)
    ? (dados.categorias as Banco['categorias']).filter((c) => CATEGORIAS_VALIDAS.includes(c?.id))
    : [];
  const niveis = Array.isArray(dados.niveis)
    ? (dados.niveis as Banco['niveis']).filter((n) => NIVEIS_VALIDOS.includes(n?.id))
    : [];

  return {
    banco: {
      versao: ehTexto(dados.versao) ? dados.versao : '?',
      atualizado_em: ehTexto(dados.atualizado_em) ? dados.atualizado_em : '',
      idioma: ehTexto(dados.idioma) ? dados.idioma : 'pt-BR',
      aviso: ehTexto(dados.aviso) ? dados.aviso : '',
      categorias: categorias.length
        ? categorias
        : CATEGORIAS_VALIDAS.map((id) => ({ id, nome: NOMES_CATEGORIA[id] })),
      niveis: (niveis.length
        ? niveis
        : NIVEIS_VALIDOS.map((id, i) => ({ id, nome: NOMES_NIVEL[id], ordem: i + 1 }))
      ).sort((a, b) => a.ordem - b.ordem),
      questoes,
    },
    errosGerais,
    errosQuestoes,
  };
}

function bancoVazio(): Banco {
  return {
    versao: '?',
    atualizado_em: '',
    idioma: 'pt-BR',
    aviso: '',
    categorias: CATEGORIAS_VALIDAS.map((id) => ({ id, nome: NOMES_CATEGORIA[id] })),
    niveis: NIVEIS_VALIDOS.map((id, i) => ({ id, nome: NOMES_NIVEL[id], ordem: i + 1 })),
    questoes: [],
  };
}

/** Contagem por categoria × nível. */
export function contarPorCategoriaENivel(questoes: Questao[]) {
  const tabela = {} as Record<CategoriaId, Record<NivelId, number>>;
  for (const c of CATEGORIAS_VALIDAS) {
    tabela[c] = { facil: 0, media: 0, dificil: 0, muito_dificil: 0 };
  }
  for (const q of questoes) tabela[q.categoria][q.nivel]++;
  return tabela;
}
