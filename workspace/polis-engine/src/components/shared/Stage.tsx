// Peças compartilhadas pelas três views: mesmo conteúdo, só o layout muda (invariante §1).
import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import type { Beat, PhaseId, StageId } from '../../data/types';
import { STAGES, stageOf } from '../../data/stages';
import { DOCUMENT } from '../../data/document';
import { INSIGHTS } from '../../data/insights';
import { entityIndex } from '../../lib/trace';
import { dur, ease } from '../../motion/tokens';
import { KIND_LABEL } from './EntityMark';
import { CausalDiagram } from '../diagrams/CausalDiagram';
import { StockFlow } from '../diagrams/StockFlow';
import { SimulationPanel } from '../workspace/SimulationPanel';
import { ValidationMatrix } from '../workspace/ValidationMatrix';
import { InsightCard } from '../workspace/InsightCard';
import { PlenaryStage } from '../plenary/PlenaryStage';
import s from './Stage.module.css';

const E = ease.emphasized as unknown as [number, number, number, number];
/** Ids narrados no momento 2 da Fase 02: os nós dos ciclos B1 e R1. */
export const LOOP_FOCUS = ['v4', 'v5', 'v6', 'v7', 'v8'];

export function StageHeader({ n }: { n: PhaseId }) {
  const st = STAGES.find(x => x.n === n)!;
  return (
    <header className={s.head}>
      <span className={s.kicker + ' tnum'}>fase {String(n).padStart(2, '0')} · {st.name} · <span data-pauta={DOCUMENT.id}>pauta {DOCUMENT.id}</span></span>
      <h2 className={s.h}>{st.output}</h2>
      <p className={s.io}><span>entrada</span>{st.input}<span>técnica</span>{st.technique}</p>
    </header>
  );
}

/** Conteúdo da transformação de cada fase (02–06). Mesmos componentes nas três views. */
export function TransformationLayer({ stage, beat, dimRest, header = true }: { stage: StageId; beat: Beat; dimRest: boolean; header?: boolean }) {
  const st = stageOf(stage);
  return (
    <>
      {header && st && stage !== 6 && <StageHeader n={st.n} />}
      {stage === 2 && <CausalDiagram focus={dimRest ? LOOP_FOCUS : undefined} />}
      {stage === 3 && <><StockFlow flowing={beat === 2} /><SimulationPanel cam /></>}
      {stage === 4 && <ValidationMatrix />}
      {stage === 5 && <><div className={s.insights} data-cam>{INSIGHTS.map((i, k) => <InsightCard key={i.id} insight={i} order={k} />)}</div><SimulationPanel compact /></>}
      {stage === 6 && <PlenaryStage />}
    </>
  );
}

/** Momento 3: a saída da fase, com contagens tiradas do próprio documento. */
export function Delivery({ n, x, y, w }: { n: PhaseId; x: number; y: number; w: number }) {
  const st = stageOf(n)!;
  const idx = entityIndex(DOCUMENT), count = (k: string) => [...idx.values()].filter(e => e.kind === k).length;
  const detail = n === 1 ? `${count('ator')} atores · ${count('variavel')} variáveis · ${count('intervencao')} intervenções` : `fase ${String(n).padStart(2, '0')} concluída`;
  return (
    <motion.div className={s.delivery} style={{ left: x, top: y, width: w }} data-delivery={n} role="status"
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: dur.component, ease: E }}>
      <span className={s.dk}><Check size={16} strokeWidth={2.5} aria-hidden />entrega</span>
      <b>{st.output}</b>
      <span>{detail}</span>
    </motion.div>
  );
}

export function Legend({ x, y }: { x: number; y: number }) {
  const kinds = ['ator', 'variavel', 'evidencia', 'hipotese', 'intervencao'] as const;
  return (
    <ul className={s.legend} data-legend style={{ left: x, top: y }} aria-label="Legenda das marcações">
      <li className={s.lh}>marcações</li>
      {kinds.map(k => <li key={k} data-kind={k}><i />{KIND_LABEL[k]}</li>)}
    </ul>
  );
}

export function Empty({ rect, onBack }: { rect: { x: number; y: number; w: number; h: number }; onBack(): void }) {
  return (
    <div className={s.empty} style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }} role="status">
      <p>Sem elementos para esta fase</p>
      <button type="button" onClick={onBack}>Voltar à visão geral</button>
    </div>
  );
}
