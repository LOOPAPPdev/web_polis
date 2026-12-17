import { useStore } from '../state/store';
import type { ViewId } from '../data/types';
import { DEMO_SEAL } from '../data/stages';
import s from './AppShell.module.css';

const VIEWS: { id: ViewId; label: string }[] = [{ id: 'md', label: 'Documento' }, { id: 'caderno', label: 'Caderno' }, { id: 'mobile', label: 'Smartphone' }];

export function TopBar() {
  const view = useStore(st => st.view), set = useStore(st => st.set);
  return (
    <header className={s.top}>
      <div className={s.brand}><b>POLIS</b><span>Agent Engine</span></div>
      <div className={s.pills} role="radiogroup" aria-label="Visualização">
        {VIEWS.map(v => (
          <button key={v.id} type="button" role="radio" aria-checked={view === v.id} className={s.pill} data-on={view === v.id || undefined}
            onClick={() => set({ view: v.id })}>{v.label}</button>
        ))}
      </div>
      <span className={s.seal}>{DEMO_SEAL}</span>
    </header>
  );
}
