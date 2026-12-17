import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
import { useStore } from '../../state/store';
import { STAGES, stageOf } from '../../data/stages';
import { DOCUMENT } from '../../data/document';
import { INSIGHTS } from '../../data/insights';
import type { PhaseId } from '../../data/types';
import { MD, ORBITAL, SHELL, mdCardRect, mdConnectors, mdSheetRect, mdThumbRect, mdAreaRect } from '../../lib/geometry';
import { phaseVisual, connectorVisual } from '../../lib/focus';
import { EngineCore } from '../../components/engine/EngineCore';
import { OrbitalStageCard, type CardState } from '../../components/engine/OrbitalStageCard';
import { ConnectionLine } from '../../components/engine/ConnectionLine';
import { DocumentViewer } from '../../components/document/DocumentViewer';
import { KIND_LABEL } from '../../components/shared/EntityMark';
import { CausalDiagram } from '../../components/diagrams/CausalDiagram';
import { StockFlow } from '../../components/diagrams/StockFlow';
import { SimulationPanel } from '../../components/workspace/SimulationPanel';
import { ValidationMatrix } from '../../components/workspace/ValidationMatrix';
import { InsightCard } from '../../components/workspace/InsightCard';
import { PlenaryStage } from '../../components/plenary/PlenaryStage';
import { mdBeat, leftCamera, localRect, RIGHT_VIEW, ZOOM } from '../../lib/beats';
import { computeCamera, IDENTITY, type Cam } from '../../lib/camera';
import { entityIndex } from '../../lib/trace';
import { dur, ease } from '../../motion/tokens';
import s from './ViewMD.module.css';

const GAP = 24;
/** Ids narrados no momento 2 da Fase 02: os nós dos ciclos B1 e R1. */
const LOOP_FOCUS = ['v4', 'v5', 'v6', 'v7', 'v8'];
/** Fase 04, momento 2: tempo no pentágono antes de ir à matriz (§7.2). */
const PENTAGON_HOLD = 1400;

export function ViewMD() {
  const { stage, beat, completed, debug, trace, goStage, set } = useStore();
  const reduced = useReducedMotion();
  // Fase 04, momento 2: sub 0 = pentágono, sub 1 = matriz
  const [sub, setSub] = useState<0 | 1>(0);
  useEffect(() => {
    setSub(0);
    if (stage !== 4 || beat !== 2) return;
    const id = setTimeout(() => setSub(1), reduced ? 0 : PENTAGON_HOLD);
    return () => clearTimeout(id);
  }, [stage, beat, reduced]);
  const plan = mdBeat(stage, beat, sub);
  const leftCam = leftCamera(plan.left);
  // Câmera do painel direito: mede o alvo [data-cam] em coordenadas locais e aplica computeCamera (§7.5)
  const rightRef = useRef<HTMLDivElement>(null);
  const [rightCam, setRightCam] = useState<Cam>(IDENTITY);
  useLayoutEffect(() => {
    const box = rightRef.current;
    if (!box || plan.right !== 'zoom') { setRightCam(IDENTITY); return; }
    const el = box.querySelector('[data-cam]');
    setRightCam(el ? computeCamera(localRect(el, box, MD.right.w), RIGHT_VIEW, ZOOM.right) : IDENTITY);
  }, [stage, beat, sub, plan.right]);
  const camT = reduced ? { duration: dur.reduced } : { duration: dur.camera, ease: ease.camera as unknown as [number, number, number, number] };
  const nav = { stage };
  const verbOf = (n: PhaseId) => stageOf(n)!.verb;
  const conns = mdConnectors(verbOf);
  const cardState = (n: PhaseId): CardState =>
    debug === 'error' && stage === n ? 'error' : debug === 'loading' && stage === n ? 'processing' : completed.includes(n) ? 'completed' : 'default';
  const thumb = mdThumbRect(), area = mdAreaRect();
  const content = { x: area.x + thumb.w + GAP, y: area.y, w: area.w - thumb.w - GAP, h: area.h };
  const st = stage === 0 ? undefined : stageOf(stage);

  return (
    <div className={s.root} data-stage={stage} data-beat={beat} data-dim={plan.dimRest || undefined} data-pent={plan.left === 'pentagon' || undefined}>
      {/* ---------- Painel esquerdo: engine ---------- */}
      <section className={s.left} style={{ width: MD.left.w, height: MD.left.h }} aria-label="Ciclo das seis fases">
        <motion.div className={s.cam} data-cam-scale={leftCam.scale.toFixed(2)} style={{ originX: 0, originY: 0 }} initial={false}
          animate={{ x: leftCam.x, y: leftCam.y, scale: leftCam.scale }} transition={camT}>
        <svg className={s.svg} width={MD.left.w} height={MD.left.h} viewBox={`0 ${MD.left.y} ${MD.left.w} ${MD.left.h}`} aria-hidden>
          <EngineCore c={MD.engine.c} r={MD.pent.r} core={MD.pent.core} ring={MD.pent.ring} spokes={5}
            visual={phaseVisual(4, nav)} agentStep={stage === 4 && (beat > 1 || completed.includes(4)) ? 5 : 0} />
          {conns.map(c => <ConnectionLine key={c.id} id={c.id} from={c.a} to={c.b} verb={c.verb} state={connectorVisual(c.to, nav)} away={MD.engine.c} />)}
        </svg>
        <div className={s.layer} style={{ top: -SHELL.top }}>
          {ORBITAL.map(n => (
            <OrbitalStageCard key={n} stage={stageOf(n)!} rect={mdCardRect(n)} visual={phaseVisual(n, nav)} state={cardState(n)}
              onSelect={() => goStage(n)} onRetry={() => set({ stage: n, beat: 1 })} />
          ))}
          <button type="button" className={s.coreHit} onClick={() => goStage(4)} aria-label="Fase 04, POLIS Agent Engine" aria-current={stage === 4 ? 'step' : undefined}
            style={{ left: MD.engine.c.x - MD.pent.core, top: MD.engine.c.y - MD.pent.core, width: MD.pent.core * 2, height: MD.pent.core * 2 }} />
        </div>
        </motion.div>
      </section>

      {/* ---------- Painel direito: documento e transformação ---------- */}
      <section className={s.right} style={{ left: MD.right.x, width: MD.right.w, height: MD.right.h }} aria-label="Documento e transformação">
        <motion.div ref={rightRef} className={s.cam + ' ' + s.rightCam} data-cam-scale={rightCam.scale.toFixed(2)} style={{ originX: 0, originY: 0 }} initial={false}
          animate={{ x: rightCam.x, y: rightCam.y, scale: rightCam.scale }} transition={camT}>
        <div className={s.layer} style={{ left: -MD.right.x, top: -SHELL.top }}>
          {/* Uma só folha em todas as fases: a pauta é transformada, nunca trocada (F4). */}
          <DocumentViewer doc={DOCUMENT} sheet={mdSheetRect()} thumb={stage >= 2 ? thumb : undefined} marked={stage >= 1} scan={stage === 1} trace={trace}
            dim={plan.dimRest ? (stage === 1 ? 'context' : 'all') : undefined} />
          {stage === 1 && <Legend x={mdSheetRect().x + MD.sheet.w + GAP} y={mdSheetRect().y + 120} />}
          {plan.delivered && st && (stage === 1
            ? <Delivery n={1} x={mdSheetRect().x + MD.sheet.w + GAP} y={mdSheetRect().y + 340} w={MD.right.x + MD.right.w - mdSheetRect().x - MD.sheet.w - GAP - 12} />
            : <Delivery n={st.n} x={thumb.x} y={thumb.y + thumb.h + 90} w={thumb.w} />)}
          {stage >= 2 && <p className={s.cap} style={{ left: thumb.x, top: thumb.y + thumb.w * MD.sheet.h / MD.sheet.w + 8, width: thumb.w }} data-pauta={DOCUMENT.id}>
            <b>pauta {DOCUMENT.id}</b>{trace?.par ? ` · origem §${trace.par}` : ' · origem de tudo à direita'}</p>}
          {debug === 'empty' && stage !== 0 && <Empty rect={content} onBack={() => goStage(0)} />}
          {debug !== 'empty' && stage >= 2 && (
            <div key={stage} className={s.content} style={{ left: content.x, top: content.y, width: content.w, height: content.h }} data-focus-id={`transform-${stage}`}>
              {st && stage !== 6 && <StageHeader n={st.n} />}
              {stage === 2 && <CausalDiagram focus={plan.dimRest ? LOOP_FOCUS : undefined} />}
              {stage === 3 && <><StockFlow flowing={beat === 2} /><SimulationPanel cam /></>}
              {stage === 4 && <ValidationMatrix />}
              {stage === 5 && <><div className={s.insights} data-cam>{INSIGHTS.map((i, k) => <InsightCard key={i.id} insight={i} order={k} />)}</div><SimulationPanel compact /></>}
              {stage === 6 && <PlenaryStage />}
            </div>
          )}
        </div>
        </motion.div>
      </section>
    </div>
  );
}

