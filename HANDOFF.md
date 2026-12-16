# Handoff — POLIS storyboard visual (Claude Code)

Data: 16/12/2026. Origem: sessão no Claude (projeto PolisParlament).

## Objetivo

Gerar, ato por ato, um quadro por clique da apresentação POLIS: copy em português, auditoria WCAG 2.1 AA, prompt Gemini em inglês e transição roleta. Fonte única: a planilha v2.

## Estado

| Ato | Cenas | Cliques | Faces / passo | Estado |
|---|---|---|---|---|
| ATO 0 | 1 | 01 | sem tambor | pendente |
| ATO 01 | 5 | 02–21 | 5 / 72° | feito (informado pelo usuário), **sem a transição roleta** |
| ATO 02 | 8 | 22–48 | 8 / 45° | **próximo** |
| ATO 03 | 3 | 49–59 | 3 / 120° | pendente |

## Tarefa agora

1. Instalar o pacote na raiz do repositório (`.claude/`, `scripts/`, `templates/`, `data/`, `out/`).
2. Rodar `/polis-ato ATO 02`.
3. Revalidar o ATO 01 com a nova regra de transição: rodar `plan` do ATO 01 e acrescentar `transition` aos quadros existentes. Acrescentar também a cláusula "rotating drum" aos prompts das faces e rodar `check`.
4. Gerar as imagens no Gemini, salvar em `out/img/<clique>.png` e abrir `templates/roleta-player.html?frames=out/ATO_02_frames.json`.

## Fonte de dados

- Google Sheets "POLIS — Storyboard & Motion System v2", ID `1N5vZjAdOcRGU0XbSiKnjLmLvR0dQ5E1rJurOi4FPaiQ`, aba `Cenas`.
- MUST NOT usar o CSV v1, a aba `Legado CSV` ou a cópia de 7 abas (ID `1rhfi6Jx…`).

## Decisões tomadas

| ID | Decisão |
|---|---|
| D-01 | Texto é camada viva; a imagem gerada não leva texto (WCAG 1.4.5). |
| D-02 | Grade do croqui: área segura 120 px; palco em arco de 1120 × 460 px, base em y 880; Z1, Z2 e Z3 fixos. |
| D-03 | H1 de 3 a 4 palavras; H2 de 2 a 3 frases de 8 a 10 palavras; números só nos cartões Z2. |
| D-04 | Prompt Gemini com 3 parágrafos em inglês; o parágrafo 1 é literal. |
| D-05 | Roleta: uma face por cena; gira só na troca de cena; clique dentro da cena = crossfade. |
| D-06 | Valor sem fonte validada = `[X]`. Foto real, bandeira e logo POLIS não são gerados; o prompt reserva o espaço. |

## Pendências do usuário

| ID | Pendência | Bloqueia |
|---|---|---|
| P-01 | Paleta final: a planilha marca vários tokens como "A DEFINIR" | arte final |
| P-02 | Cliques 25–29 e 56–59 marcados `[PROPOSTA]` na planilha | contagem final |
| P-03 | Fotos e citações reais de A1-S04 e A2-S01, com licença | publicação |
| P-04 | Confirmar a roleta por cena (e não por clique) | nada; é o padrão |

## Critérios de aceite

- `plan` sai com código 0 para o ato.
- `check` sai com código 0, com `--plan`.
- Cada clique tem 1 bloco de prompt no chat e 1 linha na tabela de copy.
- O player abre o ato, gira nas trocas de cena, respeita `prefers-reduced-motion` e tem pausa.

## Limites conhecidos

- O script não detecta prompt em português sem acentos.
- O player não foi testado em navegador nesta sessão (sem rede para o GSAP). Só a sintaxe do JavaScript foi verificada.
