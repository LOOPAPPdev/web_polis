// Tipos do domínio (§4.2). Todo dado é fictício e exibe o selo EXEMPLO DEMONSTRATIVO.
export type ViewId = 'md' | 'caderno' | 'mobile';
export type StageId = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = visão geral
export type PhaseId = Exclude<StageId, 0>;
export type Beat = 1 | 2 | 3;
export type Status = 'idle' | 'loading' | 'processing' | 'completed' | 'empty' | 'error';
export type Kind = 'ator' | 'variavel' | 'evidencia' | 'hipotese' | 'intervencao';
export type Segment = string | { id: string; kind: Kind; text: string };
export type CausalLink = { from: string; to: string; polarity: '+' | '-'; delay?: boolean };
export type Callout = { title: string; bullets: string[] }; // título ≤24, tópico ≤40

export type IconName = 'ScanSearch' | 'Waypoints' | 'Activity' | 'Pentagon' | 'LayoutDashboard' | 'Presentation';

export interface Stage {
  n: PhaseId;
  id: 'thinking' | 'modeling' | 'dynamics' | 'engine' | 'application' | 'plenary';
  name: string;        // ≤22 caracteres
  description: string; // ≤60 caracteres
  icon: IconName;
  verb: string;        // verbo do conector, minúsculo
  input: string;
  technique: string;
  output: string;
  caderno: [string, string, string, string];
  mobile: Callout;
}

export interface Variable { id: string; label: string; x: number; y: number }
export interface Loop { id: string; name: string; path: string[] }
export interface DemoDocument {
  header: string;
  band: string;
  seal: string;
  id: string;
  subject: string;
  meta: { label: string; value: string }[];
  paragraphs: Segment[][];
  references: string[];
}
