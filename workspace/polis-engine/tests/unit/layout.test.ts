import { describe, it, expect } from 'vitest';
import { layoutFor, capZoom, fitScale } from '../../src/lib/layout';

describe('§8 layout', () => {
  it('modo por largura', () => {
    expect(layoutFor(1920)).toBe('canvas');
    expect(layoutFor(1024)).toBe('canvas');
    expect(layoutFor(1023)).toBe('stack');
    expect(layoutFor(768)).toBe('stack');
    expect(layoutFor(767)).toBe('column');
    expect(layoutFor(320)).toBe('column');
  });
  it('zoom máximo 1.2 fora do canvas', () => {
    expect(capZoom('canvas', 1.6)).toBe(1.6);
    expect(capZoom('stack', 1.6)).toBe(1.2);
    expect(capZoom('column', 0.9)).toBe(0.9);
  });
  it('painel nunca amplia e cabe na largura', () => {
    expect(fitScale(920, 1000)).toBe(1);
    expect(fitScale(1000, 500)).toBe(0.5);
  });
});
