# Versionamento e distribuição

## 1. Fonte oficial

O repositório Prof-Ale/mathlab-motion-lab é a fonte oficial de verdade para o núcleo, contratos, documentação, skills e exemplos do MathLab Motion Lab.

As versões instaladas em plataformas externas são distribuições do conteúdo versionado aqui. Alterações feitas diretamente em uma plataforma devem ser sincronizadas de volta ao repositório antes de serem consideradas parte oficial do projeto.

## 2. Versionamento semântico

Adotar Semantic Versioning no formato MAJOR.MINOR.PATCH para versões estáveis do conjunto de contratos e ferramentas.

- MAJOR: alteração incompatível de contrato ou comportamento público.
- MINOR: funcionalidade compatível ou ampliação aditiva.
- PATCH: correção compatível, documentação ou ajuste sem quebra de contrato.

Enquanto o projeto estiver experimental, versões preliminares podem usar sufixos como 0.3.0-alpha.1. Não declarar estabilidade apenas por criar uma tag.

## 3. Versões de contrato

O contrato de projeto possui versão própria em contractVersion. Sua evolução deve ser explícita e pode não coincidir com a versão do repositório.

Uma alteração incompatível exige nova versão principal do contrato, documentação das mudanças, exemplos atualizados, testes de conformidade e plano de migração ou declaração de incompatibilidade.

## 4. Skills de plataforma

Cada skill deve registrar plataforma e finalidade, versão da skill, versão mínima do contrato suportado, versão ou commit do núcleo de referência, data da última revisão, dependências e limitações conhecidas.

As skills ChatGPT e Gemini devem compartilhar critérios e referências normativas. Somente a camada de instruções e a adaptação à plataforma podem divergir.

## 5. Branches e pull requests

- Mudanças estruturais devem ocorrer em branches específicas.
- A main deve receber alterações por pull request.
- Não sobrescrever silenciosamente baselines ou versões estáveis.
- Toda mudança de contrato deve incluir testes ou justificar formalmente por que não se aplica.
- Arquivos protegidos exigem autorização expressa para alteração.

## 6. Tags e pacotes

Versões aprovadas devem receber tag Git correspondente, por exemplo v1.0.0, somente após auditoria e aceite.

Quando houver distribuição, gerar pacote ZIP com skills, contratos e schemas, referências necessárias, exemplos, manifesto de versão, changelog e instruções de instalação.

O pacote deve ser reproduzível a partir de uma tag ou commit identificável. Registrar checksum SHA-256 para cada artefato distribuído.

## 7. Registro de mudanças

Manter changelog com versão, data, alterações, justificativas, compatibilidade, testes executados e pendências conhecidas.

## 8. Regra de integridade

Nenhuma cópia instalada deve ser tratada como fonte oficial se divergir do conteúdo versionado no GitHub. Divergências devem ser comparadas, reconciliadas e registradas antes da publicação de nova versão.