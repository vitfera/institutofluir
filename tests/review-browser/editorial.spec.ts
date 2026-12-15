import { test, expect } from '@playwright/test';

test('notícias paginam, filtram o acervo completo e preservam estado na URL',async ({page}) => {
  await page.goto('/noticias/');
  await expect(page.locator('[data-news-item]:visible')).toHaveCount(12);
  await page.getByRole('link',{name:'Página 2 de notícias',exact:true}).click();
  await expect(page).toHaveURL(/\/noticias\/page\/2\/$/);
  const first=await page.locator('[data-news-item]:visible h2').first().innerText();
  await page.reload();
  await expect(page.locator('[data-news-item]:visible h2').first()).toHaveText(first);
  await page.getByLabel('Categoria',{exact:true}).selectOption('Cultura');
  await page.getByLabel('Ano',{exact:true}).selectOption('2025');
  await expect(page).toHaveURL(/categoria=Cultura.*ano=2025/);
  const visible=page.locator('[data-news-item]:visible');
  expect(await visible.count()).toBeGreaterThan(0);
  for (const card of await visible.all()) {
    expect(JSON.parse((await card.getAttribute('data-categories'))!)).toContain('Cultura');
    await expect(card).toHaveAttribute('data-year','2025');
  }
  await page.reload();
  await expect(page.getByLabel('Categoria',{exact:true})).toHaveValue('Cultura');
  await expect(page.getByLabel('Ano',{exact:true})).toHaveValue('2025');
});

test('home, parceiros, FAQ e organograma permitem revisão das fontes recuperadas',async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Notícias do Fluir'})).toBeVisible();
  await expect(page.locator('.home-news .news-card')).toHaveCount(1);
  await expect(page.locator('.home-news-list li')).toHaveCount(3);
  await page.goto('/parceiros/');
  const partners = page.locator('.partner-card');
  await expect(partners).toHaveCount(4);
  await expect(partners.getByRole('heading', { name: 'Instituto Skambau' })).toBeVisible();
  await expect(partners.getByRole('heading', { name: 'Associação Feira das Minas' })).toBeVisible();
  await page.goto('/faq/');
  await expect(page.locator('.faq-item')).toHaveCount(6);
  const question=page.locator('.faq-item').first();await question.locator('summary').click();
  await expect(question.locator('.prose')).toBeVisible();
  await page.goto('/institucional/governanca/');
  await expect(page.getByRole('heading',{name:'Órgãos e funções representados'})).toBeVisible();
  await expect(page.locator('main')).toContainText('Assembleia Geral');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex, nofollow');
});

test('paginação de notícias permanece operável sem JavaScript',async ({browser,baseURL}) => {
  const context=await browser.newContext({javaScriptEnabled:false,baseURL});
  const page=await context.newPage();
  await page.goto('/noticias/');
  await expect(page.locator('[data-news-item]:visible')).toHaveCount(12);
  await page.getByRole('link',{name:'Página 2 de notícias',exact:true}).click();
  await expect(page.locator('[data-news-item]:visible')).toHaveCount(12);
  await expect(page.getByRole('link',{name:'Página 3 de notícias',exact:true})).toHaveCount(0);
  await context.close();
});
