import type { DemoDocument } from '../../data/types';
import type { Rect } from '../../lib/geometry';
import { EntityMark } from '../shared/EntityMark';
import s from './DocumentViewer.module.css';

export interface DocumentViewerProps {
  doc: DemoDocument; rect: Rect; marked: boolean;
  /** miniatura: a mesma folha, escalada. Nunca perde a identidade (faixa, pauta, marcações). */
  compact?: { w: number; h: number };
}

export const SHEET = { w: 760, h: 880 } as const;

export function DocumentViewer({ doc, rect, marked, compact }: DocumentViewerProps) {
  const k = compact ? compact.w / SHEET.w : 1;
  return (
    <div className={s.frame} data-compact={compact ? true : undefined} data-focus-id="document"
      style={{ left: rect.x, top: rect.y, width: compact ? compact.w : SHEET.w, height: compact ? compact.h : SHEET.h }}>
      <article className={s.sheet} style={{ transform: `scale(${k})` }} aria-label={`Documento ${doc.id}`} aria-hidden={compact ? true : undefined}>
        <div className={s.band}><span>{doc.band}</span><span className={s.seal}>{doc.seal}</span></div>
        <div className={s.inner}>
          <p className={s.header}>{doc.header}</p>
          <p className={s.id}>{doc.id} · texto fictício</p>
          <h2 className={s.subject}><small>Pauta</small>{doc.subject}</h2>
          <dl className={s.meta}>{doc.meta.map(m => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>
          {doc.paragraphs.map((p, i) => (
            <p key={i} className={s.par} data-par={i + 1}>
              <span className={s.pn}>§{i + 1}</span>
              {p.map((seg, j) => typeof seg === 'string' ? <span key={j}>{seg}</span> : <EntityMark key={j} {...seg} marked={marked} />)}
            </p>
          ))}
          <div className={s.refs}><b>Referências</b>{doc.references.map(r => <span key={r}>{r}</span>)}</div>
        </div>
      </article>
      {compact && <span className={s.cap}>{doc.id} · origem</span>}
    </div>
  );
}
