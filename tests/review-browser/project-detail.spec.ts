import { test, expect } from '@playwright/test';

test('projeto apresenta galeria com fotos próprias e notícias em lista editorial', async ({ page }) => {
  await page.goto('/projetos/raias-do-amanha/');
  const gallery = page.getByRole('region', { name: 'Galeria de imagens', exact: true });
  await expect(gallery).toBeVisible();
  expect(await gallery.locator('img').count()).toBeGreaterThan(1);
  const news = page.getByRole('region', { name: 'Notícias do projeto', exact: true });
  await expect(news.locator('.news-card')).toHaveCount(9);
  await expect(news.locator('h3 a')).toHaveCount(9);
  await expect(news.locator('h2')).toHaveCount(1);
  await expect(news.locator('.news-card-image img').first()).toBeVisible();
  const image = gallery.locator('a').first();
  const href = await image.getAttribute('href');
  expect(href).toMatch(/^\/imagens\/projetos\/[a-z0-9-]+\.webp$/);
  expect((await page.request.get(href!)).status()).toBe(200);
});

test('projeto sem imagens mantém espaço de galeria e resumo legível', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/projetos/fluir-lab/');
  const gallery = page.getByRole('region', { name: 'Galeria de imagens', exact: true });
  await expect(gallery).toContainText('Novos registros em breve');
  await expect(gallery.locator('img, button, a')).toHaveCount(0);
  const summary = page.locator('.project-hero .lede');
  const box = await summary.boundingBox();
  expect(box!.width).toBeGreaterThan(360);
  expect(box!.width).toBeLessThan(850);
  await expect(summary).toHaveText('Formação cultural gratuita sobre produção, curadoria e mercado de festivais e eventos.');
  await expect(page.getByRole('navigation', { name: 'Nesta página', exact: true }).getByRole('link', { name: 'Galeria', exact: true })).toHaveAttribute('href', '#galeria');
});
