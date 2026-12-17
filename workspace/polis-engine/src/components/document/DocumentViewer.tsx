import { motion, useReducedMotion } from 'motion/react';
import type { DemoDocument } from '../../data/types';
import type { Rect } from '../../lib/geometry';
import { isTraced, type Trace } from '../../lib/trace';
import { EntityMark } from '../shared/EntityMark';
import { sheetMove } from '../../motion/variants';
import s from './DocumentViewer.module.css';

export const SHEET = { w: 760, h: 880 } as const;

export interface DocumentViewerProps {
  doc: DemoDocument;
  /** posição da folha inteira (760×880) */
  sheet: Rect;
  /** se presente, a folha encolhe até este retângulo (miniatura) só com transform */
  thumb?: Rect | undefined;
  marked: boolean;
  /** varredura da Fase 01 */
  scan?: boolean;
  trace?: Trace | null;
  /** momento 2: 'context' esmaece tudo menos os parágrafos; 'all' esmaece a folha inteira */
  dim?: 'context' | 'all' | undefined;
}

/** Uma única folha em todas as fases: a pauta nunca é trocada, só transformada. */
export function DocumentViewer({ doc, sheet, thumb, marked, scan, trace, dim }: DocumentViewerProps) {
  const reduced = useReducedMotion();
  const k = thumb ? thumb.w / SHEET.w : 1;
  let order = 0;
  return (
    <motion.div className={s.frame} data-compact={thumb ? true : undefined} data-dim={dim} data-focus-id="document"
      style={{ left: sheet.x, top: sheet.y, width: SHEET.w, height: SHEET.h, originX: 0, originY: 0 }}
      initial={false}
      animate={thumb ? { x: thumb.x - sheet.x, y: thumb.y - sheet.y, scale: k } : { x: 0, y: 0, scale: 1 }}
      transition={reduced ? { duration: 0 } : sheetMove}>
      <article className={s.sheet} aria-label={`Documento ${doc.id}`} aria-hidden={thumb ? true : undefined}>
        <div className={s.band}><span>{doc.band}</span><span className={s.seal}>{doc.seal}</span></div>
        <div className={s.inner}>
          <p className={s.header}>{doc.header}</p>
          <p className={s.id} data-pauta={thumb ? undefined : doc.id}>{doc.id} · texto fictício</p>
          <h2 className={s.subject}><small>Pauta</small>{doc.subject}</h2>
          <dl className={s.meta}>{doc.meta.map(m => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>
          <div className={s.pars} data-cam={thumb ? undefined : true}>
          {doc.paragraphs.map((p, i) => (
            <p key={i} className={s.par} data-par={i + 1} data-traced={trace?.par === i + 1 || undefined}>
              <span className={s.pn}>§{i + 1}</span>
              {p.map((seg, j) => typeof seg === 'string'
                ? <span key={j}>{seg}</span>
                : <EntityMark key={j} {...seg} marked={marked} order={order++} animate={!thumb} active={isTraced(trace ?? null, seg.id)} />)}
            </p>
          ))}
          </div>
          <div className={s.refs}><b>Referências</b>{doc.references.map(r => <span key={r}>{r}</span>)}</div>
        </div>
        {scan && !reduced && (
          <motion.i className={s.scan} aria-hidden initial={{ y: 40, opacity: 0 }} animate={{ y: SHEET.h - 20, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.1, ease: [0.3, 0, 0, 1], delay: 0.1 }} />
        )}
      </article>
    </motion.div>
  );
}
