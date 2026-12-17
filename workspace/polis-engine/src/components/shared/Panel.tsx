import type { ReactNode } from 'react';
import { useLayout } from '../../app/LayoutContext';
import { fitScale } from '../../lib/layout';

/** Painel com tamanho natural fixo. Canvas: posicionado em x. Fluido: empilhado e escalado para caber na largura. */
export function Panel({ x, w, h, children, id }: { x: number; w: number; h: number; children: ReactNode; id: string }) {
  const { mode, width } = useLayout();
  if (mode === 'canvas') return <div data-panel={id} style={{ position: 'absolute', left: x, top: 0, width: w, height: h }}>{children}</div>;
  const k = fitScale(w, width);
  return (
    <div data-panel={id} data-scale={k.toFixed(3)} style={{ position: 'relative', width: w * k, height: h * k, margin: '0 auto', flex: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
    </div>
  );
}
