import { useRef, useState } from 'react';
import { useApp } from '../contexto';
import { gerarExportacao, lerImportacao } from '../lib/armazenamento';
import { progressoVazio, Configuracoes as Config, TamanhoFonte, Tema } from '../lib/progresso';

const FONTES: { id: TamanhoFonte; rotulo: string }[] = [
  { id: 'p', rotulo: 'Pequena' },
  { id: 'm', rotulo: 'Média' },
  { id: 'g', rotulo: 'Grande' },
  { id: 'gg', rotulo: 'Maior' },
];
const TEMAS: { id: Tema; rotulo: string }[] = [
  { id: 'auto', rotulo: 'Automático' },
  { id: 'claro', rotulo: 'Claro' },
  { id: 'escuro', rotulo: 'Escuro' },
];

export function Configuracoes() {
  const { progresso, atualizar, navegar, salvouOk } = useApp();
  const [mensagem, setMensagem] = useState<{ tipo: 'info' | 'erro'; texto: string } | null>(null);
  const arquivo = useRef<HTMLInputElement>(null);

  const mudarConfig = (parcial: Partial<Config>) =>
    atualizar((p) => ({ ...p, config: { ...p.config, ...parcial } }));

  const exportar = () => {
    try {
      const blob = new Blob([gerarExportacao(progresso)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `progresso-questoes-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMensagem({ tipo: 'info', texto: 'Arquivo gerado. Guarde-o para importar em outro aparelho.' });
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Não foi possível gerar o arquivo neste navegador.' });
    }
  };

  const importar = async (f: File | undefined) => {
    if (!f) return;
    const r = lerImportacao(await f.text());
    if (arquivo.current) arquivo.current.value = '';
    if ('erro' in r) {
      setMensagem({ tipo: 'erro', texto: r.erro });
      return;
    }
    if (!window.confirm('Importar este arquivo vai substituir o progresso atual deste aparelho. Continuar?')) return;
    atualizar(() => r.progresso);
    const n = Object.keys(r.progresso.desempenho).length;
    setMensagem({ tipo: 'info', texto: `Progresso importado: ${n} questão(ões) com histórico.` });
  };

  const zerar = () => {
    if (!window.confirm('Zerar todo o progresso (acertos, caderno de erros, favoritos e histórico)? Isso não pode ser desfeito.'))
      return;
    atualizar((p) => ({ ...progressoVazio(), config: p.config }));
    setMensagem({ tipo: 'info', texto: 'Progresso zerado.' });
  };

  return (
    <main className="tela com-nav">
      <header className="cabecalho-tela">
        <h1>Ajustes</h1>
      </header>

      {!salvouOk && (
        <p className="alerta erro">
          Este navegador não está deixando salvar o progresso (talvez esteja em janela anônima). Use “Exportar” para não
          perder o que fez.
        </p>
      )}

      <section className="bloco">
        <h2>Tamanho da letra</h2>
        <div className="segmentado" role="radiogroup" aria-label="Tamanho da letra">
          {FONTES.map((f) => (
            <button
              key={f.id}
              role="radio"
              aria-checked={progresso.config.fonte === f.id}
              className={progresso.config.fonte === f.id ? 'ativo' : ''}
              onClick={() => mudarConfig({ fonte: f.id })}
            >
              {f.rotulo}
            </button>
          ))}
        </div>
        <p className="exemplo-texto">Assim fica o texto das questões e dos comentários.</p>
      </section>

      <section className="bloco">
        <h2>Aparência</h2>
        <div className="segmentado" role="radiogroup" aria-label="Tema">
          {TEMAS.map((t) => (
            <button
              key={t.id}
              role="radio"
              aria-checked={progresso.config.tema === t.id}
              className={progresso.config.tema === t.id ? 'ativo' : ''}
              onClick={() => mudarConfig({ tema: t.id })}
            >
              {t.rotulo}
            </button>
          ))}
        </div>
        <p className="texto-2 nota">Automático segue o modo claro/escuro do celular.</p>
      </section>

      <section className="bloco">
        <h2>Simulado</h2>
        <label className="interruptor">
          <input
            type="checkbox"
            checked={progresso.config.cronometroPadrao}
            onChange={(e) => mudarConfig({ cronometroPadrao: e.target.checked })}
          />
          <span>Cronômetro ligado por padrão</span>
        </label>
      </section>

      <section className="bloco">
        <h2>Seu progresso</h2>
        <p className="texto-2 nota">
          O progresso fica salvo só neste aparelho. Para trocar de celular ou de navegador, exporte aqui e importe no
          outro.
        </p>
        <div className="coluna-botoes">
          <button className="botao" onClick={exportar}>
            Exportar progresso (.json)
          </button>
          <button className="botao" onClick={() => arquivo.current?.click()}>
            Importar progresso
          </button>
          <input
            ref={arquivo}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => importar(e.target.files?.[0])}
          />
          <button className="botao perigo" onClick={zerar}>
            Zerar progresso
          </button>
        </div>
        {mensagem && <p className={`alerta ${mensagem.tipo}`}>{mensagem.texto}</p>}
      </section>

      <p className="rodape">
        <button className="link" onClick={() => navegar('sobre')}>
          Sobre o app e o banco de questões
        </button>
      </p>
    </main>
  );
}
