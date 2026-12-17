// DS-04 · Tokens de motion (§7.4). Componentes não definem durações: usam estes valores.
export const dur = { feedback: 0.16, component: 0.28, demo: 0.6, camera: 0.5, reduced: 0.12 } as const;

export const ease = {
  standard: [0.2, 0, 0, 1],
  emphasized: [0.3, 0, 0, 1],
  camera: [0.65, 0, 0.35, 1],
  easeOut: [0, 0, 0.2, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

export const focus = { activeScale: 1.1, dimScale: 0.88, dimOpacity: 0.32, dimSaturate: 0 } as const;

// Linha do tempo de uma seleção (atrasos, em segundos)
export const timeline = { feedback: 0, dim: 0.08, pulse: 0.16, transform: 0.3 } as const;
