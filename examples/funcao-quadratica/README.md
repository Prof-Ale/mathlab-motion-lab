# Função quadrática

Exemplo integrado da função quadrática `f(x) = x² − 4x + 3` (raízes 1 e 3, vértice (2, −1), concavidade para cima), com linha temporal de 45 segundos em 6 cenas.

- `model.js`: coeficientes, função, raízes, vértice, intercepto, eixo de simetria e cenas.
- `layout.js`: layout responsivo preservando a razão de escala x:y de 7:3 (280 px/unidade em x, 120 px/unidade em y).
- `render.js`: composição gráfica de cada cena.
- `index.html`: demonstração web com reprodução, pausa, reinício e busca temporal.

A validação das raízes, do vértice e da escala está em `tests/responsive-layout.test.js`; sirva a raiz do repositório por HTTP (ver README principal) e abra `/examples/funcao-quadratica/`.
