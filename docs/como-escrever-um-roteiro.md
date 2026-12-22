# Como escrever um roteiro

1. Copie `roteiros/_modelo.md` para `roteiros/<id-da-serie>/<slug>.md`. O nome do arquivo vira o endereço: `/#/v/<slug>`.
2. Confira que a série existe em `roteiros/series.yml`. Se o episódio estava em `planejados`, apague a linha dele de lá.
3. Escreva um bloco por `## Nome · início–fim`, com `### Fala` (obrigatório), `### Tela` e `### Comandos`.
4. Os blocos são contínuos: cada um começa onde o anterior terminou, e o primeiro começa em `0:00`.
5. Os `### Capítulos` de `## Para o YouTube` repetem o início de cada bloco, na mesma ordem.
6. Toda afirmação vem de uma fonte em `fontes`, com `https`. Use os docs e os PRs do repositório e guias oficiais. Escreva com palavras próprias.
7. Rode `npm test`. O teste do catálogo recusa roteiro sem fonte, sem fala, com tempo quebrado ou com capítulos fora de ordem.
8. Peça a **revisão independente de fatos** antes do merge: alguém (ou um agente) que confere cada afirmação contra as fontes, sem ter escrito o roteiro. Os achados entram no PR, corrigidos.

## Do repositório ao roteiro

Cada roteiro tem duas issues: uma no `studio-d` (escrever o roteiro) e uma no repositório de origem, com o rótulo `roteiro` (deixar o repositório pronto para o vídeo). As duas se citam.

Fluxo de um roteiro, do estudo ao merge na sprint:

1. **Estudar:** clone novo do repositório de origem; README, `docs/MVP.md`, plano, testes, PRs mesclados e issues abertas. Conferir o link publicado com `curl` e procurar no HTML uma marca que só o projeto tem (o `<title>` não basta: clones do mesmo curso repetem o título).
2. **Escolher a história:** um antes e depois real, achado no histórico (commit ou PR), e uma issue aberta para a "Melhoria".
3. **Escrever** no modelo, com as fontes conferidas (`npm run fontes:conferir`).
4. **Validar:** `npx vitest run` e `npm run build`.
5. **Revisão de fatos** independente, e corrigir tudo o que ela achar.
6. **PR para a sprint**, com CI verde, e comentário de evidência nas duas issues.

## Regras de fato (aprendidas nos roteiros 2 a 7)

- **O commit certo.** O código "de antes" está no pai do commit que mudou. Confira com `git show <commit>^:<arquivo>`.
- **Cada mudança no seu commit.** Antes de dizer "no mesmo PR", confira com `git log -S"<trecho>"` quando cada parte entrou.
- **Nada pessoal na tela.** `git log` só com `--format` sem e-mail; nunca `git show` ou `git log` simples. Arquivo de teste com dados de exemplo aparece só no trecho necessário.
- **Teste a conferência que você ensina.** Se o roteiro diz que um comando pega o problema, rode-o contra o caso real: o `<title>` não teria pegado o site de outra pessoa no Proffy.
- **Saída real de comando.** Mostre o que a ferramenta imprime de verdade: o `node --test` termina com `# pass 11`, não com "11 passed".
- **Só o que o registro mostra.** Se o axe rodou em 4 telas, diga 4 telas, e não "em cada tela".
- **Esboço não é código do repositório.** Código que ainda não existe leva o rótulo "esboço para a issue N", com os imports e o que falta.
- **Estado honesto.** Se o `MVP.md` do repositório diverge da régua, o roteiro diz isso e a divergência vira comentário na issue de origem.
- **Fonte na principal.** Prefira links para a branch principal. Se o conteúdo só existe numa sprint, diga isso no PR.
- **Segredo no histórico.** Código antigo com senha ou URI aparece só no trecho necessário, e a linha do segredo vai **borrada na edição**. Nunca copie a credencial no roteiro, no PR ou na revisão. Não use como fonte, nem abra na gravação, a página de um commit cujo diff mostra o segredo: mostre um recorte preparado, sem a linha.

## Quando uma fonte quebra

O `npm run fontes:conferir` abre cada URL das `fontes` e diz quais roteiros a citam.

- **Quebrada** (404, 410 ou erro de rede): o comando termina com erro. Siga os passos abaixo.
- **Aviso** (403, 429, 5xx e outros): o site recusou a conferência ou falhou na hora. Abra o link no navegador. Se abrir, não mude nada.

1. Abra a URL no navegador. Num erro de rede, espere e rode de novo antes de mexer no roteiro.
2. Procure o endereço novo da **mesma** página: no próprio site ou, se for um arquivo do GitHub, na branch principal.
3. Se a página mudou de lugar, confira se ela ainda diz o que o roteiro afirma e troque só a `url`.
4. Se a página sumiu, não troque por outra fonte sozinho: abra uma issue com o roteiro, a URL e a frase que ela sustenta. O autor escolhe outra fonte ou tira a frase.
5. Rode `npm run fontes:conferir` e `npm test` antes do PR.

O comando só diz se a página abre. Se ela ainda sustenta a frase, só lendo.

## Como falar

- **Fala em tópicos**, não em texto corrido: é para ensinar olhando a câmera, não para ler.
- **Um número no gancho.** "3,3 s para 2,4 s" prende mais que "melhorei o desempenho".
- **Mostre o erro.** O que não funcionou ensina tanto quanto a correção.
- **Um desafio no fim**, de preferência uma issue aberta com `good first issue`.

## Antes de gravar

O modo gravação pede um checklist. Os dois primeiros itens são de segurança: nada de `.env`, token, senha ou dados de outras pessoas na tela. Gravação não se desfaz depois de publicada.

## Situações

| Situação | Quando |
|---|---|
| `planejado` | Só em `series.yml`, sem arquivo |
| `rascunho` | Arquivo escrito, ainda sem revisão do autor |
| `pronto` | Revisado e com o site no ar mostrando a versão do roteiro |
| `gravado` | Gravado, em edição |
| `publicado` | No YouTube; acrescente o link na descrição |
