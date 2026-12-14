# Integração com MathLab Aulas Visuais

## Objetivo

Definir e documentar o consumo dos projetos Motion Lab pelo repositório separado Prof-Ale/mathlab-aulas-visuais.

## Estado da integração

O MathLab Aulas Visuais dispõe do Estúdio Motion Lab no grupo **Criar**. O fluxo integrado permite:

1. Preencher disciplina, etapa, tema e objetivo de aprendizagem.
2. Preparar um pedido técnico para ChatGPT, Gemini ou Claude.
3. Importar o JSON Motion Lab 0.1.0.
4. Validar a estrutura e as regras temporais do adaptador local.
5. Pré-visualizar no Canvas 2D, reproduzir, pausar e buscar instantes.
6. Salvar como material MathLab, preservando o projeto original e a rastreabilidade.
7. Exportar slides HTML com reprodução temporal das cenas.
8. Exportar PowerPoint com slides de cena, transições de esmaecimento e avanço temporizado.

A importação não equivale à aprovação matemática, pedagógica ou curricular. A conferência humana continua obrigatória.

## Responsabilidades do consumidor

- Identificar a versão do contrato.
- Validar estrutura e campos obrigatórios antes de importar.
- Rejeitar versões incompatíveis com mensagem clara.
- Preservar conteúdo, autoria, fontes, licenças e descrições de acessibilidade.
- Preservar o projeto Motion Lab original em `meta.motionLabProject`.
- Registrar a versão do runtime e o estado da prévia.
- Não modificar os dados matemáticos originais.

## Runtime e renderização

O runtime Canvas 2D é distribuído localmente no Aulas Visuais a partir da versão 0.1.0 do núcleo Motion Lab, com manifesto de proveniência e licença. As cenas podem conter dados declarativos em `scene.data`, incluindo elementos geométricos e gráficos de função quadrática.

Cada cena também pode gerar um SVG seguro para compor os slides. A saída PowerPoint usa slides temporizados e transições, não um objeto Canvas editável ou uma animação de mídia incorporada.

## Integração com a Biblioteca MRD

A MRD permanece privada. O consumidor aceita somente a exportação `mathlab.biblioteca-export/1`, com metadados bibliográficos e didáticos autorizados. PDFs, textos integrais, IDs e caminhos internos do Drive são rejeitados. As habilidades declaradas são metadados, não equivalências curriculares automáticas.

## Critério de aceite do primeiro piloto

A animação de função quadrática deve ser importada sem alteração de coeficientes, raízes, vértice, intercepto, eixo de simetria, sequência temporal ou descrições acessíveis. A geometria de apresentação deve preservar a razão de escala x:y de 7:3 do desenho original (280 px/unidade em x e 120 px/unidade em y), sem conversão para 1:1, na prévia no navegador, no HTML temporal e no PowerPoint temporizado, que devem ser verificados separadamente. Estado verificado em 2026-12-14: a correção foi integrada ao MathLab Aulas Visuais (PR 95) e a razão 7:3 é medida por testes automáticos no SVG do adaptador e no runtime Canvas, e, no PowerPoint, o teste garante que a figura é encaixada sem distorcer a proporção da imagem (`tests/homologacao-integracao.test.js` no Aulas Visuais). A conferência visual das três saídas continua sendo do professor.
