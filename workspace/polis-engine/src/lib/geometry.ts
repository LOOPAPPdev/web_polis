// Geometria em funções puras (§2.1). Nenhum número solto no JSX: tudo sai daqui.
import type { PhaseId } from '../data/types';

export interface Pt { x: number; y: number }
export interface Rect { x: number; y: number; w: number; h: number }

export const CANVAS = { w: 1920, h: 1080 } as const;
export const SHELL = { top: 72, bottom: 80 } as const;
export const DEG = Math.PI / 180;

export const polar = (c: Pt, r: number, deg: number): Pt => ({ x: c.x + r * Math.cos(deg * DEG), y: c.y + r * Math.sin(deg * DEG) });

/** Vértices do pentágono com um vértice no topo (−90°), em sentido horário na tela. */
export function pentagon(c: Pt, r: number): Pt[] {
  return [0, 1, 2, 3, 4].map(k => polar(c, r, -90 + k * 72));
}
export const pathOf = (pts: Pt[], closed = true) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ') + (closed ? ' Z' : '');

/** Raios do anel até o polígono. 5 = até os vértices; 4 = cima, direita, baixo, esquerda (caderno). */
export function spokes(c: Pt, r: number, from: number, n: 4 | 5): [Pt, Pt][] {
  if (n === 5) return pentagon(c, r).map(v => {
    const a = Math.atan2(v.y - c.y, v.x - c.x);
    return [{ x: c.x + from * Math.cos(a), y: c.y + from * Math.sin(a) }, v];
  });
  // 4 raios ortogonais até a borda do pentágono
  return [-90, 0, 90, 180].map(deg => [polar(c, from, deg), rayToPolygon(c, deg, pentagon(c, r))]);
}

/** Interseção do raio (centro, ângulo) com o polígono convexo. */
export function rayToPolygon(c: Pt, deg: number, poly: Pt[]): Pt {
  const dx = Math.cos(deg * DEG), dy = Math.sin(deg * DEG);
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    const ex = b.x - a.x, ey = b.y - a.y, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((a.x - c.x) * ey - (a.y - c.y) * ex) / den, u = ((a.x - c.x) * dy - (a.y - c.y) * dx) / den;
    if (t > 0 && u >= -1e-9 && u <= 1 + 1e-9) best = Math.min(best, t);
  }
  return { x: c.x + dx * best, y: c.y + dy * best };
}

export const rectAt = (c: Pt, w: number, h: number): Rect => ({ x: c.x - w / 2, y: c.y - h / 2, w, h });
export const center = (r: Rect): Pt => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
export const intersects = (a: Rect, b: Rect, gap = 0) =>
  a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;
export const inflate = (r: Rect, s: number): Rect => ({ x: r.x + r.w * (1 - s) / 2, y: r.y + r.h * (1 - s) / 2, w: r.w * s, h: r.h * s });

/** Ponto da borda do retângulo na direção de `to`. */
export function rectEdge(r: Rect, to: Pt): Pt {
  const c = center(r), dx = to.x - c.x, dy = to.y - c.y;
  const k = 1 / Math.max(Math.abs(dx) / (r.w / 2) || 0, Math.abs(dy) / (r.h / 2) || 0);
  return { x: c.x + dx * k, y: c.y + dy * k };
}
export const circleEdge = (c: Pt, r: number, to: Pt): Pt => {
  const a = Math.atan2(to.y - c.y, to.x - c.x); return { x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) };
};
export const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

// ---------- Layout da view MD (§5.1) ----------
export const MD = {
  left: { x: 0, y: SHELL.top, w: 826, h: CANVAS.h - SHELL.top - SHELL.bottom },
  right: { x: 826, y: SHELL.top, w: 1094, h: CANVAS.h - SHELL.top - SHELL.bottom },
  engine: { c: { x: 413, y: 536 }, size: 778 },
  card: { w: 220, h: 120 },
  orbit: 290,
  angles: { 1: -90, 2: -18, 3: 54, 5: 126, 6: 198 } as Record<Exclude<PhaseId, 4>, number>,
  pent: { r: 150, core: 58, ring: 10 },
  sheet: { w: 760, h: 880 },
  thumb: { w: 220, h: 285 },
  area: { w: 1046, h: 880 },
} as const;

export const ORBITAL: Exclude<PhaseId, 4>[] = [1, 2, 3, 5, 6];

export function mdCardRect(n: Exclude<PhaseId, 4>): Rect {
  return rectAt(polar(MD.engine.c, MD.orbit, MD.angles[n]), MD.card.w, MD.card.h);
}
export const mdSheetRect = (): Rect => rectAt(center(MD.right), MD.sheet.w, MD.sheet.h);
export const mdAreaRect = (): Rect => rectAt(center(MD.right), MD.area.w, MD.area.h);
export const mdThumbRect = (): Rect => { const a = mdAreaRect(); return { x: a.x, y: a.y, w: MD.thumb.w, h: MD.thumb.h }; };

// ---------- Conectores do ciclo (sentido horário) ----------
export interface Connector { id: string; from: PhaseId; to: PhaseId; a: Pt; b: Pt; verb: string }

/** Ciclo 01→02→03→(04 núcleo)→05→06→01. A ligação 03→05 atravessa o núcleo, em dois trechos. */
export const CYCLE: [PhaseId, PhaseId][] = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]];

