# MathLab Motion Lab

**O conhecimento em movimento.**

O MathLab Motion Lab é o laboratório de concepção, produção e validação de animações educacionais para Matemática, Física e outras áreas do conhecimento.

> A animação deve servir à compreensão, nunca substituir o raciocínio.

## Estado do projeto

- Versão: **0.2.0 experimental**
- Núcleos implementados: Scene Engine e Animation Engine Canvas 2D.
- Contrato 0.1.0 validado independentemente com JSON Schema Draft 2020-12, Ajv e formatos habilitados.
- Integração com MathLab Aulas Visuais: estúdio de autoria, prévia temporal Canvas 2D, slides HTML temporizados e transições no PowerPoint.
- Ponte privada MRD: exportação controlada de metadados, sem PDFs, textos integrais ou IDs do Drive.
- Primeiro caso integrado: função quadrática `f(x) = x² − 4x + 3`.
- Áudio e exportação de vídeo ainda não implementados.
- O PowerPoint representa cenas como slides temporizados com transições; não incorpora o Canvas como objeto editável.

## Estrutura

- `src/core/`: utilitários temporais e geométricos puros.
- `src/scene-engine.js`: validação e resolução temporal de cenas.
- `src/animation-engine.js`: renderização por instante e controlador de reprodução.
- `src/canvas2d.js`: primitivas de desenho Canvas 2D.
- `examples/funcao-quadratica/`: modelo matemático, roteiro, renderização e demonstração web.
- `tests/`: testes de tempo, geometria, matemática e reprodução.
- `skills/chatgpt/` e `skills/gemini/`: instruções dos adaptadores para GPT e Gem, com guias de configuração manual em `SETUP.md`.
- `docs/`: arquitetura, especificações, pedagogia, identidade visual, integração e decisões técnicas.

## Executar a demonstração

Sirva a raiz do repositório por HTTP para permitir os módulos ES do navegador:

```bash
npx serve .
```

Abra `/examples/funcao-quadratica/` no navegador. A demonstração oferece reprodução, pausa, reinício e busca temporal.

## Testes

Requisitos: Node.js 20 ou superior.

```bash
npm test
```

## Contratos centrais

`createSceneEngine({ fps, duration, scenes })` resolve cenas ativas em `renderAt(seconds)`, preservando o instante exato. `createAnimationEngine({ canvas, sceneEngine, renderScene })` redesenha o quadro solicitado sem consultar relógio externo. `createPlaybackController` usa o timestamp de `requestAnimationFrame` para avançar o relógio do filme, não a contagem de callbacks.

A dimensão lógica padrão da animação é 1920 × 1080. A geometria matemática é calculada em coordenadas de mundo e convertida para coordenadas de tela por `createViewport`.

## Validação e limites

Os testes automatizados verificam contratos temporais, transformações geométricas, amostragem da função, valores notáveis da parábola e controlador de reprodução. Eles não substituem inspeção visual em diferentes navegadores, dispositivos ou resoluções. A demonstração deve ser avaliada visualmente antes de ser considerada pronta para uso didático em produção.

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
