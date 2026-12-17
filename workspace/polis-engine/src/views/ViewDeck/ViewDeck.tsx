import { Check } from 'lucide-react';
import { STAGES, stageOf, DEMO_SEAL } from '../../data/stages';
import { DOCUMENT } from '../../data/document';
import { INSIGHTS, CLAIMS } from '../../data/insights';
import { SCENARIOS, finalIndex } from '../../lib/simulation';
import { pentagon, pathOf, polar, type Pt } from '../../lib/geometry';
import type { PhaseId } from '../../data/types';
import s from './ViewDeck.module.css';

/** Slide 06 do deck (`?embed=deck`): estado fixo fase 06 · momento 3, canvas 1920×1080 em escala 1.
 *  Regra DS-06 do deck: nenhum texto abaixo de 24 px. Mesmos dados do protótipo; área y > 970 livre para a barra do deck. */
export const DECK = {
  min: 24,
  c: { x: 520, y: 540 } as Pt, orbit: 220, node: 32, pent: 140, core: 84,
  angles: { 1: -90, 2: -18, 3: 54, 5: 126, 6: 198 } as Record<Exclude<PhaseId, 4>, number>,
  bottom: 970,
} as const;
const STAGE = 6 as const;
const words = (name: string) => { const w = name.split(' '); return [w[0]!, w.slice(1).join(' ')]; };

export function ViewDeck() {
  const st = stageOf(STAGE)!;
  const pent = pentagon(DECK.c, DECK.pent);
  const pending = CLAIMS.filter(c => c.status === 'não verificada').length;
  const max = Math.max(...SCENARIOS.map(finalIndex));
  return (
    <main className={s.root} data-embed="deck" aria-label={`POLIS Agent Engine · fase 06 ${st.name}, momento 3 de 3`}>
      <header className={s.head}>
        <p className={s.kicker}><b>POLIS</b> Agent Engine · fase 06 de 06 · {st.name}</p>
        <span className={s.seal}>{DEMO_SEAL}</span>
        <h1 className={s.title}>{DOCUMENT.subject.toLowerCase()}</h1>
      </header>

      <svg className={s.engine} width={1000} height={760} viewBox="0 230 1000 760" role="img"
        aria-label="Pentágono: Fase 04 POLIS Agent Engine no centro; fases 01, 02, 03, 05 e 06 em órbita, todas concluídas">
        <path d={pathOf(pent)} className={s.pent} />
        {(Object.keys(DECK.angles) as unknown as Exclude<PhaseId, 4>[]).map(k => {
          const n = Number(k) as Exclude<PhaseId, 4>, a = DECK.angles[n], p = polar(DECK.c, DECK.orbit, a), v = polar(DECK.c, DECK.pent, a);
          const name = words(stageOf(n)!.name), right = Math.cos(a * Math.PI / 180) > 0.2, left = Math.cos(a * Math.PI / 180) < -0.2;
          const lx = right ? p.x + DECK.node + 14 : left ? p.x - DECK.node - 14 : p.x;
          const anchor = right ? 'start' : left ? 'end' : 'middle';
          const ly = left || right ? p.y - 6 : p.y - DECK.node - 46;
          return (
            <g key={n} data-node={n} data-st={n === STAGE ? 'on' : 'done'}>
              <line x1={v.x} y1={v.y} x2={p.x} y2={p.y} className={s.spoke} />
              <circle cx={p.x} cy={p.y} r={DECK.node} className={s.node} />
              <text x={p.x} y={p.y + 9} textAnchor="middle" className={s.num}>{String(n).padStart(2, '0')}</text>
              <text x={lx} y={ly} textAnchor={anchor} className={s.label}><tspan x={lx}>{name[0]}</tspan><tspan x={lx} dy={30}>{name[1]}</tspan></text>
            </g>
          );
        })}
        <circle cx={DECK.c.x} cy={DECK.c.y} r={DECK.core} className={s.core} />
        <text x={DECK.c.x} y={DECK.c.y - 8} textAnchor="middle" className={s.coreNum}>04</text>
        <text x={DECK.c.x} y={DECK.c.y + 26} textAnchor="middle" className={s.coreTxt}>Agent Engine</text>
      </svg>

      <div className={s.delivery} role="status">
        <span className={s.dk}><Check size={26} strokeWidth={2.5} aria-hidden />entrega</span>
        <b>{st.output}</b>
        <span>fase 06 concluída · {STAGES.length} de {STAGES.length} fases</span>
      </div>

      <section className={s.grid} aria-label="Modo plenário">
        <article className={s.card} data-entities={INSIGHTS[0]!.vars.join(' ')}><h2>problema · {INSIGHTS[0]!.origin}</h2><p>{INSIGHTS[0]!.text}</p></article>
        <article className={s.card}><h2>evidências</h2><p>{pending} fontes indicadas, <span className={s.warn}>não verificadas</span>.</p></article>
        <article className={s.card}><h2>cenários</h2>
          <ul className={s.bars}>{SCENARIOS.map(sc => { const v = Math.round(finalIndex(sc)); return (
            <li key={sc.id}><span>{sc.id} · {sc.label}</span><i style={{ width: `${(v / max) * 100}%` }} data-scn={sc.id} /><em className="tnum">{v}</em></li>); })}</ul>
          <small>índice ilustrativo</small>
        </article>
        <article className={s.card}><h2>decisão</h2><p>Qual alavanca priorizar? Pergunta aberta ao plenário.</p></article>
      </section>
    </main>
  );
}
