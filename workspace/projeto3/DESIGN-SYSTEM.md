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

## Animação do logo (7,4 s, loop)

`Pentágono → Metamorfose → Expansão → Revelação → Recolhimento → Reversa → Pentágono`.
Motor: `polis-logo.js` (JS puro). QA da linha do tempo: `/projeto3/?qa=1#01`. Velocidade: `?speed=0.5`.
