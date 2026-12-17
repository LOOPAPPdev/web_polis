import { useStore } from '../../state/store';
import { STAGES } from '../../data/stages';
import { DOCUMENT } from '../../data/document';
import type { PhaseId } from '../../data/types';
import { PHONE, SHELL, phoneScreen, phoneCalloutRect, phoneLeader, type Rect } from '../../lib/geometry';
import { mdBeat } from '../../lib/beats';
import { BodyCamera, union } from '../../components/shared/BodyCamera';
import { ScreenContent } from './MobileScreen';
import { PanelState } from '../../components/shared/PanelState';
import { Check } from 'lucide-react';
import s from './ViewSmartphone.module.css';

const TABS = ['Pauta', 'Análise', 'Plenário'] as const;
const tabOf = (stage: number) => (stage <= 1 ? 0 : stage === 6 ? 2 : 1);

export function ViewSmartphone() {
  const { stage, beat, completed, goStage } = useStore();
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
          {STAGES.map(x => {
            const r = phoneCalloutRect(x.n), done = completed.includes(x.n);
            return (
              <button key={x.n} type="button" className={s.callout} data-callout={x.n} data-st={st(x.n)} data-side={x.n <= 3 ? 'l' : 'r'}
                style={{ left: r.x, top: r.y, width: r.w, minHeight: r.h }} onClick={() => goStage(x.n)}
                aria-current={stage === x.n ? 'step' : undefined}>
                <span className={s.num + ' tnum'}><span className="sr-only">Fase </span>{String(x.n).padStart(2, '0')}{done && <Check size={18} strokeWidth={2.5} aria-label="concluída" />}</span>
                <b className={s.title}>{x.mobile.title}</b>
                <ul>{x.mobile.bullets.map(b => <li key={b}>{b}</li>)}</ul>
              </button>
            );
          })}
          {/* alvo da câmera no momento 2: região de conteúdo da tela (o indicador e a navegação podem sair do quadro) */}
          {target && <div data-cam aria-hidden className={s.camBox} style={{ left: contentRect.x, top: contentRect.y, width: contentRect.w, height: contentRect.h }} />}
          <div className={s.phone} style={{ left: PHONE.frame.x, top: PHONE.frame.y, width: PHONE.frame.w, height: PHONE.frame.h, padding: PHONE.bezel }}>
            <div className={s.screen} aria-label="Tela do aplicativo POLIS">
              <i className={s.island} aria-hidden />
              <div className={s.status} aria-hidden><span>9:41</span><span>●●● ▮</span></div>
              <header className={s.appHead}><b>POLIS</b><span>{DOCUMENT.id}</span></header>
              <div className={s.body}>
                <ScreenContent stage={stage} completed={completed} />
                <PanelState compact />
              </div>
              <nav className={s.tabs} aria-label="Navegação do aplicativo">
                {TABS.map((t, i) => <span key={t} data-on={tabOf(stage) === i || undefined}>{t}</span>)}
              </nav>
            </div>
          </div>
        </div>
      </BodyCamera>
    </div>
  );
}
