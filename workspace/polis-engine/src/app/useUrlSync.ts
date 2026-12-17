import { useEffect } from 'react';
import { useStore, parseNav, navToSearch, parseDebug } from '../state/store';

/** Estado na URL (§2.1): ?view=…&stage=…&beat=… . Lê ao abrir e no voltar do navegador; escreve a cada mudança. */
export function useUrlSync() {
  useEffect(() => {
    const write = () => {
      const s = useStore.getState(), q = new URLSearchParams(navToSearch(s));
      if (s.debug) q.set('debug', s.debug);
      const next = `?${q.toString()}`;
      if (next !== location.search) history.replaceState(null, '', next + location.hash);
    };
    // URL inválida: o estado volta ao padrão e a URL é reescrita (§8)
    const read = () => { useStore.getState().set(parseNav(location.search)); useStore.setState({ debug: parseDebug(location.search) }); write(); };
    read();
    addEventListener('popstate', read);
    const unsub = useStore.subscribe(write);
    return () => { removeEventListener('popstate', read); unsub(); };
  }, []);
}
