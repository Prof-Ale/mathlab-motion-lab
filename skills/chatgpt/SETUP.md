# Configuração do adaptador no ChatGPT

1. Crie um GPT personalizado na área de criação de GPTs.
2. Copie o conteúdo de `SKILL.md` para o campo de instruções.
3. Adicione como conhecimento os arquivos de contrato e referência:
   - `schemas/animation-project-0.1.0.schema.json`
   - `docs/contrato-projeto.md`
   - `docs/diretrizes-pedagogicas.md`
   - `skills/shared/PROJECT-GENERATION.md`
   - `examples/contract/funcao-quadratica-project.json`
4. Teste com o projeto de função quadrática e com pelo menos um caso inválido.
5. Confirme que o GPT retorna JSON puro quando solicitado e nunca marca `approved` sem evidências.

O repositório contém as instruções e os arquivos de conhecimento. Esta configuração deve ser realizada na conta do usuário; o repositório não cria nem publica o GPT automaticamente.
