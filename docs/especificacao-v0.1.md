# Especificação experimental v0.1

## Objetivo

Estabelecer base reutilizável para animações educacionais curtas, reproduzíveis e pedagogicamente justificadas.

## Escopo

Inclui roteiro em cenas, animação 2D no navegador, linha temporal explícita, reprodução, pausa, busca temporal, gráficos e textos, áudio opcional e auditoria.

Não inclui editor visual completo, colaboração em tempo real, geração automática irrestrita ou exportação MP4 considerada estável.

## Requisitos técnicos

1. Declarar largura, altura, taxa de quadros e duração.
2. Resolver qualquer instante explícito, preservando o tempo solicitado.
3. Reproduzir, pausar e reiniciar por um adaptador de playback.
4. Declarar intervalo e objetivo pedagógico de cada cena.
5. Separar conteúdo, cena, desenho e áudio.
6. Informar falhas e limitações.
7. Garantir reprodutibilidade do estado em um mesmo instante.

## Contrato inicial do Scene Engine

```js
const film = createSceneEngine({
  fps: 30,
  duration: 12,
  scenes: [
    { id: "intro", start: 0, end: 3, data: { objective: "..." } },
    { id: "concept", start: 3, end: 8, data: { objective: "..." } }
  ]
});

const state = film.renderAt(4.25);
```

O estado contém `time`, `frame`, `fps`, `duration` e `activeScenes`. Cada cena ativa contém `id`, `start`, `end`, `localTime`, `progress` e `data`.

## Caso de teste: função quadrática

`f(x) = x² − 4x + 3`

- Coeficientes: a = 1, b = −4, c = 3.
- Fatoração: (x − 1)(x − 3).
- Raízes: x = 1 e x = 3.
- Vértice: (2, −1).
- Eixo de simetria: x = 2.
- Concavidade para cima, pois a > 0.
- Intercepto vertical: (0, 3).

## Critérios de aceite

Validar matemática independentemente, propósito de cada cena, ausência de sobreposição acidental, legibilidade, consistência temporal, reprodução sem áudio e registro de limitações.

## Riscos

Composição carregada, ritmo rápido, discrepância gráfico-expressão, sincronização dependente do navegador e diferenças entre dispositivos.
