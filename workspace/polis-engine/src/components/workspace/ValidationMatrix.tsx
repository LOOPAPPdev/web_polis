import { motion, useReducedMotion } from 'motion/react';
import { CLAIMS } from '../../data/insights';
import { AGENTS } from '../../data/stages';
import { VARIABLES } from '../../data/model';
import { useStore } from '../../state/store';
import { cardIn } from '../../motion/variants';
import s from './Workspace.module.css';

const label = (id: string) => VARIABLES.find(v => v.id === id)?.label ?? id;

/** Fase 04: cinco agentes; cada afirmação liga um slot de evidência às variáveis do documento. Status inicial: não verificada. */
export function ValidationMatrix() {
  const reduced = useReducedMotion(), init = reduced ? false : 'hidden';
  const { trace, setTrace } = useStore();
  return (
    <section className={s.matrix} aria-label="Matriz de validação" data-focus-id="matrix">
      <ol className={s.agents}>{AGENTS.map((a, i) => (
        <motion.li key={a} variants={cardIn} custom={i} initial={init} animate="shown"><b className="tnum">{i + 1}</b>{a}</motion.li>
      ))}</ol>
      <table className={s.table} data-cam>
        <thead><tr><th>Afirmação do modelo</th><th>Variáveis da pauta</th><th>Evidência</th><th>Status</th></tr></thead>
        <tbody>{CLAIMS.map((c, i) => {
          const on = !!trace?.entities && c.vars.every(v => trace.entities!.includes(v));
          return (
            <motion.tr key={c.id} data-claim={c.id} data-entities={c.vars.join(' ')} data-on={on || undefined} variants={cardIn} custom={AGENTS.length + i} initial={init} animate="shown"
              tabIndex={0} onClick={() => setTrace(on ? null : { entities: c.vars })} onKeyDown={e => { if (e.key === 'Enter') setTrace(on ? null : { entities: c.vars }); }}>
              <td>{c.text}</td>
              <td><span className={s.vars}>{c.vars.map(v => <span key={v} data-entity={v}>{label(v)}</span>)}</span></td>
              <td className={s.slot}>{c.evidence}</td>
              <td><span className={s.status} data-s={c.status}>{c.status}</span></td>
            </motion.tr>
          );
        })}</tbody>
      </table>
      <p className={s.hint}>Clique numa linha para ver o trecho de origem na miniatura.</p>
    </section>
  );
}
