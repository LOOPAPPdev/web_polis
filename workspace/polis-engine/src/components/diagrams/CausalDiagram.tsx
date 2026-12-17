import { motion, useReducedMotion } from 'motion/react';
import { VARIABLES, LINKS, LOOPS } from '../../data/model';
import { useStore } from '../../state/store';
import { nodeIn, linkIn, labelIn } from '../../motion/variants';
import { classify } from '../../lib/loops';
import { rectAt, rectEdge, inflateBy, type Pt } from '../../lib/geometry';
import s from './Diagrams.module.css';

const H = 48;
const nodeW = (label: string) => Math.round(label.length * 8.4 + 36);
const byId = (id: string) => VARIABLES.find(v => v.id === id)!;
const nodeRect = (id: string) => { const v = byId(id); return rectAt(v, nodeW(v.label), H); };
/** Posição dos selos (área 1046×880), escolhida fora dos nós e das ligações. */
/** Curvatura extra onde a reta cruzaria outro nó (v6→v5 passaria sobre v4). */
const BEND: Record<string, number> = { 'v6-v5': 130 };
export const LOOP_BADGE: Record<string, Pt> = { B1: { x: 612, y: 604 }, R1: { x: 470, y: 426 } };

/** Fase 02: diagrama causal (CLD). Posições de §4.4; polaridade em cada ligação; atraso ∥; selos R/B. */
/** `focus`: ids narrados no momento 2; os demais nós esmaecem. */
export function CausalDiagram({ focus }: { focus?: readonly string[] | undefined }) {
  const loops = classify(LOOPS, LINKS);
  const reduced = useReducedMotion();
  const setTrace = useStore(s => s.setTrace), trace = useStore(s => s.trace);
  const init = reduced ? false : 'hidden';
  return (
    <div className={s.cld}>
      <svg className={s.svg} viewBox="30 96 990 680" preserveAspectRatio="xMidYMin meet" role="img" aria-label="Diagrama causal com dois ciclos de retorno">
        {/* alvo da câmera no momento 2: região dos ciclos B1 e R1 */}
        <rect data-cam x={190} y={270} width={810} height={500} fill="none" pointerEvents="none" />
        <defs>
          <marker id="cld-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto">
            <path d="M0 0L10 5L0 10Z" fill="var(--sem-causal)" />
          </marker>
        </defs>
        {LINKS.map((l, li) => {
          const a = byId(l.from), b = byId(l.to);
          const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, bend = BEND[`${l.from}-${l.to}`] ?? 28;
          const c = { x: (a.x + b.x) / 2 + nx * bend, y: (a.y + b.y) / 2 + ny * bend };
          const p0 = rectEdge(inflateBy(nodeRect(l.from), 4), c), p1 = rectEdge(inflateBy(nodeRect(l.to), 6), c);
          const m = { x: .25 * p0.x + .5 * c.x + .25 * p1.x, y: .25 * p0.y + .5 * c.y + .25 * p1.y };
          return (
            <g key={l.from + l.to} data-link={`${l.from}-${l.to}`}>
              <motion.path d={`M${p0.x} ${p0.y} Q${c.x} ${c.y} ${p1.x} ${p1.y}`} className={s.link} data-pol={l.polarity} markerEnd="url(#cld-arrow)"
                variants={linkIn} custom={li} initial={init} animate="shown" />
              <motion.g variants={labelIn} custom={li} initial={init} animate="shown">
                <circle cx={m.x + nx * 13} cy={m.y + ny * 13} r={10} className={s.polBg} />
                <text x={m.x + nx * 13} y={m.y + ny * 13 + 1} className={s.pol}>{l.polarity === '+' ? '+' : '−'}</text>
                {l.delay && <text x={m.x - nx * 14} y={m.y - ny * 14 + 1} className={s.delay}>∥<title>atraso</title></text>}
              </motion.g>
            </g>
          );
        })}
        {VARIABLES.map((v, vi) => { const r = nodeRect(v.id); return (
          <g key={v.id} className={s.dimG} data-dim={(focus && !focus.includes(v.id)) || undefined}>
          <motion.g data-entity={v.id} className={s.nodeG} data-active={trace?.entities?.includes(v.id) || undefined}
            style={{ transformBox: 'fill-box', originX: 0.5, originY: 0.5 }} variants={nodeIn} custom={vi} initial={init} animate="shown"
            onMouseEnter={() => setTrace({ entities: [v.id] })} onMouseLeave={() => setTrace(null)}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={H / 2} className={s.node} />
            <text x={v.x} y={v.y + 1} className={s.nodeTxt}>{v.label}</text>
          </motion.g></g>); })}
        {loops.map(lp => { const p = LOOP_BADGE[lp.id]!; return (
          <motion.g key={lp.id} data-loop={lp.id} className={s.loop} data-type={lp.type} variants={labelIn} custom={LINKS.length} initial={init} animate="shown">
            <circle cx={p.x} cy={p.y} r={22} /><text x={p.x} y={p.y + 1}>{lp.id}</text>
          </motion.g>); })}
      </svg>
      <ul className={s.loops} aria-label="Ciclos de retorno">
        {loops.map(lp => <li key={lp.id} data-type={lp.type}><b>{lp.id}</b>{lp.type === 'B' ? 'balanço' : 'reforço'} · {lp.name}</li>)}
        <li className={s.key}><span>+ mesmo sentido</span><span>− sentido oposto (tracejado)</span><span>∥ atraso</span></li>
      </ul>
    </div>
  );
}
