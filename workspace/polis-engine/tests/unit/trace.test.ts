import { describe, it, expect } from 'vitest';
import { DOCUMENT } from '../../src/data/document';
import { VARIABLES, LINKS, STOCK_VARS } from '../../src/data/model';
import { INSIGHTS, CLAIMS } from '../../src/data/insights';
import { entityIndex, orphans, parsOf, isTraced } from '../../src/lib/trace';
import { useStore } from '../../src/state/store';

// Gate F4: a mesma pauta é rastreável nas seis fases.
const idx = entityIndex(DOCUMENT);

describe('rastreabilidade da pauta', () => {
  it('Fase 01: as 8 variáveis estão marcadas no documento', () => {
    expect(orphans(idx, VARIABLES.map(v => v.id))).toEqual([]);
    expect([...idx.values()].filter(e => e.kind === 'variavel')).toHaveLength(8);
  });
  it('Fase 02: toda ligação causal parte e chega em entidades do documento', () => {
    expect(orphans(idx, LINKS.flatMap(l => [l.from, l.to]))).toEqual([]);
  });
  it('Fase 03: estoques vêm de variáveis do documento', () => {
    expect(orphans(idx, Object.values(STOCK_VARS))).toEqual([]);
  });
  it('Fase 04: cada afirmação aponta para variáveis existentes e nenhuma evidência é dada como verificada', () => {
    CLAIMS.forEach(c => { expect(c.vars.length).toBeGreaterThan(0); expect(orphans(idx, c.vars)).toEqual([]); });
    expect(CLAIMS.every(c => c.status !== ('verificada' as string))).toBe(true);
  });
  it('Fase 05/06: cada insight indica um parágrafo que contém as suas variáveis', () => {
    INSIGHTS.forEach(i => {
      expect(orphans(idx, i.vars)).toEqual([]);
      expect(i.par).toBeGreaterThanOrEqual(1); expect(i.par).toBeLessThanOrEqual(DOCUMENT.paragraphs.length);
      expect(i.origin).toContain(`§${i.par}`);
    });
  });
  it('parsOf e isTraced', () => {
    expect(parsOf(idx, ['v6', 'v5', 'v1'])).toEqual([1, 3]);
    expect(isTraced({ entities: ['v5'] }, 'v5')).toBe(true);
    expect(isTraced({ par: 3 }, 'x', 3)).toBe(true);
    expect(isTraced(null, 'v5')).toBe(false);
  });
  it('trocar de fase limpa o destaque; mudar só o momento mantém', () => {
    const s = useStore.getState();
    s.reset(); s.goStage(5); s.setTrace({ par: 3 });
    s.set({ beat: 2 }); expect(useStore.getState().trace).toEqual({ par: 3 });
    s.goStage(6); expect(useStore.getState().trace).toBeNull();
  });
});
