# POLIS — Projeto 3 · Sistema de design

Fonte única: `polis-ds.css`. Origem: slide 01, a animação do logo.

```mermaid
flowchart LR
  A[Slide 01<br/>animação do logo] --> B[polis-ds.css<br/>tokens primitivos]
  B --> C[tokens semânticos<br/>--c-* --f-*]
  C --> D[Slides 02…N]
  E[Design concorrente<br/>ex.: Modernist, Workspace v1] --> F[Adaptador<br/>camada 4]
  F --> C
```

## Regras

| ID | Regra |
|---|---|
| DS-01 | Todo slide MUST usar só tokens `--c-*`, `--f-*` e `--polis-*`. Hex solto é proibido. |
| DS-02 | QUANDO chegar um design concorrente, ENTÃO as variáveis dele MUST ser mapeadas na camada 4 de `polis-ds.css`. Cor, fonte e raio externos não passam direto. |
| DS-03 | Movimento MUST usar só as três curvas: `inout`, `out`, `settle`. |
| DS-04 | IF `prefers-reduced-motion: reduce`, THEN o slide 01 mostra o lockup completo, parado. |
| DS-05 | Animação em loop MUST ter botão Pausar (WCAG 2.2.2). Atalho: Espaço ou K no slide 01. |
| DS-06 | Texto mínimo 24 px no canvas 1920×1080. |

## Tokens

| Token | Valor | Contraste em branco | Uso |
|---|---|---|---|
| `--polis-ink` | `#1E2226` | 16.0:1 | símbolo P, texto |
| `--polis-navy` | `#0C2779` | 13.3:1 | faixa "INTELIGÊNCIA", destaque forte, fato |
| `--polis-blue` | `#1462CF` | 5.7:1 | faixa "POLIS", acento, foco, proposta |
| `--polis-red` | `#D7191F` | 5.2:1 | faixa "GLOBAL", alerta |
| `--polis-gray-700` | `#5A5F68` | 6.4:1 | texto secundário, hipótese |
| `--polis-3d-mass` | `#33496F` | — | cadeiras e tribuna 3D |
| `--polis-3d-faint` | `#9AA0A8` | — | anéis externos 3D (decorativo) |
| Display | Source Serif 4 · 600/700/800 | — | títulos, logo |
| Texto | IBM Plex Sans · 400/500/600 | — | corpo, interface |
| Escala | 96 / 76 / 44 / 30 / 24 px | — | display, h1, h2, corpo, legenda |

## Adaptadores ativos

| Origem | Variável externa | Vira |
|---|---|---|
| Workspace v1 | `--k --g --b --w --l` | ink, gray-700, blue, white, gray-200 |
| Modernist (Insumo B) | `--color-accent` `#ec3013` | `--polis-blue` |
| Modernist (Insumo B) | `--color-accent-2` | `--polis-red` |
| Modernist (Insumo B) | `--font-heading` Archivo | Source Serif 4 |
| Insumo B · 3D | fundo `#05070D`, névoa escura | `--polis-white`, névoa branca |
| Insumo B · 3D | anéis `#EC3013 #DCE7F8 #4A9BEA #2F6FDB #B8C2D1 #52627A` | red, ink, blue, navy, gray-700, 3d-faint |
| Insumo B · 3D | telão `#0B1F4B`, moldura `#B8C2D1` | navy, gray-700 |
| Insumo B · 3D | nós `#DCE7F8`, carros claros, chão `#0A101D` | ink, ink, gray-200 |
| Insumo B · 3D | prédios `#1E2D4C` `#33496F`, mar `#12306A` | 3d-mass-2, 3d-mass, navy |

## Sequência dos slides

```mermaid
flowchart LR
  S1[01 Abertura<br/>P + INTELIGÊNCIA / SISTÊMICA / LEGISLATIVA] -->|logo termina no pentágono| S2[02–06<br/>1 Decisão]
  S2 --> S3[07–11<br/>2 Complexidade] --> S4[12–16<br/>3 Cenários] --> S5[17–19<br/>4 Transformação]
  S5 --> S6[20–26<br/>5 Produto] --> S7[27–29<br/>6 Plenário] --> S8[30–32<br/>7 Síntese] --> S9[33 Insumos]
```

| Regra | Como é cumprida |
|---|---|
| Importar 100% das cenas do Insumo B | `scripts/build_projeto3_cenas.py` copia constantes, formas e `cfg()` dos 31 passos, sem alteração → `insumo-b-cenas.js` |
| Nenhum texto nem painel | Rótulos 3D, títulos, cartões, celular com telas e controles não são importados; só ids |
| Fundo branco | Fundo e névoa brancos; cores pelo adaptador Insumo B 3D |
| O domo nunca corta | A cada quadro, a câmera mantém o ângulo do Insumo B e ajusta distância e centro para todo ponto visível caber na meia elipse 1200×500 (base y 880). Medido: pior ponto 0,81 de 1,0 nos 31 passos e nas transições |
| 01 → 02 sem corte | O logo avança até o pentágono; o palco começa no mesmo pentágono e o divide nos anéis de 1a |

Teste: `PolisStage` expõe `stage.check()` (≤ 1 = dentro do domo).

## Animação do logo (7,4 s, loop)

`Pentágono → Metamorfose → Expansão → Revelação → Recolhimento → Reversa → Pentágono`.
Motor: `polis-logo.js` (JS puro). QA da linha do tempo: `/projeto3/?qa=1#01`. Velocidade: `?speed=0.5`.
