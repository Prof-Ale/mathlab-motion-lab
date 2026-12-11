# Arquitetura

O projeto separa a representação da cena, a execução da animação e o tratamento de áudio.

## Camadas

- **Scene Engine:** entidades matemáticas, coordenadas, escalas, câmera e composição.
- **Animation Engine:** interpolação, timeline, easing, transições e keyframes.
- **Audio Engine:** narração, trilha, efeitos e sincronização temporal.

Templates e exemplos devem consumir essas camadas por contratos simples e testáveis.
