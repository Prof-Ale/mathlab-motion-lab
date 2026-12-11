# Arquitetura do MathLab Motion Lab

## Visão geral

Separar conteúdo pedagógico, roteiro, linha temporal, renderização, áudio e validação para permitir evolução independente.

## Camadas

- **Modelo pedagógico:** objetivo, público, conhecimentos prévios, conceitos e representações.
- **Scene Engine:** valida intervalos, resolve cenas ativas e calcula tempo local.
- **Animation Engine:** desenha formas, textos, gráficos, trajetórias, camadas e transições.
- **Audio Engine:** administra eventos sonoros, trilhas, efeitos, sincronização e renderização.
- **Validação:** verifica matemática, tempo, visual, acessibilidade e runtime.

## Implementação inicial

O primeiro núcleo está em `src/scene-engine.js`, com utilitários em `src/core/time.js`.

`createSceneEngine({ fps, duration, scenes })` valida e ordena a linha temporal. `renderAt(seconds)` devolve o instante solicitado, o índice de quadro mais próximo e as cenas ativas com tempo local e progresso normalizado.

Os intervalos são semiabertos: `[start, end)`. O início pertence à cena; o fim não. Sobreposições são permitidas para camadas intencionais.

## Princípio temporal

O estado visual deve poder ser reconstruído a partir de um instante explícito. O núcleo não deve depender do relógio do sistema, da ordem anterior de renderização ou de aleatoriedade não controlada.

A reprodução em tempo real pode usar `requestAnimationFrame` como agendador de desenho. Ele não deve ser a fonte da verdade temporal. A documentação da API informa que callbacks podem ser pausados em abas ocultas e que a frequência acompanha a atualização do monitor: https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame.

## Separação de responsabilidades

- Dados matemáticos não ficam escondidos em comandos de desenho.
- A cena descreve o que aparece e quando.
- O motor visual determina como desenhar.
- O áudio consome a mesma linha temporal, sem comandar a verdade do quadro.
- Testes matemáticos independem da aparência.

## Próximas etapas

1. Definir o contrato de objetos visuais e camadas.
2. Implementar Animation Engine com Canvas 2D e renderização por instante.
3. Criar o primeiro adaptador de reprodução usando `requestAnimationFrame`.
4. Implementar Audio Engine orientado a eventos temporais.
5. Criar renderizador de quadros e pipeline de exportação após validar o protótipo.
