# Relatório de auditoria visual v0.2.1

**Projeto:** MathLab Motion Lab  
**Escopo:** demonstração de função quadrática `f(x) = x² − 4x + 3`, branch `fix/final-scene-rendering-qa`, PR #3.  
**Data:** 2026-12-11  

## 1. Escopo

Foram auditados o Scene Engine, o Animation Engine, o renderer Canvas 2D, a demonstração `examples/funcao-quadratica/`, os controles de reprodução e os testes existentes. Audio Engine e exportação de vídeo ficaram fora do escopo.

## 2. Ambiente

- Node.js 26.13.0; npm 11.20.0.
- Playwright instalado somente em `work/audit-runner/`, sem alteração das dependências de produção.
- Chromium headless do Playwright 160.0.8195.19.
- Servidor HTTP local Node.js em `127.0.0.1:4173`.
- Capturas geradas em `outputs/auditoria-visual-v0.2.1/`.

## 3. Resoluções e capturas

Foram produzidas 45 capturas reais: os instantes `0`, `6`, `15`, `24`, `28`, `35`, `42`, `44.9` e `45` segundos nas resoluções `1920×1080`, `1366×768`, `1024×768`, `768×1024` e `390×844`.

O nome segue `resolução-instante.png`, por exemplo:

- `1920x1080-0s.png`
- `1920x1080-24s.png`
- `1920x1080-42s.png`
- `390x844-42s.png`
- `1920x1080-45s.png`

Os resultados automatizados estão em `outputs/auditoria-visual-v0.2.1/audit-results.json`.

## 4. Auditoria matemática

**Resultado: aprovado.** A implementação confirma `a = 1`, `b = −4`, `c = 3`, raízes `1` e `3`, vértice `(2, −1)`, intercepto vertical `(0, 3)`, eixo `x = 2` e concavidade para cima. A amostragem usa a mesma função do modelo e os pontos notáveis são convertidos pelo mesmo viewport.

## 5. Auditoria visual

**Resultado: aprovado após correção.** A curva, grade, eixos e marcadores permanecem dentro da área de plotagem. A correção aplicada recorta a curva ao retângulo do gráfico; antes disso, os trechos com `x = −1` e `x = 5` ultrapassavam o limite `y = 5` e invadiam o título em cenas de construção.

Em telas largas não foram observados cortes da interface, sobreposições críticas ou perda dos pontos notáveis. Em `390×844`, o Canvas se adapta sem overflow horizontal, mas o conteúdo interno fica pequeno para leitura confortável; a alternativa textual do Canvas permanece disponível.

## 6. Auditoria pedagógica

**Resultado: adequado com observação.** A sequência expressão → construção → raízes → vértice/eixo → síntese é coerente. Os rótulos essenciais aparecem sem depender de áudio e a cena final mantém o gráfico visível. A síntese poderia ganhar uma tabela ou frase explícita relacionando `f(x)=0` às raízes, mas isso não impede o uso didático atual.

## 7. Acessibilidade

- Controles possuem texto visível e são focáveis por teclado.
- O teste confirmou foco no botão `play` e uso do controle de faixa.
- O Canvas possui `role="img"`, `aria-label` matematicamente descritivo e texto equivalente fora do Canvas.
- Não houve overflow nas cinco resoluções.
- Não existe regra explícita para `prefers-reduced-motion`; como a reprodução é iniciada pelo usuário e há pausa e busca manual, classificado como **Baixo**, não como bloqueio.

## 8. Problemas encontrados

| Classificação | Achado | Estado |
|---|---|---|
| Moderado | Curva extrapolava a área do gráfico e podia atravessar o título durante a construção. | Corrigido com recorte do plot. |
| Moderado | Rótulos e números ficam muito pequenos em `390×844`. | Mantido como limitação responsiva; há alternativa textual. |
| Baixo | Ausência de regra explícita de `prefers-reduced-motion`. | Mantido como melhoria futura; reprodução é opt-in e pausável. |

Não foram encontrados achados críticos ou altos.

## 9. Correções executadas

- `examples/funcao-quadratica/render.js`: recorte da curva ao retângulo da área de plotagem.
- `tests/animation-engine.test.js`: mock Canvas ampliado e regressão para verificar que o recorte é aplicado, mantendo curva e quatro pontos notáveis.

## 10. Testes executados

`npm test` passou com **18/18 testes**, sem falhas.

O runner Playwright confirmou:

- 45 capturas produzidas.
- Nenhum erro JavaScript de página.
- Nenhum erro de console.
- Nenhuma resposta HTTP 4xx/5xx.
- Reinício retornando `0`.
- Pausa após reprodução mantendo o instante observado.
- Busca manual chegando a `28,00 s`.

## 11. Limitações

Não foram testados navegadores diferentes do Chromium headless, leitores de tela reais, áudio ou exportação de vídeo. A inspeção de pixels foi visual e amostral nas capturas listadas; não constitui teste de acessibilidade automatizado completo.

## 12. Parecer técnico

**Parecer: aprovada com ressalvas para uso didático em telas médias e grandes.** A matemática, a renderização corrigida, os controles e a responsividade estrutural foram verificados. A versão não deve ser chamada de plenamente aprovada para leitura confortável em telas de `390×844` sem uma recomposição móvel específica.
