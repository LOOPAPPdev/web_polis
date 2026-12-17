import { motion, useReducedMotion } from 'motion/react';
import type { Pt } from '../../lib/geometry';
import { drawLine } from '../../motion/variants';
import s from './ConnectionLine.module.css';

export interface ConnectionLineProps {
  id: string; from: Pt; to: Pt; verb?: string;
  state: 'default' | 'active' | 'dimmed';
  /** lado do rótulo: centro de referência; o verbo fica do lado oposto a ele */
  away?: Pt;
}

/** Ponto na origem, traço pontilhado, seta no destino e verbo minúsculo. Desenha por pathLength. */
export function ConnectionLine({ id, from, to, verb, state, away }: ConnectionLineProps) {
  const reduced = useReducedMotion();
  const dx = to.x - from.x, dy = to.y - from.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const A = 8, tip = to, base = { x: to.x - ux * A, y: to.y - uy * A };
  const head = `M${tip.x} ${tip.y} L${base.x - uy * A * .55} ${base.y + ux * A * .55} L${base.x + uy * A * .55} ${base.y - ux * A * .55} Z`;
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  let nx = -uy, ny = ux;
  if (away && (mid.x - away.x) * nx + (mid.y - away.y) * ny < 0) { nx = -nx; ny = -ny; }
  const lab = { x: mid.x + nx * 16, y: mid.y + ny * 16 };
  const anchor = Math.abs(nx) < .35 ? 'middle' : nx > 0 ? 'start' : 'end';
  return (
    <g className={s.root} data-state={state} data-conn={id}>
      <circle cx={from.x} cy={from.y} r={3.5} className={s.dot} />
      {/* pathLength anima a máscara; o traço visível continua pontilhado */}
      <mask id={`m-${id}`} maskUnits="userSpaceOnUse">
        <motion.path d={`M${from.x} ${from.y} L${base.x} ${base.y}`} stroke="#fff" strokeWidth={8} fill="none"
          variants={drawLine} initial={reduced ? false : 'hidden'} animate="shown" />
      </mask>
      <path d={`M${from.x} ${from.y} L${base.x} ${base.y}`} className={s.line} mask={`url(#m-${id})`} />
      <path d={head} className={s.head} />
      {verb && <text x={lab.x} y={lab.y} className={s.verb} textAnchor={anchor} dominantBaseline="middle">{verb}</text>}
    </g>
  );
}
