// DS-04 · Variants centralizados. Componentes escolhem o estado; durações e curvas vêm de tokens.ts.
import type { Transition, Variants } from 'motion/react';
import { dur, ease, focus, timeline } from './tokens';

const t = (d: number, e: readonly number[], delay = 0): Transition => ({ duration: d, ease: e as [number, number, number, number], delay });

export const focusVariants: Variants = {
  default: { scale: 1, opacity: 1, filter: 'grayscale(0)', transition: t(dur.component, ease.standard, timeline.dim) },
  selected: { scale: focus.activeScale, opacity: 1, filter: 'grayscale(0)', transition: t(dur.feedback, ease.easeOut, timeline.feedback) },
  dimmed: { scale: focus.dimScale, opacity: focus.dimOpacity, filter: `grayscale(${1 - focus.dimSaturate})`, transition: t(dur.component, ease.standard, timeline.dim) },
};
/** prefers-reduced-motion: sem escala; só cor e opacidade, fade ≤120 ms. */
export const focusVariantsReduced: Variants = {
  default: { opacity: 1, filter: 'grayscale(0)', transition: t(dur.reduced, ease.standard) },
  selected: { opacity: 1, filter: 'grayscale(0)', transition: t(dur.reduced, ease.standard) },
  dimmed: { opacity: focus.dimOpacity, filter: 'grayscale(1)', transition: t(dur.reduced, ease.standard) },
};
export const hoverLift = { y: -2, scale: 1, opacity: 1, filter: 'grayscale(0)' };
export const drawLine: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  shown: { pathLength: 1, opacity: 1, transition: t(dur.component + 0.02, ease.standard, timeline.pulse) },
};
export const corePulse = { scale: [1, 1.06, 1], transition: t(dur.component + 0.02, ease.standard, timeline.pulse) };
