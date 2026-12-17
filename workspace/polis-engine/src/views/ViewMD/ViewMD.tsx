import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useStore } from '../../state/store';
import { stageOf } from '../../data/stages';
import { DOCUMENT } from '../../data/document';
import type { PhaseId } from '../../data/types';
import { MD, ORBITAL, SHELL, mdCardRect, mdConnectors, mdSheetRect, mdThumbRect, mdAreaRect } from '../../lib/geometry';
import { phaseVisual, connectorVisual } from '../../lib/focus';
import { EngineCore } from '../../components/engine/EngineCore';
import { OrbitalStageCard, type CardState } from '../../components/engine/OrbitalStageCard';
import { ConnectionLine } from '../../components/engine/ConnectionLine';
import { DocumentViewer } from '../../components/document/DocumentViewer';
import { TransformationLayer, Delivery, Legend } from '../../components/shared/Stage';
import { PanelState } from '../../components/shared/PanelState';
import { Panel } from '../../components/shared/Panel';
import { useLayout } from '../../app/LayoutContext';
import { capZoom } from '../../lib/layout';
import { mdBeat, leftCamera, localRect, RIGHT_VIEW, ZOOM } from '../../lib/beats';
import { computeCamera, IDENTITY, type Cam } from '../../lib/camera';
import { dur, ease } from '../../motion/tokens';
import s from './ViewMD.module.css';

const GAP = 24;
/** Fase 04, momento 2: tempo no pentágono antes de ir à matriz (§7.2). */
const PENTAGON_HOLD = 1400;

export function ViewMD() {
  const { stage, beat, completed, debug, trace, goStage, retry } = useStore();
  const reduced = useReducedMotion();
  const { mode } = useLayout();
  // Fase 04, momento 2: sub 0 = pentágono, sub 1 = matriz
  const [sub, setSub] = useState<0 | 1>(0);
  useEffect(() => {
    setSub(0);
    if (stage !== 4 || beat !== 2) return;
    const id = setTimeout(() => setSub(1), reduced ? 0 : PENTAGON_HOLD);
    return () => clearTimeout(id);
  }, [stage, beat, reduced]);
  const plan = mdBeat(stage, beat, sub);
  const leftCam = leftCamera(plan.left, capZoom(mode, ZOOM.pentagon));
  // Câmera do painel direito: mede o alvo [data-cam] em coordenadas locais e aplica computeCamera (§7.5)
  const rightRef = useRef<HTMLDivElement>(null);
  const [rightCam, setRightCam] = useState<Cam>(IDENTITY);
  useLayoutEffect(() => {
    const box = rightRef.current;
    if (!box || plan.right !== 'zoom') { setRightCam(IDENTITY); return; }
    const el = box.querySelector('[data-cam]');
    setRightCam(el ? computeCamera(localRect(el, box, MD.right.w), RIGHT_VIEW, capZoom(mode, ZOOM.right)) : IDENTITY);
  }, [stage, beat, sub, plan.right, mode]);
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
    <div className={s.root} data-layout={mode} data-stage={stage} data-beat={beat} data-dim={plan.dimRest || undefined} data-pent={plan.left === 'pentagon' || undefined}>
      {/* ---------- Painel esquerdo: engine ---------- */}
      <Panel id="engine" x={MD.left.x} w={MD.left.w} h={MD.left.h}>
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
              onSelect={() => goStage(n)} onRetry={retry} />
          ))}
          <button type="button" className={s.coreHit} onClick={() => goStage(4)} aria-label="Fase 04, POLIS Agent Engine" aria-current={stage === 4 ? 'step' : undefined}
            style={{ left: MD.engine.c.x - MD.pent.core, top: MD.engine.c.y - MD.pent.core, width: MD.pent.core * 2, height: MD.pent.core * 2 }} />
        </div>
        </motion.div>
      </section>
      </Panel>

      {/* ---------- Painel direito: documento e transformação ---------- */}
      <Panel id="document" x={MD.right.x} w={MD.right.w} h={MD.right.h}>
      <section className={s.right} style={{ width: MD.right.w, height: MD.right.h }} aria-label="Documento e transformação">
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
          <PanelState rect={stage >= 2 ? content : mdSheetRect()} />
          {!debug && stage >= 2 && (
            <div key={stage} className={s.content} style={{ left: content.x, top: content.y, width: content.w, height: content.h }} data-focus-id={`transform-${stage}`}>
              <TransformationLayer stage={stage} beat={beat} dimRest={plan.dimRest} />
            </div>
          )}
        </div>
        </motion.div>
      </section>
      </Panel>
    </div>
  );
}

