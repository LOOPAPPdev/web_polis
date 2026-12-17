# DECISIONS — POLIS Agent Engine (protótipo)

Registro das escolhas feitas onde o documento-fonte (Polis_Brandguidelines.docx) não define, ou conflita.
Formato: **decisão** · motivo · como desfazer.

| # | Decisão | Motivo | Desfazer |
|---|---|---|---|
| D01 | Protótipo isolado em `workspace/polis-engine/`, não é um slide do deck. | §2 pede Vite + React + build único; o deck é HTML estático com Three.js. | Embutir `dist/index.html` num `<iframe>` do deck. |
| D02 | Pentágono com **vértice no topo** aqui; o deck mantém vértice para baixo. | §1 manda vértice no topo; o usuário pediu "manter igual ao logo" só para o deck. | `pentagon()` em `lib/geometry.ts`: trocar −90° por +90°. |
| D03 | Fonte **Figtree** (§2), não Inter/Montserrat do guia anexo. | §2 tem precedência técnica. Do guia anexo aplico: alinhamento à esquerda, cinza para contexto, acento só no foco, títulos em minúsculas no plenário. | Trocar `@fontsource/figtree` e `--ui-font`. |
| D04 | O DS do deck (`projeto3/polis-ds.css`) **não** foi reescrito. Tokens novos ficam em `src/tokens/*.css`. | Reescrever o DS do deck é caro de desfazer e quebraria os 11 slides. | Copiar `src/tokens/*.css` para o deck quando aprovado. |
| D05 | Verbo do conector = verbo da fase de destino. 03→05 vira dois trechos: 03→04 "validar" e 04→05 "consolidar"; 06→01 "identificar". | §5.1: "03→05 atravessa o núcleo". | `CYCLE` e `mdConnectors()` em `lib/geometry.ts`. |
| D06 | O núcleo também esmaece (0.88, cinza, 0.32) quando outra fase está ativa. | §7.1: só o que é narrado fica em destaque. | `phaseVisual(4, …)` em `lib/focus.ts`. |
| D07 | Fase 04 acende os 5 setores do pentágono (um por agente). | §6 `AgentSector`; §7.5 "setores acendem em ordem". | prop `agentStep` em `EngineCore`. |
| D08 | Na view MD, a transformação ocupa a área 1046×880 **à direita da miniatura** (x+244). O diagrama causal usa as posições de §4.4 escaladas para caber. | A posição de v1 (160,140) cairia sob a miniatura 220×285. | `content` em `ViewMD.tsx`. |
| D09 | Ligação v6→v5 com curvatura maior (130). | Em linha reta passaria por baixo do nó v4 e pareceria v6→v4→v5. | `BEND` em `CausalDiagram.tsx`. |
| D10 | Selos B1/R1 com posição fixa; nomes dos ciclos e legenda (+, −, ∥) abaixo do diagrama. | Rótulos longos dentro do diagrama colidiam com ligações. | `LOOP_BADGE` em `CausalDiagram.tsx`. |
| D11 | Fase 06 mantém a miniatura do documento (origem sempre visível); o plenário ocupa o resto do painel direito. | §5.1 (miniatura nas fases 02–06) × §7.5 (tela cheia). Escolhida a opção que preserva a rastreabilidade. | `stage === 6` em `ViewMD.tsx`. |
| D12 | Insights e matriz de validação vêm só do documento demonstrativo e do modelo. Toda evidência é `[SLOT] … não verificada` ou `lacuna`. Valores da simulação rotulados "índice ilustrativo · não é medição". | Regra: nunca apresentar dado fictício como real. | `data/insights.ts`. |
| D13 | Caderno e Smartphone mostram um aviso até a fase F6. | Plano de execução §9. | `views/ViewPending.tsx`. |
| D14 | `dist/index.html` é versionado. | Permite revisar pelo Worker sem build local. | Adicionar `dist/` ao `.gitignore`. |
| D15 | URL inválida é reescrita para `?view=md&stage=0&beat=1` na carga. | §8 casos-limite. | `useUrlSync.ts`. |
| D16 | F4: a folha do documento é **um único elemento** em todas as fases; vira miniatura só por `transform` (x, y, scale). | §2.1 anima só transform/opacity; o teste e2e garante que o nó DOM não é trocado. | `DocumentViewer` (`thumb`). |
| D17 | "Marcações voam para os nós" (`layoutId`) foi trocado por: nós entram em sequência + hover no nó destaca a marcação na miniatura. | `layoutId` não funciona entre HTML (folha) e SVG (diagrama) com escala diferente. | `CausalDiagram` (`nodeIn`, `setTrace`). |
| D18 | Rastreabilidade: `lib/trace.ts` (índice id → parágrafo). Insights, afirmações e estoques citam ids da pauta; clique em "origem" ou numa linha da matriz destaca parágrafo e marcações na miniatura. | Gate F4 "mesma pauta rastreável nas seis fases". Testado em unidade e e2e (nenhuma entidade órfã). | `data/insights.ts`, `STOCK_VARS`. |
| D19 | Matriz de validação ganhou a coluna "Variáveis da pauta". | §7.5 Fase 04: "slots de evidência se ligam às variáveis". | `ValidationMatrix.tsx`. |
| D20 | F5: câmera do painel direito mede o alvo `[data-cam]` no DOM (coordenadas locais, sem a escala da viewport) e aplica `computeCamera` com zoom máx. 1.35. | §7.5. Medir evita números soltos por fase; a largura útil limita o zoom real a 1.09–1.35. | `localRect` em `lib/beats.ts`. |
| D21 | Plano de momentos é função pura `mdBeat(stage, beat, sub)`: 1 = card (1.0/1.0); 2 = engine 0.88 + zoom direito + resto esmaecido; 3 = entrega (1.0/1.0) com cartão "entrega" e card ✓. | §7.2. Testado: 3 momentos distintos em cada fase. | `lib/beats.ts`. |
| D22 | Fase 04, momento 2: 1,4 s com zoom 1.6 no pentágono (painel direito esmaecido), depois 0.88 + zoom na matriz. Com movimento reduzido, vai direto à matriz. | §7.2 "primeiro ao pentágono, depois à matriz". | `PENTAGON_HOLD` em `ViewMD.tsx`. |
| D23 | Foco do momento 2 por fase: 01 parágrafos; 02 nós dos ciclos B1/R1 (v4–v8); 03 gráfico da simulação (+ partículas nos fluxos); 04 matriz; 05 insights; 06 grade do plenário. | §7.1 "só o narrado tem cor". | `data-cam` nos componentes; `LOOP_FOCUS`. |
| D24 | Cartão "entrega" do momento 3 usa contagens tiradas do próprio documento (2 atores, 8 variáveis, 2 intervenções). | Nenhum número inventado. | `Delivery` em `ViewMD.tsx`. |
