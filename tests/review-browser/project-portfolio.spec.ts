import { test, expect } from '@playwright/test';

test('portfólio local mostra os quatro novos projetos como conteúdos em revisão', async ({ page, request }) => {
  await page.goto('/projetos/');
  expect(await page.locator('.project-card').count()).toBe(6);
  for (const [slug,title] of [['laco-azul','Laço Azul'],['cine-fluir','Cine Fluir'],['fluir-lab','Fluir Lab'],['batuquinho','Batuquinho']]) {
    const card=page.locator('.project-card').filter({has:page.getByRole('heading',{name:title,exact:true})});
    await expect(card.locator('.review-badge')).toHaveText('Em revisão');
    expect((await request.get(`/projetos/${slug}/`)).status()).toBe(200);
  }
  await page.goto('/projetos/fluir-lab/');
  await expect(page.locator('main')).toContainText('400 vagas');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex, nofollow');
  await page.goto('/revisao/paginas/raias-do-amanha-planejamento-2027/');
  await expect(page.locator('main')).toContainText('meta de atendimento é de 300 crianças');
});