export function mdConnectors(verbOf: (n: PhaseId) => string, gap = 10): Connector[] {
  const core = MD.engine.c, coreR = MD.pent.core + MD.pent.ring + gap;
  const endpoint = (n: PhaseId, toward: Pt): Pt => n === 4 ? circleEdge(core, coreR, toward) : rectEdge(inflateBy(mdCardRect(n), gap), toward);
  const ctr = (n: PhaseId): Pt => n === 4 ? core : center(mdCardRect(n));
  return CYCLE.map(([f, t]) => ({ id: `${f}-${t}`, from: f, to: t, a: endpoint(f, ctr(t)), b: endpoint(t, ctr(f)), verb: verbOf(t) }));
}
export const inflateBy = (r: Rect, g: number): Rect => ({ x: r.x - g, y: r.y - g, w: r.w + 2 * g, h: r.h + 2 * g });
export const len = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);

// ---------- Layout da view Caderno (§5.2) ----------
export const CAD = {
  pent: { c: { x: 500, y: 560 }, r: 140, core: 58, ring: 10 },
  card: { w: 240, h: 100 },
  centers: { 1: { x: 500, y: 260 }, 2: { x: 854, y: 443 }, 3: { x: 778, y: 804 }, 5: { x: 222, y: 804 }, 6: { x: 146, y: 443 } } as Record<Exclude<PhaseId, 4>, Pt>,
  entry: { from: { x: 880, y: 150 }, to: { x: 660, y: 150 } },
  sheet: { x: 1280, y: 220, w: 440, h: 620 } as Rect,
  /** chamadas: superior esquerda, superior direita, meio direita, inferior esquerda */
  callouts: [{ x: 1050, y: 130 }, { x: 1715, y: 100 }, { x: 1745, y: 480 }, { x: 1050, y: 880 }] as Pt[],
  calloutW: [200, 180, 160, 200] as number[],
} as const;
export const cadCardRect = (n: Exclude<PhaseId, 4>): Rect => rectAt(CAD.centers[n], CAD.card.w, CAD.card.h);

export interface Route { id: string; to: PhaseId; a: Pt; b: Pt; route: Pt[]; verb: string }
/** Cotovelos 06→01 e 01→02; retas 02→03, 03→05 (passa pelo núcleo: validar e consolidar) e 05→06. */
export function cadConnectors(verbOf: (n: PhaseId) => string, gap = 10): Route[] {
  const r = (n: Exclude<PhaseId, 4>) => inflateBy(cadCardRect(n), gap);
  const r1 = r(1), r2 = r(2), r3 = r(3), r5 = r(5), r6 = r(6);
  const c = CAD.centers;
  return [
    { id: 'c6-1', to: 1, a: { x: c[6].x, y: r6.y }, route: [{ x: c[6].x, y: c[1].y }], b: { x: r1.x, y: c[1].y }, verb: verbOf(1) },
    { id: 'c1-2', to: 2, a: { x: r1.x + r1.w, y: c[1].y }, route: [{ x: c[2].x, y: c[1].y }], b: { x: c[2].x, y: r2.y }, verb: verbOf(2) },
    { id: 'c2-3', to: 3, a: { x: c[2].x, y: r2.y + r2.h }, route: [], b: { x: c[3].x, y: r3.y }, verb: verbOf(3) },
    { id: 'c3-5', to: 5, a: { x: r3.x, y: c[3].y }, route: [], b: { x: r5.x + r5.w, y: c[5].y }, verb: `${verbOf(4)} · ${verbOf(5)}` },
    { id: 'c5-6', to: 6, a: { x: c[5].x, y: r5.y }, route: [], b: { x: c[6].x, y: r6.y + r6.h }, verb: verbOf(6) },
  ];
}

// ---------- Layout da view Smartphone (§5.3) ----------
export const PHONE = {
  frame: { x: 754, y: 90, w: 412, h: 892 } as Rect,
  bezel: 11,
  left: { x: 80, w: 480 }, right: { x: 1360, w: 480 },
  anchors: [230, 530, 830] as number[],
  callout: { h: 180 },
} as const;
export const phoneScreen = (): Rect => ({ x: PHONE.frame.x + PHONE.bezel, y: PHONE.frame.y + PHONE.bezel, w: PHONE.frame.w - 2 * PHONE.bezel, h: PHONE.frame.h - 2 * PHONE.bezel });
/** Chamada da fase n: 01–03 à esquerda, 04–06 à direita; âncora vertical em 230/530/830. */
export function phoneCalloutRect(n: PhaseId): Rect {
  const side = n <= 3 ? PHONE.left : PHONE.right, ay = PHONE.anchors[(n - 1) % 3]!;
  return { x: side.x, y: ay - PHONE.callout.h / 2, w: side.w, h: PHONE.callout.h };
}
/** Linha de chamada: Bézier da borda da chamada até um ponto na tela. */
export function phoneLeader(n: PhaseId): { a: Pt; b: Pt; d: string } {
  const r = phoneCalloutRect(n), sc = phoneScreen(), left = n <= 3;
  const a = { x: left ? r.x + r.w + 12 : r.x - 12, y: r.y + 44 };
  const b = { x: left ? sc.x + 8 : sc.x + sc.w - 8, y: Math.min(sc.y + sc.h - 120, Math.max(sc.y + 160, PHONE.anchors[(n - 1) % 3]!)) };
  const k = (b.x - a.x) * 0.55;
  return { a, b, d: `M${a.x} ${a.y} C${a.x + k} ${a.y} ${b.x - k} ${b.y} ${b.x} ${b.y}` };
}
