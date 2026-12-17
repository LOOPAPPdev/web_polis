// Dinâmica ilustrativa (§4.5). Sempre rotulada "índice ilustrativo"; não é medição.
export type ScenarioId = 'A' | 'B' | 'C';
export interface Scenario { id: ScenarioId; label: string; c0: number; c1: number; esc0: number; esc1: number; from: number }

export const SCENARIOS: readonly Scenario[] = [
  { id: 'A', label: 'Atual', c0: 0.1, c1: 0.1, esc0: 80, esc1: 80, from: 3 },
  { id: 'B', label: 'Limpeza', c0: 0.1, c1: 0.25, esc0: 80, esc1: 80, from: 3 },
  { id: 'C', label: 'Limpeza + solo', c0: 0.1, c1: 0.25, esc0: 80, esc1: 65, from: 3 },
];

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export interface Point { t: number; residuos: number; capacidade: number; alagamento: number }

/** R(t+1) = R(t) + 12 − c·R(t), R(0)=100, t=0..12. Os parâmetros novos valem a partir de t = from. */
export function simulate(s: Scenario, T = 12): Point[] {
  const out: Point[] = [];
  let R = 100;
  for (let t = 0; t <= T; t++) {
    const esc = t >= s.from ? s.esc1 : s.esc0;
    const capacidade = 100 * (1 - R / 200);
    out.push({ t, residuos: R, capacidade, alagamento: clamp(esc - capacidade + 20, 0, 100) });
    const c = t >= s.from ? s.c1 : s.c0;
    R = R + 12 - c * R;
  }
  return out;
}

export const finalIndex = (s: Scenario) => simulate(s).at(-1)!.alagamento;
