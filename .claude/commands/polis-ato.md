---
description: Gera todos os cliques de um ato POLIS a partir da planilha v2 — copy, handoff, auditoria WCAG e prompts Gemini, validados por script.
argument-hint: "[ATO 01 | ATO 0 | ATO 02 | ATO 03]"
---

# /polis-ato

Gerar o storyboard visual do ato `$ARGUMENTS`, um quadro por clique.
Se `$ARGUMENTS` estiver vazio, usar `ATO 01`.

## 1. Fonte única

- A fonte MUST ser a planilha Google Sheets **"POLIS — Storyboard & Motion System v2"**.
  - ID: `1N5vZjAdOcRGU0XbSiKnjLmLvR0dQ5E1rJurOi4FPaiQ`
  - Aba: `Cenas`, intervalo `A1:AS200`.
- Ler a planilha com a ferramenta de Google Sheets disponível na sessão (`get_values`). Gravar a resposta crua em `data/cenas.json`.
- SE não houver ferramenta de Google Sheets, ENTÃO ler `data/cenas.csv` (exportação da aba `Cenas`). SE o arquivo não existir, ENTÃO parar e pedir a exportação.
- MUST NOT usar `POLIS_storyboard_motion_system.csv`, a aba `Legado CSV` nem a cópia de 7 abas com o mesmo nome. Essas fontes são o v1.
- Ler também as abas `Cards`, `Pendências` e `Cruzamento` quando a cena citar card, pendência ou conflito.

## 2. Plano de cliques (gate 1)

Executar:

```bash
python3 -I scripts/polis_frames.py plan --cenas data/cenas.json --ato "$ARGUMENTS" --out out/plan.json
```

- O script ordena as cenas por `ordem`, expande `click_inicio..click_fim` e lê a ação de cada clique em `storyboard_tecnico` (`C02: …`).
- SE o script sair com código 1, ENTÃO parar, mostrar as falhas e não gerar quadros. Lacuna, colisão ou clique sem ação é decisão do usuário.

## 3. Grade do slide (do croqui do usuário)

Slide 1920 × 1080. Grade de 12 colunas de 118 px, medianiz de 24 px.

| Zona | Caixa (px) | Conteúdo |
|---|---|---|
| Área segura | 120,120 → 1800,960 | toda a cena |
| Palco (arco) | centro x 960, base y 880, 1120 × 460 | só elementos visuais; 3D pode transbordar até 40 px |
| Z1 Título | 120,120 → 1090,400 | H1 e H2 |
| Z2 Dados | 1398,120 → 1800,444 | até 2 cartões numéricos |
| Z3 Legenda | 320,896 → 1600,952 | legenda e estado da evidência |

## 4. Copy por clique (skill `design:ux-copy`)

Carregar a skill `design:ux-copy` antes de escrever. Escrever em português, linguagem controlada (ASD-STE100): frases curtas, voz ativa, um termo por conceito.

- **H1:** 3 a 4 palavras. Constante dentro da cena. Derivar de `palavra_central`, `cena_titulo` e `ideia_central`. Sem caixa-alta, sem dêixis ("aqui", "isto").
- **H2:** 2 a 3 frases de 8 a 10 palavras. Muda a cada clique e diz o que aquele clique revela. Fontes: `texto`, `bullet_1..3`, a ação do clique.
- **Números:** MUST NOT aparecer no H1 nem no H2. Vão para os cartões Z2.
- **Cartões Z2:** no máximo 2. Campos `value`, `label` (até 6 palavras), `source`. SE `status_evidencia` disser A INVESTIGAR, A VALIDAR, A SELECIONAR ou DEMONSTRATIVO, ENTÃO `value` = `[X]`. MUST NOT inventar número.
- **Legenda Z3:** até 10 palavras. Indica o estado da evidência (ex.: "Pauta real a selecionar.").
- **Alt:** uma frase que descreve o quadro para leitor de tela.
- Marcar cada afirmação como fato, hipótese ou recomendação, seguindo os marcadores `[HIPÓTESE]`, `[PROPOSTA]` e `[RECOMENDAÇÃO]` da planilha.

## 5. Acessibilidade (skill `design:accessibility-review`)

Carregar a skill `design:accessibility-review`. Por quadro:

- Texto: contraste ≥ 4,5:1. Gráfico: contraste ≥ 3:1. O script calcula.
- Significado MUST NOT depender só de cor: usar forma, traço ou rótulo também.
- Todo texto é camada viva sobre a imagem (WCAG 1.4.5). A imagem gerada não leva texto.
- Animação acima de 5 s precisa de pausa e de `prefers-reduced-motion`.
- SE `cor_elemento` disser "token A DEFINIR", ENTÃO usar `#000000` para traço e `#6B6B73` para secundário, e registrar a pendência.

## 6. Prompt Gemini por clique

Inglês. Exatamente 3 parágrafos.

**Parágrafo 1 — tela e zonas.** Copiar literalmente e não editar:

> Render a single still frame at 1920 by 1080 pixels, 16:9, intended as the artwork layer of a presentation slide. Compose everything inside a safe area inset 120 px from every edge. All artwork belongs to one dome-shaped stage: an elliptical arc 1120 px wide and 460 px tall, horizontally centred at x 960, with its flat base resting on y 880. The upper-left region from x 120 to x 1090 and y 120 to y 400 stays completely empty, and so does the upper-right region from x 1398 to x 1800 and y 120 to y 444: flat background colour only. Keep a clean horizontal band from y 896 to y 952. Nothing may enter those three regions, because live typography is layered over them afterwards.

