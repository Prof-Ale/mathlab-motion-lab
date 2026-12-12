# Decisões técnicas v0.2.2: layout responsivo da função quadrática

**Contexto:** PR #3, branch `fix/final-scene-rendering-qa`. A validação visual anterior aprovou a lógica (19/19 testes) e reprovou a legibilidade em telas menores.
**Escopo:** apenas apresentação. A função, as raízes, o vértice, o intercepto, o eixo de simetria, os tempos das cenas e os controles de reprodução não foram alterados.

## 1. Causas encontradas

| Problema | Causa no código |
|---|---|
| Texto ilegível em 390×844, 768×1024 e 1024×768 | O canvas era fixo em 1920×1080 e apenas escalado por CSS (`width:100%`). Fontes de 14 a 24 px lógicos viravam 2,5 a 8,7 px na tela. Linhas, pontos e grade encolhiam junto. |
| Título encostado no gráfico | Título em `y=100` com fonte 42 (ocupa 79 a 121) e área plotável começando em `y=120` (`padding:120`). |
| Curva cruza `(3, 0)` | Todo rótulo de ponto era desenhado em `p.x+10, p.y-8` (acima e à direita). À direita de `x=3` a parábola sobe e passa pelo rótulo. |
| Rótulo `y` deslocado e ausência de `x` | `y` fixo em `(1780, 485)`, no meio da área plotável. Não havia rótulo `x`. |
| Controles fora da área visível em 1366×768 | Canvas com 1198 px de largura mantém 16:9 (674 px de altura) e empurra os controles para baixo da dobra. |
| Crédito | Já ficava fora da curva (correção anterior). Faltava tamanho legível nas telas pequenas. |

Observação sobre a escala original: o viewport de 1920×1080 com margem 120 tem 280 px por unidade em `x` e 120 px por unidade em `y`. A razão `x:y` é 7:3, ou seja, o plano original **não é isotrópico**. Essa razão foi preservada em todas as resoluções (ver seção 3). Veja a pendência P1.

## 2. Mudança estrutural no canvas (justificativa e efeitos)

1. **O desenho passa a usar pixels CSS, e o bitmap é multiplicado por `devicePixelRatio`.**
   - Antes: bitmap 1920×1080 fixo, escalado por CSS.
   - Agora: `animation.resize(largura, altura, pixelRatio)` ajusta bitmap e unidades de desenho ao tamanho exibido. `createAnimationEngine` continua aceitando `logicalWidth/logicalHeight` e o padrão 1920×1080 com `pixelRatio=1` se mantém.
   - Por quê: é a única forma de "13 px" significar 13 px na tela. Reduzir proporcionalmente tudo (ou aumentar o canvas) não resolve, porque a razão entre texto e gráfico é o que está errada em telas pequenas.
   - Efeito: renderização continua determinística (`renderAt(t)` com o mesmo layout produz o mesmo quadro). A altura do canvas deixa de ser sempre 16:9 e passa a resultar do conteúdo.
2. **`createViewport` aceita margens distintas** (`{left,right,top,bottom}`) e expõe `plot`. O argumento numérico e o campo `padding` continuam funcionando.
3. **Novo módulo `examples/funcao-quadratica/layout.js`** calcula tipografia, margens e posição de todos os rótulos. **Novo `src/core/labels.js`** traz as funções genéricas (quebra de linha, interseção, escolha de candidato). O renderizador só desenha o que o layout determina.

## 3. Estratégia

- **Preservado:** janela `x∈[-1,5]`, `y∈[-2,5]`, razão `x:y = 7:3` (área plotável com altura = 0,5 × largura), curva amostrada de `f(x)` com 361 pontos, posições de raízes, vértice, intercepto e eixo de simetria.
- **Muda só o tamanho absoluto** da área plotável. Em 1920×1080 (quadro de filme) ela passa de 1680×840 para ≈1596×798, para abrir espaço ao cabeçalho sem sobrepor o título. A razão de escala é a mesma.
- **Tipografia com critério próprio.** Cada papel interpola entre um piso legível (largura 360) e o tamanho do filme (largura 1920):

| Papel | Piso (360) | Filme (1920) |
|---|---|---|
| Título | 22 | 42 |
| Subtítulo | 16 | 24 |
| Numeração dos eixos | 13 | 20 |
| Coordenadas | 14 | 22 |
| Nome dos eixos (x, y) | 17 | 26 |
| Crédito | 15 | 24 |

  Espessura da curva, eixos e raio dos pontos seguem o mesmo critério.
- **Rótulos por candidatos.** Para cada rótulo há uma lista de posições em ordem de preferência. Vale a primeira que não colide com a curva, os eixos, o eixo de simetria, os pontos e os rótulos já posicionados, e que cabe no canvas. As posições não dependem do tempo, então não "pulam" ao fazer seek.
  - `(3, 0)` fica acima e à esquerda da raiz, onde a curva não passa. `(1, 0)` acima e à direita.
  - A numeração do eixo `y` fica à esquerda do eixo, e vai para a direita nos valores em que a curva passaria por ela.
  - O eixo de simetria é interrompido ao redor do dígito `2`, para não riscar o número.
- **Modo legenda.** Quando as quatro coordenadas não cabem ao lado dos pontos sem colisão (telas estreitas, onde a "bacia" entre as raízes tem cerca de 100 px), elas passam para uma legenda abaixo do gráfico, com marcadores da mesma cor dos pontos. Nenhum rótulo é removido. O modo é decidido por layout, não por cena.
- **Nomes dos eixos:** `x` à direita da ponta do eixo horizontal, `y` acima da ponta do eixo vertical, ambos em itálico.
- **Altura da página.** O script escolhe o maior canvas que cabe na largura do palco **e** na altura restante da janela, de modo que os controles fiquem visíveis. Se nem a largura mínima (560 px) couber, o canvas usa essa largura e a página rola. Em telas baixas em paisagem a moldura da página é compactada por media query.
- **Alvo de toque:** botões e linha do tempo com 44 px de altura mínima (40 px em telas baixas de desktop).

## 4. Pendências e decisões de autoria

- **P1 (decisão de autoria).** A razão 7:3 herdada deixa a parábola mais larga do que seria com eixos de mesma escala. Não foi alterada, para não mudar a representação. Se a intenção pedagógica é escala 1:1, isso é uma mudança de conteúdo e deve ser decidida à parte.
- **P2.** Em telas estreitas a área plotável tem ≈300×150 px (limitada pela largura, dada a razão 7:3). A legibilidade vem do tamanho dos textos, não do tamanho do gráfico.
- **P3.** Validação feita em Chromium. Outros motores e leitor de tela não foram testados.
