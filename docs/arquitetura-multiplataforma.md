# Arquitetura multiplataforma do MathLab Motion Lab

## 1. Objetivo

Definir uma arquitetura única para conceber, validar, armazenar e distribuir animações educacionais produzidas com apoio de diferentes agentes de IA e consumidas pelo MathLab Aulas Visuais.

O núcleo técnico e pedagógico permanece independente da plataforma. ChatGPT e Gemini atuam como adaptadores de produção. O MathLab Aulas Visuais atua como consumidor, ambiente de prévia e organizador de materiais produzidos pelo Motion Lab.

## 2. Princípio arquitetural

Uma única fonte de verdade para contratos, regras, schemas, critérios de validação e exemplos. Adaptadores específicos podem traduzir instruções para cada plataforma, mas não podem redefinir silenciosamente os critérios centrais.

## 3. Camadas

### 3.1 Núcleo Motion Lab

Responsável pelo motor temporal e de cenas, renderização e primitivas gráficas, contratos e schemas de projeto, validação matemática, temporal, visual, pedagógica e de acessibilidade, referências aprovadas, exemplos e testes.

O núcleo existente em src/ e examples/ continua sendo a implementação de referência. Esta arquitetura não presume que funcionalidades ainda não implementadas já existam.

### 3.2 Adaptador ChatGPT

Orienta análise do pedido, planejamento pedagógico, elaboração de roteiro e cenas, geração de projeto compatível com os contratos do núcleo e apresentação de relatórios de validação. A skill aponta para contratos e referências versionados neste repositório.

### 3.3 Adaptador Gemini

Oferece as mesmas competências e critérios do adaptador ChatGPT, expressos no formato de instruções adequado ao Gemini. Diferenças de plataforma são permitidas na interação, nunca nos critérios de aceite.

### 3.4 Integração MathLab Aulas Visuais

Importa JSON Motion Lab 0.1.0, valida estrutura e regras temporais, executa prévia Canvas 2D, preserva o projeto original e organiza as cenas como material MathLab. O HTML exportado reproduz a sequência temporal; o PowerPoint usa slides temporizados com transições. O consumidor não aprova automaticamente matemática, pedagogia ou currículo.

## 4. Fluxo de produção

1. Receber objetivo de aprendizagem, etapa, público, conhecimentos prévios e restrições.
2. Elaborar especificação pedagógica e matemática.
3. Produzir roteiro e cenas segundo o contrato de projeto.
4. Validar conteúdo, estrutura e compatibilidade.
5. Executar a animação no Motion Lab.
6. Realizar auditorias e registrar evidências e limitações.
7. Empacotar o projeto aprovado.
8. Importar e pré-visualizar no MathLab Aulas Visuais.
9. Conferir a apresentação no contexto de uso, inclusive HTML e PowerPoint.

## 5. Autoridade e precedência

Em caso de divergência, aplicar esta ordem:
1. Contratos, schemas e testes normativos do núcleo.
2. Documentação de arquitetura e critérios de validação do repositório.
3. Adaptadores ChatGPT e Gemini.
4. Instruções pontuais de uma execução.

Uma instrução de plataforma não pode invalidar requisito matemático, pedagógico, acessível ou técnico estabelecido no núcleo.

## 6. Organização prevista

```text
core/
  schemas/
  validators/
  references/
skills/
  chatgpt/
  gemini/
integration/
  mathlab-aulas-visuais/
docs/
examples/
tests/
```

A estrutura acima é uma organização-alvo. Diretórios e módulos só devem ser criados quando houver conteúdo real a versionar. A implementação atual em src/ não deve ser duplicada dentro de core/.

## 7. Limites atuais

Esta arquitetura não declara implementados Audio Engine, exportação de vídeo estável, validação visual automatizada por comparação de pixels ou instalação/publicação automática dos GPTs e Gems nas contas do usuário. Esses itens exigem implementação e testes próprios.

## 8. Piloto de referência

O primeiro piloto será a função quadrática já existente, f(x) = x² − 4x + 3. O piloto testa o percurso entre especificação, produção, validação, execução, importação e exportação de slides, sem modificar arquivos de referência protegidos sem autorização expressa.