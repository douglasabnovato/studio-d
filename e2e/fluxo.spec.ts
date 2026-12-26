import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const SLUG = 'movies-lcp-no-celular';

/**
 * O tema do site segue o sistema (#57): cada projeto só define o `colorScheme`, sem gravar escolha.
 * O celular (Pixel 7) usa o padrão do Playwright, claro.
 */
async function abrir(page: Page, rota: string, projeto: string) {
  const esperado = projeto === 'escuro' ? 'dark' : 'light';
  // A abertura tem o próprio teste (abertura.spec.ts); aqui ela já foi vista na sessão.
  await page.addInitScript(() => sessionStorage.setItem('studio-d:abertura-vista', '1'));
  // Nada de rede externa nos testes, além do próprio site.
  await page.route(/^https:\/\/fonts\./, (r) => r.abort());
  await page.goto(rota);
  await expect(page.locator('html')).toHaveAttribute('data-theme', esperado);
  expect(await page.evaluate(() => localStorage.getItem('studio-d:tema'))).toBeNull();
}

async function semViolacoes(page: Page, escopo?: string) {
  let axe = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
  if (escopo) axe = axe.include(escopo);
  const { violations } = await axe.analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
}

test('a medição de uso não carrega em localhost (#4)', async ({ page }, info) => {
  const pedidos: string[] = [];
  page.on('request', (r) => pedidos.push(r.url()));
  await abrir(page, './', info.project.name);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('script[data-goatcounter]')).toHaveCount(0);
  expect(pedidos.filter((u) => /goatcounter|gc\.zgo\.at/.test(u))).toEqual([]);
});

