import { useLayoutEffect, useState, type ReactNode } from 'react';
import { CANVAS } from '../lib/geometry';
import { layoutFor } from '../lib/layout';
import { LayoutContext } from './LayoutContext';
import s from './AppShell.module.css';

/** ≥1024 px: canvas lógico 1920×1080 escalado por min(vw/1920, vh/1080). Abaixo: página fluida que rola (§8). */
export function ViewportStage({ children }: { children: ReactNode }) {
  const [vp, setVp] = useState({ w: 1920, h: 1080 });
  useLayoutEffect(() => {
    const fit = () => setVp({ w: innerWidth, h: innerHeight });
    fit(); addEventListener('resize', fit); return () => removeEventListener('resize', fit);
  }, []);
  const mode = layoutFor(vp.w);
  if (mode !== 'canvas') {
    return (
      <LayoutContext.Provider value={{ mode, width: vp.w }}>
        <div className={s.flow} data-layout={mode}>{children}</div>
      </LayoutContext.Provider>
    );
  }
  const k = Math.min(vp.w / CANVAS.w, vp.h / CANVAS.h);
  return (
    <LayoutContext.Provider value={{ mode, width: vp.w }}>
      <div className={s.viewport} data-layout="canvas">
        <div className={s.canvas} style={{ width: CANVAS.w, height: CANVAS.h, transform: `translate(-50%,-50%) scale(${k})` }}>{children}</div>
      </div>
    </LayoutContext.Provider>
  );
}
