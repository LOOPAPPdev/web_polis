import { motion, useReducedMotion } from 'motion/react';
import { Check, TriangleAlert } from 'lucide-react';
import type { Stage } from '../../data/types';
import type { Rect } from '../../lib/geometry';
import { StageIcon } from '../shared/Icon';
import { focusVariants, focusVariantsReduced, hoverLift } from '../../motion/variants';
import s from './OrbitalStageCard.module.css';

export type CardState = 'default' | 'processing' | 'completed' | 'error';
export interface OrbitalStageCardProps {
  stage: Stage; rect: Rect;
  visual: 'default' | 'selected' | 'dimmed';
  state: CardState;
  onSelect(): void;
  onRetry?(): void;
  /** sm: card 240×100 do Caderno (descrição numa linha) */
  size?: 'md' | 'sm';
}

/** Card de fase em órbita: número, ícone, nome, descrição e status. É um <button>. */
export function OrbitalStageCard({ stage, rect, visual, state, onSelect, onRetry, size = 'md' }: OrbitalStageCardProps) {
  const reduced = useReducedMotion();
  const num = String(stage.n).padStart(2, '0');
  return (
    <motion.button type="button" className={s.card} data-visual={visual} data-state={state} data-size={size} data-focus-id={`card-${stage.n}`}
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
      variants={reduced ? focusVariantsReduced : focusVariants} initial={false} animate={visual}
      whileHover={reduced ? { opacity: 1, filter: 'grayscale(0)' } : hoverLift} whileFocus={{ opacity: 1, filter: 'grayscale(0)' }}
      onClick={onSelect} aria-current={visual === 'selected' ? 'step' : undefined} aria-busy={state === 'processing' || undefined}
      aria-label={`Fase ${num}, ${stage.name}: ${stage.description}`} title={`${stage.name}: ${stage.description}`}>
      <span className={s.top}>
        <span className={s.num + ' tnum'}>{num}</span>
        <StageIcon name={stage.icon} size={20} strokeWidth={1.75} className={s.icon} />
        {state === 'completed' && <Check size={18} strokeWidth={2.25} className={s.done} aria-label="concluída" />}
        {state === 'error' && <TriangleAlert size={18} className={s.err} aria-label="erro" />}
      </span>
      <span className={s.name}>{stage.name}</span>
      {state === 'error'
        ? <span className={s.desc}>Falha ao carregar. <span role="link" tabIndex={0} className={s.retry} onClick={e => { e.stopPropagation(); onRetry?.(); }}>Tentar novamente</span></span>
        : <span className={s.desc}>{stage.description}</span>}
      {state === 'processing' && <span className={s.arc} aria-hidden />}
    </motion.button>
  );
}
