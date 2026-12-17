import { useEffect, useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import { useStore } from '../../state/store';
import type { Rect } from '../../lib/geometry';
import s from './PanelState.module.css';

/** Atraso mínimo do skeleton (§8: "só se passar de 200ms"). */
export const SKELETON_DELAY = 200;

/** Estados de borda do painel afetado (?debug=empty|error|loading). Fase e momento são preservados. */
export function PanelState({ rect, compact = false }: { rect?: Rect; compact?: boolean }) {
  const { debug, stage, retry, goStage } = useStore();
  const [late, setLate] = useState(false);
  useEffect(() => {
    setLate(false);
    if (debug !== 'loading') return;
    const id = setTimeout(() => setLate(true), SKELETON_DELAY);
    return () => clearTimeout(id);
  }, [debug, stage]);
  if (!debug || stage === 0) return null;
  const style = rect ? { left: rect.x, top: rect.y, width: rect.w, height: rect.h } : undefined;
  return (
    <div className={s.root} data-panel-state={debug} data-compact={compact || undefined} style={style}>
      {debug === 'empty' && <div role="status" className={s.msg}><p>Sem elementos para esta fase</p><button type="button" onClick={() => goStage(0)}>Voltar à visão geral</button></div>}
      {debug === 'error' && <div role="alert" className={s.msg}><p><TriangleAlert size={22} aria-hidden /> Não foi possível carregar esta fase.</p><button type="button" onClick={retry}>Tentar novamente</button></div>}
      {debug === 'loading' && (late
        ? <div className={s.skel} role="status" aria-label="Carregando a fase" aria-busy="true"><i /><i /><i /><i /><i /></div>
        : <span className="sr-only" role="status">Carregando</span>)}
    </div>
  );
}
