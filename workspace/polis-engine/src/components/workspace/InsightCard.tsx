import { motion, useReducedMotion } from 'motion/react';
import { Lightbulb, Wrench, CircleHelp, ChartLine } from 'lucide-react';
import type { Insight } from '../../data/insights';
import { useStore } from '../../state/store';
import { cardIn } from '../../motion/variants';
import s from './Workspace.module.css';

const ICON = { hipotese: CircleHelp, intervencao: Wrench, resultado: ChartLine } as const;
const LABEL = { hipotese: 'Hipótese', intervencao: 'Intervenção', resultado: 'Resultado', ator: 'Ator', variavel: 'Variável', evidencia: 'Evidência' } as const;

/** Tipo, frase e origem. Clicar na origem destaca o parágrafo e as variáveis na miniatura do documento. */
export function InsightCard({ insight, order = 0 }: { insight: Insight; order?: number }) {
  const reduced = useReducedMotion();
  const { trace, setTrace } = useStore();
  const on = trace?.par === insight.par && trace.entities === insight.vars;
  const I = (ICON as Record<string, typeof Lightbulb>)[insight.kind] ?? Lightbulb;
  return (
    <motion.article className={s.insight} data-kind={insight.kind} data-insight={insight.id} data-entities={insight.vars.join(' ')} data-on={on || undefined}
      variants={cardIn} custom={order} initial={reduced ? false : 'hidden'} animate="shown">
      <span className={s.ik}><I size={16} aria-hidden />{LABEL[insight.kind]}</span>
      <p>{insight.text}</p>
      <button type="button" className={s.origin} aria-pressed={on} onClick={() => setTrace(on ? null : { par: insight.par, entities: insight.vars })}>
        origem: {insight.origin}
      </button>
    </motion.article>
  );
}
