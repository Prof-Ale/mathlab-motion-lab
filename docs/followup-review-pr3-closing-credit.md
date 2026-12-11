# Follow-up da revisão visual da PR #3

**Projeto:** MathLab Motion Lab  
**Branch:** `fix/final-scene-rendering-qa`  
**Data:** 2026-12-11  
**Escopo:** resposta ao apontamento P2 do Codex sobre a colisão entre a curva e o crédito da cena final.

## 1. Achado

A revisão automática identificou que a parábola cruzava o texto "MathLab Motion Lab" na cena `closing`, próximo à posição de tela (293, 158). O recorte da curva à área plotável não era suficiente para evitar essa colisão porque o subtítulo estava desenhado dentro da região vertical do gráfico.

## 2. Correção aplicada

Em `examples/funcao-quadratica/render.js`, o subtítulo das cenas permanece na posição original, mas o crédito da cena `closing` foi reposicionado para y = 1020, abaixo do limite inferior da área plotável (y = 960). A geometria, escala e amostragem da parábola não foram alteradas.

## 3. Regressão automatizada

O teste da cena final agora verifica:
- recorte da curva à área plotável;
- presença dos mais de 300 segmentos da curva;
- desenho dos quatro pontos notáveis;
- posicionamento de "MathLab Motion Lab" em y = 1020;
- ausência do crédito na posição antiga y = 158.

## 4. Estado da validação

A alteração de código e o teste foram publicados na branch da PR #3. A execução de `npm test` e a nova inspeção visual com capturas Chromium nas cinco resoluções devem ser confirmadas após a execução do runner/CI. Este documento não declara essas verificações como concluídas.

## 5. Critério para encerrar o apontamento

O apontamento P2 só deve ser considerado resolvido depois de confirmar visualmente, em 1920×1080, 1366×768, 1024×768, 768×1024 e 390×844, que o crédito está legível e separado da parábola na cena final (44,9 s e 45 s), sem introduzir cortes ou sobreposições em outras cenas.
