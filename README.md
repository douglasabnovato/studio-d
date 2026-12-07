# Studio D

**Os roteiros dos meus vídeos, prontos para gravar.** Cada vídeo do canal ensina como fiz um projeto do meu GitHub: o problema, as decisões, o que deu errado e como melhorar. O Studio D junta esses roteiros numa vitrine com cara de serviço de streaming. Ao abrir um episódio, você vê o roteiro em blocos e, no modo gravação, um teleprompter.

> **Site:** <https://douglasabnovato.github.io/studio-d/> · publicado pelo GitHub Actions a cada merge na `main`.

![Vitrine do Studio D no computador: o episódio em destaque, com os botões Gravar e Ver roteiro, e a fileira "Para gravar" com os episódios](.github/capturas/vitrine-computador.png)

## Experimente em 30 segundos

1. Abra o [site](https://douglasabnovato.github.io/studio-d/) e espere a abertura (ou aperte Esc).
2. Clique em **Ver roteiro** no episódio em destaque: aparecem o objetivo, o público e os blocos com tempo.
3. Clique em **Gravar**: o checklist de segurança vem primeiro, e depois o teleprompter.

## Telas

Capturas do site publicado em 23/11/2026, em 360 px (celular) e 1440 px (computador).

| | Celular (360 px) | Computador (1440 px) |
|---|---|---|
| **Vitrine** | <img src=".github/capturas/vitrine-celular.png" width="180" alt="Vitrine no celular: o episódio em destaque e a fileira Para gravar"> | <img src=".github/capturas/vitrine-computador.png" width="480" alt="Vitrine no computador: o destaque e as fileiras por série"> |
| **Roteiro** | <img src=".github/capturas/roteiro-celular.png" width="180" alt="Página do roteiro no celular: série, título, situação Rascunho, objetivo, público e o botão Gravar"> | <img src=".github/capturas/roteiro-computador.png" width="480" alt="Página do roteiro no computador: detalhes do episódio e os blocos com tempo"> |

## Para quem é

- **Para mim, na hora de gravar:** o que dizer, o que mostrar e quanto tempo falta, sem ler texto corrido para a câmera.
- **Para mim, ao planejar:** as séries lado a lado, com o que está planejado, em rascunho, pronto, gravado ou publicado.
- **Para quem assiste:** a página de cada roteiro é pública, com a fonte de cada afirmação.

A hipótese, as métricas e o roadmap estão na [visão do produto](docs/produto/visao.md).

## Como funciona

```mermaid
flowchart LR
  R["roteiros/*.md<br/>(um arquivo por vídeo)"] -->|build valida e embute| S[Studio D]
  Y["roteiros/series.yml<br/>(séries e planejados)"] --> S
  S --> V[Vitrine por série]
  V --> D[Detalhes do episódio]
  D --> P[Página do roteiro]
  P --> G[Modo gravação]
```

1. **Abertura:** a letra D desenhada em luz azul, em 2,4 s, uma vez por sessão. Dá para pular com o botão ou com Esc. Com movimento reduzido, o D aparece parado ([ADR-004](docs/adr/004-movimento-e-abertura.md)).
2. **Vitrine:** o roteiro em destaque, uma fileira por série e busca. As setas ← → andam pela fileira.
3. **Detalhes:** objetivo, público, pré-requisitos, fontes e os episódios da série. Esc fecha.
4. **Roteiro:** blocos com tempo (**Fala**, **Tela** e **Comandos**), as fontes e o texto do YouTube (descrição, capítulos e tags), com botão de copiar.
5. **Gravação:** primeiro um checklist de segurança, depois o teleprompter.

| Tecla | No teleprompter |
|---|---|
| Espaço | rolar ou pausar |
| ↑ ↓ | mais rápido ou mais devagar |
| ← → | bloco anterior ou próximo |
| + − | letra maior ou menor |
| Esc | sair |

## Episódios

São 13 roteiros escritos, todos em **rascunho**: cada um espera a revisão do autor antes de gravar ([#10](https://github.com/douglasabnovato/studio-d/issues/10) para o Movies e [#54](https://github.com/douglasabnovato/studio-d/issues/54) para os outros).

| Série | Episódios |
|---|---|
| Do curso ao produto | 1. [Movies](roteiros/do-curso-ao-produto/movies-lcp-no-celular.md) · 2. [Proffy](roteiros/do-curso-ao-produto/proffy-fluxo-no-navegador.md) · 3. [AirCnC](roteiros/do-curso-ao-produto/aircnc-tempo-real.md) · 4. [Be The Hero](roteiros/do-curso-ao-produto/be-the-hero-dados-pessoais.md) |
| Os 12 critérios | 1. [Critério 8](roteiros/os-12-criterios/criterio-8-acessibilidade.md) · 2. [Critério 10](roteiros/os-12-criterios/criterio-10-ci-e-principal-protegida.md) · 3. [Critério 12](roteiros/os-12-criterios/criterio-12-documentacao-honesta.md) |
| Engenharia com IA | 1. [Briefs, revisor e permissões](roteiros/engenharia-com-ia/briefs-revisor-e-permissoes.md) · 2. [Seis fases de um projeto novo](roteiros/engenharia-com-ia/seis-fases-projeto-novo.md) |
| Uma tela, seis telas | 1. [Movies na TV](roteiros/uma-tela-seis-telas/movies-na-tv.md) · 2. [Catálogo de açaí no celular](roteiros/uma-tela-seis-telas/catalogo-acai-no-celular.md) |
| PM na prática | 1. [Hipótese com meta](roteiros/pm-na-pratica/hipotese-com-meta.md) · 2. [Painel de Formação](roteiros/pm-na-pratica/painel-formacao-ativacao.md) |

Não há episódio planejado sem roteiro: em [`roteiros/series.yml`](roteiros/series.yml), as 5 séries estão com `planejados: []`.

## Rodar no seu computador

Requer Node 22.18 ou mais novo (o `site:conferir` roda TypeScript direto no Node, e o `@axe-core/playwright` pede 22.12+).

```bash
npm ci
npm run dev        # http://localhost:5173/studio-d/
npm test           # Vitest: leitura dos roteiros, catálogo, contraste, páginas e abertura
npm run build      # gera dist/; para se algum roteiro for inválido
npm run preview    # serve o build em http://localhost:4173/studio-d/
npx playwright install chromium
npm run test:e2e   # Playwright com axe: temas claro e escuro, desktop e celular
npm run site:conferir  # confere que o site publicado é o Studio D (#43)
```

## Escrever um roteiro

1. Copie [`roteiros/_modelo.md`](roteiros/_modelo.md) para `roteiros/<série>/<slug>.md`.
2. Escreva um bloco por `## Nome · início–fim`, com `### Fala`, `### Tela` e `### Comandos`.
3. Ponha a fonte de cada afirmação em `fontes`.
4. Rode `npm test`.

As regras completas estão em [como escrever um roteiro](docs/como-escrever-um-roteiro.md).

## Estrutura

```
roteiros/              um arquivo Markdown por vídeo, séries em series.yml
src/
  components/          Abertura, Capa, Card, Fileira, Detalhes, Markdown, Topo
  pages/               Inicio, RoteiroPagina, Gravacao (checklist e teleprompter)
  lib/                 leitura e validação dos roteiros, catálogo, tema
e2e/                   testes no navegador com Playwright e axe
docs/                  produto, arquitetura, ADRs, processo e critérios
```

## Estado e próximos passos

**Critérios do MVP:** 10 de 12, finalizado (conferido em 07/12/2026). Os 2 que faltam (5 e 10) dependem de configuração do autor. Os alertas do Dependabot estão ligados e mostram 0 abertos em 07/12/2026. LCP móvel no site publicado, medido pelo job `lcp` do CI no [run 44525941989](https://github.com/douglasabnovato/studio-d/actions/runs/44525941989) (19/11/2026, build `index-CP68MOOH.js`): mediana 1,53 s.

**O site está com o build de 19/11/2026.** A `main` de 25/11/2026 (PR [#100](https://github.com/douglasabnovato/studio-d/pull/100), `725f81e`) passou nos testes, mas o passo `publicar` do [run 45665344935](https://github.com/douglasabnovato/studio-d/actions/runs/45665344935) falhou por um erro passageiro do GitHub Pages ("Fetching artifact metadata failed"). Em 07/12/2026 o site ainda pede `index-CP68MOOH.js`, e o monitor `Site no ar` acusa o build antigo desde 01/12. Rodar de novo o `publicar` é do autor. Detalhes em [`docs/MVP.md`](docs/MVP.md).

**O que foi feito**
- Sprint de 26/11/2026, na `main` pelo PR [#100](https://github.com/douglasabnovato/studio-d/pull/100) (25/11/2026), ainda fora do site: tempo de fala estimado por bloco ([#85](https://github.com/douglasabnovato/studio-d/issues/85)), contagem de 3 s e progresso do bloco no modo gravação ([#84](https://github.com/douglasabnovato/studio-d/issues/84)), cada bloco rolando no ritmo da própria fala ([#83](https://github.com/douglasabnovato/studio-d/issues/83)), meta do MVP medida pelas datas dos roteiros ([#80](https://github.com/douglasabnovato/studio-d/issues/80)), topo e páginas inteiros em 360 px ([#79](https://github.com/douglasabnovato/studio-d/issues/79)) e telas no README ([#77](https://github.com/douglasabnovato/studio-d/issues/77)).
- Ciclo de 18/11/2026, na `main` pelo PR [#69](https://github.com/douglasabnovato/studio-d/pull/69) (19/11/2026): conferência do build publicado ([#55](https://github.com/douglasabnovato/studio-d/issues/55)), roteiro carregado sob demanda, com o pacote inicial menor ([#56](https://github.com/douglasabnovato/studio-d/issues/56)), LCP medido a cada deploy pelo job `lcp` ([#59](https://github.com/douglasabnovato/studio-d/issues/59)) e a primeira visita no tema do sistema ([#57](https://github.com/douglasabnovato/studio-d/issues/57), PR [#68](https://github.com/douglasabnovato/studio-d/pull/68)).
- Site no ar desde 11/11/2026: vitrine, roteiro, modo gravação e abertura (épico [#15](https://github.com/douglasabnovato/studio-d/issues/15), PR [#13](https://github.com/douglasabnovato/studio-d/pull/13)).
- Roteiros lidos no build, com o JS caindo 33% (PR [#28](https://github.com/douglasabnovato/studio-d/pull/28)).
- Mais 12 roteiros, conferidos contra as fontes, nas 5 séries (PRs [#38](https://github.com/douglasabnovato/studio-d/pull/38) a [#42](https://github.com/douglasabnovato/studio-d/pull/42) e [#44](https://github.com/douglasabnovato/studio-d/pull/44) a [#51](https://github.com/douglasabnovato/studio-d/pull/51), na `main` pelo PR [#27](https://github.com/douglasabnovato/studio-d/pull/27)).
- Ciclo de 16/11/2026: conferência semanal do site publicado ([#43](https://github.com/douglasabnovato/studio-d/issues/43)), teste do botão de copiar, LCP medido de novo e o passo a passo da publicação em [`docs/DEPLOY.md`](docs/DEPLOY.md).

**O que queremos fazer**
- Com o autor: rodar de novo o `publicar` do [run 45665344935](https://github.com/douglasabnovato/studio-d/actions/runs/45665344935), para o site receber a `main` de 25/11; proteger a `main` ([#3](https://github.com/douglasabnovato/studio-d/issues/3)), medição de uso ([#4](https://github.com/douglasabnovato/studio-d/issues/4)), revisar os rascunhos ([#10](https://github.com/douglasabnovato/studio-d/issues/10) e [#54](https://github.com/douglasabnovato/studio-d/issues/54)).
- Com o autor: o tema do sistema ([#57](https://github.com/douglasabnovato/studio-d/issues/57)) já está na `main` desde 19/11/2026 e espera só o registro da aprovação na issue.
- No código (`proximo-passo`): conferir toda semana as fontes dos roteiros ([#58](https://github.com/douglasabnovato/studio-d/issues/58)), o estado no MVP.md e no README ([#70](https://github.com/douglasabnovato/studio-d/issues/70)) e as telas do site publicado no README ([#71](https://github.com/douglasabnovato/studio-d/issues/71), depois que o site receber a `main` de 25/11).

**Onde está a documentação:** o índice em [`docs/README.md`](docs/README.md), o estado em [`docs/MVP.md`](docs/MVP.md), o plano em [`docs/PLANO-DE-ACAO.md`](docs/PLANO-DE-ACAO.md) e a publicação em [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Documentação

| Para saber | Leia |
|---|---|
| Por que o Studio D existe e para onde vai | [Visão do produto](docs/produto/visao.md) |
| Como o código é organizado | [Arquitetura](docs/ARQUITETURA.md) e as [ADRs](docs/README.md#engenharia) |
| Como cada pedido vira issue, PR e entrega | [Como trabalhamos](docs/processo/como-trabalhamos.md) |
| O que está pronto, com evidência | [MVP](docs/MVP.md) |
| Como o site é publicado e conferido | [Publicação](docs/DEPLOY.md) |
| Tudo, num só lugar | [Índice da documentação](docs/README.md) |

A interface é inspirada em serviços de streaming, com identidade própria: nome, cores, desenho e capas são do Studio D ([ADR-001](docs/adr/001-inspiracao-sem-copia.md)).