function StageHeader({ n }: { n: PhaseId }) {
  const st = STAGES.find(x => x.n === n)!;
  return (
    <header className={s.head}>
      <span className={s.kicker + ' tnum'}>fase {String(n).padStart(2, '0')} · {st.name} · <span data-pauta={DOCUMENT.id}>pauta {DOCUMENT.id}</span></span>
      <h2 className={s.h}>{st.output}</h2>
      <p className={s.io}><span>entrada</span>{st.input}<span>técnica</span>{st.technique}</p>
    </header>
  );
}

/** Momento 3: a saída da fase, com contagens tiradas do próprio documento. */
function Delivery({ n, x, y, w }: { n: PhaseId; x: number; y: number; w: number }) {
  const st = stageOf(n)!;
  const idx = entityIndex(DOCUMENT), count = (k: string) => [...idx.values()].filter(e => e.kind === k).length;
  const detail = n === 1 ? `${count('ator')} atores · ${count('variavel')} variáveis · ${count('intervencao')} intervenções` : `fase ${String(n).padStart(2, '0')} concluída`;
  return (
    <motion.div className={s.delivery} style={{ left: x, top: y, width: w }} data-delivery={n} role="status"
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: dur.component, ease: ease.emphasized as unknown as [number, number, number, number] }}>
      <span className={s.dk}><Check size={16} strokeWidth={2.5} aria-hidden />entrega</span>
      <b>{st.output}</b>
      <span>{detail}</span>
    </motion.div>
  );
}

function Legend({ x, y }: { x: number; y: number }) {
  const kinds = ['ator', 'variavel', 'evidencia', 'hipotese', 'intervencao'] as const;
  return (
    <ul className={s.legend} style={{ left: x, top: y }} aria-label="Legenda das marcações">
      <li className={s.lh}>marcações</li>
      {kinds.map(k => <li key={k} data-kind={k}><i />{KIND_LABEL[k]}</li>)}
    </ul>
  );
}

function Empty({ rect, onBack }: { rect: { x: number; y: number; w: number; h: number }; onBack(): void }) {
  return (
    <div className={s.empty} style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }} role="status">
      <p>Sem elementos para esta fase</p>
      <button type="button" onClick={onBack}>Voltar à visão geral</button>
    </div>
  );
}
