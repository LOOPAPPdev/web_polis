import { describe, it, expect } from 'vitest';
import { LINKS, LOOPS, VARIABLES } from '../../src/data/model';
import { loopType, classify } from '../../src/lib/loops';
import { SCENARIOS, simulate, finalIndex } from '../../src/lib/simulation';
import { STAGES } from '../../src/data/stages';
import { DOCUMENT } from '../../src/data/document';
import { parseNav, nextNav, prevNav, DEFAULT_NAV, useStore } from '../../src/state/store';

describe('loops', () => {
  it('B1 é balanço e R1 é reforço', () => {
    expect(loopType(LOOPS[0]!.path, LINKS)).toBe('B');
    expect(loopType(LOOPS[1]!.path, LINKS)).toBe('R');
    expect(classify(LOOPS, LINKS).map(l => l.type)).toEqual(['B', 'R']);
  });
  it('ligação ausente lança erro', () => { expect(() => loopType(['v1', 'v6'], LINKS)).toThrow(); });
  it('toda ligação usa variáveis existentes', () => {
    const ids = new Set(VARIABLES.map(v => v.id));
    LINKS.forEach(l => { expect(ids.has(l.from)).toBe(true); expect(ids.has(l.to)).toBe(true); });
  });
});

describe('simulação (índice ilustrativo)', () => {
  it('t=12: A≈57, B≈26, C≈11', () => {
    const [a, b, c] = SCENARIOS.map(finalIndex);
    expect(a).toBeCloseTo(57, 0); expect(b).toBeCloseTo(26, 0); expect(c).toBeCloseTo(11, 0);
  });
  it('13 pontos (t=0..12), cenários iguais até t=3', () => {
    const [a, b] = SCENARIOS.map(s => simulate(s));
    expect(a!.length).toBe(13);
    for (let t = 0; t <= 3; t++) expect(b![t]!.alagamento).toBeCloseTo(a![t]!.alagamento, 9);
    expect(b![4]!.alagamento).toBeLessThan(a![4]!.alagamento);
  });
});

describe('dados', () => {
  it('seis fases; nomes ≤22 e descrições ≤60; Fase 04 é o engine', () => {
    expect(STAGES.length).toBe(6);
    STAGES.forEach(s => { expect(s.name.length).toBeLessThanOrEqual(22); expect(s.description.length).toBeLessThanOrEqual(60); });
    expect(STAGES[3]!.id).toBe('engine');
  });
  it('chamadas: título ≤24 e tópicos ≤40', () => STAGES.forEach(s => {
    expect(s.mobile.title.length).toBeLessThanOrEqual(24); s.mobile.bullets.forEach(b => expect(b.length).toBeLessThanOrEqual(40));
    expect(s.caderno.length).toBe(4); expect(s.mobile.bullets.length).toBe(3);
  }));
  it('documento: 8 variáveis marcadas, 2 atores, 2 intervenções, selo demonstrativo', () => {
    const segs = DOCUMENT.paragraphs.flat().filter(s => typeof s !== 'string');
    const by = (k: string) => segs.filter(s => typeof s !== 'string' && s.kind === k).length;
    expect(by('variavel')).toBe(8); expect(by('ator')).toBe(2); expect(by('intervencao')).toBe(2);
    expect(DOCUMENT.seal).toBe('EXEMPLO DEMONSTRATIVO');
    DOCUMENT.references.forEach(r => expect(r).toMatch(/não verificada/));
  });
});

describe('estado e URL', () => {
  it('URL válida e inválida', () => {
    expect(parseNav('?view=caderno&stage=4&beat=2')).toEqual({ view: 'caderno', stage: 4, beat: 2 });
    for (const bad of ['?view=x', '?stage=9', '?beat=0', '?stage=1.5', '?stage=abc', '?beat=4']) expect(parseNav(bad)).toEqual(DEFAULT_NAV);
    expect(parseNav('')).toEqual(DEFAULT_NAV);
  });
  it('avança 6 fases × 3 momentos e volta', () => {
    let n = { ...DEFAULT_NAV }; const seen: string[] = [];
    for (let i = 0; i < 18; i++) { n = nextNav(n); seen.push(`${n.stage}.${n.beat}`); }
    expect(seen[0]).toBe('1.1'); expect(seen[17]).toBe('6.3');
    expect(nextNav(n)).toEqual(n);
    for (let i = 0; i < 18; i++) n = prevNav(n);
    expect(n).toEqual(DEFAULT_NAV);
  });
  it('voltar não apaga concluídas; trocar a view mantém fase e momento', () => {
    const s = useStore.getState();
    s.goStage(2); s.next(); s.next();
    expect(useStore.getState().completed).toContain(2);
    s.prev(); s.prev(); s.prev();
    expect(useStore.getState().completed).toContain(2);
    const before = useStore.getState(); s.cycleView();
    const after = useStore.getState();
    expect(after.view).not.toBe(before.view); expect([after.stage, after.beat]).toEqual([before.stage, before.beat]);
  });
});
