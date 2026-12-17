import { useStore } from '../state/store';
import { STAGES } from '../data/stages';
import type { StageId } from '../data/types';
import s from './AppShell.module.css';

/** Navegação inferior (80px): ← Anterior, seis passos, Próximo → e momento (●○○). */
export function StageNav() {
  const { stage, beat, completed, next, prev, goStage } = useStore();
  const last = stage === 6 && beat === 3;
  return (
    <nav className={s.nav} aria-label="Fases da demonstração">
      <button type="button" className={s.navBtn} onClick={prev} disabled={stage === 0}>← Anterior</button>
      <ol className={s.steps}>
        {STAGES.map(st => {
          const on = stage === st.n, done = completed.includes(st.n);
          return (
            <li key={st.n}>
              <button type="button" className={s.step} data-on={on || undefined} data-done={done || undefined} aria-current={on ? 'step' : undefined}
                onClick={() => goStage(st.n as StageId)}>
                <span className="tnum">{String(st.n).padStart(2, '0')}</span> <span className={s.stepName}>{st.name}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <span className={s.beat}>
        {stage === 0 ? <span className={s.beatTxt}>visão geral</span> : <>
          {[1, 2, 3].map(b => <i key={b} aria-hidden data-on={b <= beat || undefined} />)}
          <span className={s.beatTxt}><span className="sr-only">Momento {beat} de 3</span><span aria-hidden>momento {beat}/3</span></span></>}
      </span>
      <button type="button" className={s.navBtn} data-primary onClick={next} disabled={last}>Próximo →</button>
    </nav>
  );
}
