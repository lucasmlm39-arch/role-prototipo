import { Progresso, progressoVazio } from './progresso';

export const CHAVE = 'estudo-tributario:progresso:v1';

function ehObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Confere e completa um progresso vindo do armazenamento ou de um arquivo
 * importado. Campos ausentes ou estragados viram o valor padrão.
 */
export function normalizarProgresso(dados: unknown): Progresso | null {
  if (!ehObjeto(dados)) return null;
  const base = progressoVazio();
  const d = ehObjeto(dados.desempenho) ? dados.desempenho : {};
  const desempenho: Progresso['desempenho'] = {};
  for (const [id, v] of Object.entries(d)) {
    if (ehObjeto(v) && typeof v.tentativas === 'number' && typeof v.acertos === 'number') {
      desempenho[id] = {
        tentativas: Math.max(0, v.tentativas),
        acertos: Math.min(Math.max(0, v.acertos), v.tentativas),
        ultimaEm: typeof v.ultimaEm === 'number' ? v.ultimaEm : 0,
      };
    }
  }
  const caderno: Progresso['caderno'] = {};
  if (ehObjeto(dados.caderno)) {
    for (const [id, v] of Object.entries(dados.caderno)) if (typeof v === 'number') caderno[id] = v;
  }
  const config = ehObjeto(dados.config) ? dados.config : {};
  return {
    formato: 1,
    desempenho,
    caderno,
    favoritos: Array.isArray(dados.favoritos) ? dados.favoritos.filter((f) => typeof f === 'string') : [],
    historico: Array.isArray(dados.historico) ? (dados.historico as Progresso['historico']) : [],
    sessaoAtual: ehObjeto(dados.sessaoAtual) && Array.isArray(dados.sessaoAtual.itens)
      ? (dados.sessaoAtual as unknown as Progresso['sessaoAtual'])
      : null,
    config: {
      fonte: ['p', 'm', 'g', 'gg'].includes(config.fonte as string)
        ? (config.fonte as Progresso['config']['fonte'])
        : base.config.fonte,
      tema: ['auto', 'claro', 'escuro'].includes(config.tema as string)
        ? (config.tema as Progresso['config']['tema'])
        : base.config.tema,
      cronometroPadrao: typeof config.cronometroPadrao === 'boolean' ? config.cronometroPadrao : false,
    },
  };
}

export function carregarProgresso(): Progresso {
  try {
    const texto = localStorage.getItem(CHAVE);
    if (!texto) return progressoVazio();
    return normalizarProgresso(JSON.parse(texto)) ?? progressoVazio();
  } catch {
    return progressoVazio();
  }
}

/** Devolve false se não foi possível salvar (modo privado, armazenamento cheio...). */
export function salvarProgresso(p: Progresso): boolean {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

export function apagarProgresso(): void {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    /* sem armazenamento: nada a apagar */
  }
}

export interface ArquivoExportado {
  app: 'estudo-tributario';
  exportadoEm: string;
  progresso: Progresso;
}

export function gerarExportacao(p: Progresso, agora = new Date()): string {
  const arquivo: ArquivoExportado = { app: 'estudo-tributario', exportadoEm: agora.toISOString(), progresso: p };
  return JSON.stringify(arquivo, null, 2);
}

export function lerImportacao(texto: string): { progresso: Progresso } | { erro: string } {
  let dados: unknown;
  try {
    dados = JSON.parse(texto);
  } catch {
    return { erro: 'O arquivo não é um JSON válido.' };
  }
  if (!ehObjeto(dados) || dados.app !== 'estudo-tributario' || !ehObjeto(dados.progresso)) {
    return { erro: 'Este arquivo não parece ser um progresso exportado por este app.' };
  }
  const progresso = normalizarProgresso(dados.progresso);
  return progresso ? { progresso } : { erro: 'Não foi possível ler o progresso do arquivo.' };
}
