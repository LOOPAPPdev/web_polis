import { Lightbulb, Wrench, CircleHelp, ChartLine } from 'lucide-react';
import type { Insight } from '../../data/insights';
import s from './Workspace.module.css';

const ICON = { hipotese: CircleHelp, intervencao: Wrench, resultado: ChartLine } as const;
const LABEL = { hipotese: 'Hipótese', intervencao: 'Intervenção', resultado: 'Resultado', ator: 'Ator', variavel: 'Variável', evidencia: 'Evidência' } as const;

/** Tipo, frase e origem. A origem aponta ao trecho do documento. */
export function InsightCard({ insight }: { insight: Insight }) {
  const I = (ICON as Record<string, typeof Lightbulb>)[insight.kind] ?? Lightbulb;
  return (
    <article className={s.insight} data-kind={insight.kind} data-insight={insight.id}>
      <span className={s.ik}><I size={16} aria-hidden />{LABEL[insight.kind]}</span>
      <p>{insight.text}</p>
      <span className={s.origin}>origem: {insight.origin}</span>
    </article>
  );
}