test('do início ao teleprompter, pelo teclado', async ({ page }, info) => {
  test.skip(info.project.name === 'celular', 'fluxo de teclado é de desktop');
  await abrir(page, './', info.project.name);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Movies');

  // Card da fileira "Do curso ao produto" → detalhes → Esc devolve o foco.
  const fileira = page.getByRole('region', { name: 'Do curso ao produto' });
  const card = fileira.getByRole('button', { name: /Movies: de 3,3 s/ });
  await card.focus();
  await page.keyboard.press('Enter');
  const janela = page.getByRole('dialog');
  await expect(janela).toBeVisible();
  await expect(janela.getByRole('button', { name: 'Fechar detalhes' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(janela).toBeHidden();
  await expect(card).toBeFocused();

  // Detalhes → Ver roteiro → Gravar.
  await card.click();
  await janela.getByRole('link', { name: 'Ver roteiro' }).click();
  await expect(page).toHaveURL(new RegExp(`#/v/${SLUG}$`));
  await page.getByRole('link', { name: /Gravar/ }).first().click();

  const comecar = page.getByRole('button', { name: /Começar a gravação/ });
  await expect(comecar).toBeDisabled();
  for (const caixa of await page.getByRole('checkbox').all()) await caixa.check();
  await comecar.click();

  const tele = page.getByRole('region', { name: /Modo gravação/ });
  await expect(tele).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
  const texto = page.locator('.gravacao-texto');
  await expect.poll(() => texto.evaluate((el) => el.scrollTop)).toBeGreaterThan(5);
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.gravacao-faixa')).toContainText('Cena 2');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(new RegExp(`#/v/${SLUG}$`));
});

test('axe sem violações: início, detalhes, roteiro e gravação', async ({ page }, info) => {
  await abrir(page, './', info.project.name);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await semViolacoes(page);

  await page.getByRole('button', { name: /Movies: de 3,3 s/ }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await semViolacoes(page, '.janela');
  await page.keyboard.press('Escape');

  await page.goto(`./#/v/${SLUG}`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // O axe roda com o roteiro completo na tela, depois que o pedaço chegou (#56).
  await expect(page.getByRole('heading', { name: /^Roteiro em \d+ blocos$/ })).toBeVisible();
  await semViolacoes(page);

  await page.goto(`./#/v/${SLUG}/gravar`);
  await semViolacoes(page);
  for (const caixa of await page.getByRole('checkbox').all()) await caixa.check();
  await page.getByRole('button', { name: /Começar a gravação/ }).click();
  await semViolacoes(page);
});

test('sem rolagem lateral da página', async ({ page }, info) => {
  await abrir(page, './', info.project.name);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // Compara com a largura do projeto, e não com o innerWidth, que alarga junto com o conteúdo no celular (#89).
  const viewport = page.viewportSize()!.width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport);
  await page.goto(`./#/v/${SLUG}`);
  await expect(page.getByRole('heading', { name: /^Roteiro em \d+ blocos$/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport);
});

test('o foco fica visível nos cards', async ({ page }, info) => {
  test.skip(info.project.name === 'celular', 'foco de teclado é de desktop');
  await abrir(page, './', info.project.name);
  await page.addStyleTag({ content: '*{transition:none!important}' });
  const card = page.locator('[data-card]').first();
  await card.focus();
  const contorno = await card.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(contorno).not.toBe('none');
});

test('o texto do roteiro só é baixado ao abrir o roteiro (#56)', async ({ page }, info) => {
  const pedidos: string[] = [];
  page.on('request', (r) => pedidos.push(new URL(r.url()).pathname));
  const doRoteiro = (p: string) => p.includes(`/assets/${SLUG}-`);

  await abrir(page, './', info.project.name);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Movies');
  await page.waitForLoadState('networkidle');
  expect(pedidos.filter(doRoteiro)).toEqual([]);

  // Aberto direto pelo endereço, com a página recarregada: o pedaço chega e os blocos aparecem.
  await page.goto(`./#/v/${SLUG}`);
  await page.reload();
  await expect(page.getByRole('heading', { name: /^Roteiro em \d+ blocos$/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Fontes' })).toBeVisible();
  expect(pedidos.filter(doRoteiro).length).toBeGreaterThan(0);
});

/** O axe não mede o texto de exemplo: o contraste sai das cores que o navegador calculou (#82). */
test('texto de exemplo da busca com 4,5:1 (#82)', async ({ page }, info) => {
  await abrir(page, './', info.project.name);
  const busca = page.getByRole('searchbox', { name: 'Buscar roteiros' });
  await expect(busca).toHaveAttribute('placeholder', 'Buscar');
  const { razao, opacidades } = await busca.evaluate((campo) => {
    const rgb = (cor: string) => cor.match(/[\d.]+/g)!.map(Number);
    const luminancia = (cor: string) => {
      const [r, g, b] = rgb(cor).map((c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const exemplo = getComputedStyle(campo, '::placeholder');
    const [clara, escura] = [luminancia(exemplo.color), luminancia(getComputedStyle(campo).backgroundColor)].sort((a, b) => b - a);
    /* Só o Firefox clareia o texto de exemplo, e aqui roda o Chromium: por isso o opacity é lido na folha de estilo. */
    /* As regras dentro de @media, @supports e @layer também contam, mesmo que o @media não valha nesta largura. Só a impressão fica fora. */
    const comInternas = (lista: CSSRuleList): CSSRule[] =>
      [...lista].flatMap((r) => {
        if (r instanceof CSSMediaRule && [...r.media].every((m) => /^(only )?print\b/.test(m))) return [];
        return 'cssRules' in r ? [r, ...comInternas(r.cssRules as CSSRuleList)] : [r];
      });
    const regras = [...document.styleSheets].flatMap((folha) => comInternas(folha.cssRules));
    /* Toda regra que pega o campo conta, sozinha ou num grupo de seletores: uma segunda, mais abaixo, venceria a primeira.
       Os estados (foco, mouse em cima) saem do seletor, porque o campo está em repouso; os negados ficam, porque já valem nele. */
    const semEstado = (seletor: string) =>
      seletor.replace(/(:not\((?:[^()]|\([^()]*\))*\))|::placeholder$|:(?:focus-visible|focus-within|focus|hover|active)(?![\w-])/g, (_, negado) => negado ?? '');
    /* A vírgula dentro de :not(a, b) não separa seletores. */
    const separados = (grupo: string) => grupo.match(/(?:[^,()]|\((?:[^()]|\([^()]*\))*\))+/g)!.map((s) => s.trim());
    const doCampo = (seletor: string) => seletor.endsWith('::placeholder') && campo.matches(semEstado(seletor) || '*');
    const opacidades = regras
      .filter((r): r is CSSStyleRule => r instanceof CSSStyleRule && separados(r.selectorText).some(doCampo))
      .map((r) => r.style.opacity)
      .filter(Boolean);
    return { razao: (clara + 0.05) / (escura + 0.05), opacidades };
  });
  expect(opacidades, 'opacity das regras do texto de exemplo').not.toEqual([]);
  expect([...new Set(opacidades)]).toEqual(['1']);
  expect(razao).toBeGreaterThanOrEqual(4.5);
});

/** O axe não mede texto sobre a arte da capa: fotografa sem as letras e fica com o ponto de menor contraste. */
test('nome da série do destaque com 4,5:1 sobre a arte da capa', async ({ page }, info) => {
  await abrir(page, './', info.project.name);
  const serie = page.locator('.destaque-serie');
  // Meio apagado, o texto daria outra conta
  await expect.poll(() => serie.evaluate((e) => {
    let opacidade = 1;
    for (let pai: Element | null = e; pai; pai = pai.parentElement) opacidade *= Number(getComputedStyle(pai).opacity);
    return opacidade;
  })).toBe(1);
  const { cor, clip } = await serie.evaluate((e) => {
    const faixa = document.createRange();
    faixa.selectNodeContents(e);
    const { x, y, width, height } = faixa.getBoundingClientRect();
    return { cor: getComputedStyle(e).webkitTextFillColor, clip: { x, y, width, height } };
  });
  await page.addStyleTag({ content: '*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; transition: none !important; }' });
  const foto = (await page.screenshot({ clip })).toString('base64');
  const pior = await page.evaluate(
    async ([png, letra]) => {
      const imagem = new Image();
      imagem.src = `data:image/png;base64,${png}`;
      await imagem.decode();
      const tela = document.createElement('canvas');
      tela.width = imagem.width;
      tela.height = imagem.height;
      const ctx = tela.getContext('2d', { willReadFrequently: true })!;
      const luz = (p: Uint8ClampedArray, i: number) =>
        [0.2126, 0.7152, 0.0722].reduce((soma, peso, c) => {
          const v = p[i + c] / 255;
          return soma + peso * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        }, 0);
      ctx.fillStyle = letra;
      ctx.fillRect(0, 0, 1, 1);
      const texto = luz(ctx.getImageData(0, 0, 1, 1).data, 0);
      ctx.drawImage(imagem, 0, 0);
      const pontos = ctx.getImageData(0, 0, tela.width, tela.height).data;
      let menor = Infinity;
      for (let i = 0; i < pontos.length; i += 4) {
        const fundo = luz(pontos, i);
        menor = Math.min(menor, (Math.max(texto, fundo) + 0.05) / (Math.min(texto, fundo) + 0.05));
      }
      return menor;
    },
    [foto, cor],
  );
  expect(pior).toBeGreaterThanOrEqual(4.5);
});

test('cabeçalho e destaque inteiros em 360 px (#79)', async ({ page }, info) => {
  test.skip(info.project.name !== 'celular', 'mede a largura de 360 px');
  await page.setViewportSize({ width: 360, height: 800 });
  await abrir(page, './', info.project.name);
  const nome = page.locator('.marca span', { hasText: 'Studio D' }).first();
  const caixa = await nome.boundingBox();
  const linha = await nome.evaluate((e) => parseFloat(getComputedStyle(e).fontSize) * 1.6);
  expect(caixa!.height).toBeLessThan(linha);
  const busca = page.getByRole('searchbox', { name: 'Buscar roteiros' });
  const cabe = await busca.evaluate((e: HTMLInputElement) => {
    const s = getComputedStyle(e);
    const c = document.createElement('canvas').getContext('2d')!;
    c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    return c.measureText(e.placeholder).width <= e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
  });
  expect(cabe).toBe(true);
  for (const alvo of await page.locator('.topo a, .topo button, .topo input').all()) {
    const r = await alvo.boundingBox();
    expect(Math.min(r!.width, r!.height)).toBeGreaterThanOrEqual(44);
  }
  const capa = await page.locator('.destaque-capa svg').boundingBox();
  expect(capa!.width / capa!.height).toBeCloseTo(16 / 9, 1);
  const conteudo = await page.locator('.destaque-conteudo').boundingBox();
  expect(conteudo!.y).toBeGreaterThanOrEqual(capa!.y + capa!.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

/**
 * Reflow (WCAG 1.4.10) em todas as rotas, em 360 px (#89). Compara com 360 fixo, e não com o
 * innerWidth: na emulação de celular, a viewport de layout alarga junto com o conteúdo, e
 * `scrollWidth <= innerWidth` passava com a página do roteiro rolando até 1383 px (#87).
 */
const ROTAS: { nome: string; rota: string; pronto: (page: Page) => Promise<void> }[] = [
  { nome: 'início', rota: './', pronto: (p) => expect(p.getByRole('heading', { level: 1 })).toBeVisible() },
  {
    nome: 'detalhes',
    rota: './',
    pronto: async (p) => {
      await p.getByRole('button', { name: /Movies: de 3,3 s/ }).first().click();
      await expect(p.getByRole('dialog')).toBeVisible();
      // A janela é fixa e corta o que passa da borda: o scrollWidth da página não pega isso.
      const j = await p.locator('.janela').evaluate((e) => [e.scrollWidth, e.clientWidth]);
      expect(j[0], 'conteúdo cortado na janela').toBeLessThanOrEqual(j[1]);
    },
  },
  { nome: 'roteiro', rota: `./#/v/${SLUG}`, pronto: (p) => expect(p.getByRole('heading', { name: /^Roteiro em \d+ blocos$/ })).toBeVisible() },
  { nome: 'gravação', rota: `./#/v/${SLUG}/gravar`, pronto: (p) => expect(p.getByRole('button', { name: /Começar a gravação/ })).toBeVisible() },
  { nome: 'roteiro inexistente', rota: './#/v/nao-existe', pronto: (p) => expect(p.getByRole('heading', { name: 'Roteiro não encontrado' })).toBeVisible() },
];

for (const { nome, rota, pronto } of ROTAS) {
  test(`sem rolagem lateral em 360 px: ${nome} (#89)`, async ({ page }, info) => {
    test.skip(info.project.name !== 'celular', 'mede a largura de 360 px');
    await page.setViewportSize({ width: 360, height: 800 });
    await abrir(page, rota, info.project.name);
    await pronto(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
}

test('no roteiro, o comando longo rola dentro do bloco em 360 px (#87)', async ({ page }, info) => {
  test.skip(info.project.name !== 'celular', 'mede a largura de 360 px');
  await page.setViewportSize({ width: 360, height: 800 });
  await abrir(page, `./#/v/${SLUG}`, info.project.name);
  await expect(page.getByRole('heading', { name: /^Roteiro em \d+ blocos$/ })).toBeVisible();
  const caixa = await page.locator('.bloco pre').first().boundingBox();
  expect(caixa!.x + caixa!.width).toBeLessThanOrEqual(360);
});

test('teleprompter: contagem antes do 1º começo e progresso do bloco (#84)', async ({ page }, info) => {
  test.skip(info.project.name === 'celular', 'atalho de teclado é de desktop');
  await abrir(page, `./#/v/${SLUG}/gravar`, info.project.name);
  for (const caixa of await page.getByRole('checkbox').all()) await caixa.check();
  await page.getByRole('button', { name: /Começar a gravação/ }).click();
  await expect(page.getByRole('progressbar', { name: /^Bloco 1: / })).toBeVisible();
  await page.keyboard.press('Space');
  const contagem = page.getByRole('status').filter({ hasText: /Começa em/ });
  await expect(contagem).toBeVisible();
  await semViolacoes(page, '.gravacao');
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible({ timeout: 6000 });
  await expect(contagem).toHaveCount(0);
  const barra = page.getByRole('progressbar', { name: /^Bloco \d+: / });
  await expect.poll(async () => Number(await barra.getAttribute('aria-valuenow')), { timeout: 6000 }).toBeGreaterThan(0);
});

/** Modo gravação em 3 telas (#93, #95): os controles cabem, o texto não os cobre e o 1º bloco abre na linha de leitura. */
// minTexto: a altura mínima da caixa de texto, para um rótulo novo nos controles não tirar a leitura sem ninguém ver.
const TELAS_GRAVACAO: { nome: string; w: number; h: number; projeto: 'celular' | 'desktop'; minTexto: number }[] = [
  { nome: 'celular de pé, 360×800', w: 360, h: 800, projeto: 'celular', minTexto: 450 },
  { nome: 'celular deitado, 800×360', w: 800, h: 360, projeto: 'celular', minTexto: 180 },
  { nome: 'computador, 1440×900', w: 1440, h: 900, projeto: 'desktop', minTexto: 700 },
];

for (const tela of TELAS_GRAVACAO) {
  test(`modo gravação, ${tela.nome}: controles na tela e 1º bloco na linha de leitura`, async ({ page }, info) => {
    test.skip(
      tela.projeto === 'celular' ? info.project.name !== 'celular' : info.project.name !== 'escuro',
      'roda num projeto só',
    );
    await page.setViewportSize({ width: tela.w, height: tela.h });
    await abrir(page, `./#/v/${SLUG}/gravar`, info.project.name);
    for (const caixa of await page.getByRole('checkbox').all()) await caixa.check();
    await page.getByRole('button', { name: /Começar a gravação/ }).click();
    await expect(page.getByRole('button', { name: 'Rolar' })).toBeInViewport();
    const controles = await page.locator('.gravacao-controles').boundingBox();
    expect(controles!.y + controles!.height).toBeLessThanOrEqual(tela.h);
    // O texto termina onde os controles começam: nada fica por cima deles.
    const caixa = await page.locator('.gravacao-texto').boundingBox();
    expect(caixa!.y + caixa!.height).toBeLessThanOrEqual(controles!.y + 1);
    expect(caixa!.height).toBeGreaterThanOrEqual(tela.minTexto);
    // O texto rola dentro da própria caixa, e o 1º bloco abre na linha de leitura (30% da caixa).
    const medida = await page.locator('.gravacao-texto').evaluate((e) => ({
      rola: e.scrollHeight > e.clientHeight,
      linha: e.clientHeight * 0.3,
      bloco0: (e.querySelector('[data-bloco="0"]') as HTMLElement).offsetTop,
    }));
    expect(medida.rola).toBe(true);
    expect(Math.abs(medida.bloco0 - medida.linha)).toBeLessThanOrEqual(2);
  });
}

test('modo gravação: no fim do roteiro, a última linha chega à linha de leitura e a barra a 100% (#96)', async ({ page }, info) => {
  test.skip(info.project.name !== 'escuro', 'roda num projeto só');
  await abrir(page, `./#/v/${SLUG}/gravar`, info.project.name);
  for (const caixa of await page.getByRole('checkbox').all()) await caixa.check();
  await page.getByRole('button', { name: /Começar a gravação/ }).click();
  const texto = page.locator('.gravacao-texto');
  await texto.evaluate((e) => {
    e.scrollTop = e.scrollHeight;
    e.dispatchEvent(new Event('scroll'));
  });
  const n = await texto.evaluate((e) => e.querySelectorAll('[data-bloco]').length);
  await expect(page.getByRole('progressbar', { name: new RegExp(`^Bloco ${n}: `) })).toHaveAttribute('aria-valuenow', '100');
  const fim = await texto.evaluate((e) => {
    const ultimo = e.querySelector<HTMLElement>(`[data-bloco="${e.querySelectorAll('[data-bloco]').length - 1}"]`)!;
    return { fimDoBloco: ultimo.offsetTop + ultimo.offsetHeight - e.scrollTop, linha: e.clientHeight * 0.3 };
  });
  // A última linha sobe até a linha de leitura (com a margem de baixo do bloco, no máximo 12vh acima).
  expect(fim.fimDoBloco).toBeLessThanOrEqual(fim.linha + 2);
});

test('teleprompter: o 1º bloco dura o tempo da fala estimada, a ±10% (#83)', async ({ page }, info) => {
  test.skip(info.project.name !== 'escuro', 'mede o tempo num projeto só');
  test.setTimeout(60_000);
  await abrir(page, `./#/v/${SLUG}/gravar`, info.project.name);
  for (const caixa of await page.getByRole('checkbox').all()) await caixa.check();
  await page.getByRole('button', { name: /Começar a gravação/ }).click();
  // Ritmo 200%, para o teste levar metade da fala do bloco.
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowUp');
  await expect(page.getByText('Ritmo 200%')).toBeVisible();
  const fala = await page.locator('[data-bloco="0"]').evaluate((e) => Number((e as HTMLElement).dataset.falaSegundos));
  const esperado = fala / 2;
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible({ timeout: 6000 });
  const t0 = Date.now();
  // O bloco acaba quando o próximo chega à linha de leitura: a faixa passa a "Cena 2".
  await expect(page.locator('.gravacao-faixa')).toContainText('Cena 2', { timeout: (esperado * 1.5 + 5) * 1000 });
  const medido = (Date.now() - t0) / 1000;
  expect(medido).toBeGreaterThan(esperado * 0.9);
  expect(medido).toBeLessThan(esperado * 1.1);
});

test('a 1280 × 800, a primeira fileira de episódios aparece inteira sem rolar', async ({ page }, info) => {
  test.skip(info.project.name === 'celular', 'a medida é de computador');
  await page.setViewportSize({ width: 1280, height: 800 });
  await abrir(page, './', info.project.name);
  await expect(page.getByRole('heading', { level: 2, name: 'Para gravar' })).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.card').first()).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('link', { name: /Gravar/ }).first()).toBeInViewport({ ratio: 1 });
});

test('a busca por uma palavra comprida não alarga a página a 320 px', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await abrir(page, './', info.project.name);
  await page.getByRole('searchbox').or(page.locator('input.busca')).first().fill('palavramuitocompridaquenaoexisteemlugarnenhum');
  await expect(page.getByRole('heading', { level: 1, name: /Resultados para/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
