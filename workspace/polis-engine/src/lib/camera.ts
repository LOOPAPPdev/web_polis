import type { Rect } from './geometry';

export interface Cam { scale: number; x: number; y: number } // transform: translate(x,y) scale(scale), origem 0 0

/** §7.5: scale = min(maxZoom, .8·min(vw/rw, vh/rh)); centraliza o alvo e limita o pan às bordas. */
export function computeCamera(target: Rect, viewport: Rect, maxZoom: number): Cam {
  const scale = Math.max(1, Math.min(maxZoom, 0.8 * Math.min(viewport.w / target.w, viewport.h / target.h)));
  const cx = target.x + target.w / 2, cy = target.y + target.h / 2;
  let x = viewport.x + viewport.w / 2 - cx * scale, y = viewport.y + viewport.h / 2 - cy * scale;
  // limites: o conteúdo escalado continua cobrindo o viewport (sem bordas vazias)
  const minX = viewport.x + viewport.w - (viewport.x + viewport.w) * scale, maxX = viewport.x - viewport.x * scale;
  const minY = viewport.y + viewport.h - (viewport.y + viewport.h) * scale, maxY = viewport.y - viewport.y * scale;
  x = Math.min(maxX, Math.max(minX, x)); y = Math.min(maxY, Math.max(minY, y));
  return { scale, x, y };
}
export const IDENTITY: Cam = { scale: 1, x: 0, y: 0 };
