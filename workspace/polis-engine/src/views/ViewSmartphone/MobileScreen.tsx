// Conteúdo da tela do smartphone por fase (tokens Muse). Mesmos dados das outras views, em formato de app.
import { motion, useReducedMotion } from 'motion/react';
import type { PhaseId, StageId } from '../../data/types';
import { DOCUMENT } from '../../data/document';
import { LINKS, LOOPS, VARIABLES } from '../../data/model';
import { AGENTS } from '../../data/stages';
import { CLAIMS, INSIGHTS } from '../../data/insights';
import { classify, loopSigns } from '../../lib/loops';
import { SCENARIOS, finalIndex } from '../../lib/simulation';
import { pentagon, pathOf, polar } from '../../lib/geometry';
import { EntityMark } from '../../components/shared/EntityMark';
import { InsightCard } from '../../components/workspace/InsightCard';
import { cardIn } from '../../motion/variants';
import s from './ViewSmartphone.module.css';

const label = (id: string) => VARIABLES.find(v => v.id === id)?.label ?? id;

export function ScreenContent({ stage, completed }: { stage: StageId; completed: PhaseId[] }) {
  const reduced = useReducedMotion(), init = reduced ? false : 'hidden';
  if (stage <= 1) {
    let order = 0;
    return (
      <div className={s.doc} data-focus-id="document">
        <span className={s.k}>{DOCUMENT.header}</span>
        <b className={s.t}>{DOCUMENT.subject}</b>
        <span className={s.k} data-pauta={DOCUMENT.id}>{DOCUMENT.id} · {DOCUMENT.seal.toLowerCase()}</span>
        {DOCUMENT.paragraphs.slice(0, 4).map((p, i) => (
          <p key={i} data-par={i + 1}>{p.map((seg, j) => typeof seg === 'string' ? <span key={j}>{seg}</span>
            : <EntityMark key={j} {...seg} marked={stage === 1} order={order++} />)}</p>
        ))}
      </div>
    );
  }
  return (
    <div key={stage} className={s.stack} data-focus-id={`transform-${stage}`}>
      <span className={s.k} data-pauta={DOCUMENT.id}>pauta {DOCUMENT.id}</span>
      {stage === 2 && classify(LOOPS, LINKS).map((lp, i) => {
        const signs = loopSigns(lp.path, LINKS);
        return (
          <motion.section key={lp.id} className={s.card} data-type={lp.type} data-entities={lp.path.join(' ')} variants={cardIn} custom={i} initial={init} animate="shown">
            <b><i>{lp.id}</i>{lp.type === 'B' ? 'balanço' : 'reforço'} · {lp.name}</b>
            <ol className={s.chain}>{lp.path.slice(0, -1).map((v, k) => <li key={k} data-entity={v}>{label(v)} <em>{signs[k] === '+' ? '+' : '−'}</em></li>)}</ol>
          </motion.section>
        );
      })}
      {stage === 3 && (
        <motion.section className={s.card} variants={cardIn} custom={0} initial={init} animate="shown" data-entities="v5 v6">
          <b>Cenários A/B/C · alagamento em t12</b>
          <ul className={s.bars}>{SCENARIOS.map(sc => { const v = Math.round(finalIndex(sc)); return (
            <li key={sc.id}><span>{sc.id} · {sc.label}</span><i style={{ width: `${v * 1.6}px` }} data-scn={sc.id} /><em className="tnum">{v}</em></li>); })}</ul>
          <small>índice ilustrativo · não é medição</small>
        </motion.section>
      )}
      {stage === 4 && <>
        <motion.ol className={s.agents} variants={cardIn} custom={0} initial={init} animate="shown">{AGENTS.map((a, i) => <li key={a}><b className="tnum">{i + 1}</b>{a}</li>)}</motion.ol>
        {CLAIMS.map((c, i) => (
          <motion.section key={c.id} className={s.row} data-entities={c.vars.join(' ')} variants={cardIn} custom={i + 1} initial={init} animate="shown">
            <span>{c.text}</span><em data-s={c.status}>{c.status}</em>
          </motion.section>
        ))}
      </>}
      {stage === 5 && INSIGHTS.slice(0, 3).map((ins, i) => <InsightCard key={ins.id} insight={ins} order={i} />)}
      {stage === 6 && (
        <motion.section className={s.plen} variants={cardIn} custom={0} initial={init} animate="shown" data-entities={INSIGHTS[0]!.vars.join(' ')}>
          <span className={s.k}>modo plenário</span>
          <b className={s.display}>{DOCUMENT.subject.toLowerCase()}</b>
          <p>{INSIGHTS[0]!.text}</p>
          <p className={s.q}>Qual alavanca priorizar?</p>
        </motion.section>
      )}
      <MiniPentagon stage={stage} completed={completed} />
    </div>
  );
}

/** Indicador de progresso: núcleo = Fase 04; vértices = 01, 02, 03, 05, 06 (sentido horário a partir do topo). */
export function MiniPentagon({ stage, completed }: { stage: StageId; completed: PhaseId[] }) {
  const c = { x: 60, y: 58 }, r = 42, poly = pentagon(c, r), order: PhaseId[] = [1, 2, 3, 5, 6];
  const big = stage === 4;
  return (
    <svg className={s.mini} data-big={big || undefined} viewBox="0 0 120 112" role="img" aria-label={`Progresso: ${completed.length} de 6 fases concluídas`}>
      <path d={pathOf(poly)} className={s.mp} />
      {poly.map((v, k) => <line key={k} x1={c.x} y1={c.y} x2={v.x} y2={v.y} className={s.ms} />)}
      <circle cx={c.x} cy={c.y} r={14} className={s.mc} data-on={stage === 4 || undefined} data-done={completed.includes(4) || undefined} />
      <text x={c.x} y={c.y + 4} className={s.mt} data-on={stage === 4 || undefined}>04</text>
      {order.map((n, k) => { const p = polar(c, r, -90 + k * 72); return (
        <circle key={n} cx={p.x} cy={p.y} r={6} className={s.md} data-on={stage === n || undefined} data-done={completed.includes(n) || undefined} />); })}
    </svg>
  );
}