**Parágrafo 2 — assunto do clique.** Descrever o estado do palco naquele clique, a partir de `elemento`, da ação do clique, de `metalinguagem_figurativa`, `angulo_camera` e `imagem_ref`. No segundo clique em diante de uma cena, começar por "Same stage as the previous frame, now …" para manter a continuidade. Descrever geometria, quantidades e posições. Sem adjetivos vagos.

**Parágrafo 3 — estilo e proibições.** Cores de `cor_fundo` e `cor_elemento` em hex, cada uma com seu papel. Estilo tipográfico internacional (Swiss Style). Terminar sempre com: "Keep the outer 80 px at both ends of the stage free of any element, so the image works as one face of a rotating drum. Keep every fill flat with hard edges: no gradients, no drop shadows, no glow, no photographic elements. Render absolutely no text, numerals, letters, labels, legends, watermarks or logos anywhere in the image. Output one PNG at 1920 by 1080 in sRGB."

Restrições de conteúdo:
- Foto real, bandeira, logo de instituição ou plenário real (ex.: A1-S04, A2-S01): MUST NOT ser gerado. Reservar um retângulo vazio com borda fina para o arquivo licenciado.
- Logo POLIS (pentágono e P): MUST NOT ser desenhado. Reservar uma área vazia para o SVG original.
- Balões de reclamação, citações e evidências: só formas vazias. O texto real entra depois, com fonte.
- Pessoas: silhueta ou mão genérica, nunca rosto identificável.

## 6b. Transição roleta

O palco é uma janela fixa em arco. Atrás dela gira um tambor 3D com **uma face por cena do ato**. As zonas Z1, Z2 e Z3 nunca giram; o texto troca sincronizado com o giro.

| Situação | `transition.type` | Comportamento |
|---|---|---|
| 1º clique do ato | `entrada` | tambor parado na face 0; texto entra por fade |
| 1º clique de uma cena nova | `roleta` | tambor gira um passo; o texto sai, troca no meio do giro e entra |
| demais cliques da cena | `intra` | sem giro; crossfade da imagem da face e do texto |

- O plano (`out/plan.json`) já traz `drum.faces`, `drum.step_deg` (360 ÷ N), `drum.radius_px` e o `transition` esperado de cada clique. Copiar esses valores; MUST NOT calcular de outra forma.
- Raio: r = 560 ÷ tan(180° ÷ N). ATO 01 = 5 faces, 72°, 770,8 px. ATO 02 = 8 faces, 45°, 1352 px.
- Tempo do giro: 0,95 s, `power3.inOut`. Texto: sai em 0–0,30 s (opacidade 0, y −8 px), troca em 0,45 s, entra em 0,55–0,95 s.
- `prefers-reduced-motion: reduce`: sem giro; troca direta em 200 ms.
- Pausa visível (WCAG 2.2.2), `aria-live="polite"` em Z1, navegação por teclado (← → PageUp PageDown), foco visível de 3 px.
- Player de referência: `templates/roleta-player.html`. Ele lê `out/<ato>_frames.json` e as imagens `out/img/<clique>.png`.

## 7. Validação (gate 2)

Gravar todos os quadros em `out/<ato>_frames.json`:

```json
{"ato": "ATO 01", "source": {"spreadsheet_id": "1N5vZjAdOcRGU0XbSiKnjLmLvR0dQ5E1rJurOi4FPaiQ", "tab": "Cenas"},
 "frames": [{"click": "02", "scene_id": "POLIS-A1-S01", "h1": "", "h2": "", "cards": [{"value": "[X]", "label": "", "source": ""}],
             "caption": "", "alt": "", "colors": {"bg": "#FFFFFF", "text": "#000000", "graphics": ["#000000"]},
             "transition": {"type": "roleta", "face": 1, "step_deg": 45.0, "dir": 1},
             "prompt_en": "p1\n\np2\n\np3"}]}
```

Executar:

```bash
python3 -I scripts/polis_frames.py check --frames out/<ato>_frames.json --plan out/plan.json
```

- SE houver falha, ENTÃO corrigir o quadro e executar de novo. MUST NOT entregar com o código de saída 1.
- O script não verifica o idioma de um prompt sem acentos. Conferir à mão que os prompts estão em inglês.

## 8. Entrega no chat

Na ordem dos cliques, por cena:

1. Título `### <scene_id> — <cena_titulo> (cliques NN–NN)`.
2. Tabela da copy: `Clique | Transição | H1 | H2 | Cartões Z2 | Legenda Z3`.
3. Um bloco ` ```markdown ` por clique, com o prompt Gemini, precedido de `**Clique NN**`.

No fim:
- O resultado da validação (quantos quadros, OK ou falhas).
- As pendências encontradas (fontes A INVESTIGAR, tokens A DEFINIR, fotos com licença).
- Gravar também `out/<ato>_frames.md` com o mesmo conteúdo.

## 9. Parada

Parar e perguntar ao usuário só quando:
- o gate 1 falhar;
- uma cena exigir dado real que a planilha marca como bloqueante (ex.: A1-S04, "não usar balões fictícios como se fossem reais").

Nos outros casos, decidir, marcar `[PROPOSTA]` e seguir.
