import { User, Circle, BookOpen, CircleHelp, Wrench } from 'lucide-react';
import type { Kind } from '../../data/types';
import s from './EntityMark.module.css';

const ICON = { ator: User, variavel: Circle, evidencia: BookOpen, hipotese: CircleHelp, intervencao: Wrench } as const;
export const KIND_LABEL: Record<Kind, string> = { ator: 'Ator', variavel: 'Variável', evidencia: 'Evidência', hipotese: 'Hipótese', intervencao: 'Intervenção' };

/** Marcação semântica: cor + ícone + forma (§3.3). `marked=false` mostra o texto limpo (documento original). */
export function EntityMark({ id, kind, text, marked = true, active }: { id: string; kind: Kind; text: string; marked?: boolean; active?: boolean }) {
  if (!marked) return <span data-entity={id}>{text}</span>;
  const I = ICON[kind];
  return (
    <span className={s.mark} data-kind={kind} data-entity={id} data-active={active || undefined} title={`${KIND_LABEL[kind]}: ${text}`}>
      <I size={13} strokeWidth={2.25} aria-hidden className={s.ic} />{text}
      <span className="sr-only"> ({KIND_LABEL[kind]})</span>
    </span>
  );
}
