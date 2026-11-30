/** "2026-11-29" → "29/11/2026". */
export function formatarData(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

export function formatarPct(taxa: number | null): string {
  return taxa === null ? '—' : `${Math.round(taxa * 100)}%`;
}

export function formatarDataHora(ms: number): string {
  try {
    return new Date(ms).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function plural(n: number, um: string, varios: string): string {
  return `${n} ${n === 1 ? um : varios}`;
}

/** Lembra pequenas preferências (ex.: últimas opções da tela inicial). */
export function lerLocal<T>(chave: string, padrao: T): T {
  try {
    const t = localStorage.getItem(chave);
    return t ? { ...padrao, ...JSON.parse(t) } : padrao;
  } catch {
    return padrao;
  }
}

export function gravarLocal(chave: string, valor: unknown): void {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* sem armazenamento: ignora */
  }
}
