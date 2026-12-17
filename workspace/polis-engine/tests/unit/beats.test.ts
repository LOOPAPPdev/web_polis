import { describe, it, expect } from 'vitest';
import { mdBeat, leftCamera, fitsAfter, RIGHT_VIEW, LEFT_VIEW, ZOOM } from '../../src/lib/beats';
import { computeCamera } from '../../src/lib/camera';
import { MD, SHELL } from '../../src/lib/geometry';
import type { Beat, StageId } from '../../src/data/types';

describe('três momentos por fase (F5)', () => {
  const stages: StageId[] = [1, 2, 3, 4, 5, 6], beats: Beat[] = [1, 2, 3];
  it('cada fase tem 3 momentos distintos', () => {
    stages.forEach(s => {
      const plans = beats.map(b => JSON.stringify(mdBeat(s, b)));
      expect(new Set(plans).size).toBe(3);
    });
  });
  it('momento 1: tudo a 1.0; momento 3: entrega; momento 2: zoom', () => {
    stages.forEach(s => {
      expect(mdBeat(s, 1)).toMatchObject({ left: 'identity', right: 'identity' });
      expect(mdBeat(s, 3)).toMatchObject({ left: 'identity', right: 'identity', delivered: true });
      const b2 = mdBeat(s, 2, 1);
      expect(b2.dimRest).toBe(true);
      expect(b2.left === 'pentagon' || b2.right === 'zoom').toBe(true);
    });
  });
  it('Fase 04: primeiro o pentágono (1.6), depois a matriz', () => {
    expect(mdBeat(4, 2, 0).left).toBe('pentagon');
    expect(mdBeat(4, 2, 1)).toMatchObject({ left: 'shrink', right: 'zoom' });
    const cam = leftCamera('pentagon');
    expect(cam.scale).toBeCloseTo(ZOOM.pentagon, 5);
    const r = MD.pent.r + 30, c = { x: MD.engine.c.x, y: MD.engine.c.y - SHELL.top };
    expect(fitsAfter({ x: c.x - r, y: c.y - r, w: 2 * r, h: 2 * r }, cam, LEFT_VIEW)).toBe(true);
  });
  it('shrink mantém o centro do engine parado', () => {
    const cam = leftCamera('shrink'), c = { x: MD.engine.c.x, y: MD.engine.c.y - SHELL.top };
    expect(c.x * cam.scale + cam.x).toBeCloseTo(c.x, 6);
    expect(c.y * cam.scale + cam.y).toBeCloseTo(c.y, 6);
  });
  it('zoom ≤1.35 nunca corta um alvo que cabe no painel', () => {
    [{ x: 268, y: 250, w: 650, h: 440 }, { x: 268, y: 24, w: 802, h: 300 }, { x: 100, y: 300, w: 720, h: 260 }].forEach(t => {
      const cam = computeCamera(t, RIGHT_VIEW, ZOOM.right);
      expect(cam.scale).toBeLessThanOrEqual(ZOOM.right);
      expect(fitsAfter(t, cam, RIGHT_VIEW)).toBe(true);
    });
  });
});
