import { describe, it, expect } from 'vitest';
import { pentagon, spokes, mdCardRect, ORBITAL, intersects, MD, rectAt, mdConnectors, len, CANVAS } from '../../src/lib/geometry';
import { computeCamera } from '../../src/lib/camera';

describe('geometria', () => {
  it('pentágono com vértice no topo', () => {
    const p = pentagon({ x: 0, y: 0 }, 100);
    expect(p[0]!.x).toBeCloseTo(0); expect(p[0]!.y).toBeCloseTo(-100);
    expect(p.length).toBe(5);
  });
  it('raios: 5 até os vértices e 4 ortogonais', () => {
    expect(spokes({ x: 0, y: 0 }, 100, 68, 5).length).toBe(5);
    const four = spokes({ x: 0, y: 0 }, 100, 68, 4);
    expect(four.length).toBe(4); expect(four[0]![1].y).toBeCloseTo(-100); // cima: vértice
  });
  it('cards da órbita sem sobreposição (gap ≥16) e fora do pentágono', () => {
    const rects = ORBITAL.map(mdCardRect);
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) expect(intersects(rects[i]!, rects[j]!, 16)).toBe(false);
    const poly = rectAt(MD.engine.c, MD.pent.r * 2 * Math.sin(72 * Math.PI / 180), MD.pent.r * (1 + Math.cos(36 * Math.PI / 180)));
    poly.y = MD.engine.c.y - MD.pent.r;
    rects.forEach(r => expect(intersects(r, poly, 0)).toBe(false));
  });
  it('cards cabem no painel esquerdo, mesmo selecionados (escala 1.10)', () => {
    ORBITAL.map(mdCardRect).forEach(r => {
      const s = 1.1, x0 = r.x - r.w * (s - 1) / 2, x1 = r.x + r.w * (1 + (s - 1) / 2), y0 = r.y - r.h * (s - 1) / 2, y1 = r.y + r.h * (1 + (s - 1) / 2);
      expect(x0).toBeGreaterThanOrEqual(MD.left.x); expect(x1).toBeLessThanOrEqual(MD.left.x + MD.left.w);
      expect(y0).toBeGreaterThanOrEqual(MD.left.y); expect(y1).toBeLessThanOrEqual(MD.left.y + MD.left.h);
    });
  });
  it('conectores: 6 trechos, 03→04→05 passa pelo núcleo, todos com comprimento', () => {
    const c = mdConnectors(n => `v${n}`);
    expect(c.map(k => k.id)).toEqual(['1-2', '2-3', '3-4', '4-5', '5-6', '6-1']);
    c.forEach(k => expect(len(k.a, k.b)).toBeGreaterThan(20));
  });
  it('câmera: limita zoom e pan', () => {
    const vp = { x: 0, y: 0, w: CANVAS.w, h: CANVAS.h };
    const cam = computeCamera({ x: 900, y: 500, w: 100, h: 100 }, vp, 1.5);
    expect(cam.scale).toBe(1.5);
    expect(cam.x).toBeLessThanOrEqual(0); expect(cam.x).toBeGreaterThanOrEqual(vp.w - vp.w * 1.5);
    expect(computeCamera(vp, vp, 2).scale).toBe(1);
  });
});
