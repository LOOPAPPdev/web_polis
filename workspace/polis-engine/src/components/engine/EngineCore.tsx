import { motion, useReducedMotion } from 'motion/react';
import { pentagon, pathOf, spokes, type Pt } from '../../lib/geometry';
import { focusVariants, focusVariantsReduced } from '../../motion/variants';
import { AGENTS } from '../../data/stages';
import s from './EngineCore.module.css';

export interface EngineCoreProps {
  c: Pt; r: number; core: number; ring: number;
  spokes: 4 | 5;
  visual: 'default' | 'selected' | 'dimmed';
  /** Fase 04: setores acesos (0 = nenhum, 5 = todos). */
  agentStep?: number;
  onSelect?: () => void;
}

/** Núcleo = Fase 04, POLIS Agent Engine. Polígono, raios, anel e círculo, com rótulo. */
export function EngineCore({ c, r, core, ring, spokes: n, visual, agentStep = 0, onSelect }: EngineCoreProps) {
  const reduced = useReducedMotion();
  const poly = pentagon(c, r);
  const lines = spokes(c, r, core + ring, n);
  const active = visual === 'selected';
  return (
    <g className={s.root} data-focus-id="engine" data-visual={visual}>
      <path d={pathOf(poly)} className={s.poly} />
      {/* setores dos agentes (Fase 04): triângulo centro-vértice-vértice */}
      {poly.map((v, k) => {
        const w = poly[(k + 1) % 5]!;
        const on = k < agentStep;
        // Fase 04: setores acendem em ordem (um por agente), depois da transformação começar
        return <path key={k} d={pathOf([c, v, w])} className={s.sector} data-on={on || undefined} aria-label={AGENTS[k]}
          style={{ transitionDelay: on ? `${0.3 + k * 0.12}s` : '0s' }} />;
      })}
      {lines.map(([a, b], k) => <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={s.spoke} />)}
      <motion.g style={{ originX: `${c.x}px`, originY: `${c.y}px`, transformBox: 'view-box' }}
        variants={reduced ? focusVariantsReduced : focusVariants} initial={false} animate={visual}>
        <circle cx={c.x} cy={c.y} r={core + ring} className={s.ring} />
        <circle cx={c.x} cy={c.y} r={core} className={s.core} data-active={active || undefined} />
        <text x={c.x} y={c.y - 10} className={s.num} data-active={active || undefined}>04</text>
        <text x={c.x} y={c.y + 8} className={s.label} data-active={active || undefined}>Agent</text>
        <text x={c.x} y={c.y + 26} className={s.label} data-active={active || undefined}>Engine</text>
      </motion.g>
      {onSelect && (
        <foreignObject x={c.x - core} y={c.y - core} width={core * 2} height={core * 2}>
          <button type="button" className={s.hit} onClick={onSelect} aria-label="Fase 04, POLIS Agent Engine" aria-current={active ? 'step' : undefined} />
        </foreignObject>
      )}
    </g>
  );
}
