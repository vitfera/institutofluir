import { test, expect } from '@playwright/test';

test('home destaca fotografias locais dos projetos com prioridade e textos alternativos', async ({ page, baseURL }) => {
  const externalImages: string[] = [];
  page.on('request', request => {
    if (request.resourceType() === 'image' && new URL(request.url()).origin !== new URL(baseURL!).origin) externalImages.push(request.url());
  });
  await page.goto('/');
  expect(await page.locator('.hero-main-photo img').count()).toBe(1);
  const main = page.locator('.hero-main-photo img');
  await expect(main).toHaveAttribute('alt', /\S+/);
  await expect(main).toHaveAttribute('src', '/imagens/projetos/raias-do-amanha-orientacao.webp');
  await expect(main).toHaveAttribute('fetchpriority', 'high');
  await expect(main).toHaveAttribute('loading', 'eager');
  await expect.poll(() => main.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  await expect(page.locator('.hero-main-photo figcaption')).toContainText('Raias do Amanhã');
  await expect(page.locator('.home-hero img')).toHaveCount(1);
  await expect(page.getByRole('region', { name: 'Nossos projetos' }).getByRole('heading', { name: 'Festival das Minas' })).toBeVisible();
  await expect(page.locator('.visual-flow, .orbit')).toHaveCount(0);
  expect(externalImages).toEqual([]);
});
