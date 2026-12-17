// §8 · Responsividade. Função pura: largura da janela → modo de layout e teto de zoom.
export type LayoutMode = 'canvas' | 'stack' | 'column';
export const BREAK = { canvas: 1024, stack: 768 } as const;

/** ≥1024: canvas 16:9 escalado · 768–1023: engine acima, documento abaixo · <768: uma coluna. */
export const layoutFor = (width: number): LayoutMode => (width >= BREAK.canvas ? 'canvas' : width >= BREAK.stack ? 'stack' : 'column');
/** Fora do canvas, o zoom máximo é 1.2 (§8). */
export const capZoom = (mode: LayoutMode, z: number) => (mode === 'canvas' ? z : Math.min(z, 1.2));
/** Escala de um painel de largura natural `natural` numa coluna de largura `avail` (nunca amplia). */
export const fitScale = (natural: number, avail: number) => Math.max(0.1, Math.min(1, avail / natural));
