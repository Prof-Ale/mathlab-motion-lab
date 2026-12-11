# MathLab Motion Lab

**O conhecimento em movimento.**

O MathLab Motion Lab é o laboratório de concepção, produção e validação de animações educacionais para Matemática, Física e outras áreas do conhecimento.

Sua finalidade é transformar conceitos abstratos em experiências visuais temporalmente organizadas, matematicamente corretas e pedagogicamente intencionais.

> A animação deve servir à compreensão, nunca substituir o raciocínio.

## Estado do projeto

- Versão: **0.1.0**
- Fase: experimental, arquitetura e critérios iniciais
- Identidade: Prof. Alê Chocolate · MathLab
- Repositório independente do MathLab Aulas Visuais

Nenhum motor é considerado estável nesta versão. As decisões técnicas descritas em `docs/` são especificações iniciais sujeitas a prototipagem e auditoria.

## Objetivos

1. Projetar animações educacionais com roteiro conceitual explícito.
2. Representar cenas, eventos, movimentos e áudio de modo reproduzível.
3. Validar afirmações matemáticas e científicas antes da renderização final.
4. Produzir experiências acessíveis, legíveis e compatíveis com navegadores modernos.
5. Consolidar padrões reutilizáveis em uma skill própria do MathLab.

## Estrutura

```text
mathlab-motion-lab/
├── SKILL.md
├── README.md
├── CHANGELOG.md
├── LICENSE
├── docs/
├── engines/
│   ├── animation-engine/
│   ├── audio-engine/
│   └── scene-engine/
├── templates/
│   ├── lightbox/
│   └── math-animation/
├── examples/
│   └── funcao-quadratica/
├── tests/
│   ├── mathematical-validation/
│   ├── visual-audit/
│   └── runtime/
└── references/
```

## Princípios de desenvolvimento

- **Correção conceitual:** cada representação deve corresponder ao conceito ensinado.
- **Intencionalidade pedagógica:** cada cena precisa ter uma função de aprendizagem identificável.
- **Progressão:** apresentar, explorar, relacionar e consolidar, sem sobrecarregar a tela.
- **Legibilidade:** hierarquia visual, contraste, ritmo e tempo de leitura adequados.
- **Reprodutibilidade:** a mesma posição temporal deve produzir o mesmo quadro.
- **Acessibilidade:** informação não pode depender exclusivamente de cor, som ou movimento.
- **Rastreabilidade:** decisões, fontes, limitações e resultados de testes devem ser documentados.

## Primeiro experimento

O primeiro estudo aplicado é uma animação sobre a função quadrática:

`f(x) = x² − 4x + 3`

O exemplo deve articular expressão algébrica, coeficientes, raízes, vértice e gráfico, preservando a coerência entre as representações.

## Documentação

- [Arquitetura](docs/arquitetura.md)
- [Especificação v0.1](docs/especificacao-v0.1.md)
- [Diretrizes pedagógicas](docs/diretrizes-pedagogicas.md)
- [Identidade visual](docs/identidade-visual.md)
- [Plano de validação](docs/plano-validacao.md)
- [Skill](SKILL.md)

## Licença

Este projeto está disponibilizado sob a licença MIT. Materiais de terceiros mantêm suas próprias licenças e atribuições.
