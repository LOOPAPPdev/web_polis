import type { NavState } from '../state/store';
import type { PhaseId } from '../data/types';

export type CardVisual = 'default' | 'selected' | 'dimmed';
/** §7.1: durante a seleção só o que está sendo narrado tem cor. Visão geral (stage 0): tudo colorido. */
export function phaseVisual(n: PhaseId, nav: Pick<NavState, 'stage'>): CardVisual {
  if (nav.stage === 0) return 'default';
  return nav.stage === n ? 'selected' : 'dimmed';
}
/** Conector em destaque: o que chega à fase ativa (na Fase 04, o trecho 03→04). */
export function connectorVisual(to: PhaseId, nav: Pick<NavState, 'stage'>): 'default' | 'active' | 'dimmed' {
  if (nav.stage === 0) return 'default';
  return nav.stage === to ? 'active' : 'dimmed';
}
