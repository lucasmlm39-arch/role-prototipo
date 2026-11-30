import { createContext, useContext } from 'react';
import type { Banco, Questao } from './lib/tipos';
import type { Progresso, Sessao } from './lib/progresso';
import type { ResultadoValidacao } from './lib/validacao';
import type { OpcoesSessao } from './lib/sessao';
import type { Rota } from './rotas';

export interface ContextoApp {
  banco: Banco;
  porId: Map<string, Questao>;
  validacao: ResultadoValidacao;
  progresso: Progresso;
  atualizar: (fn: (p: Progresso) => Progresso) => void;
  /** Cria a sessão e abre a tela de estudo. Devolve a mensagem de erro, se houver. */
  iniciarSessao: (op: OpcoesSessao) => string | null;
  /** Encerra a sessão atual, registra no histórico e mostra o resultado. */
  concluirSessao: (s: Sessao) => void;
  ultimoResultado: Sessao | null;
  navegar: (rota: Rota, substituir?: boolean) => void;
  salvouOk: boolean;
}

export const Contexto = createContext<ContextoApp | null>(null);

export function useApp(): ContextoApp {
  const c = useContext(Contexto);
  if (!c) throw new Error('Contexto do app não disponível');
  return c;
}
