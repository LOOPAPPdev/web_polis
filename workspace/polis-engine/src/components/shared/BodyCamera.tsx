import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { computeCamera, IDENTITY } from '../../lib/camera';
import { CANVAS, SHELL, type Rect } from '../../lib/geometry';
import { dur, ease } from '../../motion/tokens';

/** Área útil entre a barra superior e a navegação, em coordenadas locais. */
export const BODY: Rect = { x: 0, y: 0, w: CANVAS.w, h: CANVAS.h - SHELL.top - SHELL.bottom };
/** Retângulo em coordenadas do canvas → coordenadas do corpo. */
export const toBody = (r: Rect): Rect => ({ ...r, y: r.y - SHELL.top });
export const union = (a: Rect, b: Rect): Rect => {
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
};

/** Câmera de um painel (Caderno e Smartphone). `target` em coordenadas do canvas; null = 1.0.
 *  `x0`/`w`: faixa horizontal do canvas que o painel ocupa (padrão: corpo inteiro). */
export function BodyCamera({ target, maxZoom, children, x0 = 0, w = BODY.w }: { target: Rect | null; maxZoom: number; children: ReactNode; x0?: number; w?: number }) {
  const reduced = useReducedMotion();
  const local = (r: Rect): Rect => ({ ...toBody(r), x: r.x - x0 });
  const cam = target ? computeCamera(local(target), { x: 0, y: 0, w, h: BODY.h }, maxZoom) : IDENTITY;
  return (
    <motion.div data-cam-scale={cam.scale.toFixed(2)} style={{ position: 'absolute', left: 0, top: 0, width: w, height: BODY.h, originX: 0, originY: 0 }}
      initial={false} animate={{ x: cam.x, y: cam.y, scale: cam.scale }}
      transition={reduced ? { duration: dur.reduced } : { duration: dur.camera, ease: ease.camera as unknown as [number, number, number, number] }}>
      {children}
    </motion.div>
  );
}
