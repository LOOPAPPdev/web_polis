import type { DemoDocument, Segment, Kind } from './types';

// Documento demonstrativo (§4.3). Texto fictício. A marcação [texto:id] vira segmento tipado.
const LABEL_KIND: Record<string, Kind> = { ator: 'ator', intervencao: 'intervencao' };
let auto = 0;
export function parseMarked(src: string): Segment[] {
  const out: Segment[] = [];
  const re = /\[([^\]:]+):([^\]]+)\]/g;
  let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(src.slice(last, m.index));
    const text = m[1]!, tag = m[2]!;
    const kind: Kind = LABEL_KIND[tag] ?? (/^v\d+$/.test(tag) ? 'variavel' : 'hipotese');
    const id = kind === 'variavel' ? tag : `${tag}-${++auto}`;
    out.push({ id, kind, text });
    last = re.lastIndex;
  }
  if (last < src.length) out.push(src.slice(last));
  return out;
}

const RAW = [
  '[Moradores:ator] relatam [alagamentos:v6] frequentes após períodos de [chuva intensa:v1].',
  'A [área impermeabilizada:v2] amplia o [escoamento superficial:v3] sobre as vias.',
  '[Resíduos em bueiros:v5] reduzem a [capacidade de drenagem:v4].',
  'As [reclamações da população:v8] orientam o [investimento em manutenção:v7] pela [Secretaria responsável:ator].',
  'Propõe-se um [programa periódico de limpeza:intervencao] e estudo de [áreas permeáveis:intervencao].',
];

export const DOCUMENT: DemoDocument = {
  header: 'CÂMARA MUNICIPAL DE SANTOS',
  band: 'INPUT — DOCUMENTO DA CÂMARA MUNICIPAL',
  seal: 'EXEMPLO DEMONSTRATIVO',
  id: 'PL DEMO 000/2026',
  subject: 'Alagamentos recorrentes em vias urbanas',
  meta: [
    { label: 'Autoria', value: 'Vereador(a) demonstrativo(a)' },
    { label: 'Situação', value: 'Em análise' },
  ],
  paragraphs: RAW.map(parseMarked),
  references: ['[SLOT] Fonte acadêmica: não verificada', '[SLOT] Fonte governamental: não verificada'],
};
