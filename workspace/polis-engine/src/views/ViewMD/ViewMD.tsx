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
import s from './ViewMD.module.css';

const GAP = 24;

export function ViewMD() {
  const { stage, completed, debug, trace, goStage, set } = useStore();
  const nav = { stage };
  const verbOf = (n: PhaseId) => stageOf(n)!.verb;
  const conns = mdConnectors(verbOf);
  const cardState = (n: PhaseId): CardState =>
    debug === 'error' && stage === n ? 'error' : debug === 'loading' && stage === n ? 'processing' : completed.includes(n) ? 'completed' : 'default';
  const thumb = mdThumbRect(), area = mdAreaRect();
  const content = { x: area.x + thumb.w + GAP, y: area.y, w: area.w - thumb.w - GAP, h: area.h };
  const st = stage === 0 ? undefined : stageOf(stage);

  return (
    <div className={s.root} data-stage={stage}>
      {/* ---------- Painel esquerdo: engine ---------- */}
      <section className={s.left} style={{ width: MD.left.w, height: MD.left.h }} aria-label="Ciclo das seis fases">
        <svg className={s.svg} width={MD.left.w} height={MD.left.h} viewBox={`0 ${MD.left.y} ${MD.left.w} ${MD.left.h}`} aria-hidden>
          <EngineCore c={MD.engine.c} r={MD.pent.r} core={MD.pent.core} ring={MD.pent.ring} spokes={5}
            visual={phaseVisual(4, nav)} agentStep={stage === 4 ? 5 : 0} />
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
      </section>

      {/* ---------- Painel direito: documento e transformação ---------- */}
      <section className={s.right} style={{ left: MD.right.x, width: MD.right.w, height: MD.right.h }} aria-label="Documento e transformação">
        <div className={s.layer} style={{ left: -MD.right.x, top: -SHELL.top }}>
          {/* Uma só folha em todas as fases: a pauta é transformada, nunca trocada (F4). */}
          <DocumentViewer doc={DOCUMENT} sheet={mdSheetRect()} thumb={stage >= 2 ? thumb : undefined} marked={stage >= 1} scan={stage === 1} trace={trace} />
          {stage === 1 && <Legend x={mdSheetRect().x + MD.sheet.w + GAP} y={mdSheetRect().y + 120} />}
          {stage >= 2 && <p className={s.cap} style={{ left: thumb.x, top: thumb.y + thumb.w * MD.sheet.h / MD.sheet.w + 8, width: thumb.w }} data-pauta={DOCUMENT.id}>
            <b>pauta {DOCUMENT.id}</b>{trace?.par ? ` · origem §${trace.par}` : ' · origem de tudo à direita'}</p>}
          {debug === 'empty' && stage !== 0 && <Empty rect={content} onBack={() => goStage(0)} />}
          {debug !== 'empty' && stage >= 2 && (
            <div key={stage} className={s.content} style={{ left: content.x, top: content.y, width: content.w, height: content.h }} data-focus-id={`transform-${stage}`}>
              {st && stage !== 6 && <StageHeader n={st.n} />}
              {stage === 2 && <CausalDiagram />}
              {stage === 3 && <><StockFlow /><SimulationPanel /></>}
              {stage === 4 && <ValidationMatrix />}
              {stage === 5 && <><div className={s.insights}>{INSIGHTS.map((i, k) => <InsightCard key={i.id} insight={i} order={k} />)}</div><SimulationPanel compact /></>}
              {stage === 6 && <PlenaryStage />}
            </div>
          )}
        </div>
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
