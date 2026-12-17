import type { Kind } from './types';

// Insights derivados apenas do documento demonstrativo e do modelo. Nenhum é evidência real.
export interface Insight { id: string; kind: Kind | 'resultado'; text: string; origin: string; par: number; vars: string[] }
export const INSIGHTS: readonly Insight[] = [
  { id: 'i1', kind: 'hipotese', text: 'Resíduos em bueiros reforçam os alagamentos (ciclo R1).', origin: '§3 · R1', par: 3, vars: ['v5', 'v4', 'v6'] },
  { id: 'i2', kind: 'intervencao', text: 'Limpeza periódica é a alavanca de menor atraso.', origin: '§5 · cenário B', par: 5, vars: ['v5'] },
  { id: 'i3', kind: 'hipotese', text: 'A manutenção corrige só depois das reclamações (atraso).', origin: '§4 · B1', par: 4, vars: ['v8', 'v7'] },
  { id: 'i4', kind: 'resultado', text: 'No índice ilustrativo, C < B < A ao fim de t12.', origin: '§5 · simulação A/B/C', par: 5, vars: ['v6'] },
];

/** Matriz de validação da Fase 04: afirmação do modelo × evidência. Status inicial: não verificada. */
export interface Claim { id: string; text: string; evidence: string; status: 'não verificada' | 'lacuna'; vars: string[] }
export const CLAIMS: readonly Claim[] = [
  { id: 'c1', text: 'Chuva intensa aumenta o escoamento', evidence: '[SLOT] fonte acadêmica', status: 'não verificada', vars: ['v1', 'v3'] },
  { id: 'c2', text: 'Resíduos reduzem a drenagem', evidence: '[SLOT] fonte governamental', status: 'não verificada', vars: ['v5', 'v4'] },
  { id: 'c3', text: 'Reclamações antecipam manutenção', evidence: 'sem fonte indicada', status: 'lacuna', vars: ['v8', 'v7'] },
];
