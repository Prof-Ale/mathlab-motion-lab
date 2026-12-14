# Changelog

Mudanças relevantes do MathLab Motion Lab serão registradas aqui.

## [Unreleased]

> Conteúdo já incorporado à `main` e aguardando a numeração da próxima versão; nenhum item abaixo deve ser lido como ainda não implementado.

### Adicionado
- Contrato de projeto de animação 0.1.0: JSON Schema Draft 2020-12 em `schemas/`, validador JavaScript em `src/project-validator.js`, exemplos em `examples/contract/` e testes de conformidade com Ajv.
- Integração com o MathLab Aulas Visuais: Estúdio Motion Lab com importação do JSON 0.1.0, prévia Canvas 2D, salvamento como material preservando o projeto original, slides HTML temporizados e PowerPoint com transições temporizadas (ver `integration/mathlab-aulas-visuais/README.md`).
- Ponte privada com a Biblioteca MRD: consumo somente da exportação controlada de metadados `mathlab.biblioteca-export/1`, sem PDFs, textos integrais ou IDs do Drive.
- `package-lock.json` e CI com instalação reproduzível via `npm ci`.
- Animation Engine Canvas 2D com renderização determinística por instante.
- Primitivas de desenho para grade, eixos, polilinhas, pontos e textos.
- Transformações geométricas entre coordenadas de mundo e de tela.
- Controlador de reprodução com play, pause, seek, restart e dispose.
- Demonstração web integrada da função quadrática com 45 segundos de linha temporal.
- Testes de geometria, amostragem, matemática e reprodução.

### Corrigido (apenas apresentação, sem alteração da lógica matemática)
- Legibilidade em 390×844, 768×1024 e 1024×768: tipografia com piso legível por papel, desenho em pixels CSS com `devicePixelRatio`.
- Título com folga em relação ao gráfico; rótulos `x` e `y` nas pontas dos eixos.
- Coordenada `(3, 0)` não é mais cruzada pela curva; rótulos posicionados por candidatos sem colisão, com modo legenda em telas estreitas.
- Em 1366×768 os controles ficam visíveis sem rolagem (canvas dimensionado pela largura e pela altura disponíveis).
- Engine: `resize(largura, altura, pixelRatio)`; viewport com margens distintas. Ver `docs/decisoes-tecnicas-v0.2.2-layout-responsivo.md`.

### Limitações
- Audio Engine e exportação de vídeo ainda não implementados.
- Inspeção visual cross-browser e testes de pixels ainda pendentes.

## [0.2.0] - 2026-12-11

- Implementação experimental do Animation Engine Canvas 2D.
- Integração da primeira animação didática da função quadrática.

## [0.1.0] - 2026-12-11

- Estrutura inicial e documentação do projeto.
- Princípios pedagógicos, visuais e técnicos.
- Scene Engine determinístico com testes automatizados.
