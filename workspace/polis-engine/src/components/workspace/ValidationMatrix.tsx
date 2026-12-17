import { CLAIMS } from '../../data/insights';
import { AGENTS } from '../../data/stages';
import s from './Workspace.module.css';

/** Fase 04: cinco agentes e as afirmações do modelo. Todo slot começa "não verificada". */
export function ValidationMatrix() {
  return (
    <section className={s.matrix} aria-label="Matriz de validação" data-focus-id="matrix">
      <ol className={s.agents}>{AGENTS.map((a, i) => <li key={a}><b className="tnum">{i + 1}</b>{a}</li>)}</ol>
      <table className={s.table}>
        <thead><tr><th>Afirmação do modelo</th><th>Evidência</th><th>Status</th></tr></thead>
        <tbody>{CLAIMS.map(c => (
          <tr key={c.id} data-claim={c.id}><td>{c.text}</td><td className={s.slot}>{c.evidence}</td><td><span className={s.status} data-s={c.status}>{c.status}</span></td></tr>
        ))}</tbody>
      </table>
    </section>
  );
}
