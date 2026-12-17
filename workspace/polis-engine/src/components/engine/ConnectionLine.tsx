import { motion, useReducedMotion } from 'motion/react';
import type { Pt } from '../../lib/geometry';
import { drawLine } from '../../motion/variants';
import s from './ConnectionLine.module.css';

export interface ConnectionLineProps {
  id: string; from: Pt; to: Pt; verb?: string;
  state: 'default' | 'active' | 'dimmed';
  /** lado do rótulo: centro de referência; o verbo fica do lado oposto a ele */
  away?: Pt;
  /** pontos intermediários (cotovelos ortogonais, view Caderno) */
  route?: Pt[];
}

/** Ponto na origem, traço pontilhado, seta no destino e verbo minúsculo. Desenha por pathLength. */
export function ConnectionLine({ id, from, to, verb, state, away, route = [] }: ConnectionLineProps) {
  const reduced = useReducedMotion();
  const pts = [from, ...route, to];
  const prev = pts[pts.length - 2]!;
  const dx = to.x - prev.x, dy = to.y - prev.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const A = 8, base = { x: to.x - ux * A, y: to.y - uy * A };
  const head = `M${to.x} ${to.y} L${base.x - uy * A * .55} ${base.y + ux * A * .55} L${base.x + uy * A * .55} ${base.y - ux * A * .55} Z`;
  const d = [...pts.slice(0, -1), base].map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');
  // rótulo no meio do trecho mais longo
  let a = pts[0]!, b = pts[1]!;
  for (let i = 0; i < pts.length - 1; i++) if (Math.hypot(pts[i + 1]!.x - pts[i]!.x, pts[i + 1]!.y - pts[i]!.y) > Math.hypot(b.x - a.x, b.y - a.y)) { a = pts[i]!; b = pts[i + 1]!; }
  const sl = Math.hypot(b.x - a.x, b.y - a.y) || 1, sx = (b.x - a.x) / sl, sy = (b.y - a.y) / sl;
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  let nx = -sy, ny = sx;
  if (away && (mid.x - away.x) * nx + (mid.y - away.y) * ny < 0) { nx = -nx; ny = -ny; }
  const lab = { x: mid.x + nx * 16, y: mid.y + ny * 16 };
  const anchor = Math.abs(nx) < .35 ? 'middle' : nx > 0 ? 'start' : 'end';
  return (
    <g className={s.root} data-state={state} data-conn={id}>
      <circle cx={from.x} cy={from.y} r={3.5} className={s.dot} />
      {/* pathLength anima a máscara; o traço visível continua pontilhado */}
      <mask id={`m-${id}`} maskUnits="userSpaceOnUse">
        <motion.path d={d} stroke="#fff" strokeWidth={8} fill="none" variants={drawLine} initial={reduced ? false : 'hidden'} animate="shown" />
      </mask>
      <path d={d} className={s.line} mask={`url(#m-${id})`} />
      <path d={head} className={s.head} />
      {verb && <text x={lab.x} y={lab.y} className={s.verb} textAnchor={anchor} dominantBaseline="middle">{verb}</text>}
    </g>
  );
}
