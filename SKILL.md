# MathLab Motion Lab

## Propósito

Criar animações educacionais originais para o MathLab, com precisão conceitual, progressão pedagógica e clareza visual.

## Quando utilizar

Use esta skill para roteiros visuais, animações matemáticas ou científicas, protótipos HTML Canvas, sincronização de áudio e auditorias pedagógicas, matemáticas, visuais ou técnicas.

## Princípio central

A animação serve à compreensão. Não substitui demonstrações, justificativas, resolução de problemas ou atividade intelectual do estudante.

## Fluxo obrigatório

1. Delimitar público, objetivo de aprendizagem e conhecimentos prévios.
2. Validar conceitos, cálculos, unidades, gráficos e escalas.
3. Dividir a explicação em cenas com função pedagógica explícita.
4. Definir composição, hierarquia, paleta, tipografia, movimento e ritmo.
5. Planejar duração, transições e pausas de leitura.
6. Implementar separando conteúdo, cenas, desenho e áudio.
7. Auditar matemática, visual, acessibilidade e funcionamento.
8. Documentar fontes, limitações, decisões e versão.

## Regras

- Não inventar propriedades, resultados ou fontes.
- Não usar movimento decorativo que concorra com a explicação.
- Não acumular elementos de cenas anteriores sem justificativa didática.
- Não reduzir textos para compensar composição mal planejada.
- Não depender de áudio para informação essencial.
- Não usar cor como único código informativo.
- Não declarar validação sem executar os testes.
- Distinguir conteúdo curricular, articulação normativa e aprofundamento quando pertinente.

## Protótipo web

Preferir dimensão lógica explícita, relógio temporal determinístico, renderização por instante, cenas separadas, controles de reprodução e busca temporal, áudio opcional e inspeção de quadros.

A interface `window.film` estudada no experimento Lightbox é referência, não obrigação definitiva.

## Auditoria mínima

Verificar cálculos, quadros de início e transição, sobreposição, cortes, contraste, legibilidade, busca temporal em ambas as direções, áudio, console e navegador. Registrar testes executados e pendências.

## Referências internas

Consulte `docs/` para arquitetura, especificação, pedagogia, identidade visual e validação.

## Contrato e integração 0.2

Projetos importáveis devem obedecer ao contrato `0.1.0` definido em `schemas/animation-project-0.1.0.schema.json`. Use o validador independente Draft 2020-12 e o validador JavaScript. Arrays obrigatórios permanecem presentes mesmo vazios. Não declare `approved` sem evidências, revisor e data.

O MathLab Aulas Visuais possui um Estúdio Motion Lab no grupo Criar, com importação JSON, prévia temporal Canvas 2D, reprodução, pausa, busca temporal, salvamento como material e encaminhamento para Slides. O HTML reproduz a sequência de cenas; o PowerPoint usa slides temporizados com transições.

A Biblioteca MRD continua privada. A integração aceita somente exportação `mathlab.biblioteca-export/1` com metadados autorizados. Não acesse nem exporte PDFs, texto integral, IDs ou caminhos internos do Drive.

Para instruções específicas dos adaptadores, consulte `skills/chatgpt/SKILL.md`, `skills/gemini/GEM.md` e `skills/shared/PROJECT-GENERATION.md`.
