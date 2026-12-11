import { test, expect } from '@playwright/test';

for (const [slug, cover] of [['raias-do-amanha', 'raias-do-amanha-natacao'], ['laco-azul', 'laco-azul-encontro']]) {
  test(`fotos próprias de ${slug} carregam e abrem na galeria da página`, async ({ page }) => {
    await page.goto(`/projetos/${slug}/`);
    await expect(page.locator('.project-hero img')).toHaveAttribute('src', `/imagens/projetos/${cover}.webp`);
    const gallery = page.getByRole('region', { name: 'Galeria de imagens', exact: true });
    await expect(gallery.locator('[data-gallery-open]')).toHaveCount(6);
    for (const image of await gallery.locator('.project-gallery-grid img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveAttribute('alt', /\S+/);
      await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
    }
    const trigger = gallery.locator('[data-gallery-open]').first();
    await trigger.click();
    const modal = page.getByRole('dialog', { name: 'Galeria de imagens', exact: true });
    await expect(modal).toBeVisible();
    await expect(modal.locator('[data-gallery-count]')).toHaveText('1 / 6');
    await page.keyboard.press('ArrowRight');
    await expect(modal.locator('[data-gallery-count]')).toHaveText('2 / 6');
    await modal.locator('img').evaluate((image: HTMLImageElement) => image.decode());
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });
}
