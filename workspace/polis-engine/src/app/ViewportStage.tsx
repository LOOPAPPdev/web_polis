import { useLayoutEffect, useState, type ReactNode } from 'react';
import { CANVAS } from '../lib/geometry';
import s from './AppShell.module.css';

/** Canvas lógico 1920×1080, escalado por min(vw/1920, vh/1080) e centralizado. Recalcula no resize. */
export function ViewportStage({ children }: { children: ReactNode }) {
  const [k, setK] = useState(1);
  useLayoutEffect(() => {
    const fit = () => setK(Math.min(innerWidth / CANVAS.w, innerHeight / CANVAS.h));
    fit(); addEventListener('resize', fit); return () => removeEventListener('resize', fit);
  }, []);
  return (
    <div className={s.viewport}>
      <div className={s.canvas} style={{ width: CANVAS.w, height: CANVAS.h, transform: `translate(-50%,-50%) scale(${k})` }}>{children}</div>
    </div>
  );
}
