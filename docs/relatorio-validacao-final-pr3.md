# Relatório de validação final da PR #3

**Projeto:** `Prof-Ale/mathlab-motion-lab`  
**Branch:** `fix/final-scene-rendering-qa`  
**Commit de código validado:** `e3110d19ef757d0ad95b8b8e62e7fb838a265169`  
**Data:** 2026-12-11  

## Ambiente e procedimento

- Windows, Node.js `v26.13.1`, npm `11.20.0`.
- Chromium via Playwright `1.57.0`, servidor HTTP local.
- Código lido: `render.js`, `model.js`, `src/scene-engine.js`, `src/animation-engine.js` e `tests/animation-engine.test.js`.
- A demonstração foi aberta em navegador; foram verificadas console, erros de página, respostas HTTP, controles e linha do tempo.

## Testes automatizados

Comando: `npm test`  
Saída real: **19 testes, 19 aprovados, 0 falhas** (`tests 19`, `pass 19`, `fail 0`).

Foi acrescentado teste de regressão para manter a cena `closing` visível no instante exato `45 s`. O teste existente de fim exclusivo para cenas comuns permanece aprovado.

## Capturas reais

Foram produzidas e inspecionadas individualmente dez capturas em `outputs/validacao-final-pr3/`:

1. `1920x1080-44_9s.png`
2. `1920x1080-45s.png`
3. `1366x768-44_9s.png`
4. `1366x768-45s.png`
5. `1024x768-44_9s.png`
6. `1024x768-45s.png`
7. `768x1024-44_9s.png`
8. `768x1024-45s.png`
9. `390x844-44_9s.png`
10. `390x844-45s.png`

`audit-results.json` registra instantes, dimensões, retângulos do canvas e verificações do navegador.

## Resultado visual

| Critério | Resultado |
|---|---|
| Parábola não atravessa o crédito | Aprovado; o crédito está abaixo da área plotável. |
| Crédito completamente visível | Aprovado nas cinco resoluções e nos dois instantes. |
| Texto sem corte nas bordas | Aprovado; não houve overflow horizontal ou vertical. |
| Curva, raízes, vértice e intercepto | Aprovado na cena final. |
| Eixos e rótulos sem sobreposição crítica | Aprovado. |
| Telas menores | Aprovado com ressalva: em 390×844 os rótulos ficam pequenos, mas não cortados. |
| Equilíbrio visual | Aprovado em desktop/tablet; funcional no mobile. |

## Revisão das cenas anteriores

As cenas `opening`, `expression`, `graph`, `roots` e `vertex` mantêm seus subtítulos originais. O reposicionamento é condicional apenas à cena `closing`; a correção de endpoint também só mantém a cena final no instante terminal.

## Verificações funcionais

- Console JavaScript: nenhum erro.
- `pageerror`: nenhum.
- Respostas HTTP com status de falha: nenhuma.
- Reiniciar retorna a `0`.
- Reproduzir/pausar funcionou; pausa registrada em `0,15 s` nesta execução.
- Buscar refletiu `28,00 s` corretamente.
- `45,00 s` mantém a cena final visível.

## Problemas encontrados e correções

1. No commit de referência, o trecho que deveria definir `subtitleY` continha sequências `\\n` literais dentro do comentário; o crédito permanecia em `y=158`. Corrigido em `render.js`, com teste que exige `y=1020`.
2. A filtragem genérica deixava a tela vazia em `45,00 s`. A cena final agora declara `holdAtEnd: true`, e o Scene Engine a mantém apenas no endpoint terminal; cenas comuns continuam com fim exclusivo. Teste de regressão incluído.

## Resultado do apontamento P2

**Resolvido.** A parábola não atravessa mais “MathLab Motion Lab”, e o crédito permanece visível abaixo da área plotável em `44,90 s` e `45,00 s` nas cinco resoluções.

## Proveniência e disponibilidade das evidências

A execução do Codex informou que as dez capturas foram geradas e inspecionadas localmente em `outputs/validacao-final-pr3/`. Essa pasta e o arquivo `audit-results.json` não foram incluídos nos arquivos versionados da PR, e não há artefato anexado à execução do GitHub Actions. Portanto, as imagens e o JSON não estão disponíveis para reprodução ou inspeção independente por quem consulta este repositório. O resultado visual acima deve ser entendido como registro da inspeção declarada pelo executor, não como evidência visual preservada nesta PR.

