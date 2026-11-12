import { test, expect } from '@playwright/test';

test('chamamentos ficam agrupados por projeto e fora da transparência', async ({ page, request }) => {
  const response = await page.goto('/chamamentos/');
  expect(response?.status()).toBe(200);
  const festival = page.locator('#chamamentos-festival-das-minas');
  await expect(festival.getByRole('heading', { name: 'Festival das Minas', exact: true })).toBeVisible();
  for (const slug of ['edital-de-cotacao-eletronica-001-2026', 'festival-das-minas-plano-de-trabalho-2026']) {
    await expect(festival.locator(`a[href="/documentos/${slug}/"]`)).toBeVisible();
    expect((await request.get(`/documentos/${slug}/`)).status()).toBe(200);
  }
  const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  await page.goto('/transparencia/');
  await expect(page.locator('.document-catalog a')).toHaveCount(27);
  await expect(page.locator('.document-catalog a[href*="001-2026"], .document-catalog a[href*="plano-de-trabalho-2026"]')).toHaveCount(0);
  await expect(page.locator('.document-group > h2').first()).toHaveText('Documentos institucionais');
  await page.goto('/projetos/festival-das-minas/');
  await expect(page.getByRole('heading', { name: 'Chamamentos do projeto', exact: true })).toBeVisible();
  await expect(page.locator('.project-resource-groups a[href="/documentos/edital-de-cotacao-eletronica-001-2026/"]')).toBeVisible();
});
