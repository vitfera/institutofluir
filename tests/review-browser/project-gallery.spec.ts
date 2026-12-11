import { test, expect } from '@playwright/test';

test('galeria abre modal, navega por setas e teclado e devolve o foco ao fechar', async ({ page, context }) => {
  await page.goto('/projetos/raias-do-amanha/');
  const initialUrl = page.url();
  const total = await page.locator('.project-gallery-grid a').count();
  expect(total).toBeGreaterThanOrEqual(3);
  const first = page.locator('.project-gallery-grid a').first();
  await first.click();
  const modal = page.getByRole('dialog', { name: 'Galeria de imagens', exact: true });
  await expect(modal).toBeVisible();
  expect(context.pages()).toHaveLength(1);
  expect(page.url()).toBe(initialUrl);
  await expect(modal.locator('[data-gallery-count]')).toHaveText(`1 / ${total}`);
  await page.keyboard.press('Shift+Tab');
  await expect(modal.getByRole('button', { name: 'Próxima imagem', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(modal.getByRole('button', { name: 'Fechar galeria', exact: true })).toBeFocused();
  const firstSrc = await modal.locator('img').getAttribute('src');
  await modal.getByRole('button', { name: 'Próxima imagem', exact: true }).click();
  await expect(modal.locator('[data-gallery-count]')).toHaveText(`2 / ${total}`);
  await expect(modal.locator('img')).not.toHaveAttribute('src', firstSrc!);
  await page.keyboard.press('ArrowRight');
  await expect(modal.locator('[data-gallery-count]')).toHaveText(`3 / ${total}`);
  await page.keyboard.press('ArrowLeft');
  await expect(modal.locator('[data-gallery-count]')).toHaveText(`2 / ${total}`);
  await page.keyboard.press('Escape');
  await expect(modal).not.toBeVisible();
  await expect(first).toBeFocused();
});

test('galeria passa fotos com gesto horizontal no celular e fecha pelo botão', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/projetos/festival-das-minas/');
  await page.locator('.project-gallery-grid a').first().click();
  const modal = page.getByRole('dialog', { name: 'Galeria de imagens', exact: true });
  await expect(modal).toBeVisible();
  const stage = modal.locator('[data-gallery-stage]');
  await stage.dispatchEvent('touchstart', { touches: [{ identifier: 0, clientX: 280, clientY: 300 }] });
  await stage.dispatchEvent('touchend', { changedTouches: [{ identifier: 0, clientX: 70, clientY: 315 }] });
  await expect(modal.locator('[data-gallery-count]')).toHaveText('2 / 6');
  await modal.getByRole('button', { name: 'Fechar galeria', exact: true }).click();
  await expect(modal).not.toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
});

test('sem JavaScript a imagem continua acessível na mesma aba', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(`${baseURL}/projetos/festival-das-minas/`);
    const first = page.locator('.project-gallery-grid a').first();
    const href = await first.getAttribute('href');
    await first.click();
    await expect(page).toHaveURL(new URL(href!, baseURL).href);
    expect(context.pages()).toHaveLength(1);
  } finally {
    await context.close();
  }
});

test('modal mantém a imagem e os controles dentro de telas baixas', async ({ page }) => {
  for (const viewport of [{ width: 1024, height: 768 }, { width: 812, height: 375 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/projetos/raias-do-amanha/');
    await page.locator('[data-gallery-open]').first().click();
    const modal = page.locator('.gallery-modal');
    await modal.locator('img').evaluate((image: HTMLImageElement) => image.decode());
    expect(await modal.evaluate(node => node.scrollHeight <= node.clientHeight)).toBe(true);
    const controls = await modal.locator('.gallery-modal-controls').boundingBox();
    expect(controls!.y + controls!.height).toBeLessThanOrEqual(viewport.height);
    await page.keyboard.press('Escape');
  }
});
