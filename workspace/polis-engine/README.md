# POLIS Agent Engine — protótipo interativo

Protótipo do POLIS Agent Engine em três views: **Documento**, **Caderno** e **Smartphone**.
**Todo conteúdo é fictício.** As telas mostram o selo `EXEMPLO DEMONSTRATIVO`. As fontes aparecem como `[SLOT] … não verificada`. Os números da simulação são um "índice ilustrativo", não uma medição.

```mermaid
flowchart LR
  D[Documento PL DEMO 000/2026] -->|identificar| P1[01 Systems Thinking]
  P1 -->|conectar| P2[02 System Modeling]
  P2 -->|simular| P3[03 System Dynamics]
  P3 -->|validar| P4((04 Agent Engine<br/>pentágono))
  P4 -->|consolidar| P5[05 POLIS Application]
  P5 -->|deliberar| P6[06 Plenary Experience]
  P6 -->|identificar| P1
```

## Rodar
```bash
npm install
```
```bash
npm run dev
```
```bash
npm run typecheck && npm test && npm run build
```
```bash
npx playwright test --trace off
```
```bash
python3 scripts/storyboard.py test-results/storyboard docs/storyboard
```
`dist/index.html` é um **arquivo único**: abre com duplo clique e funciona offline. A fonte vem embutida no arquivo.

## Estado do plano (§9)
| Fase | Entrega | Gate | Evidência |
|---|---|---|---|
| F0 | scaffold, tokens | build passa | `npm run build` |
| F1 | tipos, dados, store, loops, simulação, geometria | testes unitários | `tests/unit/logic`, `geometry` |
| F2 | engine e conectores | sem sobreposição de cards | unidade + e2e (`capture.spec`) |
| F3 | view Documento estática | capturas aprovadas | `docs/f3/` |
| F4 | transformações do documento | pauta rastreável nas 6 fases | `tests/unit/trace`, `capture.spec` |
| F5 | motion, foco, câmera | 3 momentos em todas as fases | `tests/unit/beats`, `beats.spec` (1920×1080 e 1366×768) |
| F6 | Caderno e Smartphone | estado preservado ao trocar | `views.spec` |
| F7 | estados, acessibilidade, build único | axe sem violações sérias | `a11y.spec`, `states.spec` |

---

## DS-01 · Tokens
| Arquivo | Origem | Conteúdo |
|---|---|---|
| `src/tokens/ui.css` | Muse | fundo, texto, pílulas `--ui-primary`, raios 12/16/24/999, sombra flutuante, espaços 4–48 |
| `src/tokens/engine.css` | Gov_system | `--eng-canvas`, `--eng-surface`, `--eng-accent` #1F6FEB, `--eng-accent-soft`, `--eng-accent-strong` #174EA6 (texto sobre fundo suave), traço 1.5, ponto 3.5, seta 8 |
| `src/tokens/semantic.css` | §3.3 | 8 tipos (origem, ator, variável, causal, evidência, hipótese, intervenção, resultado) e escala tipográfica |
| `src/motion/tokens.ts` | §7.4 | `dur`, `ease`, `focus`, `timeline` |

Regra semântica: a cor nunca é o único sinal. Cada tipo tem também um ícone e uma forma.

| Tipo | Cor | Forma |
|---|---|---|
| Ator | #4B5563 | contorno |
| Variável | #6D4AC4 | sublinhado |
| Evidência | #0F7B6C | sublinhado duplo |
| Hipótese | #8A5A00 | contorno tracejado |
| Intervenção | #B4235A | hexágono preenchido |
| Resultado | #2E7D32 | barra lateral |

Tipografia (Figtree): display 56/60 600 · h1 32/38 600 · h2 24/30 700 · card 18/22 600 · corpo 18/28 · rótulo 14/18 500. Números usam `tabular-nums`.

## DS-02 · Componentes
| Componente | Onde | Props principais | Comportamento |
|---|---|---|---|
| `EngineCore` | engine | `spokes` 4/5, `visual`, `agentStep` | pentágono = Fase 04. Na Fase 04, os 5 setores acendem em ordem |
| `OrbitalStageCard` | engine | `stage`, `rect`, `visual`, `state`, `size` | botão. Estados: default, hover, foco, selected 1.10, processing, completed ✓, dimmed 0.88/0.32/cinza, error |
| `ConnectionLine` | engine | `from`, `to`, `route`, `verb`, `state` | ponto, traço pontilhado, seta, verbo minúsculo; desenha por `pathLength` |
| `DocumentViewer` | document | `sheet`, `thumb`, `marked`, `trace`, `dim` | **uma única folha**; vira miniatura só por transform |
| `EntityMark` | shared | `kind`, `id`, `active`, `order` | marcações em sequência (60 ms) |
| `TransformationLayer` | shared | `stage`, `beat`, `dimRest` | conteúdo das fases 02–06, igual nas 3 views |
| `CausalDiagram` | diagrams | `focus` | posições §4.4, polaridades, atraso ∥, selos B1/R1 |
| `StockFlow` | diagrams | `flowing` | estoques, válvulas, atraso; partículas no momento 2 |
| `SimulationPanel` | workspace | `compact`, `cam` | abas A/B/C, linhas rotuladas, "índice ilustrativo" |
| `ValidationMatrix` | workspace | — | 5 agentes; afirmação × variáveis da pauta × evidência × status |
| `InsightCard` | workspace | `insight`, `order` | "origem" destaca o parágrafo na miniatura |
| `PlenaryStage` | plenary | — | display minúsculo, problema, evidências, cenários, decisão |
| `BodyCamera` | shared | `target`, `maxZoom` | câmera do Caderno e do Smartphone |
| `PanelState` | shared | `rect`, `compact` | vazio, erro (com nova tentativa), skeleton depois de 200 ms |
| `MiniPentagon` | smartphone | `stage`, `completed` | indicador de progresso, ampliado na Fase 04 |

