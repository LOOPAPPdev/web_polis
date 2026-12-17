import type { Kind } from './types';

// Insights derivados apenas do documento demonstrativo e do modelo. Nenhum é evidência real.
export interface Insight { id: string; kind: Kind | 'resultado'; text: string; origin: string }
export const INSIGHTS: readonly Insight[] = [
  { id: 'i1', kind: 'hipotese', text: 'Resíduos em bueiros reforçam os alagamentos (ciclo R1).', origin: '§3 · R1' },
  { id: 'i2', kind: 'intervencao', text: 'Limpeza periódica é a alavanca de menor atraso.', origin: '§5 · cenário B' },
  { id: 'i3', kind: 'hipotese', text: 'A manutenção corrige só depois das reclamações (atraso).', origin: '§4 · B1' },
  { id: 'i4', kind: 'resultado', text: 'No índice ilustrativo, C < B < A ao fim de t12.', origin: 'simulação A/B/C' },
];

/** Matriz de validação da Fase 04: agente × afirmação. Status inicial: não verificada. */
export interface Claim { id: string; text: string; evidence: string; status: 'não verificada' | 'lacuna' }
export const CLAIMS: readonly Claim[] = [
  { id: 'c1', text: 'Chuva intensa aumenta o escoamento', evidence: '[SLOT] fonte acadêmica', status: 'não verificada' },
  { id: 'c2', text: 'Resíduos reduzem a drenagem', evidence: '[SLOT] fonte governamental', status: 'não verificada' },
  { id: 'c3', text: 'Reclamações antecipam manutenção', evidence: 'sem fonte indicada', status: 'lacuna' },
];
