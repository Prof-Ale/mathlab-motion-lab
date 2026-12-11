# Plano de validação

## Matemática e ciência

- Recalcular resultados por método independente.
- Testar sinais e casos de borda.
- Conferir unidades, escalas, eixos e pontos.
- Verificar coerência entre fórmula, texto, tabela e gráfico.
- Documentar fontes para afirmações externas.

## Tempo e reprodução

- Testar início, meio, fim e limites entre cenas.
- Executar busca temporal em ordem crescente e decrescente.
- Repetir o mesmo instante e comparar o resultado.
- Verificar pausa, reinício e duração.
- Testar comportamento com aba em segundo plano.

## Auditoria visual

Inspecionar início e fim de cada cena, transições, momentos de maior densidade visual e quadro final.

Verificar colisões, cortes, legibilidade, contraste, hierarquia, coerência gráfica e continuidade dos elementos.

## Áudio

- Testar com áudio habilitado e desabilitado.
- Verificar clipping, níveis relativos e sincronização.
- Testar restrições de autoplay do navegador.
- Registrar limitações de renderização offline.

## Runtime

- Verificar erros e avisos relevantes no console.
- Testar carregamento com e sem recursos externos quando aplicável.
- Testar navegadores-alvo.
- Verificar memória, fluidez e comportamento responsivo.

## Relatório

Cada auditoria deve registrar versão, commit, ambiente, navegador, procedimentos, resultados, limitações, evidências, responsável e data.

## Regra de honestidade

Não marcar como aprovado um teste que não foi executado. Distinguir teste automatizado, inspeção visual humana e hipótese ainda não verificada.
