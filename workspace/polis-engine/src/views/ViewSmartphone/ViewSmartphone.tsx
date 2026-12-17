import { useStore } from '../../state/store';
import { STAGES } from '../../data/stages';
import { DOCUMENT } from '../../data/document';
import type { PhaseId } from '../../data/types';
import { PHONE, SHELL, phoneScreen, phoneCalloutRect, phoneLeader, type Rect } from '../../lib/geometry';
import { mdBeat } from '../../lib/beats';
import { BodyCamera, union } from '../../components/shared/BodyCamera';
import { ScreenContent } from './MobileScreen';
import { PanelState } from '../../components/shared/PanelState';
import type { CSSProperties } from 'react';
import { Check } from 'lucide-react';
import { Panel } from '../../components/shared/Panel';
import { useLayout } from '../../app/LayoutContext';
import s from './ViewSmartphone.module.css';

const TABS = ['Pauta', 'Análise', 'Plenário'] as const;
const tabOf = (stage: number) => (stage <= 1 ? 0 : stage === 6 ? 2 : 1);

/** Chamada: número, título h2 e três tópicos. Clique leva à fase. */
function Callout({ n, st, style }: { n: PhaseId; st: string; style?: CSSProperties }) {
  const { completed, goStage, stage } = useStore();
  const x = STAGES.find(v => v.n === n)!;
  return (
    <button type="button" className={s.callout} data-callout={n} data-st={st} data-side={n <= 3 ? 'l' : 'r'} style={style}
      onClick={() => goStage(n)} aria-current={stage === n ? 'step' : undefined}>
      <span className={s.num + ' tnum'}><span className="sr-only">Fase </span>{String(n).padStart(2, '0')}{completed.includes(n) && <Check size={18} strokeWidth={2.5} aria-label="concluída" />}</span>
      <b className={s.title}>{x.mobile.title}</b>
      <ul>{x.mobile.bullets.map(b => <li key={b}>{b}</li>)}</ul>
    </button>
  );
}

/** Tela do app (tokens Muse). `framed`: dentro da moldura; sem moldura abaixo de 768 px (§8). */
function Screen({ framed }: { framed: boolean }) {
  const { stage, completed } = useStore();
  return (
    <div className={s.screen} data-framed={framed || undefined} aria-label="Tela do aplicativo POLIS">
      {framed && <i className={s.island} aria-hidden />}
      {framed && <div className={s.status} aria-hidden><span>9:41</span><span>●●● ▮</span></div>}
      <header className={s.appHead}><b>POLIS</b><span>{DOCUMENT.id}</span></header>
      <div className={s.body}>
        <ScreenContent stage={stage} completed={completed} />
        <PanelState compact />
      </div>
      <nav className={s.tabs} aria-label="Navegação do aplicativo">
        {TABS.map((t, i) => <span key={t} data-on={tabOf(stage) === i || undefined}>{t}</span>)}
      </nav>
    </div>
  );
}

/** <1024 px: 768–1023 moldura escalada + chamadas em grade; <768 tela sem moldura + chamada ativa em painel inferior. */
function SmartphoneFlow() {
  const { stage, beat } = useStore();
  const { mode } = useLayout();
  const st = (n: PhaseId) => (stage === 0 ? 'idle' : stage === n ? 'on' : 'off');
  const f = PHONE.frame, pad = 24, panelX = f.x - pad, panelW = f.w + 2 * pad;
  if (mode === 'column') {
    const shown = stage === 0 ? STAGES : STAGES.filter(x => x.n === stage);
    return (
      <div className={s.flowRoot} data-layout={mode} data-stage={stage} data-beat={beat}>
        <Screen framed={false} />
        <section className={s.bottomPanel} aria-label="Chamada da fase">
          {shown.map(x => <Callout key={x.n} n={x.n} st={st(x.n)} />)}
        </section>
      </div>
    );
  }
  return (
    <div className={s.flowRoot} data-layout={mode} data-stage={stage} data-beat={beat}>
      <Panel id="phone" x={panelX} w={panelW} h={928}>
        <div className={s.phone} style={{ left: pad, top: f.y - SHELL.top, width: f.w, height: f.h, padding: PHONE.bezel }}>
          <Screen framed />
        </div>
      </Panel>
      <section className={s.grid} aria-label="Chamadas das fases">
        {STAGES.map(x => <Callout key={x.n} n={x.n} st={st(x.n)} />)}
      </section>
    </div>
  );
}

export function ViewSmartphone() {
  const { mode } = useLayout();
  return mode === 'canvas' ? <SmartphoneCanvas /> : <SmartphoneFlow />;
}

function SmartphoneCanvas() {
  const { stage, beat } = useStore();
  const plan = mdBeat(stage, beat, 1);
  const sc = phoneScreen();
  /** região de conteúdo da tela (abaixo do cabeçalho, acima do indicador e da navegação) */
  const contentRect: Rect = { x: sc.x, y: sc.y + 110, w: sc.w, h: sc.h - 110 - 200 };
  const target = plan.dimRest && stage !== 0 ? union(contentRect, phoneCalloutRect(stage as PhaseId)) : null;
  const st = (n: PhaseId) => (stage === 0 ? 'idle' : stage === n ? 'on' : 'off');

  return (
    <div className={s.root} data-stage={stage} data-beat={beat}>
      <BodyCamera target={target} maxZoom={1.6}>
        <svg className={s.svg} width={1920} height={928} viewBox={`0 ${SHELL.top} 1920 928`} aria-hidden>
          {STAGES.map(x => { const l = phoneLeader(x.n); return (
            <g key={x.n} className={s.leader} data-st={st(x.n)}><path d={l.d} /><circle cx={l.b.x} cy={l.b.y} r={6} /></g>); })}
        </svg>
        <div className={s.layer} style={{ top: -SHELL.top }}>
          {STAGES.map(x => { const r = phoneCalloutRect(x.n); return (
            <Callout key={x.n} n={x.n} st={st(x.n)} style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, minHeight: r.h }} />); })}
          {/* alvo da câmera no momento 2: região de conteúdo da tela (o indicador e a navegação podem sair do quadro) */}
          {target && <div data-cam aria-hidden className={s.camBox} style={{ left: contentRect.x, top: contentRect.y, width: contentRect.w, height: contentRect.h }} />}
          <div className={s.phone} style={{ left: PHONE.frame.x, top: PHONE.frame.y, width: PHONE.frame.w, height: PHONE.frame.h, padding: PHONE.bezel }}>
            <Screen framed />
          </div>
        </div>
      </BodyCamera>
    </div>
  );
}
