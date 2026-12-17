import { create } from 'zustand';
import type { Beat, PhaseId, StageId, ViewId, Status } from '../data/types';
import type { Trace } from '../lib/trace';

export interface NavState { view: ViewId; stage: StageId; beat: Beat }
export const DEFAULT_NAV: NavState = { view: 'md', stage: 0, beat: 1 };
const VIEWS: ViewId[] = ['md', 'caderno', 'mobile'];
export type Debug = 'empty' | 'error' | 'loading' | null;

/** URL → estado. Qualquer valor inválido volta para view=md&stage=0&beat=1 (§8). */
export function parseNav(search: string): NavState {
  const q = new URLSearchParams(search);
  const v = q.get('view'), s = q.get('stage'), b = q.get('beat');
  const view = (v ?? 'md') as ViewId, stage = Number(s ?? 0), beat = Number(b ?? 1);
  const ok = VIEWS.includes(view) && Number.isInteger(stage) && stage >= 0 && stage <= 6 && Number.isInteger(beat) && beat >= 1 && beat <= 3
    && (s === null || /^\d$/.test(s)) && (b === null || /^\d$/.test(b));
  return ok ? { view, stage: stage as StageId, beat: beat as Beat } : { ...DEFAULT_NAV };
}
export const navToSearch = (n: NavState) => `?view=${n.view}&stage=${n.stage}&beat=${n.beat}`;
export function parseDebug(search: string): Debug {
  const d = new URLSearchParams(search).get('debug');
  return d === 'empty' || d === 'error' || d === 'loading' ? d : null;
}

/** Próximo momento: 3 momentos por fase; após o 3º, vai à fase seguinte. */
export function nextNav(n: NavState): NavState {
  if (n.stage === 0) return { ...n, stage: 1, beat: 1 };
  if (n.beat < 3) return { ...n, beat: (n.beat + 1) as Beat };
  return n.stage < 6 ? { ...n, stage: (n.stage + 1) as StageId, beat: 1 } : n;
}
export function prevNav(n: NavState): NavState {
  if (n.stage === 0) return n;
  if (n.beat > 1) return { ...n, beat: (n.beat - 1) as Beat };
  return n.stage === 1 ? { ...n, stage: 0, beat: 1 } : { ...n, stage: (n.stage - 1) as StageId, beat: 3 };
}

interface Store extends NavState {
  completed: PhaseId[];          // voltar não apaga fases concluídas
  status: Partial<Record<PhaseId, Status>>;
  debug: Debug;
  /** Trecho de origem em destaque (clique num insight, linha da matriz, nó). */
  trace: Trace | null;
  setTrace(t: Trace | null): void;
  set(n: Partial<NavState>): void;
  goStage(s: StageId): void;     // clique em card, chamada ou passo: momento 1
  next(): void;
  prev(): void;
  overview(): void;
  cycleView(): void;
  /** "Tentar novamente": limpa o erro e mantém fase e momento */
  retry(): void;
  reset(): void;
}

const markDone = (c: PhaseId[], n: NavState): PhaseId[] =>
  n.stage !== 0 && n.beat === 3 && !c.includes(n.stage as PhaseId) ? [...c, n.stage as PhaseId] : c;

export const useStore = create<Store>((set, get) => ({
  ...DEFAULT_NAV,
  completed: [],
  status: {},
  debug: null,
  trace: null,
  setTrace: trace => set({ trace }),
  set: n => set(s => { const nav = { view: n.view ?? s.view, stage: n.stage ?? s.stage, beat: n.beat ?? s.beat }; return { ...nav, completed: markDone(s.completed, nav), trace: nav.stage === s.stage ? s.trace : null }; }),
  goStage: stage => get().set({ stage, beat: 1 }),
  next: () => { const s = get(); get().set(nextNav(s)); },
  prev: () => { const s = get(); get().set(prevNav(s)); },
  overview: () => get().set({ stage: 0, beat: 1 }),
  cycleView: () => { const v = get().view; get().set({ view: VIEWS[(VIEWS.indexOf(v) + 1) % VIEWS.length]! }); },
  retry: () => set({ debug: null }),
  reset: () => set({ ...DEFAULT_NAV, view: get().view, completed: [], status: {}, trace: null }),
}));

export const nav = (s: NavState): NavState => ({ view: s.view, stage: s.stage, beat: s.beat });
