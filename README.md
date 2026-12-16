# /polis-ato — comando Claude Code

Gera um quadro por clique de um ato POLIS a partir da planilha v2.

## Instalar
Copiar para a raiz do repositório POLIS:
- `.claude/commands/polis-ato.md`
- `scripts/polis_frames.py`
- `data/` e `out/` (pastas de trabalho)

## Usar
```
/polis-ato ATO 01
```

## Gates
1. `plan`: verifica a continuidade dos cliques na aba Cenas e a ação de cada clique.
2. `check`: verifica H1, H2, cartões, legenda, alt, contraste e prompt.

Teste local:
```
python3 -I scripts/polis_frames.py plan --cenas tests/cenas_ato02.json --ato "ATO 02" --out out/plan.json
```

Ver HANDOFF.md para estado, decisões e próximos passos.
