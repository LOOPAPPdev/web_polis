# Worker `polis-storyboard`

- `/` → player ATO 01 (asset estático, `out/site/index.html`)
- `/storyboard/` → página de revisão (asset estático)
- `/roleta/` → `templates/roleta-player.html`, lido do GitHub (branch `claude/charming-clarke-51lfx4`)
- `/roleta/out/ATO_0N_frames.json` e `/roleta/out/img/NN.png` → `out/` do mesmo branch

Imagem Gemini commitada em `out/img/<clique>.png` aparece no player em até ~60 s (cache).
Exemplo: `/roleta/?frames=out/ATO_01_frames.json#09`
