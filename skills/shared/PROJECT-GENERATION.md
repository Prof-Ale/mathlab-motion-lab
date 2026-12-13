# Padrão compartilhado de geração de projetos Motion Lab 0.1.0

## Entrada mínima

- Disciplina e tema.
- Etapa e público.
- Objetivo de aprendizagem observável.
- Conhecimentos prévios relevantes.
- Restrições de duração, quadro e representação.

Se um dado ausente comprometer a correção ou a adequação pedagógica, pergunte antes de gerar.

## Saída JSON obrigatória

A saída completa deve obedecer a `schemas/animation-project-0.1.0.schema.json`. O objeto contém:
- `contractVersion`, `projectId`;
- `metadata`;
- `learning`;
- `content.sources` como array obrigatório;
- `film`;
- `scenes`;
- `assets` como array obrigatório;
- `accessibility`;
- `validation`.

Não acrescente campos desconhecidos. Não inclua texto fora do JSON quando o usuário pedir somente o projeto.

## Dados visuais aceitos pelo runtime integrado

`scene.data` pode conter:
- `background`;
- `title`;
- `elements`, com tipos `text`, `line`, `circle`, `rect`, `polyline` e `point`;
- `graph`, com tipo `quadratic`, coeficientes `a`, `b`, `c`, limites do plano e flags opcionais `showRoots`, `showVertex` e `showAxisOfSymmetry`.

Os dados são declarativos. Não inclua código executável, HTML, JavaScript ou URLs remotas como comandos.

## Estados de validação

- Use `draft` para projeto gerado ainda não verificado.
- Use `needs-review` quando depender de conferência humana.
- Não use `approved` até executar verificações aplicáveis e registrar evidências, revisor e data.

## Fluxo de conferência

1. Validar o JSON Schema Draft 2020-12 com formatos habilitados.
2. Executar o validador JavaScript e os testes.
3. Conferir cálculos e gráficos por método independente.
4. Inspecionar o Canvas 2D em navegador.
5. Conferir equivalentes textuais, contraste, teclado e redução de movimento.
6. Registrar o que foi testado e o que permanece pendente.
