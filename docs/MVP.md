# MVP: critérios e estado

> Fonte única do estado. Criado em 11/11/2026, revisto em 16/11/2026 (critério 9 às 15h03, com os alertas do Dependabot ligados) e em 18/11/2026 (critérios 6, 7 e 10, ciclo da `feature/2026-11-18`). Critério 7 revisto em 07/12/2026 com o job `lcp` do CI (#70). Auditoria de 09/12/2026 contra o código e o GitHub (critérios 3, 8, 9, 10 e 11). Plano em [`PLANO-DE-ACAO.md`](PLANO-DE-ACAO.md). Publicação em [`DEPLOY.md`](DEPLOY.md).

**Nível:** Vitrine (N2). Valem os 12 critérios: o site fica público e no ar.

**Resumo:** 10 de 12 aplicáveis atendidos

**Finalizado:** sim — os 2 que faltam (5 e 10) dependem do responsável e têm issue com `depende-do-responsavel`: decidir se a medição é ligada, agora que a conta existe desde 25/12 (#4), e a `main` protegida (#3).

## Produto

- **Problema:** o autor grava vídeos ensinando a partir dos próprios repositórios e precisa de um roteiro claro na hora de gravar.
- **Público:** o autor, ao gravar e ao planejar; e quem assiste, pessoas que fizeram cursos e querem levar projetos a produto.
- **Hipótese:** acreditamos que roteiros em blocos, com teleprompter e checklist, farão o autor gravar um vídeo por semana. Saberemos quando houver 4 vídeos publicados em 30 dias depois do primeiro.
- **Métrica:** vídeos publicados por semana, medido pela situação `publicado` nos roteiros (`roteiros/*.md`) — meta: 4 vídeos em 30 dias depois do primeiro. Métricas de apoio e de qualidade em [`produto/visao.md`](produto/visao.md).

**Hipótese:** acreditamos que roteiros em blocos, com teleprompter e checklist, farão o autor gravar um vídeo por semana; saberemos quando houver 4 vídeos publicados em 30 dias depois do primeiro.

## Critérios

| # | Critério | Situação (conferida em 09/12/2026) |
|---|---|---|
| 1 | Problema e público claros | Atende: "Os roteiros dos meus vídeos, prontos para gravar." (README) |
| 2 | Hipótese a validar | Atende: a hipótese acima, com meta (4 vídeos em 30 dias), também no [`PLANO-DE-ACAO.md`](PLANO-DE-ACAO.md) |
| 3 | Fluxo principal completo | Atende: job `e2e` do run 43799589604, na `main` (`611b5e7`), 16/11/2026: 14 passaram e 10 pulados de propósito (a abertura roda só no projeto `escuro`; teclado e foco não rodam no `celular`). O teste `do início ao teleprompter, pelo teclado` vai do card à janela, ao roteiro, ao checklist e ao teleprompter, no Chromium. Local, `npx playwright test`, 16/11/2026: o mesmo resultado. Na sprint, [run 47971213580](https://github.com/douglasabnovato/studio-d/actions/runs/47971213580) (`b1ae8da`, de 07/12/2026, 23h29, citado na auditoria de 09/12/2026): `e2e` com 31 passaram e 35 pulados de propósito, e o `do início ao teleprompter, pelo teclado` passou nos projetos `escuro` e `claro` |
| 4 | Escopo enxuto | Atende: seção "Fora do MVP" abaixo |
| 5 | Medição de uso | Não atende: a conta existe desde 25/12; falta conferir visitas no painel do GoatCounter, com o responsável (#4). O código está pronto e desligado: para ligar, basta preencher `CODIGO_GOATCOUNTER` em `src/lib/medicao.ts`. Testes em `medicao.test.ts`, `paginas.test.tsx` e no e2e |
| 6 | Falhas tratadas | Atende: `npx vitest run`, 18/11/2026, 10 arquivos, 127 testes, 0 falhas (com o #57). Com o roteiro carregado sob demanda (#56), a página do roteiro e o modo gravação mostram "Carregando o roteiro…" e, se o pedaço não chega, um aviso com "Tentar de novo"; o botão de começar a gravação espera o roteiro (`paginas.test.tsx`, "Carregar o roteiro sob demanda"). Antes, `npx vitest run`, 16/11/2026, 99 testes, 0 falhas; no CI, job `verificar` do run 43838179093 (PR #60), 16/11/2026, 99 testes passando. Roteiro inexistente mostra "Roteiro não encontrado" e busca sem resultado avisa (`paginas.test.tsx`); copiar com a permissão negada avisa para usar Ctrl+C (`paginas.test.tsx`, teste novo neste ciclo); roteiro fora de ordem é recusado pela mesma regra do build (`catalogo.test.ts`, "aponta bloco fora de ordem e capítulos errados") |
| 7 | Desempenho aceitável | Atende: job `lcp` do CI, [run 44525941989](https://github.com/douglasabnovato/studio-d/actions/runs/44525941989) da `main` (`00ca4be`, PR #69), 19/11/2026. Build medido: `index-CP68MOOH.js`, o de 19/11/2026. Lighthouse 12.8.2 móvel, 3 execuções: LCP 1,60 / 1,40 / 1,53 s, mediana 1,53 s; TBT 290 / 3 / 1 ms; elemento do LCP `main#conteudo > section.destaque > div.destaque-conteudo > p.destaque-resumo` nas 3. A `main` de 25/11/2026 (PR #100, build `index-CoixSws4.js`) foi publicada em 07/12/2026, quando o autor rodou de novo o `publicar` do run 45665344935 (tinha falhado por erro do GitHub Pages); o `lcp` dessa execução passou, ou seja, mediana de até 2,5 s. Os números dela ficam no resumo do job, que só abre com login; entram aqui na próxima conferência (#70). **Antes:** `npx -y lighthouse@12 https://douglasabnovato.github.io/studio-d/ --form-factor=mobile --only-categories=performance,accessibility --output=json --chrome-flags="--headless --no-sandbox"` (Lighthouse 12.8.2), 4 vezes, 16/11/2026, build `index-NY5LSstr.js`, o mesmo do `npm run build` da `main` (`611b5e7`). Três execuções válidas: LCP de 1,87, 1,73 e 1,73 s (mediana 1,73 s); TBT de 48, 62 e 111 ms; elemento do LCP `p.destaque-resumo`. Uma quarta execução foi descartada: a primeira da série, com FCP observado de 10,3 s (CPU ocupada). Acessibilidade do Lighthouse: 100. Em 18/11/2026 o site publicado serve `index-Bfb1WfbY.js`, o mesmo do `npm run build` da `main` (`cb09348`), e não o build medido acima: a `main` mudou só em docs, testes e dependências de desenvolvimento (526,34 kB contra 526,33 kB). A próxima medição sai do job `lcp` do CI, depois do merge deste ciclo (#59), que também muda o pacote inicial (#56) |
| 8 | Acessibilidade básica | Atende: job `e2e` do run 43799589604, 16/11/2026: axe (WCAG 2.1 A e AA) sem violações em início, detalhes, roteiro e gravação, com o roteiro real, em 1366 px e no Pixel 7. O tema escuro é o padrão do CSS e o claro vem por `data-theme='light'` (`src/styles.css`). Desde 18/11/2026, e na `main` desde 19/11/2026 (PR #69, `00ca4be`), a primeira visita segue o tema do sistema: os projetos `claro` e `escuro` só definem o `colorScheme`, e o e2e confere o `data-theme` sem escolha gravada; `npx playwright test`, 18/11/2026: 14 passaram, 10 pulados de propósito. Teclado: setas nas fileiras, Esc fecha e devolve o foco, Tab preso na janela, foco visível nos cards. Contraste dos tokens dos dois temas em `contraste.test.ts` |
| 9 | Segurança e conformidade | Atende: `gh api "repos/douglasabnovato/studio-d/dependabot/alerts?state=open&per_page=100" --jq length`, 16/11/2026 12:03: 0 alertas abertos (o responsável ligou os alertas em 16/11/2026); de novo em 09/12/2026: 0 abertos. `npm audit --omit=dev`, 16/11/2026 12:03: 0 vulnerabilidades. Sem segredo no código; sem dado pessoal e sem pedido a terceiros (ADR-003); HTML do roteiro escapado no build, com teste (ADR-002) |
| 10 | Entrega confiável | Parcial: CI em PR para `main` e `developer/**`, e publicação só depois de `verificar` e `e2e`. `gh api repos/douglasabnovato/studio-d/rules/branches/main`, 18/11/2026 e de novo em 09/12/2026 (`deletion`, `non_fast_forward`, `pull_request`): o ruleset `principal-protegida` (ativo desde 16/11/2026) tem `deletion`, `non_fast_forward` e `pull_request`, mas não tem `required_status_checks`: um PR com o CI vermelho ainda entra na `main`. Falta incluir `verificar` e `e2e` como checks obrigatórios, do responsável (#3) |
| 11 | Testes dos fluxos críticos | Atende: run 43799589604, na `main`, 16/11/2026: job `verificar`, `npm test` com 7 arquivos e 85 testes passando; job `e2e`, 14 passaram, sem pulo no fluxo principal no desktop. No PR #60, run 43838179093, 16/11/2026: `verificar` com 8 arquivos e 99 testes passando (14 novos, com o teste de links do `DEPLOY.md`) e `e2e` com 14 passando. Na sprint, [run 47971213580](https://github.com/douglasabnovato/studio-d/actions/runs/47971213580) (`b1ae8da`, de 07/12/2026, 23h29, citado na auditoria de 09/12/2026): `verificar` com 12 arquivos e 166 testes passando; `e2e` com 31 passaram |
| 12 | Documentação honesta | Atende: README com os comandos conferidos contra o `package.json`; o site respondeu ao `npm run site:conferir` em 16/11/2026 com "OK" (HTTP 200, título e descrição iguais aos do `index.html`), a mesma conferência que o job semanal `site-no-ar` faz (#43); links internos conferidos por `src/lib/links.test.ts` |

## Histórico

- 26/12/2026: voltando com Shift+Tab, nenhum card fica atrás do topo, com teste em `e2e/topo.spec.ts`, só na branch de trabalho. Nenhum critério muda.
- 25/12/2026, 21h30: medição de uso pronta e desligada (#4) e cartão de compartilhamento de 1200x630, só na branch de trabalho. Nenhum critério muda.
- 07/12/2026: contagem sem mudança (10 de 12). Critério 7 com o job `lcp` do run 44525941989 (mediana 1,53 s, build `index-CP68MOOH.js`), no lugar da medição à mão de 16/11. Achado: a `main` de 25/11 (PR #100) não foi publicada, porque o `publicar` do run 45665344935 falhou por erro do GitHub Pages (#70).
- 07/12/2026, à noite: o autor rodou de novo o `publicar` do run 45665344935; o site serve `index-CoixSws4.js` (`main` de 25/11) e o job `lcp` passou. README com as telas desse build (#71).
- 09/12/2026: auditoria contra o código e o GitHub, sem mudança na contagem (10 de 12) nem no Finalizado. Critérios 3 e 11 com o [run 47971213580](https://github.com/douglasabnovato/studio-d/actions/runs/47971213580) da sprint (166 testes no `verificar`, 31 no `e2e`); critério 8 sem o "à espera da aprovação" no código: o #57 está na `main` desde 19/11/2026 e a issue espera só o "aprovo" do autor; critério 9 com 0 alertas abertos de novo; critério 10 segue Parcial, o ruleset da `main` ainda sem `required_status_checks` (#3). Os #70 e #71 estão na sprint (PRs #104 e #105) e fecham quando chegarem à `main`.
- 20/11/2026: bloco Produto padronizado, sem mudar critérios.
- 18/11/2026: contagem sem mudança (10 de 12). Critério 10 com o ruleset novo, ainda sem checks obrigatórios. Critério 6 com o carregamento e a falha do roteiro sob demanda. Critério 7 com a nota do build publicado.

- 16/11/2026, 15h03: 9 → 10 de 12. O critério 9 era "Parcial" porque a API de alertas do Dependabot respondia 403 (alertas desligados, engenharia#33). O responsável ligou os alertas; a API mostra 0 abertos e o audit de produção, 0 vulnerabilidades.

## Fora do MVP

- Editar roteiros pelo site, login, comentários.
- Gravar ou editar vídeo: o Studio D só mostra o roteiro.
- Medir vídeos no YouTube.
