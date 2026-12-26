# Studio D

**Os roteiros dos meus vídeos, prontos para gravar.** Cada vídeo do canal ensina como fiz um projeto do meu GitHub: o problema, as decisões, o que deu errado e como melhorar. O Studio D junta esses roteiros numa vitrine com cara de serviço de streaming. Ao abrir um episódio, você vê o roteiro em blocos e, no modo gravação, um teleprompter.

> **Site:** <https://douglasabnovato.github.io/studio-d/> · publicado pelo GitHub Actions a cada merge na `main`.

![Vitrine do Studio D no computador, tema escuro: o episódio em destaque "Movies: de 3,3 s para 2,4 s no celular", com os botões Gravar e Ver roteiro, e a fileira "Para gravar" com os cartões dos episódios](docs/imagens/vitrine-1366-escuro.jpg)

## Experimente em 30 segundos

1. Abra o [site](https://douglasabnovato.github.io/studio-d/) e espere a abertura (ou aperte Esc).
2. Clique em **Ver roteiro** no episódio em destaque: aparecem o objetivo, o público e os blocos com tempo.
3. Clique em **Gravar**: o checklist de segurança vem primeiro, e depois o teleprompter.

## Telas

Capturas da versão final em 26/12/2026, commit `e03d60e`, rodando no computador, com os roteiros do próprio projeto. O tema segue o do sistema.

| Tela | Captura |
|---|---|
| **Vitrine**, computador (1366 px), tema escuro | A imagem do topo deste README. |
| **Vitrine**, celular (375 px), tema escuro | <img src="docs/imagens/vitrine-375-escuro.jpg" width="280" alt="Vitrine no celular, tema escuro: a busca, o episódio em destaque com os botões Gravar e Ver roteiro, a meta do MVP e o começo da fileira Para gravar"> |
| **Roteiro aberto**, celular (412 px), tema claro | <img src="docs/imagens/roteiro-412-claro.jpg" width="320" alt="Roteiro aberto no celular, tema claro: título, situação Rascunho, tempo de fala, objetivo, público e o botão Gravar"> |
| **Modo gravação**, computador (1366 px), tema escuro | <img src="docs/imagens/gravacao-1366-escuro.jpg" alt="Modo gravação rolando no computador, tema escuro: cena 1 de 10, 0:05 de 15:00 com a barra do bloco, o texto em letra grande e o botão Pausar"> |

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

Requer Node 22.18 ou mais novo (o `site:conferir` e o `fontes:conferir` rodam TypeScript direto no Node, e o `@axe-core/playwright` pede 22.12+).

```bash
npm ci
npm run dev        # http://localhost:5173/studio-d/
npm test           # Vitest: leitura dos roteiros, catálogo, contraste, páginas e abertura
npm run build      # gera dist/; para se algum roteiro for inválido
npm run preview    # serve o build em http://localhost:4173/studio-d/
npx playwright install chromium
npm run test:e2e   # Playwright com axe: temas claro e escuro, desktop e celular
npm run site:conferir  # confere que o site publicado é o Studio D (#43)
npm run fontes:conferir  # confere se as fontes dos roteiros ainda abrem (#58)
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

## Estado

Critérios, testes e medições: [docs/MVP.md](docs/MVP.md). O que falta: [issues abertas](https://github.com/douglasabnovato/studio-d/issues). Ciclos anteriores: [docs/HISTORICO.md](docs/HISTORICO.md).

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
