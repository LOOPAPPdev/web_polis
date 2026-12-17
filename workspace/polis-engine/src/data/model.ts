import type { CausalLink, Variable, Loop } from './types';

// Modelo causal (§4.4). Posições na área de transformação 1046×880.
export const VARIABLES: readonly Variable[] = [
  { id: 'v1', label: 'Chuva intensa', x: 160, y: 140 },
  { id: 'v2', label: 'Área impermeabilizada', x: 160, y: 340 },
  { id: 'v3', label: 'Escoamento superficial', x: 390, y: 240 },
  { id: 'v6', label: 'Alagamentos', x: 640, y: 300 },
  { id: 'v4', label: 'Capacidade de drenagem', x: 500, y: 490 },
  { id: 'v5', label: 'Resíduos em bueiros', x: 300, y: 640 },
  { id: 'v8', label: 'Reclamações da população', x: 880, y: 460 },
  { id: 'v7', label: 'Investimento em manutenção', x: 620, y: 720 },
];

export const LINKS: readonly CausalLink[] = [
  { from: 'v1', to: 'v3', polarity: '+' },
  { from: 'v2', to: 'v3', polarity: '+' },
  { from: 'v3', to: 'v6', polarity: '+' },
  { from: 'v4', to: 'v6', polarity: '-' },
  { from: 'v6', to: 'v8', polarity: '+' },
  { from: 'v8', to: 'v7', polarity: '+', delay: true },
  { from: 'v7', to: 'v5', polarity: '-' },
  { from: 'v5', to: 'v4', polarity: '-' },
  { from: 'v6', to: 'v5', polarity: '+' },
];

export const LOOPS: readonly Loop[] = [
  { id: 'B1', name: 'Correção por manutenção', path: ['v6', 'v8', 'v7', 'v5', 'v4', 'v6'] },
  { id: 'R1', name: 'Entupimento que se agrava', path: ['v6', 'v5', 'v4', 'v6'] },
];

export const STOCKS = ['Resíduos na rede', 'Água retida nas vias'] as const;
/** Estoque → variável de origem no documento (rastreabilidade da Fase 03). */
export const STOCK_VARS: Record<(typeof STOCKS)[number], string> = { 'Resíduos na rede': 'v5', 'Água retida nas vias': 'v6' };
export const FLOWS = ['Descarte e arraste', 'Limpeza', 'Escoamento', 'Drenagem'] as const;
export const LEVERS = ['Frequência de limpeza', 'Área permeável', 'Descarte'] as const;
