import { useState } from 'react';
import { SCENARIOS, simulate, type ScenarioId } from '../../lib/simulation';
import s from './SimulationPanel.module.css';

const W = 640, H = 300, P = { l: 48, r: 150, t: 16, b: 36 };
const COLOR: Record<ScenarioId, string> = { A: 'var(--eng-text-2)', B: 'var(--eng-accent)', C: 'var(--sem-resultado)' };

/** Abas A/B/C e gráfico de linhas (índice de alagamento). Linhas rotuladas no próprio gráfico. Valores: índice ilustrativo. */
export function SimulationPanel({ compact = false, cam = false }: { compact?: boolean; cam?: boolean }) {
  const [tab, setTab] = useState<ScenarioId>('B');
  const x = (t: number) => P.l + (t / 12) * (W - P.l - P.r), y = (v: number) => P.t + (1 - v / 100) * (H - P.t - P.b);
  return (
    <section className={s.root} data-compact={compact || undefined} aria-label="Simulação de cenários">
      <header className={s.head}>
        <div role="tablist" className={s.tabs}>
          {SCENARIOS.map(sc => (
            <button key={sc.id} role="tab" type="button" aria-selected={tab === sc.id} className={s.tab} onClick={() => setTab(sc.id)}>
              {sc.id} · {sc.label}
            </button>
          ))}
        </div>
        <span className={s.note}>índice ilustrativo · não é medição</span>
      </header>
      <svg data-cam={cam || undefined} viewBox={`0 0 ${W} ${H}`} className={s.svg} role="img" aria-label="Índice de alagamento por cenário, t = 0 a 12">
        {[0, 25, 50, 75, 100].map(v => <g key={v}><line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} className={s.grid} /><text x={P.l - 8} y={y(v) + 4} className={s.ax}>{v}</text></g>)}
        {[0, 3, 6, 9, 12].map(t => <text key={t} x={x(t)} y={H - 12} className={s.axX}>t{t}</text>)}
        <line x1={x(3)} x2={x(3)} y1={P.t} y2={H - P.b} className={s.mark} /><text x={x(3) + 6} y={P.t + 12} className={s.markTxt}>intervenção</text>
        {SCENARIOS.map(sc => {
          const pts = simulate(sc), last = pts.at(-1)!;
          return (
            <g key={sc.id} data-scn={sc.id} data-on={tab === sc.id || undefined} className={s.series}>
              <path d={pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.t)} ${y(p.alagamento)}`).join(' ')} stroke={COLOR[sc.id]} />
              <text x={x(12) + 10} y={y(last.alagamento) + 5} fill={COLOR[sc.id]} className={s.lbl + ' tnum'}>{sc.id} · {Math.round(last.alagamento)}</text>
            </g>
          );
        })}
      </svg>
      <p className={s.ctrl}><span>Limpeza</span><input type="range" min={0} max={2} value={SCENARIOS.findIndex(c => c.id === tab)} aria-label="Intensidade de limpeza (cenário)" onChange={e => setTab(SCENARIOS[Number(e.target.value)]!.id)} /></p>
    </section>
  );
}
