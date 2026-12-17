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

// ---------- F4 · transformações do documento (§7.5) ----------
/** Atraso do i-ésimo item de uma sequência, a partir do início da transformação (300 ms). */
export const seq = (i: number, step = 0.06, base: number = timeline.transform) => base + i * step;
/** Marcações surgem em sequência, 60 ms entre elas (Fase 01). */
export const markIn: Variants = {
  hidden: { opacity: 0.35, filter: 'grayscale(1)' },
  shown: (i: number) => ({ opacity: 1, filter: 'grayscale(0)', transition: t(dur.component, ease.emphasized, seq(i)) }),
};
/** Nós e estoques: entram por escala (Fases 02, 03). */
export const nodeIn: Variants = {
  hidden: { opacity: 0, scale: 0.6 },
  shown: (i: number) => ({ opacity: 1, scale: 1, transition: t(dur.component + 0.08, ease.emphasized, seq(i, 0.05)) }),
};
/** Ligações e fluxos: desenham depois dos nós. */
export const linkIn: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  shown: (i: number) => ({ pathLength: 1, opacity: 1, transition: t(dur.component, ease.standard, seq(i, 0.04, timeline.transform + 0.45)) }),
};
/** Rótulos que dependem das ligações (polaridade, atraso). */
export const labelIn: Variants = {
  hidden: { opacity: 0 },
  shown: (i: number) => ({ opacity: 1, transition: t(dur.feedback, ease.standard, seq(i, 0.04, timeline.transform + 0.7)) }),
};
/** Cards do painel e linhas da matriz (Fases 04, 05). */
export const cardIn: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.96 },
  shown: (i: number) => ({ opacity: 1, y: 0, scale: 1, transition: t(dur.component, ease.emphasized, seq(i, 0.08)) }),
};
/** Painel expande (Fase 06). */
export const panelIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  shown: { opacity: 1, scale: 1, transition: t(dur.demo, ease.emphasized, timeline.transform) },
};
/** Folha → miniatura: só transform (x, y, scale), origem no canto superior esquerdo. */
export const sheetMove = t(dur.demo, ease.emphasized, timeline.transform - 0.1);
