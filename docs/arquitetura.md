# Arquitetura do MathLab Motion Lab

## Visão geral

Separar conteúdo pedagógico, roteiro, linha temporal, renderização, áudio e validação para permitir evolução independente.

## Camadas

- **Modelo pedagógico:** objetivo, público, conhecimentos prévios, conceitos e representações.
- **Scene Engine:** valida intervalos, resolve cenas ativas e calcula tempo local.
- **Animation Engine:** desenha formas, textos, gráficos, trajetórias, camadas e transições.
- **Audio Engine:** camada futura para eventos sonoros sincronizados à linha temporal.
- **Validação:** verifica matemática, tempo, geometria, visual, acessibilidade e runtime.

## Scene Engine

`src/scene-engine.js` valida e ordena cenas. `renderAt(seconds)` devolve o instante solicitado, o índice de quadro mais próximo e as cenas ativas com tempo local e progresso normalizado. Os intervalos são semiabertos `[start, end)`. Sobreposições são permitidas para camadas intencionais.

## Animation Engine Canvas 2D

`src/animation-engine.js` recebe um Canvas, um Scene Engine e uma função `renderScene(ctx, scene, filmState)`. Cada chamada a `renderAt(seconds)` limpa o quadro e desenha novamente as cenas ativas. O motor não usa relógio do sistema, contagem de quadros anteriores ou estado visual acumulado como fonte de verdade.

`src/canvas2d.js` contém primitivas de desenho. `src/core/geometry.js` contém transformações entre coordenadas matemáticas e coordenadas de tela, além de amostragem de funções. A geometria lógica é independente da resolução física do dispositivo.

## Playback

`createPlaybackController` encapsula reproduzir, pausar, buscar, reiniciar e descartar. `requestAnimationFrame` agenda a atualização visual. O timestamp recebido determina o tempo decorrido do filme; a taxa de atualização do monitor não altera a velocidade da animação. Ao pausar ou buscar, o controlador reconstrói o quadro pelo instante explícito.

## Caso integrado: função quadrática

O exemplo `examples/funcao-quadratica/` separa:

- `model.js`: coeficientes, função, raízes, vértice, intercepto e cenas.
- `layout.js`: layout responsivo do plano cartesiano, preservando a razão de escala x:y de 7:3 (280 px/unidade em x e 120 px/unidade em y no desenho original) em todos os tamanhos.
- `render.js`: composição gráfica de cada cena.
- `index.html`: interface de reprodução, pausa, reinício e busca.

A função é `f(x) = x² − 4x + 3`, com raízes 1 e 3, vértice (2, −1), eixo de simetria x = 2 e intercepto vertical (0, 3).

## Princípios de implementação

- Dados matemáticos não ficam escondidos em comandos de desenho.
- O modelo descreve o conteúdo; a cena define quando aparece; o renderer determina como desenhar.
- A mesma chamada de renderização no mesmo instante deve produzir o mesmo estado visual.
- O áudio futuro consumirá a mesma linha temporal sem comandar o estado do quadro.
- Testes matemáticos independem da aparência.

## Limitações atuais

Ainda não há Audio Engine, exportação de vídeo nem editor visual. A adaptação de densidade de pixels existe: a engine aceita `pixelRatio` e `resize(largura, altura, pixelRatio)`, e a demonstração usa `window.devicePixelRatio` (limitado a 3), desenhando em pixels CSS. A captura visual em navegador existe como script manual (`tests/visual-audit/capture-pr3.py`), mas não é uma suíte de regressão visual executada no CI. Os testes de Canvas usam contexto simulado e verificam o contrato de chamadas, não a qualidade estética dos pixels.

## Próximas etapas

1. Auditoria visual em navegadores e tamanhos de tela distintos.
2. Refinar transições e composição com base na inspeção de quadros.
3. Implementar Audio Engine orientado a eventos temporais.
4. Criar pipeline de renderização e exportação após validar o protótipo.
