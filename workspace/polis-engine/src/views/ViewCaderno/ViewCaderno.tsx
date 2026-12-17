import { useStore } from '../../state/store';
import { stageOf } from '../../data/stages';
import { DOCUMENT } from '../../data/document';
import type { PhaseId, StageId } from '../../data/types';
import { CAD, ORBITAL, SHELL, cadCardRect, cadConnectors, type Pt, type Rect } from '../../lib/geometry';
import { phaseVisual, connectorVisual } from '../../lib/focus';
import { mdBeat } from '../../lib/beats';
import { EngineCore } from '../../components/engine/EngineCore';
import { OrbitalStageCard, type CardState } from '../../components/engine/OrbitalStageCard';
import { ConnectionLine } from '../../components/engine/ConnectionLine';
import { DocumentViewer, SHEET } from '../../components/document/DocumentViewer';
import { TransformationLayer, Delivery, Legend } from '../../components/shared/Stage';
import { BodyCamera, union } from '../../components/shared/BodyCamera';
import { PanelState } from '../../components/shared/PanelState';
import { Panel } from '../../components/shared/Panel';
import { useLayout } from '../../app/LayoutContext';
import { capZoom } from '../../lib/layout';

/** Divisão em dois painéis: engine (x 0..1000) e folha com chamadas (x 1000..1920). Empilham abaixo de 1024 px. */
const SPLIT = 1000;
import s from './ViewCaderno.module.css';

/** Chamadas da visão geral (stage 0): partes do documento. */
const OVERVIEW = ['Pauta', 'Autoria', 'Texto', 'Referências'];
/** Ponto da folha que cada chamada aponta (superior esquerda, superior direita, meio direita, inferior esquerda). */
const HOOK: Pt[] = [{ x: 1310, y: 280 }, { x: 1690, y: 250 }, { x: 1700, y: 520 }, { x: 1310, y: 810 }];
/** Momento 2: a chamada citada é a do meio à direita (cabe com a folha num zoom ≤1.5). */
export const CITED = 2;
const CALLOUT_H = 64;
const INNER = 16;

