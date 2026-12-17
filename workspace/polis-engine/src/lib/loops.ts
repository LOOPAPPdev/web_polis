import type { CausalLink, Loop } from '../data/types';

export type LoopType = 'R' | 'B';

/** Polaridade de cada ligação do caminho. Lança erro se uma ligação não existir. */
export function loopSigns(path: readonly string[], links: readonly CausalLink[]): ('+' | '-')[] {
  const signs: ('+' | '-')[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const l = links.find(k => k.from === path[i] && k.to === path[i + 1]);
    if (!l) throw new Error(`Ligação ausente: ${path[i]}→${path[i + 1]}`);
    signs.push(l.polarity);
  }
  return signs;
}

/** Número par de sinais negativos = reforço (R); ímpar = balanço (B) (§4.4). */
export function loopType(path: readonly string[], links: readonly CausalLink[]): LoopType {
  const neg = loopSigns(path, links).filter(s => s === '-').length;
  return neg % 2 === 0 ? 'R' : 'B';
}

export const classify = (loops: readonly Loop[], links: readonly CausalLink[]) =>
  loops.map(l => ({ ...l, type: loopType(l.path, links) }));
