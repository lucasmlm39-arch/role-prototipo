import { useEffect, useState } from 'react';

export type Rota = 'inicio' | 'estudo' | 'resultado' | 'busca' | 'estatisticas' | 'ajustes' | 'sobre';
const ROTAS: Rota[] = ['inicio', 'estudo', 'resultado', 'busca', 'estatisticas', 'ajustes', 'sobre'];

function lerRota(): Rota {
  const nome = window.location.hash.replace(/^#\/?/, '') as Rota;
  return ROTAS.includes(nome) ? nome : 'inicio';
}

/**
 * Rotas pelo hash (#/busca, #/estatisticas...). Cada tela vira uma entrada no
 * histórico do navegador, então o botão "voltar" do celular volta de tela
 * sem fechar o app.
 */
export function useRota(): [Rota, (r: Rota, substituir?: boolean) => void] {
  const [rota, setRota] = useState<Rota>(lerRota);

  useEffect(() => {
    const aoMudar = () => {
      setRota(lerRota());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', aoMudar);
    return () => window.removeEventListener('hashchange', aoMudar);
  }, []);

  const navegar = (r: Rota, substituir = false) => {
    const hash = r === 'inicio' ? '#/' : `#/${r}`;
    if (substituir) {
      window.history.replaceState(null, '', hash);
      setRota(r);
      window.scrollTo(0, 0);
    } else if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
  };

  return [rota, navegar];
}
