// F5 · três momentos por fase (§7.2). Função pura: o que cada painel faz em cada momento.
import type { Beat, StageId } from '../data/types';
import { MD, SHELL, type Rect } from './geometry';
import { computeCamera, IDENTITY, type Cam } from './camera';

export type LeftCam = 'identity' | 'shrink' | 'pentagon';
export interface BeatPlan {
  left: LeftCam;
  right: 'identity' | 'zoom';
  /** momento 2: só o narrado fica em cor; o resto esmaece */
  dimRest: boolean;
  /** momento 3: entrega visível, card concluído */
  delivered: boolean;
}

/** `sub` só vale na Fase 04, momento 2: 0 = zoom no pentágono (1.6), 1 = zoom na matriz. */
export function mdBeat(stage: StageId, beat: Beat, sub: 0 | 1 = 0): BeatPlan {
  if (stage === 0 || beat === 1) return { left: 'identity', right: 'identity', dimRest: false, delivered: false };
  if (beat === 3) return { left: 'identity', right: 'identity', dimRest: false, delivered: true };
  if (stage === 4 && sub === 0) return { left: 'pentagon', right: 'identity', dimRest: true, delivered: false };
  return { left: 'shrink', right: 'zoom', dimRest: true, delivered: false };
}

export const ZOOM = { right: 1.35, pentagon: 1.6, shrink: 0.88 } as const;
/** Viewports locais (origem no canto do painel). */
export const LEFT_VIEW: Rect = { x: 0, y: 0, w: MD.left.w, h: MD.left.h };
export const RIGHT_VIEW: Rect = { x: 0, y: 0, w: MD.right.w, h: MD.right.h };
const ENGINE_LOCAL = { x: MD.engine.c.x, y: MD.engine.c.y - SHELL.top };

/** Câmera do painel esquerdo. `shrink` reduz o engine em torno do próprio centro. */
export function leftCamera(mode: LeftCam, pentagonZoom: number = ZOOM.pentagon): Cam {
  if (mode === 'identity') return IDENTITY;
  if (mode === 'shrink') { const k = ZOOM.shrink; return { scale: k, x: ENGINE_LOCAL.x * (1 - k), y: ENGINE_LOCAL.y * (1 - k) }; }
  const r = MD.pent.r + 30;
  return computeCamera({ x: ENGINE_LOCAL.x - r, y: ENGINE_LOCAL.y - r, w: 2 * r, h: 2 * r }, LEFT_VIEW, pentagonZoom);
}

/** Retângulo de um elemento em coordenadas locais de um contêiner (desfaz a escala do contêiner e da viewport). */
export function localRect(el: Element, container: Element, baseW: number): Rect {
  const c = container.getBoundingClientRect(), r = el.getBoundingClientRect(), k = c.width / baseW;
  return { x: (r.left - c.left) / k, y: (r.top - c.top) / k, w: r.width / k, h: r.height / k };
}
/** O alvo cabe inteiro no viewport depois da câmera? (critério "zoom não corta o conteúdo narrado") */
export function fitsAfter(target: Rect, cam: Cam, view: Rect, tol = 1): boolean {
  const x = target.x * cam.scale + cam.x, y = target.y * cam.scale + cam.y;
  return x >= view.x - tol && y >= view.y - tol && x + target.w * cam.scale <= view.x + view.w + tol && y + target.h * cam.scale <= view.y + view.h + tol;
}
