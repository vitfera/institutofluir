import { test, expect } from '@playwright/test';

test('barra acompanha a rolagem e chega ao fim da página', async ({ page }) => {
  await page.goto('/');
  const progress = page.getByRole('progressbar', { name: 'Progresso da página', exact: true });
  await expect(progress).toHaveAttribute('aria-valuenow', '0');
  await page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2));
  await expect.poll(async () => Number(await progress.getAttribute('aria-valuenow'))).toBeGreaterThanOrEqual(49);
  await expect.poll(async () => Number(await progress.getAttribute('aria-valuenow'))).toBeLessThanOrEqual(51);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(progress).toHaveAttribute('aria-valuenow', '100');
  expect((await progress.boundingBox())!.y).toBe(0);
});

test('card reage ao mouse e movimento reduzido mantém fundos e cards estáveis', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  const card = page.locator('.project-card').first();
  await card.scrollIntoViewIfNeeded();
  await card.hover({ position: { x: 30, y: 40 } });
  await expect.poll(() => card.evaluate(node => getComputedStyle(node).transform)).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await card.hover({ position: { x: 100, y: 50 } });
  await expect.poll(() => card.evaluate(node => getComputedStyle(node).transform)).toBe('none');
  const layers = page.locator('.scenery-drift');
  expect(await layers.count()).toBeGreaterThan(4);
  for (const layer of await layers.all()) expect(await layer.evaluate(node => getComputedStyle(node).transform)).toBe('none');
});

test('camada de fundo acompanha a rolagem com parallax', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  const section = page.locator('.home-purpose');
  const layer = section.locator('.scenery-drift');
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  const before = await layer.evaluate(node => getComputedStyle(node).transform);
  await page.evaluate(() => scrollBy(0, 200));
  await expect.poll(() => layer.evaluate(node => getComputedStyle(node).transform)).not.toBe(before);
});

test('toque mantém fundos e cards estáveis, com a barra de progresso ativa', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  try {
    const page = await context.newPage();
    await page.goto(baseURL!);
    const card = page.locator('.project-card').first();
    await card.scrollIntoViewIfNeeded();
    await card.dispatchEvent('pointermove', { pointerType: 'touch', clientX: 100, clientY: 300 });
    expect(await card.evaluate(node => getComputedStyle(node).transform)).toBe('none');
    expect(await page.locator('.scenery-drift').first().evaluate(node => getComputedStyle(node).transform)).toBe('none');
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  } finally {
    await context.close();
  }
});
