import type { Stage } from './types';

// Seis fases (§4.1). A Fase 04 é o núcleo (pentágono); as demais ficam em órbita.
export const STAGES: readonly Stage[] = [
  { n: 1, id: 'thinking', name: 'Systems Thinking', description: 'Identifica atores, variáveis e fronteiras', icon: 'ScanSearch', verb: 'identificar',
    input: 'Documento original', technique: 'marcação semântica, análise de fronteiras', output: 'mapa de elementos',
    caderno: ['Atores', 'Variáveis', 'Contexto', 'Fronteiras'], mobile: { title: 'Systems Thinking', bullets: ['Marcação semântica', 'Atores', 'Variáveis'] } },
  { n: 2, id: 'modeling', name: 'System Modeling', description: 'Conecta causas em ciclos de retorno', icon: 'Waypoints', verb: 'conectar',
    input: 'Elementos', technique: 'diagrama causal, polaridades', output: 'ciclos R e B',
    caderno: ['Causas', 'Efeitos', 'Polaridades', 'Ciclos'], mobile: { title: 'System Modeling', bullets: ['Diagrama causal', 'Polaridades', 'Ciclos R/B'] } },
  { n: 3, id: 'dynamics', name: 'System Dynamics', description: 'Simula estoques, fluxos e atrasos', icon: 'Activity', verb: 'simular',
    input: 'Diagrama causal', technique: 'estoque e fluxo, atraso', output: 'cenários e alavancas',
    caderno: ['Estoques', 'Fluxos', 'Atrasos', 'Alavancas'], mobile: { title: 'System Dynamics', bullets: ['Estoques e fluxos', 'Atrasos', 'Cenários'] } },
  { n: 4, id: 'engine', name: 'POLIS Agent Engine', description: 'Orquestra agentes e evidências', icon: 'Pentagon', verb: 'validar',
    input: 'Modelo e perguntas', technique: 'agentes especializados', output: 'matriz de validação',
    caderno: ['Interpretação', 'Pesquisa', 'Validação', 'Semântica e visualização'], mobile: { title: 'POLIS Agent Engine', bullets: ['Cinco agentes', 'Evidências', 'Lacunas'] } },
  { n: 5, id: 'application', name: 'POLIS Application', description: 'Consolida insights e cenários', icon: 'LayoutDashboard', verb: 'consolidar',
    input: 'Análise validada', technique: 'visualização comparativa', output: 'workspace e relatório',
    caderno: ['Insights', 'Cenários', 'Argumentos', 'Relatório'], mobile: { title: 'POLIS Application', bullets: ['Painel', 'Comparação A/B/C', 'Resumo'] } },
  { n: 6, id: 'plenary', name: 'Plenary Experience', description: 'Projeta a análise para deliberação', icon: 'Presentation', verb: 'deliberar',
    input: 'Workspace', technique: 'narrativa visual', output: 'material de plenário',
    caderno: ['Problema', 'Evidências', 'Cenários', 'Decisão'], mobile: { title: 'Plenary Experience', bullets: ['Modo plenário', 'Comparação', 'Perguntas'] } },
];

export const stageOf = (n: number): Stage | undefined => STAGES.find(s => s.n === n);

// Cinco agentes da Fase 04 (§6)
export const AGENTS = ['Interpretação', 'Pesquisa', 'Validação', 'Estruturação semântica', 'Visualização'] as const;

export const DEMO_SEAL = 'EXEMPLO DEMONSTRATIVO';
