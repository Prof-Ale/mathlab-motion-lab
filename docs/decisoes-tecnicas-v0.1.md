# Decisões técnicas v0.1

## 1. Separar relógio de renderização

O estado de um quadro é calculado a partir de um instante explícito. O motor não consulta `Date`, `performance.now()` nem `Math.random()` durante a resolução das cenas.

A reprodução em tempo real poderá usar `requestAnimationFrame` como agendador visual, mas o timestamp recebido deverá alimentar o relógio do filme. A taxa de atualização do monitor não pode alterar a velocidade conceitual da animação. A API é de chamada única por quadro e pode ser suspensa em abas ocultas, portanto não deve ser tratada como relógio autônomo. Consulte MDN: https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame.

## 2. Tempo quantizado

O motor trabalha com segundos e converte instantes para o quadro mais próximo conforme o FPS declarado. A quantização torna explícito o estado do quadro e favorece repetibilidade.

## 3. Intervalos de cena

Cada cena usa intervalo semiaberto `[start, end)`: o início pertence à cena e o instante final não. Cenas sobrepostas são permitidas para camadas visuais, desde que a composição seja intencional e auditável.

## 4. Responsabilidades

O Scene Engine resolve quais cenas estão ativas e seus tempos locais. Ele não desenha, não reproduz áudio e não define fórmulas matemáticas. Essas responsabilidades pertencem a módulos próprios.

## 5. Relação com Lightbox Test

A referência Lightbox Test fornece princípios de direção: materiais físicos coerentes, construção antes do acabamento, onion skin, lápis acompanhando o traço, tabela de batidas, sincronização de imagem e som, quadro final e inspeção de quadros distribuídos pela duração.

O Motion Lab não deve copiar automaticamente seus elementos de marcação, animais recorrentes, trilha musical, personagens ou decisões de composição. O brief pedagógico determina conteúdo, fatos, sequência e linguagem. A referência informa o tratamento visual e temporal quando apropriado.

## 6. Movimento contínuo e animação em twos

A referência distingue movimento suave de câmera, lápis e luz de desenhos que avançam em twos. O Motion Lab deve preservar essa distinção: propriedades contínuas são interpoladas; etapas discretas, como troca de desenho, amostragem ou estado de demonstração, usam passos deliberados e regulares. Não se deve impor movimento contínuo onde isso prejudique a precisão matemática ou a leitura.

## 7. Áudio

O áudio deverá compartilhar a mesma linha temporal do filme. O Scene Engine não agenda sons. Um Audio Engine futuro deverá aceitar eventos temporais declarativos e oferecer reprodução e renderização offline com o mesmo modelo de eventos.
