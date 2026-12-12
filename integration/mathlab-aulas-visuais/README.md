# Integração com MathLab Aulas Visuais

## Objetivo

Definir o ponto de consumo dos projetos aprovados pelo MathLab Motion Lab no repositório separado Prof-Ale/mathlab-aulas-visuais.

## Estado

O contrato 0.1.0 está formalizado em schemas/animation-project-0.1.0.schema.json e possui validador em src/project-validator.js. Esta pasta documenta a integração planejada. Ainda não existe aqui um importador funcional, nem foi alterado o repositório MathLab Aulas Visuais.

## Responsabilidades do consumidor

1. Identificar a versão do contrato do projeto.
2. Validar estrutura e campos obrigatórios antes de importar.
3. Rejeitar versões incompatíveis com mensagem clara.
4. Preservar conteúdo, autoria, fontes, licenças e descrições de acessibilidade.
5. Apresentar o conteúdo no contexto de uso do MathLab, sem modificar os dados matemáticos originais.
6. Registrar a versão do importador e o resultado da validação.

## Fluxo previsto

Projeto produzido no adaptador → validação no Motion Lab → pacote versionado → validação de compatibilidade → importação no MathLab Aulas Visuais → inspeção visual no material final.

## Decisões pendentes para implementação

- Formato final de intercâmbio: JSON Schema formal e pacote de assets.
- Estratégia de armazenamento e resolução de assets.
- Política de fontes, licenças e atribuição.
- Local de entrada na interface do MathLab Aulas Visuais.
- Estratégia de fallback quando um recurso visual não for suportado.
- Testes de integração e regressão no repositório consumidor.

## Critério de aceite do primeiro piloto

A animação de função quadrática deve ser importada sem alteração de coeficientes, raízes, vértice, intercepto, eixo de simetria, sequência temporal ou descrições acessíveis. A apresentação em apostila deve ser inspecionada separadamente da execução no navegador.