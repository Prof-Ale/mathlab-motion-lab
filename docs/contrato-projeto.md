# Contrato de projeto de animação

**Status:** contrato inicial formalizado, versão 0.1.0.
**Escopo:** intercâmbio entre adaptadores de IA, MathLab Motion Lab e futura integração com MathLab Aulas Visuais.

## 1. Finalidade

Definir o conjunto mínimo de informações que identifica um projeto de animação educacional, permite sua validação e possibilita sua importação por ferramentas consumidoras.

O schema normativo está em `schemas/animation-project-0.1.0.schema.json`. O validador de regras estruturais e temporais está em `src/project-validator.js`. A integração importadora no MathLab Aulas Visuais ainda não foi implementada.

## 2. Princípios

- O conteúdo matemático ou científico deve ser independente da apresentação visual.
- Cada cena deve declarar sua função pedagógica.
- O projeto deve ser determinístico: os mesmos dados e o mesmo instante devem produzir o mesmo estado.
- O consumidor deve identificar a versão do contrato.
- Campos desconhecidos não podem ser reinterpretados silenciosamente como conteúdo válido.
- A validação deve distinguir erro impeditivo, aviso e informação.

## 3. Estrutura conceitual mínima

| Campo | Finalidade |
|---|---|
| contractVersion | Versão do contrato de intercâmbio |
| projectId | Identificador estável do projeto |
| metadata | Título, idioma, autoria, versão e descrição |
| learning | Etapa, público, objetivo e conhecimentos prévios |
| content | Conceitos, definições, fórmulas, dados e fontes |
| film | Largura lógica, altura lógica, fps e duração |
| scenes | Sequência temporal e função pedagógica de cada cena |
| assets | Recursos utilizados, origem, licença e descrição |
| accessibility | Descrições equivalentes, textos e requisitos de acesso |
| validation | Resultados, ferramentas, versão, evidências e pendências |

## 4. Requisitos de cena

Cada cena deve possuir identificador único, instante inicial e final, objetivo ou função pedagógica, conteúdo apresentado, instruções de representação visual e descrição textual equivalente para informação essencial.

Os intervalos devem respeitar o contrato temporal do Motion Lab: início inclusivo e fim exclusivo, salvo regra explícita e documentada para o quadro final.

## 5. Matemática e ciência

O projeto deve manter explícitos os dados de origem e as relações derivadas. Fórmulas, tabelas, textos e gráficos precisam ser coerentes entre si.

Toda afirmação externa que sustente o conteúdo deve registrar fonte verificável. Inferências devem ser identificadas como inferências, não como fatos documentados.

## 6. Acessibilidade

Informações essenciais não podem depender exclusivamente de cor, movimento ou áudio. Deve existir forma textual equivalente para conteúdos visuais essenciais. Navegação por teclado, semântica e legibilidade devem ser verificadas no ambiente de execução.

## 7. Validação e estados

- draft: projeto em elaboração.
- validating: em processo de validação.
- approved: aprovado nos critérios declarados, com evidências.
- rejected: contém falha impeditiva.
- needs-review: depende de avaliação humana ou evidência adicional.

O estado approved só pode ser atribuído quando os critérios aplicáveis tiverem sido executados e registrados. Uma análise textual do agente não substitui execução do projeto.

## 8. Compatibilidade

O importador deverá verificar contractVersion antes de processar o projeto. Versões incompatíveis devem gerar erro explícito. Migrações entre versões devem ser documentadas e testadas.

## 9. Próxima etapa técnica

Converter esta proposta em JSON Schema formal, com exemplos válidos e inválidos, testes de conformidade e política de compatibilidade. A implementação deve ocorrer em branch própria e não deve alterar os motores protegidos.