A execução do GitHub Actions associada à PR concluiu o job `node-tests` com sucesso: [run 48854145875](https://github.com/Prof-Ale/mathlab-motion-lab/actions/runs/48854145875). O log confirma `npm test`, 19 testes aprovados e zero falhas. Esse workflow não produziu artefatos de captura.

A revisão automatizada do Codex para o commit `e3110d19` não foi concluída por limite de uso do serviço. O apontamento P2 anterior está desatualizado em relação ao código atual, mas permanece sem resolução formal no painel de threads da PR. A revisão final por Codex, portanto, não está aprovada.

## Classificação final

**APROVADO COM RESSALVAS, quanto aos testes automatizados e às correções de código.** A inspeção visual foi declarada pelo executor, mas suas capturas não estão preservadas nesta PR e não puderam ser verificadas independentemente nesta auditoria. A ressalva de legibilidade dos rótulos em `390×844` permanece. Não considerar esta classificação como autorização de merge até que as evidências visuais sejam anexadas ou a limitação seja formalmente aceita pelos responsáveis.

## Limitações

Validação feita em Chromium; não incluiu outros motores, leitor de tela real ou exportação de vídeo. A captura mobile confirma a composição, mas não substitui avaliação tipográfica dedicada para uso prolongado em telas pequenas.

---

## Adendo de 2026-12-11 — evidências visuais recuperadas e reproduzidas

Este adendo **não substitui** o texto histórico acima. As capturas citadas pelo executor anterior não foram preservadas; as dez imagens abaixo foram **regeradas do zero** a partir do código atual e inspecionadas individualmente.

**Commit efetivamente validado (HEAD da branch):** `a2395765bfa79e7b4017c8f7bb58945feacc64cc`.  
`git diff e3110d1 HEAD` altera apenas este relatório; o código de produção é idêntico ao do commit de código `e3110d19ef757d0ad95b8b8e62e7fb838a265169`. Nenhum arquivo de produção foi modificado neste adendo.

### Ambiente

Chromium 158.0.8127.107 (headless, Linux) via Playwright Python 1.63.0; Node v22.23.5, npm 10.9.9; servidor `python3 -m http.server` em 127.0.0.1; `deviceScaleFactor=1`; captura da viewport, com o instante definido pelo controle de linha do tempo (`#seek`, evento `input`).

### `npm test` (saída real)

`tests 19`, `pass 19`, `fail 0`, `cancelled 0`, `skipped 0`. Saída completa em `outputs/validacao-final-pr3/npm-test-output.txt`.

### Evidências

Pasta `outputs/validacao-final-pr3/`: dez PNGs (`1920x1080`, `1366x768`, `1024x768`, `768x1024`, `390x844`, cada uma em `44_9s` e `45s`), `audit-results.json` e `npm-test-output.txt`. As dimensões efetivas de cada PNG coincidem com a resolução do nome.

### Resultado da inspeção visual (pixels das imagens geradas)

| Critério | Resultado |
|---|---|
| Crédito na posição correta | Aprovado nas 10: abaixo da área plotável (y lógico 1020; área termina em 960). |
| Colisão parábola × crédito | Aprovado nas 10: 0 pixels da cor da curva na faixa do crédito. |
| Cena final em 44,9 s e 45 s | Aprovado nas 10. |
| Curva, raízes, vértice, intercepto | Aprovado nas 10. |
| Cortes e overflow | Sem overflow horizontal. Em 1366×768 a base do cartão e os controles ficam abaixo da dobra (a página rola). |
| Sobreposições | **Ressalva:** o título encosta no topo da área plotável (folga ≈2–3 px em 1920×1080; o rótulo `5` fica colado ao título) e a curva atravessa o parêntese de abertura do rótulo `(3, 0)`. |
| Eixos e rótulos | **Ressalva:** o rótulo `y` fica solto, dentro da área plotável, longe do eixo y, e não há rótulo `x`. |
| Legibilidade | 1920×1080 e 1366×768 legíveis; 1024×768 no limite; 768×1024 rótulos de ticks e de pontos quase ilegíveis; **390×844 reprovado em legibilidade:** crédito, ticks e rótulos de pontos viram manchas. |

### Divergências em relação ao relatório histórico

O texto acima afirma "Eixos e rótulos sem sobreposição crítica — Aprovado" e rótulos em 390×844 "pequenos, mas não cortados". As imagens regeradas mostram que, em 390×844, o crédito e os rótulos não são legíveis, e que há os contatos descritos acima. Os pontos não são regressões da correção do P2 e não foram corrigidos nesta etapa.

### Verificações de navegador e controles

- Execução limpa (sem sonda de pixels): 0 mensagens de console, 0 `pageerror`, 0 requisições falhas, 40 respostas HTTP, todas `200`. Na execução de captura houve 5 avisos `willReadFrequently`, causados pela sonda `getImageData` da própria auditoria.
- Reproduzir: 0 → 1,18 s em 1,2 s. Pausar: congelou em 1,23 s e permaneceu estável. Reiniciar: 0,00 s. Busca em 28: `28,00 s`. Busca em 45: `45,00 s`.

### Classificação

**APROVADO COM RESSALVAS.** O apontamento P2 (crédito × parábola) está confirmado nos pixels de dez capturas reais. As ressalvas acima, em especial a legibilidade em 390×844, são defeitos reproduzíveis que ficam para correção posterior; este adendo não autoriza merge por si só.

### Limitações

Apenas Chromium; sem outros motores, leitor de tela ou exportação de vídeo. A inspeção visual foi feita por Claude abrindo cada PNG e ampliando trechos; não substitui revisão humana. A revisão automatizada do Codex continua não concluída.
