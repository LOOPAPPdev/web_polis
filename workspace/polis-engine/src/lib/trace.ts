// Rastreabilidade (F4): toda saída de cada fase aponta para entidades e parágrafos do mesmo documento.
import type { DemoDocument, Kind } from '../data/types';

export interface EntityRef { id: string; kind: Kind; text: string; par: number }
export interface Trace { par?: number; entities?: readonly string[] }

/** Índice das entidades marcadas no documento: id → tipo, texto e parágrafo (1..n). */
export function entityIndex(doc: DemoDocument): Map<string, EntityRef> {
  const m = new Map<string, EntityRef>();
  doc.paragraphs.forEach((p, i) => p.forEach(seg => {
    if (typeof seg !== 'string' && !m.has(seg.id)) m.set(seg.id, { id: seg.id, kind: seg.kind, text: seg.text, par: i + 1 });
  }));
  return m;
}
/** Parágrafos onde as entidades aparecem (ordem crescente, sem repetição). */
export const parsOf = (idx: Map<string, EntityRef>, ids: readonly string[]) =>
  [...new Set(ids.map(id => idx.get(id)?.par).filter((n): n is number => n !== undefined))].sort((a, b) => a - b);
/** Ids que não existem no documento: deve ser vazio em todas as fases. */
export const orphans = (idx: Map<string, EntityRef>, ids: readonly string[]) => ids.filter(id => !idx.has(id));
export const isTraced = (t: Trace | null, id: string, par?: number) =>
  !!t && ((t.entities?.includes(id) ?? false) || (par !== undefined && t.par === par));