export function ViewCaderno() {
  const { stage, beat, completed, debug, trace, goStage, retry } = useStore();
  const plan = mdBeat(stage, beat, 1);
  const nav = { stage };
  const conns = cadConnectors(n => stageOf(n)!.verb);
  const cardState = (n: PhaseId): CardState =>
    debug === 'error' && stage === n ? 'error' : debug === 'loading' && stage === n ? 'processing' : completed.includes(n) ? 'completed' : 'default';
  const titles = stage === 0 ? OVERVIEW : stageOf(stage)!.caderno;
  const callRect = (i: number): Rect => ({ ...CAD.callouts[i]!, w: CAD.calloutW[i]!, h: CALLOUT_H });
  const target = plan.dimRest ? union(CAD.sheet, callRect(CITED)) : null;

  const { mode } = useLayout();
  const docW = 1920 - SPLIT;
  return (
    <div className={s.root} data-layout={mode} data-stage={stage} data-beat={beat} data-dim={plan.dimRest || undefined}>
      <Panel id="engine" x={0} w={SPLIT} h={928}>
        <div className={s.half} style={{ width: SPLIT }}>
          <svg className={s.svg} width={SPLIT} height={928} viewBox={`0 ${SHELL.top} ${SPLIT} 928`} aria-hidden>
            <EngineCore c={CAD.pent.c} r={CAD.pent.r} core={CAD.pent.core} ring={CAD.pent.ring} spokes={4}
              visual={phaseVisual(4, nav)} agentStep={stage === 4 && (beat > 1 || completed.includes(4)) ? 5 : 0} />
            {conns.map(c => <ConnectionLine key={c.id} id={c.id} from={c.a} to={c.b} route={c.route} verb={c.verb} state={connectorVisual(c.to, nav)} away={CAD.pent.c} />)}
            <ConnectionLine id="entrada" from={CAD.entry.from} to={CAD.entry.to} verb="entrada" state={stage <= 1 ? 'active' : 'default'} away={CAD.pent.c} />
          </svg>
          <div className={s.layer} style={{ top: -SHELL.top }}>
            {ORBITAL.map(n => (
              <OrbitalStageCard key={n} stage={stageOf(n)!} rect={cadCardRect(n)} visual={phaseVisual(n, nav)} state={cardState(n)} size="sm"
                onSelect={() => goStage(n)} onRetry={retry} />
            ))}
            <button type="button" className={s.coreHit} onClick={() => goStage(4)} aria-label="Fase 04, POLIS Agent Engine" aria-current={stage === 4 ? 'step' : undefined}
              style={{ left: CAD.pent.c.x - CAD.pent.core, top: CAD.pent.c.y - CAD.pent.core, width: CAD.pent.core * 2, height: CAD.pent.core * 2 }} />
          </div>
        </div>
      </Panel>
      <Panel id="document" x={SPLIT} w={docW} h={928}>
        <div className={s.half} style={{ width: docW }}>
          <BodyCamera target={target} maxZoom={capZoom(mode, 1.5)} x0={SPLIT} w={docW}>
            <div className={s.layer} style={{ left: -SPLIT, top: -SHELL.top }}>
              {titles.map((t, i) => {
                const r = callRect(i), st = plan.dimRest ? (i === CITED ? 'on' : 'off') : 'idle';
                return (
                  <div key={i} className={s.callout} data-callout={i} data-st={st} data-cam={plan.dimRest && i === CITED ? true : undefined}
                    style={{ left: r.x, top: r.y, width: r.w, minHeight: r.h }}>
                    <span className="tnum">{String(i + 1).padStart(2, '0')}</span><b>{t}</b>
                  </div>
                );
              })}
              <section className={s.sheet} aria-label={`Folha do caderno, ${DOCUMENT.id}`} data-st={plan.dimRest ? 'on' : 'idle'}
                style={{ left: CAD.sheet.x, top: CAD.sheet.y, width: CAD.sheet.w, height: CAD.sheet.h }}>
                <SheetContent stage={stage} beat={beat} dimRest={plan.dimRest} trace={trace} />
                <PanelState compact />
              </section>
              {stage === 1 && plan.delivered === false && <Legend x={CAD.sheet.x} y={CAD.sheet.y + CAD.sheet.h + 14} />}
              {plan.delivered && stage !== 0 && <Delivery n={stage as PhaseId} x={CAD.sheet.x} y={CAD.sheet.y + CAD.sheet.h + 12} w={CAD.sheet.w} />}
            </div>
            {/* acima da folha: o gancho termina num ponto sobre ela */}
            <svg className={s.svg + ' ' + s.top} width={docW} height={928} viewBox={`${SPLIT} ${SHELL.top} ${docW} 928`} aria-hidden>
          {HOOK.map((h, i) => {
            const r = callRect(i), left = r.x < CAD.sheet.x;
            const a = { x: left ? r.x + r.w : r.x + (i === 1 ? r.w / 2 : 0), y: i === 1 ? r.y + r.h : r.y + r.h / 2 };
            const knee = i === 1 ? { x: a.x, y: h.y } : { x: left ? h.x : h.x + 20, y: a.y };
            const d = `M${a.x} ${a.y} L${knee.x} ${knee.y} L${h.x} ${h.y}`;
            const st = plan.dimRest ? (i === CITED ? 'on' : 'off') : 'idle';
            return <g key={i} className={s.hook} data-st={st}><path d={d} /><circle cx={h.x} cy={h.y} r={5} /></g>;
          })}
            </svg>
          </BodyCamera>
        </div>
      </Panel>
    </div>
  );
}

/** A transformação acontece dentro da folha; os diagramas escalam para caber (§5.2). */
function SheetContent({ stage, beat, dimRest, trace }: { stage: StageId; beat: 1 | 2 | 3; dimRest: boolean; trace: ReturnType<typeof useStore.getState>['trace'] }) {
  if (stage <= 1) {
    const k = CAD.sheet.w / SHEET.w;
    return (
      <div className={s.scaled} style={{ width: SHEET.w, height: SHEET.h, transform: `scale(${k})` }}>
        <DocumentViewer doc={DOCUMENT} sheet={{ x: 0, y: 0, w: SHEET.w, h: SHEET.h }} marked={stage === 1} scan={stage === 1} trace={trace}
          dim={dimRest ? 'context' : undefined} />
      </div>
    );
  }
  const natural = 802, k = (CAD.sheet.w - 2 * INNER) / natural;
  return (
    <div className={s.scaled} style={{ left: INNER, top: INNER, width: natural, transform: `scale(${k})` }}>
      <div key={stage} className={s.content} data-focus-id={`transform-${stage}`}>
        <TransformationLayer stage={stage} beat={beat} dimRest={dimRest} />
      </div>
    </div>
  );
}
