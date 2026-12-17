# POLIS Agent Engine — protótipo interativo

Protótipo das três views (Documento, Caderno, Smartphone) do POLIS Agent Engine.
**Todo conteúdo é fictício** e exibe o selo `EXEMPLO DEMONSTRATIVO`.

## Rodar
```bash
npm install
npm run dev        # desenvolvimento
npm run typecheck  # TypeScript strict
npm test           # Vitest (unidade)
npm run build      # gera dist/index.html (arquivo único, offline)
npx playwright test --trace off   # e2e + capturas em test-results/shots
```

## URL
`?view=md|caderno|mobile&stage=0..6&beat=1..3` · depuração: `&debug=empty|error|loading`.

## Teclado
`→` `Espaço` `PageDown` próximo · `←` `PageUp` anterior · `1`–`6` fase · `0` `Esc` visão geral · `V` view · `R` reiniciar.

## Estado do plano (§9)
| Fase | Estado |
|---|---|
| F0 scaffold + tokens | ✅ |
| F1 dados, store, loops, simulação, geometria | ✅ 17 testes |
| F2 engine e conectores | ✅ sem sobreposição (unidade + e2e) |
| F3 view MD estática, 7 estados | ✅ aprovada |
| F4 transformações do documento | ✅ pauta rastreável nas 6 fases (7 testes de unidade + 9 e2e) |
| F5 motion, foco e câmera | ✅ 3 momentos × 6 fases, zoom sem corte em 1920×1080 e 1366×768 |
| F6 views Caderno e Smartphone | ✅ estado preservado ao trocar; storyboard 3 × 19 |
| F7 | pendente |

## Entregáveis DS-01…DS-06
Documentação completa na fase F7. Tokens: `src/tokens/` · decisões: `DECISIONS.md`.
