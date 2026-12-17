import type { ViewId } from '../data/types';

/** Placeholder até a F6 (views Caderno e Smartphone). O estado continua compartilhado. */
export function ViewPending({ view }: { view: ViewId }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--eng-canvas)', display: 'grid', placeContent: 'center', gap: 8, textAlign: 'left' }}>
      <b style={{ font: 'var(--type-h1)' }}>View {view === 'caderno' ? 'Caderno' : 'Smartphone'}</b>
      <span style={{ font: 'var(--type-body)', color: 'var(--eng-text-2)' }}>Em construção (fase F6). Fase e momento atuais são mantidos.</span>
    </div>
  );
}
