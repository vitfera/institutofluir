import { test, expect } from '@playwright/test';

test('barra das páginas internas acompanha a rolagem até o fim', async ({ page }) => {
  await page.goto('/projetos/festival-das-minas/');
  const indicator = page.getByRole('progressbar', { name: 'Progresso da página', exact: true });
  await expect(indicator).toHaveAttribute('aria-valuenow', '0');
  await page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2));
  await expect(indicator).toHaveAttribute('aria-valuenow', /^(49|50|51)$/);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(indicator).toHaveAttribute('aria-valuenow', '100');
  expect((await indicator.boundingBox())!.y).toBe(0);
});

test('catálogo e home mantêm a composição estável com o mouse e movimento reduzido', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/projetos/');
  const entry = page.locator('.project-card').first();
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion });
    await entry.hover();
    expect(await entry.evaluate(node => getComputedStyle(node).transform)).toBe('none');
  }
  await expect(page.locator('.scenery-drift')).toHaveCount(0);
  await page.goto('/');
  await expect(page.locator('.scenery-drift, .motion-card, .page-progress')).toHaveCount(0);
});

test('barra de leitura também funciona em viewport móvel com toque', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  try {
    const page = await context.newPage();
    await page.goto(`${baseURL}/projetos/raias-do-amanha/`);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  } finally {
    await context.close();
  }
});
