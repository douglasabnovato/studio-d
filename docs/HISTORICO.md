# Histórico do README

Trechos que saíram do README em 25/12/2026, sem mudança no texto. O estado atual está no README e no [MVP.md](MVP.md).

## Estado e próximos passos

**Critérios do MVP:** 10 de 12, finalizado (conferido em 09/12/2026). Os 2 que faltam (5 e 10) dependem de configuração do autor. Os alertas do Dependabot estão ligados e mostram 0 abertos em 09/12/2026. LCP móvel no site publicado, medido pelo job `lcp` do CI no [run 44525941989](https://github.com/douglasabnovato/studio-d/actions/runs/44525941989) (19/11/2026, build `index-CP68MOOH.js`): mediana 1,53 s.

**O site está com a `main` de 25/11/2026** (PR [#100](https://github.com/douglasabnovato/studio-d/pull/100), `725f81e`). O passo `publicar` do [run 45665344935](https://github.com/douglasabnovato/studio-d/actions/runs/45665344935) tinha falhado por um erro passageiro do GitHub Pages; o autor o rodou de novo em 07/12/2026, e `publicar` e `lcp` passaram. Desde então o site pede `index-CoixSws4.js`, e o monitor `Site no ar` voltou a passar ([run 47960777635](https://github.com/douglasabnovato/studio-d/actions/runs/47960777635)). Detalhes em [`docs/MVP.md`](MVP.md).

**O que foi feito**
- Sprint de 26/11/2026, na `main` pelo PR [#100](https://github.com/douglasabnovato/studio-d/pull/100) (25/11/2026), no site desde 07/12/2026: tempo de fala estimado por bloco ([#85](https://github.com/douglasabnovato/studio-d/issues/85)), contagem de 3 s e progresso do bloco no modo gravação ([#84](https://github.com/douglasabnovato/studio-d/issues/84)), cada bloco rolando no ritmo da própria fala ([#83](https://github.com/douglasabnovato/studio-d/issues/83)), meta do MVP medida pelas datas dos roteiros ([#80](https://github.com/douglasabnovato/studio-d/issues/80)), topo e páginas inteiros em 360 px ([#79](https://github.com/douglasabnovato/studio-d/issues/79)) e telas no README ([#77](https://github.com/douglasabnovato/studio-d/issues/77)).
- Ciclo de 18/11/2026, na `main` pelo PR [#69](https://github.com/douglasabnovato/studio-d/pull/69) (19/11/2026): conferência do build publicado ([#55](https://github.com/douglasabnovato/studio-d/issues/55)), roteiro carregado sob demanda, com o pacote inicial menor ([#56](https://github.com/douglasabnovato/studio-d/issues/56)), LCP medido a cada deploy pelo job `lcp` ([#59](https://github.com/douglasabnovato/studio-d/issues/59)) e a primeira visita no tema do sistema ([#57](https://github.com/douglasabnovato/studio-d/issues/57), PR [#68](https://github.com/douglasabnovato/studio-d/pull/68)).
- Site no ar desde 11/11/2026: vitrine, roteiro, modo gravação e abertura (épico [#15](https://github.com/douglasabnovato/studio-d/issues/15), PR [#13](https://github.com/douglasabnovato/studio-d/pull/13)).
- Roteiros lidos no build, com o JS caindo 33% (PR [#28](https://github.com/douglasabnovato/studio-d/pull/28)).
- Mais 12 roteiros, conferidos contra as fontes, nas 5 séries (PRs [#38](https://github.com/douglasabnovato/studio-d/pull/38) a [#42](https://github.com/douglasabnovato/studio-d/pull/42) e [#44](https://github.com/douglasabnovato/studio-d/pull/44) a [#51](https://github.com/douglasabnovato/studio-d/pull/51), na `main` pelo PR [#27](https://github.com/douglasabnovato/studio-d/pull/27)).
- Ciclo de 16/11/2026: conferência semanal do site publicado ([#43](https://github.com/douglasabnovato/studio-d/issues/43)), teste do botão de copiar, LCP medido de novo e o passo a passo da publicação em [`docs/DEPLOY.md`](DEPLOY.md).

**O que queremos fazer**
- Com o autor: proteger a `main` ([#3](https://github.com/douglasabnovato/studio-d/issues/3)), medição de uso ([#4](https://github.com/douglasabnovato/studio-d/issues/4)), revisar os rascunhos ([#10](https://github.com/douglasabnovato/studio-d/issues/10) e [#54](https://github.com/douglasabnovato/studio-d/issues/54)).
- Com o autor: o tema do sistema ([#57](https://github.com/douglasabnovato/studio-d/issues/57)) já está na `main` desde 19/11/2026 e espera só o registro da aprovação na issue.
- Com o autor: ligar o job semanal da conferência das fontes ([#58](https://github.com/douglasabnovato/studio-d/issues/58)). O `npm run fontes:conferir` já roda à mão.
- Já na sprint de 10/12/2026, fecham quando chegarem à `main`: o estado no MVP.md e no README ([#70](https://github.com/douglasabnovato/studio-d/issues/70), PR [#104](https://github.com/douglasabnovato/studio-d/pull/104)) e as telas do site publicado no README ([#71](https://github.com/douglasabnovato/studio-d/issues/71), PR [#105](https://github.com/douglasabnovato/studio-d/pull/105)).

**Onde está a documentação:** o índice em [`docs/README.md`](README.md), o estado em [`docs/MVP.md`](MVP.md), o plano em [`docs/PLANO-DE-ACAO.md`](PLANO-DE-ACAO.md) e a publicação em [`docs/DEPLOY.md`](DEPLOY.md).
