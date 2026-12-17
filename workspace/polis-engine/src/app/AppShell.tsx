import { useStore } from '../state/store';
import { STAGES } from '../data/stages';
import { ViewportStage } from './ViewportStage';
import { TopBar } from './TopBar';
import { StageNav } from './StageNav';
import { useUrlSync } from './useUrlSync';
import { useKeyboard } from './keyboard';
import { ViewMD } from '../views/ViewMD/ViewMD';
import { ViewCaderno } from '../views/ViewCaderno/ViewCaderno';
import { ViewSmartphone } from '../views/ViewSmartphone/ViewSmartphone';
import { useLayout } from './LayoutContext';
import s from './AppShell.module.css';

/** <768 px: Documento e Caderno ficam reduzidos; a vista Smartphone é a leitura recomendada (D37). */
function NarrowHint() {
  const { mode } = useLayout();
  const { view, set } = useStore();
  if (mode !== 'column' || view === 'mobile') return null;
  return (
    <p className={s.hint} role="note">
      Tela estreita: a vista Smartphone é mais legível.
      <button type="button" className={s.navBtn} onClick={() => set({ view: 'mobile' })}>Abrir Smartphone</button>
    </p>
  );
}

export function AppShell() {
  useUrlSync(); useKeyboard();
  const { view, stage, beat } = useStore();
  const st = STAGES.find(x => x.n === stage);
  const live = stage === 0 ? 'Visão geral, seis fases' : `Fase ${stage} de 6, ${st?.name}, momento ${beat} de 3`;
  return (
    <ViewportStage>
      <TopBar />
      <NarrowHint />
      <div className={s.body} data-view={view}>
        {view === 'md' ? <ViewMD /> : view === 'caderno' ? <ViewCaderno /> : <ViewSmartphone />}
      </div>
      <StageNav />
      <p className="sr-only" aria-live="polite">{live}</p>
    </ViewportStage>
  );
}
