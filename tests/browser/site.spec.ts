import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('busca no cabeçalho encontra os dois projetos e devolve o foco ao fechar', async ({page}) => {
  await page.goto('/');
  const trigger = page.getByRole('button', {name:'Pesquisar no site', exact:true});
  await expect(trigger).toBeVisible(); await trigger.click();
  const input = page.locator('pagefind-modal input[type="search"]');
  await expect(input).toBeFocused(); await input.fill('Raias');
  await expect(page.locator('pagefind-modal pagefind-results a').filter({hasText:'Raias do Amanhã'}).first()).toBeVisible();
  await expect(page.locator('pagefind-modal .result-type').filter({hasText:'Projeto'}).first()).toBeVisible();
  await input.fill('Festival');
  await expect(page.locator('pagefind-modal pagefind-results a').filter({hasText:'Festival das Minas'}).first()).toBeVisible();
  const results = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  expect(results.violations).toEqual([]);
  await input.fill('DRE');
  await expect(page.locator('pagefind-modal pagefind-summary')).toContainText(/nenhum|0/i);
  await expect(page.locator('pagefind-modal pagefind-results a')).toHaveCount(0);
  await page.keyboard.press('Escape'); await expect(trigger).toBeFocused();
});

test('mobile mantém lupa visível e menu operável com Escape', async ({page}) => {
  await page.setViewportSize({width:375,height:812}); await page.goto('/');
  await expect(page.getByRole('button',{name:'Pesquisar no site',exact:true})).toBeVisible();
  const menu = page.getByRole('button',{name:'Menu',exact:true}); await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded','true');
  await expect(page.locator('#primary-nav').getByRole('link',{name:'Projetos',exact:true})).toBeVisible();
  await menu.focus(); await page.keyboard.press('Escape'); await expect(menu).toHaveAttribute('aria-expanded','false'); await expect(menu).toBeFocused();
});

test('chamamentos públicos preservam a exclusão de documentos ainda em revisão', async ({page, request}) => {
  await page.goto('/chamamentos/');
  await expect(page.getByRole('heading',{name:'Chamamentos',exact:true})).toBeVisible();
  await expect(page.locator('.empty-state')).toBeVisible();
  await expect(page.locator('.document-catalog a')).toHaveCount(0);
  for (const slug of ['edital-de-cotacao-eletronica-001-2026','festival-das-minas-plano-de-trabalho-2026']) {
    expect((await request.get(`/documentos/${slug}/`)).status()).toBe(404);
    expect((await request.get(`/revisao/arquivos/documentos/${slug}.pdf`)).status()).toBe(404);
  }
});

test('banner usa foto própria do Raias e preserva a exclusão de notícias em revisão', async ({page, request}) => {
  await page.goto('/');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Fluir é abrir caminhos.');
  await expect(page.locator('.hero-main-photo img')).toHaveAttribute('src', '/imagens/noticias/raias-do-amanha-natacao.webp');
  await expect(page.locator('.hero-main-photo figcaption')).toContainText('Raias do Amanhã');
  await expect(page.locator('.hero-support-photo img')).toHaveCount(0);
  for (const file of ['wp-6762.webp','wp-6601.webp']) expect((await request.get(`/imagens/noticias/${file}`)).status()).toBe(404);
});

test('portfólio em revisão e PDF de referência ficam fora do site estático', async ({page, request}) => {
  await page.goto('/projetos/');
  await expect(page.locator('.project-card')).toHaveCount(2);
  for (const slug of ['laco-azul','cine-fluir','fluir-lab','batuquinho']) expect((await request.get(`/projetos/${slug}/`)).status()).toBe(404);
  expect((await request.get('/revisao/paginas/raias-do-amanha-planejamento-2027/')).status()).toBe(404);
  expect((await request.get('/Projetos%20Instituto%20Fluir.pdf')).status()).toBe(404);
});

test('página pública do projeto reserva a galeria sem publicar mídia em revisão', async ({ page }) => {
  await page.goto('/projetos/festival-das-minas/');
  const gallery = page.getByRole('region', { name: 'Galeria de imagens', exact: true });
  await expect(gallery).toContainText('Novos registros em breve');
  await expect(gallery.locator('img')).toHaveCount(0);
  await expect(page.locator('.project-hero img, .project-news .news-card')).toHaveCount(0);
});

test('home, projetos e transparência refluem entre 320 e 1440 pixels', async ({page}) => {
  for (const width of [320,375,768,1024,1440]) {
    await page.setViewportSize({width,height:900});
    for (const path of ['/','/projetos/','/transparencia/']) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      expect(overflow,`${path} em ${width}px`).toBe(false);
      if (path === '/' && [375,1440].includes(width)) await page.screenshot({path:`test-results/home-${width}.png`});
    }
  }
});

test('canonical, contato e exclusão de rascunhos permanecem consistentes', async ({page,request}) => {
  await page.goto('/projetos/raias-do-amanha/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://institutofluir.org.br/projetos/raias-do-amanha/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex, nofollow');
  const footer = page.locator('.site-footer');
  await expect(footer.getByRole('link',{name:'Somente WhatsApp: (62) 99644-0254',exact:true})).toHaveAttribute('href','https://wa.me/5562996440254');
  await expect(footer.locator('a[href^="tel:"]')).toHaveCount(0);
  await expect(footer.getByRole('link',{name:'contato@institutofluir.org.br',exact:true})).toHaveAttribute('href','mailto:contato@institutofluir.org.br');
  for (const route of ['/revisao/','/documentos/estatuto-social/','/noticias/raias-do-amanha/']) expect((await request.get(route)).status()).toBe(404);
});

test('verificação axe automática nas páginas centrais', async ({page}) => {
  for (const route of ['/','/projetos/','/transparencia/']) {
    await page.goto(route);
    const results = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    expect(results.violations,route).toEqual([]);
  }
});

test('navegação e acesso à busca permanecem disponíveis sem JavaScript', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false,viewport:{width:375,height:812}});
  const page = await context.newPage(); await page.goto('http://127.0.0.1:4322/');
  await expect(page.locator('#primary-nav').getByRole('link',{name:'Projetos',exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'Pesquisar no site',exact:true})).toBeVisible();
  await context.close();
});


test('galeria própria do Raias é pública e fotos do Laço Azul continuam em revisão', async ({ page, request }) => {
  await page.goto('/projetos/raias-do-amanha/');
  await expect(page.locator('[data-gallery-open]')).toHaveCount(6);
  for (const slug of ['raias-do-amanha-natacao', 'raias-do-amanha-vista-aerea']) {
    for (const suffix of ['.webp', '-640.webp']) expect((await request.get(`/imagens/noticias/${slug}${suffix}`)).status()).toBe(200);
  }
  for (const slug of ['laco-azul-encontro', 'laco-azul-pintura']) {
    for (const suffix of ['.webp', '-640.webp']) expect((await request.get(`/imagens/noticias/${slug}${suffix}`)).status()).toBe(404);
  }
  expect((await request.get('/fotos/raias/342A3368.jpg')).status()).toBe(404);
});
