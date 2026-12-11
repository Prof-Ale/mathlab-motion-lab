# Relatório de validação final da PR #3

**Projeto:** `Prof-Ale/mathlab-motion-lab`  
**Branch:** `fix/final-scene-rendering-qa`  
**Commit de código validado:** `e3110d19ef757d0ad95b8b8e62e7fb838a265169`  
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

## Proveniência e disponibilidade das evidências

A execução do Codex informou que as dez capturas foram geradas e inspecionadas localmente em `outputs/validacao-final-pr3/`. Essa pasta e o arquivo `audit-results.json` não foram incluídos nos arquivos versionados da PR, e não há artefato anexado à execução do GitHub Actions. Portanto, as imagens e o JSON não estão disponíveis para reprodução ou inspeção independente por quem consulta este repositório. O resultado visual acima deve ser entendido como registro da inspeção declarada pelo executor, não como evidência visual preservada nesta PR.

A execução do GitHub Actions associada à PR concluiu o job `node-tests` com sucesso: [run 48854145875](https://github.com/Prof-Ale/mathlab-motion-lab/actions/runs/48854145875). O log confirma `npm test`, 19 testes aprovados e zero falhas. Esse workflow não produziu artefatos de captura.

A revisão automatizada do Codex para o commit `e3110d19` não foi concluída por limite de uso do serviço. O apontamento P2 anterior está desatualizado em relação ao código atual, mas permanece sem resolução formal no painel de threads da PR. A revisão final por Codex, portanto, não está aprovada.

## Classificação final

**APROVADO COM RESSALVAS, quanto aos testes automatizados e às correções de código.** A inspeção visual foi declarada pelo executor, mas suas capturas não estão preservadas nesta PR e não puderam ser verificadas independentemente nesta auditoria. A ressalva de legibilidade dos rótulos em `390×844` permanece. Não considerar esta classificação como autorização de merge até que as evidências visuais sejam anexadas ou a limitação seja formalmente aceita pelos responsáveis.

## Limitações

Validação feita em Chromium; não incluiu outros motores, leitor de tela real ou exportação de vídeo. A captura mobile confirma a composição, mas não substitui avaliação tipográfica dedicada para uso prolongado em telas pequenas.
