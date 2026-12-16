# Worker `polis-storyboard` — uma rota só

| Rota | Conteúdo | Origem |
|---|---|---|
| `/` | Player de slides ATO 01 a ATO 03 (cliques 02–59), roleta por ato, câmera e motion da planilha | `out/site/index.html` no GitHub (branch `claude/charming-clarke-51lfx4`) |
| `/img/NN.png` | Imagem Gemini opcional do clique NN; cobre a face quando existe | `out/img/NN.png` no mesmo branch |
| `/storyboard/` | Página de revisão (copy + prompts) | asset estático |
| `/roleta/*` | Redireciona 301 para `/` | — |

Gerar: `python3 -I scripts/build_site.py`, commitar e enviar. A rota `/` atualiza em ~60 s (cache).
Ir direto a um clique: `/#38`.
