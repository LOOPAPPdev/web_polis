import { STOCKS, FLOWS, LEVERS } from '../../data/model';
import s from './StockFlow.module.css';

/** Fase 03: estoques (caixas), fluxos (válvulas), atraso e alavancas. Rótulos vêm de model.ts. */
export function StockFlow() {
  const [st1, st2] = STOCKS, [f1, f2, f3, f4] = FLOWS;
  return (
    <svg className={s.svg} viewBox="0 0 1000 250" role="img" aria-label="Estoques e fluxos">
      <defs><marker id="sf-a" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M0 0L10 5L0 10Z" fill="var(--sem-causal)" /></marker></defs>
      <Flow x1={0} x2={226} y={60} label={f1} />
      <rect x={230} y={22} width={220} height={76} rx={8} className={s.stock} /><text x={340} y={61} className={s.stockTxt}>{st1}</text>
      <Flow x1={450} x2={680} y={60} label={f2} />
      <Flow x1={0} x2={226} y={190} label={f3} />
      <rect x={230} y={152} width={220} height={76} rx={8} className={s.stock} /><text x={340} y={191} className={s.stockTxt}>{st2}</text>
      <Flow x1={450} x2={680} y={190} label={f4} />
      <path d="M340 100 L340 148" className={s.info} markerEnd="url(#sf-a)" />
      <text x={352} y={128} className={s.delay}>∥ atraso</text>
      <g className={s.levers}>
        <text x={760} y={44} className={s.lh}>alavancas</text>
        {LEVERS.map((l, i) => <text key={l} x={760} y={80 + i * 30}>◆ {l}</text>)}
      </g>
    </svg>
  );
}
function Flow({ x1, x2, y, label }: { x1: number; x2: number; y: number; label: string }) {
  const m = (x1 + x2) / 2;
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} className={s.pipe} markerEnd="url(#sf-a)" />
      <path d={`M${m - 11} ${y - 13} L${m + 11} ${y + 13} L${m + 11} ${y - 13} L${m - 11} ${y + 13} Z`} className={s.valve} />
      <text x={m} y={y - 22} className={s.flowTxt}>{label}</text>
    </g>
  );
}
