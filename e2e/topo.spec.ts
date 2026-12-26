import { expect, test } from '@playwright/test';

test('voltando com Shift+Tab, nenhum card fica atrás do topo', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('studio-d:abertura-vista', '1'));
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // A folga do CSS é fixa: se o topo crescer, este teste avisa.
  expect(await page.locator('.topo').evaluate((el: HTMLElement) => el.offsetHeight)).toBeLessThanOrEqual(76);

  await page.locator('main button:visible, footer a').last().focus();
  const escondidos: string[] = [];
  let vistos = 0;
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Shift+Tab');
    const foco = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const topo = document.querySelector<HTMLElement>('.topo');
      if (el === document.body || !topo || topo.contains(el)) return null;
      return { nome: (el.textContent ?? '').trim().slice(0, 40), falta: topo.offsetHeight - el.getBoundingClientRect().top };
    });
    if (!foco) break;
    vistos += 1;
    if (foco.falta > 0) escondidos.push(`${foco.nome} (${Math.round(foco.falta)} px)`);
  }
  expect(vistos).toBeGreaterThan(10);
  expect(escondidos).toEqual([]);
});
