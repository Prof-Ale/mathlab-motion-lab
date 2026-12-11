# Relatório de validação final da PR #3

**Projeto:** `Prof-Ale/mathlab-motion-lab`  
**Branch:** `fix/final-scene-rendering-qa`  
**Commit auditado:** `804f05851f86cc2a0010947d2342e34998ea352e`  
**Data:** 2026-12-11  

## Ambiente e procedimento

- Windows, Node.js `v26.13.1`, npm `11.20.0`.
- Chromium via Playwright `1.57.0`, servidor HTTP local.
- Código lido: `render.js`, `model.js`, `src/scene-engine.js`, `src/animation-engine.js` e `tests/animation-engine.test.js`.
- A demonstração foi aberta em navegador; foram verificadas console, erros de página, respostas HTTP, controles e linha do tempo.

## Testes automatizados

Comando: `npm test`  
Saída real: **19 testes, 19 aprovados, 0 falhas** (`tests 19`, `pass 19`, `fail 0`).

Foi acrescentado teste de regressão para manter a cena `closing` visível no instante exato `45 s`. O teste existente de fim exclusivo para cenas comuns permanece aprovado.

## Capturas reais

Foram produzidas e inspecionadas individualmente dez capturas em `outputs/validacao-final-pr3/`:

1. `1920x1080-44_9s.png`
2. `1920x1080-45s.png`
3. `1366x768-44_9s.png`
4. `1366x768-45s.png`
5. `1024x768-44_9s.png`
6. `1024x768-45s.png`
7. `768x1024-44_9s.png`
8. `768x1024-45s.png`
9. `390x844-44_9s.png`
10. `390x844-45s.png`

`audit-results.json` registra instantes, dimensões, retângulos do canvas e verificações do navegador.

## Resultado visual

| Critério | Resultado |
|---|---|
| Parábola não atravessa o crédito | Aprovado; o crédito está abaixo da área plotável. |
| Crédito completamente visível | Aprovado nas cinco resoluções e nos dois instantes. |
| Texto sem corte nas bordas | Aprovado; não houve overflow horizontal ou vertical. |
| Curva, raízes, vértice e intercepto | Aprovado na cena final. |
| Eixos e rótulos sem sobreposição crítica | Aprovado. |
| Telas menores | Aprovado com ressalva: em 390×844 os rótulos ficam pequenos, mas não cortados. |
| Equilíbrio visual | Aprovado em desktop/tablet; funcional no mobile. |

## Revisão das cenas anteriores

As cenas `opening`, `expression`, `graph`, `roots` e `vertex` mantêm seus subtítulos originais. O reposicionamento é condicional apenas à cena `closing`; a correção de endpoint também só mantém a cena final no instante terminal.

## Verificações funcionais

- Console JavaScript: nenhum erro.
- `pageerror`: nenhum.
- Respostas HTTP com status de falha: nenhuma.
- Reiniciar retorna a `0`.
- Reproduzir/pausar funcionou; pausa registrada em `0,15 s` nesta execução.
- Buscar refletiu `28,00 s` corretamente.
- `45,00 s` mantém a cena final visível.

## Problemas encontrados e correções

1. No commit de referência, o trecho que deveria definir `subtitleY` continha sequências `\\n` literais dentro do comentário; o crédito permanecia em `y=158`. Corrigido em `render.js`, com teste que exige `y=1020`.
2. A filtragem genérica deixava a tela vazia em `45,00 s`. A cena final agora declara `holdAtEnd: true`, e o Scene Engine a mantém apenas no endpoint terminal; cenas comuns continuam com fim exclusivo. Teste de regressão incluído.

## Resultado do apontamento P2

**Resolvido.** A parábola não atravessa mais “MathLab Motion Lab”, e o crédito permanece visível abaixo da área plotável em `44,90 s` e `45,00 s` nas cinco resoluções.

## Classificação final

**APROVADO COM RESSALVAS.** Não há bloqueios técnicos ou visuais para a PR. A ressalva restante é a legibilidade reduzida dos rótulos do canvas em `390×844`.

## Limitações

Validação feita em Chromium; não incluiu outros motores, leitor de tela real ou exportação de vídeo. A captura mobile confirma a composição, mas não substitui avaliação tipográfica dedicada para uso prolongado em telas pequenas.
