# MathLab Motion Lab

**O conhecimento em movimento.**

O MathLab Motion Lab é o laboratório de concepção, produção e validação de animações educacionais para Matemática, Física e outras áreas do conhecimento.

> A animação deve servir à compreensão, nunca substituir o raciocínio.

## Estado do projeto

- Versão: **0.1.0**
- Fase: experimental
- Repositório independente do MathLab Aulas Visuais
- Primeiro núcleo técnico: Scene Engine determinístico

Os motores ainda são experimentais. A presença de testes aprovados não equivale à validação integral de uma produção audiovisual.

## Estrutura

- `src/core/`: utilitários temporais puros.
- `src/scene-engine.js`: validação e resolução temporal de cenas.
- `engines/`: pontos de extensão para animação, áudio e cenas.
- `templates/`: modelos de composição.
- `examples/`: casos didáticos.
- `tests/`: validações matemáticas, visuais e de runtime.
- `docs/`: arquitetura, especificações, pedagogia e decisões técnicas.
- `references/`: fontes e proveniência.

## Primeiro experimento

Função quadrática: `f(x) = x² − 4x + 3`. O caso articula expressão, coeficientes, raízes, vértice e gráfico.

## Desenvolvimento

Requisitos: Node.js 20 ou superior.

```bash
npm test
```

O Scene Engine oferece `createSceneEngine({ fps, duration, scenes })` e `renderAt(seconds)`. O instante solicitado é preservado em segundos; o índice de quadro mais próximo é apenas metadado. Veja [decisões técnicas v0.1](docs/decisoes-tecnicas-v0.1.md).

## Documentação

- [Arquitetura](docs/arquitetura.md)
- [Especificação v0.1](docs/especificacao-v0.1.md)
- [Diretrizes pedagógicas](docs/diretrizes-pedagogicas.md)
- [Identidade visual](docs/identidade-visual.md)
- [Plano de validação](docs/plano-validacao.md)
- [Decisões técnicas](docs/decisoes-tecnicas-v0.1.md)
- [Skill](SKILL.md)

## Licença

MIT. Materiais de terceiros mantêm suas próprias licenças e atribuições.
