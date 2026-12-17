import { motion, useReducedMotion } from 'motion/react';
import { STOCKS, FLOWS, LEVERS, STOCK_VARS } from '../../data/model';
import { nodeIn, linkIn, labelIn } from '../../motion/variants';
import s from './StockFlow.module.css';

/** Fase 03: nós selecionados viram estoques, os fluxos se desenham, o atraso aparece por último (§7.5). */
/** `flowing`: partículas nos fluxos, só no momento ativo (§6). */
export function StockFlow({ flowing = false }: { flowing?: boolean }) {
  const reduced = useReducedMotion(), init = reduced ? false : 'hidden';
  const [st1, st2] = STOCKS, [f1, f2, f3, f4] = FLOWS;
  const stock = (y: number, label: typeof STOCKS[number], i: number) => (
    <motion.g key={label} data-entity={STOCK_VARS[label]} style={{ transformBox: 'fill-box', originX: 0.5, originY: 0.5 }} variants={nodeIn} custom={i} initial={init} animate="shown">
      <rect x={230} y={y} width={220} height={76} rx={8} className={s.stock} /><text x={340} y={y + 39} className={s.stockTxt}>{label}</text>
    </motion.g>
  );
  const flow = (x1: number, x2: number, y: number, label: string, i: number) => {
    const m = (x1 + x2) / 2;
    return (
      <g key={label}>
        <motion.path d={`M${x1} ${y} L${x2} ${y}`} className={s.pipe} markerEnd="url(#sf-a)" variants={linkIn} custom={i} initial={init} animate="shown" />
        {flowing && !reduced && [0, 1, 2].map(p => (
          <motion.circle key={p} cx={x1} cy={y} r={4} className={s.particle} initial={{ x: 0, opacity: 0 }}
            animate={{ x: [0, x2 - x1 - 12], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.6, repeat: Infinity, delay: p * 0.53, ease: 'linear' }} />
        ))}
        <motion.g variants={labelIn} custom={i} initial={init} animate="shown">
          <path d={`M${m - 11} ${y - 13} L${m + 11} ${y + 13} L${m + 11} ${y - 13} L${m - 11} ${y + 13} Z`} className={s.valve} />
          <text x={m} y={y - 22} className={s.flowTxt}>{label}</text>
        </motion.g>
      </g>
    );
  };
  return (
    <svg className={s.svg} viewBox="0 0 1000 250" role="img" aria-label="Estoques e fluxos">
      <defs><marker id="sf-a" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M0 0L10 5L0 10Z" fill="var(--sem-causal)" /></marker></defs>
      {stock(22, st1, 0)}{stock(152, st2, 1)}
      {flow(0, 226, 60, f1, 0)}{flow(450, 680, 60, f2, 1)}
      {flow(0, 226, 190, f3, 2)}{flow(450, 680, 190, f4, 3)}
      <motion.g variants={labelIn} custom={8} initial={init} animate="shown">
        <path d="M340 100 L340 148" className={s.info} markerEnd="url(#sf-a)" />
        <text x={352} y={128} className={s.delay}>∥ atraso</text>
      </motion.g>
      <motion.g className={s.levers} variants={labelIn} custom={10} initial={init} animate="shown">
        <text x={760} y={44} className={s.lh}>alavancas</text>
        {LEVERS.map((l, i) => <text key={l} x={760} y={80 + i * 30}>◆ {l}</text>)}
      </motion.g>
    </svg>
  );
}
