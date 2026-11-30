export const LETRAS = ['A', 'B', 'C', 'D', 'E'] as const;
export type Letra = (typeof LETRAS)[number];

export const CATEGORIAS_VALIDAS = ['reforma', 'irpj_csll', 'contabilidade'] as const;
export type CategoriaId = (typeof CATEGORIAS_VALIDAS)[number];

export const NIVEIS_VALIDOS = ['facil', 'media', 'dificil', 'muito_dificil'] as const;
export type NivelId = (typeof NIVEIS_VALIDOS)[number];

export interface Categoria {
  id: CategoriaId;
  nome: string;
  descricao?: string;
}

export interface Nivel {
  id: NivelId;
  nome: string;
  ordem: number;
}

export interface Questao {
  id: string;
  categoria: CategoriaId;
  tema: string;
  nivel: NivelId;
  enunciado: string;
  alternativas: Record<Letra, string>;
  resposta: Letra;
  explicacao: string;
  base_legal: string;
  pode_mudar: boolean;
  embaralhar_alternativas: boolean;
}

export interface Banco {
  versao: string;
  atualizado_em: string;
  idioma: string;
  aviso: string;
  categorias: Categoria[];
  niveis: Nivel[];
  questoes: Questao[];
}

export type Modo = 'treino' | 'simulado' | 'progressivo' | 'caderno';

export const NOMES_MODO: Record<Modo, string> = {
  treino: 'Treino',
  simulado: 'Simulado',
  progressivo: 'Progressivo',
  caderno: 'Caderno de erros',
};

/** Nomes padrão, usados quando o arquivo não traz a lista de categorias/níveis. */
export const NOMES_CATEGORIA: Record<CategoriaId, string> = {
  reforma: 'Reforma Tributária',
  irpj_csll: 'IRPJ e CSLL',
  contabilidade: 'Contabilidade Geral',
};

export const NOMES_NIVEL: Record<NivelId, string> = {
  facil: 'Fácil',
  media: 'Média',
  dificil: 'Difícil',
  muito_dificil: 'Muito difícil',
};
