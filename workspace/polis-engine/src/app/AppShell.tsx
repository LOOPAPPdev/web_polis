import { useStore } from '../state/store';
import { STAGES } from '../data/stages';
import { ViewportStage } from './ViewportStage';
import { TopBar } from './TopBar';
import { StageNav } from './StageNav';
import { useUrlSync } from './useUrlSync';
import { useKeyboard } from './keyboard';
import { ViewMD } from '../views/ViewMD/ViewMD';
import { ViewPending } from '../views/ViewPending';
import s from './AppShell.module.css';

export function AppShell() {
  useUrlSync(); useKeyboard();
  const { view, stage, beat } = useStore();
  const st = STAGES.find(x => x.n === stage);
  const live = stage === 0 ? 'Visão geral, seis fases' : `Fase ${stage} de 6, ${st?.name}, momento ${beat} de 3`;
  return (
    <ViewportStage>
      <TopBar />
      <div className={s.body} data-view={view}>
        {view === 'md' ? <ViewMD /> : <ViewPending view={view} />}
      </div>
      <StageNav />
      <p className="sr-only" aria-live="polite">{live}</p>
    </ViewportStage>
  );
}
