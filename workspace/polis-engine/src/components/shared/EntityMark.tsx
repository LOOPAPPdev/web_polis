import { motion, useReducedMotion } from 'motion/react';
import { User, Circle, BookOpen, CircleHelp, Wrench } from 'lucide-react';
import type { Kind } from '../../data/types';
import { markIn } from '../../motion/variants';
import s from './EntityMark.module.css';

const ICON = { ator: User, variavel: Circle, evidencia: BookOpen, hipotese: CircleHelp, intervencao: Wrench } as const;
export const KIND_LABEL: Record<Kind, string> = { ator: 'Ator', variavel: 'Variável', evidencia: 'Evidência', hipotese: 'Hipótese', intervencao: 'Intervenção' };

/** Marcação semântica: cor + ícone + forma (§3.3). `marked=false` mostra o texto limpo (documento original).
 *  `order` define a sequência de entrada (Fase 01: 60 ms entre marcações). */
export function EntityMark({ id, kind, text, marked = true, active, order = 0, animate = true }:
  { id: string; kind: Kind; text: string; marked?: boolean; active?: boolean; order?: number; animate?: boolean }) {
  const reduced = useReducedMotion();
  if (!marked) return <span data-entity={id}>{text}</span>;
  const I = ICON[kind];
  return (
    <motion.span className={s.mark} data-kind={kind} data-entity={id} data-active={active || undefined} title={`${KIND_LABEL[kind]}: ${text}`}
      variants={markIn} custom={order} initial={animate && !reduced ? 'hidden' : false} animate="shown">
      <I size={13} strokeWidth={2.25} aria-hidden className={s.ic} />{text}
      <span className="sr-only"> ({KIND_LABEL[kind]})</span>
    </motion.span>
  );
}