## DS-03 · Mapa de interação
```mermaid
stateDiagram-v2
  [*] --> VisaoGeral: stage=0
  VisaoGeral --> Momento1: → / clique / 1–6
  Momento1 --> Momento2: →
  Momento2 --> Momento3: → (fase marcada concluída)
  Momento3 --> Momento1: → (fase seguinte)
  Momento2 --> Momento1: ←
  Momento3 --> Momento2: ←
  Momento1 --> VisaoGeral: 0 / Esc
```
| Ação | Resultado |
|---|---|
| clique em card, chamada, passo ou núcleo | vai à fase, momento 1 |
| `→` `Espaço` `PageDown` / `←` `PageUp` | próximo / anterior momento |
| `1`–`6` · `0` `Esc` | fase direta · visão geral |
| `V` ou pílulas | troca a view e mantém fase, momento e fases concluídas |
| `R` | reinicia, com confirmação |
| origem do insight · linha da matriz · hover no nó | destaca o trecho de origem na miniatura |

URL: `?view=md|caderno|mobile&stage=0..6&beat=1..3`. Uma URL inválida volta para `view=md&stage=0&beat=1`. Depuração: `&debug=empty|error|loading`.

## DS-04 · Motion
| Início | Duração | Evento | Curva |
|---|---|---|---|
| 0 ms | 160 ms | feedback no card | easeOut |
| 80 ms | 280 ms | esmaecer e reduzir o resto | standard [.2,0,0,1] |
| 160 ms | 300 ms | pulso no núcleo, desenho do conector | standard |
| 300 ms | 600 ms | transformação (folha → miniatura, nós, ligações, linhas) | emphasized [.3,0,0,1] |
| momento 2 | 500 ms | câmera | camera [.65,0,.35,1] |

| Momento | Documento | Caderno | Smartphone |
|---|---|---|---|
| 1 · card | esquerda 1.0 · direita 1.0 | 1.0 | 1.0 |
| 2 · transformação | engine 0.88 · direita até 1.35 no alvo `[data-cam]` | folha + chamada citada, teto 1.5 | tela + chamada ativa, teto 1.6 |
| 3 · entrega | 1.0 · cartão "entrega" · card ✓ | 1.0 · entrega sob a folha | 1.0 · ✓ na chamada |

- Na Fase 04, momento 2, o zoom fica 1,4 s no pentágono (1.6) e depois vai à matriz.
- Só são animados `transform`, `opacity`, `filter` e `pathLength`.
- Toda animação pode ser interrompida: um novo comando parte da posição atual.
- Com movimento reduzido, não há escala no foco, só fades de até 120 ms, e a câmera é imediata.

## DS-05 · Storyboard
`docs/storyboard/storyboard-{md,caderno,mobile}.png`: visão geral + 6 fases × 3 momentos, em cada view.
`docs/responsive/responsive-{900,390}.png`: as três views em 900 px (stack) e 390 px (column).

## DS-06 · Protótipo navegável
`dist/index.html`. Quando o branch estiver no GitHub, também em `https://polis-workspace.adm-loop-app.workers.dev/polis-engine/dist/index.html`.

## Definition of Done (§10)
| Item | Estado | Evidência |
|---|---|---|
| Três views distintas, mesmo estado e mesmos dados | ✅ | `views.spec` |
| Seis fases, três momentos, avanço e retorno | ✅ | `beats.spec`, `tests/unit/beats` |
| Pentágono central = Fase 04 nas três views | ✅ | `views.spec` |
| Foco reduz cor, opacidade e tamanho do restante | ✅ | `focusVariants`, CSS `data-dim`, capturas |
| Zoom não corta o narrado em 1920×1080 e 1366×768 | ✅ | `beats.spec` (MD); `views.spec` (Caderno e Smartphone, só em 1920×1080 — o canvas escala por igual) |
| Nenhuma evidência ou número apresentado como real | ✅ | `tests/unit/trace`; selos e rótulos |
| `dist/index.html` abre offline | ✅ | `states.spec` (file://, rede bloqueada) |
| Capturas 3 views × 19 estados | ✅ | `views.spec` › storyboard |
| Responsivo: 768–1023 empilhado, <768 uma coluna (§8) | ✅ | `responsive.spec`, `tests/unit/layout`, axe em 900 e 390 px |

**Limite conhecido:** abaixo de 768 px, Documento e Caderno ficam reduzidos (texto pequeno). A página sugere a vista Smartphone (D37).

## DS-07 · Responsivo (§8)
```mermaid
flowchart LR
  W[largura da janela] --> L{layoutFor}
  L -->|≥ 1024| C[canvas 1920×1080 escalado]
  L -->|768–1023| S[stack: engine acima · documento abaixo · zoom ≤ 1.2]
  L -->|< 768| K[column: Smartphone sem moldura · chamada no painel inferior]
```
