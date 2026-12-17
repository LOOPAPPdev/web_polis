import { DOCUMENT } from '../../data/document';
import { INSIGHTS } from '../../data/insights';
import { SCENARIOS, finalIndex } from '../../lib/simulation';
import s from './PlenaryStage.module.css';

/** Fase 06: fundo claro, tipografia display. Problema, evidências (com status), comparação, decisão. */
export function PlenaryStage() {
  return (
    <section className={s.root} aria-label="Modo plenário" data-focus-id="plenary">
      <p className={s.kicker}>modo plenário · {DOCUMENT.id}</p>
      <h2 className={s.display}>{DOCUMENT.subject.toLowerCase()}</h2>
      <div className={s.grid}>
        <div className={s.col}><b>problema</b><p>{INSIGHTS[0]!.text}</p></div>
        <div className={s.col}><b>evidências</b><p>2 fontes indicadas, <span className={s.warn}>não verificadas</span>.</p></div>
        <div className={s.col}><b>cenários</b>
          <ul className={s.bars}>{SCENARIOS.map(sc => { const v = Math.round(finalIndex(sc)); return (
            <li key={sc.id}><span>{sc.id} · {sc.label}</span><i style={{ width: `${v * 2.2}px` }} data-scn={sc.id} /><em className="tnum">{v}</em></li>); })}</ul>
          <small>índice ilustrativo</small>
        </div>
        <div className={s.col}><b>decisão</b><p>Qual alavanca priorizar? Pergunta aberta ao plenário.</p></div>
      </div>
    </section>
  );
}
