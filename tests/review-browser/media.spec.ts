import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

test('lupa funciona na revisão local usando o índice público sem incluir rascunhos', async ({page}) => {
  await page.goto('/noticias/');
  await page.getByRole('button',{name:'Pesquisar no site',exact:true}).click();
  const input=page.locator('pagefind-modal input[type="search"]');
  await input.fill('Raias');
  await expect(page.locator('pagefind-modal pagefind-results a').filter({hasText:'Raias do Amanhã'}).first()).toBeVisible();
  await input.fill('DRE');
  await expect(page.locator('pagefind-modal pagefind-summary')).toContainText(/nenhum|0/i);
  await expect(page.locator('pagefind-modal pagefind-results a')).toHaveCount(0);
});

test('notícias locais exibem 24 matérias e 23 capas, preservando os outros posts em seus destinos', async ({page, request}) => {
  const requests: string[] = [];
  page.on('request', req => requests.push(req.url()));
  await page.goto('/noticias/');
  await expect(page.locator('.news-card')).toHaveCount(24);
  await expect(page.locator('.news-card-image img')).toHaveCount(23);
  await expect(page.locator('#news-category option[value="Projetos"],#news-category option[value="Edital"]')).toHaveCount(0);
  for (const slug of ['raias-do-amanha','festival-das-minas','edital-de-cotacao-eletronica-001-2026']) {
    await expect(page.locator(`.news-card a[href="/noticias/${slug}/"]`)).toHaveCount(0);
    expect((await request.get(`/noticias/${slug}/`)).status()).toBe(404);
  }
  await page.goto('/revisao/');
  await expect(page.locator('main a[href="/projetos/festival-das-minas/"]')).toBeVisible();
  await expect(page.locator('main a[href="/projetos/raias-do-amanha/"]')).toBeVisible();
  await expect(page.locator('main a[href="/documentos/edital-de-cotacao-eletronica-001-2026/"]')).toHaveCount(2);
  await expect(page.locator('.review-banner')).toBeVisible();
  await page.goto('/noticias/instituto-fluir-firma-parceria-com-a-flow-esportes-para-realizacao-das-corridas-food-run-ate-2027/');
  await expect(page.locator('.news-cover img')).toBeVisible();
  await expect(page.locator('.news-gallery img')).toHaveCount(7);
  for (const img of await page.locator('article img').all()) {
    await expect(img).toHaveAttribute('alt', /\S+/);
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
  }
  expect(requests.filter(url => /wp-content|public_html|formidable|institutofluir\.org\.br/.test(url))).toEqual([]);
  for (const file of readdirSync('src/assets/noticias')) {
    const response = await request.get(`/imagens/noticias/${file}`);
    expect(response.status(), file).toBe(200);
    expect(response.headers()['content-type']).toContain('image/webp');
    expect(await response.body()).toEqual(readFileSync(`src/assets/noticias/${file}`));
  }
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex, nofollow');
  await page.setViewportSize({width:1440,height:1000});
  await page.screenshot({path:'test-results/noticia-galeria-desktop.png',fullPage:true});
});

test('transparência local lista os 29 documentos e abre cada PDF com o hash da versão de consulta', async ({page, request}) => {
  await page.goto('/transparencia/');
  await expect(page.locator('.document-catalog a')).toHaveCount(29);
  await page.getByRole('link',{name:/DRE 2025/}).click();
  await expect(page.locator('h1')).toHaveText('DRE 2025');
  const link = page.getByRole('link',{name:'Abrir documento PDF'});
  await expect(link).toHaveAttribute('href','/revisao/arquivos/documentos/dre-2025.pdf');
  for (const file of readdirSync('src/assets/documentos')) {
    const slug=file.slice(0,-4);
    const response = await request.get(`/revisao/arquivos/documentos/${file}`);
    expect(response.status(),file).toBe(200);
    expect(response.headers()['content-type']).toBe('application/pdf');
    expect(response.headers()['x-robots-tag']).toContain('noindex');
    const bytes=await response.body();
    const source=readFileSync(`src/content/documentos/${slug}.md`,'utf8');
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(source.match(/^sourceSha256: "([a-f0-9]{64})"/m)?.[1]);
    const detail=await request.get(`/documentos/${slug}/`);
    expect(detail.status(),slug).toBe(200);
  }
  expect((await request.get('/revisao/arquivos/documentos/inexistente.pdf')).status()).toBe(404);
  await page.goto('/documentos/edital-de-cotacao-eletronica-001-2026/');
  await expect(page.getByRole('link',{name:'Abrir documento PDF'})).toBeVisible();
});

test('notícias, galeria e catálogo permanecem legíveis em mobile e passam nas regras axe selecionadas', async ({page}) => {
  for (const path of ['/noticias/','/noticias/arte-afeto-e-transformacao/','/transparencia/','/documentos/dre-2025/']) {
    for (const width of [320,375,768,1440]) {
      await page.setViewportSize({width,height:900});
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),`${path} em ${width}px`).toBe(true);
    }
    const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    expect(results.violations,path).toEqual([]);
  }
  await page.setViewportSize({width:375,height:812});
  await page.goto('/noticias/arte-afeto-e-transformacao/');
  for (const img of await page.locator('article img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
  }
  await page.evaluate(() => window.scrollTo(0,0));
  await page.screenshot({path:'test-results/noticia-mobile.png',fullPage:true});
  await page.goto('/transparencia/');
  await page.screenshot({path:'test-results/transparencia-mobile.png',fullPage:true});
});
