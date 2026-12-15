import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('busca no cabeçalho encontra os dois projetos e devolve o foco ao fechar', async ({page}) => {
  await page.goto('/');
  const trigger = page.getByRole('button', {name:'Pesquisar no site', exact:true});
  await expect(trigger).toBeVisible(); await trigger.click();
  const input = page.locator('pagefind-modal input[type="search"]');
  await expect(input).toBeFocused(); await input.fill('Raias');
  const status = page.getByRole('dialog').getByRole('status');
  await expect(status).toHaveAttribute('aria-live','polite');
  await expect(status).toHaveAttribute('aria-atomic','true');
  await expect(status).toContainText(/resultados encontrados para Raias/i);
  await expect(page.locator('pagefind-modal pagefind-results a').filter({hasText:'Raias do Amanhã'}).first()).toBeVisible();
  await expect(page.locator('pagefind-modal .result-type').filter({hasText:'Projeto'}).first()).toBeVisible();
  await input.fill('Festival');
  await expect(page.locator('pagefind-modal pagefind-results a').filter({hasText:'Festival das Minas'}).first()).toBeVisible();
  const results = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  expect(results.violations).toEqual([]);
  await input.fill('DRE');
  await expect(page.locator('pagefind-modal pagefind-results a[href="/documentos/dre-2025/"]')).toBeVisible();
  await input.fill('zzzxxyyinvalid');
  await expect(status).toContainText(/nenhum resultado encontrado/i);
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

test('chamamentos oferecem o edital e o plano de trabalho com cópias para consulta', async ({page, request}) => {
  await page.goto('/chamamentos/');
  await expect(page.getByRole('heading',{name:'Chamamentos e Inscrições',exact:true})).toBeVisible();
  await expect(page.locator('#primary-nav').getByRole('link',{name:'Chamamentos e Inscrições',exact:true})).toHaveAttribute('href','/chamamentos/');
  await expect(page.locator('.document-title')).toHaveCount(2);
  for (const slug of ['edital-de-cotacao-eletronica-001-2026','festival-das-minas-plano-de-trabalho-2026']) {
    expect((await request.get(`/documentos/${slug}/`)).status()).toBe(200);
    expect((await request.get(`/revisao/arquivos/documentos/${slug}.pdf`)).status()).toBe(404);
    const pdf = await request.get(`/documentos-publicos/${slug}.pdf`);
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()['content-type']).toContain('application/pdf');
  }
  await page.goto('/documentos/edital-de-cotacao-eletronica-001-2026/conteudo/');
  await expect(page.locator('main table')).toHaveCount(7);
  await expect(page.locator('main table tr')).toHaveCount(37);
  await page.goto('/documentos/festival-das-minas-plano-de-trabalho-2026/conteudo/');
  await expect(page.locator('main table')).toHaveCount(20);
  await expect(page.locator('main table :is(th, td)')).toHaveCount(252);
});

test('home apresenta o Instituto, os projetos e o acesso às oportunidades', async ({ page, request }) => {
  await page.goto('/');
  const hero = page.locator('.home-hero');
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Cultura, esporte e formação em Goiás.');
  await expect(hero.getByRole('link', { name: 'Ver projetos' })).toHaveAttribute('href', '/projetos/');
  await expect(hero.getByRole('link', { name: 'Ver inscrições' })).toHaveAttribute('href', '/chamamentos/');
  await expect(hero.locator('img')).toHaveCount(1);
  await expect(hero.locator('img')).toHaveAttribute('src', '/imagens/projetos/raias-do-amanha-orientacao.webp');
  const access = page.getByRole('navigation', { name: 'Acesso rápido' });
  await expect(access.getByRole('link', { name: 'Consultar transparência' })).toHaveAttribute('href', '/transparencia/');
  await expect(access.getByRole('link', { name: 'Apoiar o Instituto' })).toHaveAttribute('href', '/contato/');
  const projects = page.getByRole('region', { name: 'Nossos projetos' });
  await expect(projects.getByRole('heading', { name: 'Festival das Minas' })).toBeVisible();
  await expect(projects.getByRole('heading', { name: 'Raias do Amanhã' })).toBeVisible();
  for (const name of ['Laço Azul', 'Cine Fluir', 'Fluir Lab', 'Batuquinho']) {
    await expect(projects.getByRole('link', { name, exact: true })).toBeVisible();
  }
  expect((await request.get('/imagens/noticias/wp-6762.webp')).status()).toBe(200);
});

test('portfólio e planejamento aprovados entram no site, com o PDF de referência privado', async ({page, request}) => {
  await page.goto('/projetos/');
  await expect(page.locator('.project-card')).toHaveCount(6);
  for (const slug of ['laco-azul','cine-fluir','fluir-lab','batuquinho']) expect((await request.get(`/projetos/${slug}/`)).status()).toBe(200);
  expect((await request.get('/projetos/raias-do-amanha/planejamento-2027/')).status()).toBe(200);
  expect((await request.get('/revisao/paginas/raias-do-amanha-planejamento-2027/')).status()).toBe(404);
  expect((await request.get('/Projetos%20Instituto%20Fluir.pdf')).status()).toBe(404);
});

test('Festival das Minas traz galeria, notícias e o resumo da parceria', async ({ page }) => {
  await page.goto('/projetos/festival-das-minas/');
  const trail = page.getByRole('navigation', { name: 'Caminho da página' });
  await expect(trail.getByRole('link', { name: 'Projetos', exact: true })).toHaveAttribute('href', '/projetos/');
  await expect(trail.locator('[aria-current="page"]')).toHaveText('Festival das Minas');
  await expect(page.getByRole('navigation', { name: 'Nesta página' }).getByRole('link', { name: 'Documentos e parcerias' })).toHaveAttribute('href', '#project-resources');
  const gallery = page.getByRole('region', { name: 'Galeria de imagens', exact: true });
  await expect(gallery.locator('[data-gallery-open]')).toHaveCount(6);
  await expect(page.locator('.project-hero-photo img')).toHaveAttribute('src', '/imagens/projetos/festival-das-minas-roda-de-conversa.webp');
  await expect(page.locator('.project-hero-brand img')).toHaveAttribute('src', '/imagens/projetos/festival-das-minas-marca-640.webp');
  await expect(gallery.locator('[data-gallery-open]').first()).toHaveAttribute('href', '/imagens/projetos/festival-das-minas-roda-de-conversa.webp');
  await expect(gallery.locator('[data-gallery-open]').last()).toHaveAttribute('href', '/imagens/projetos/festival-das-minas-area-infantil.webp');
  await expect(page.locator('.project-news .news-card')).toHaveCount(2);
  await page.locator('main a[href="/transparencia/parcerias/festival-das-minas-986985-2025/"]').click();
  await expect(page.locator('main')).toContainText('Resumo documental');
  await expect(page.locator('main')).toContainText(/registra R\$\s*200.000,00 liberados/);
  await expect(page.locator('main')).toContainText('ainda não foram confirmadas');
  await expect(page.locator('main a[href="https://portaldatransparencia.gov.br/convenios/986985"]')).toBeVisible();
});

test('Equipe identifica as biografias existentes e reserva retratos para os cinco perfis', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/institucional/equipe/');
  const profiles = page.getByRole('list', { name: 'Perfis da equipe' });
  await expect(profiles.getByRole('listitem')).toHaveCount(5);
  const biographies = [
    ['Gabrielle Carvalho', 'Turismóloga por formação'],
    ['Bruno Roberto', 'Especialista em Marketing'],
    ['Anne Borges', 'Formada em Turismo'],
  ];
  for (const [name, excerpt] of biographies) {
    const profile = profiles.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });
    await profile.getByText('Ler biografia', { exact: true }).click();
    await expect(profile.getByText(excerpt, { exact: false })).toBeVisible();
  }
  for (const name of ['Ítalo Fernandes de Lima', 'Tiago dos Santos Alchuffi']) {
    const profile = profiles.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });
    await expect(profile.getByText('Foto', { exact: true })).toBeVisible();
    await expect(profile.getByText('Função', { exact: true })).toHaveCount(0);
    await expect(profile.locator('details')).toHaveCount(0);
    await expect(profile).toHaveText(`Foto ${name}`, { useInnerText: true });
  }
  await expect(profiles.locator('.team-portrait')).toHaveCount(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('transparência filtra documentos e oferece acesso direto aos formatos', async ({ page }) => {
  await page.goto('/transparencia/');
  await page.getByLabel('Buscar documentos').fill('balanco patrimonial');
  const filters = page.getByText('Filtros', { exact: true });
  await filters.focus();
  await page.keyboard.press('Enter');
  await page.getByLabel('Ano', { exact: true }).selectOption('2024');
  const rows = page.locator('[data-document-row]:visible');
  await expect(rows).toHaveCount(1);
  await expect(rows.first().getByRole('link', { name: 'Balanço Patrimonial 2024', exact: true })).toBeVisible();
  await expect(rows.first().getByRole('link', { name: 'Consultar em HTML de Balanço Patrimonial 2024' })).toHaveAttribute('href', '/documentos/balanco-patrimonial-2024/conteudo/');
  await expect(rows.first().getByRole('link', { name: 'Abrir PDF de Balanço Patrimonial 2024' })).toHaveAttribute('href', '/documentos-publicos/balanco-patrimonial-2024.pdf');
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(rows).toHaveCount(27);
});

test('organograma disponibiliza PDF conferido e alternativa HTML', async ({page, request}) => {
  await page.goto('/documentos/organograma-instituto-fluir/');
  await expect(page.getByRole('link', {name:'Versão HTML acessível'})).toHaveAttribute('href','/institucional/governanca/');
  const file = await request.get('/documentos-publicos/organograma-instituto-fluir.pdf');
  expect(file.status()).toBe(200);
  expect(file.headers()['content-type']).toContain('application/pdf');
});

test('DRE de 2025 oferece cópia para consulta e transcrição com reflow', async ({page, request}) => {
  await page.setViewportSize({width:320,height:812});
  await page.goto('/documentos/dre-2025/');
  const alternative = page.getByRole('link', {name:'Versão HTML acessível'});
  await expect(alternative).toHaveAttribute('href', '/documentos/dre-2025/conteudo/');
  const pdf = await request.get('/documentos-publicos/dre-2025.pdf');
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  await alternative.click();
  await expect(page.getByRole('table').filter({has:page.getByRole('columnheader',{name:'Saldo atual'})})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('o estatuto oferece PDF de consulta e os 39 artigos em HTML', async ({page, request}) => {
  await page.goto('/documentos/estatuto-social/');
  const pdf = await request.get('/documentos-publicos/estatuto-social.pdf');
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  await page.getByRole('link',{name:'Versão HTML acessível'}).click();
  await expect(page.locator('main h3')).toHaveCount(39);
  await expect(page.getByRole('heading',{name:'Art. 39',exact:true})).toBeVisible();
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
  for (const route of ['/revisao/','/src/assets/documentos/parecer-do-conselho-fiscal-2024.pdf','/noticias/raias-do-amanha/']) expect((await request.get(route)).status()).toBe(404);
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


test('galerias próprias do Raias e do Laço Azul estão no site estático', async ({ page, request }) => {
  await page.goto('/projetos/raias-do-amanha/');
  await expect(page.locator('[data-gallery-open]')).toHaveCount(6);
  for (const slug of ['raias-do-amanha-natacao', 'raias-do-amanha-vista-aerea']) {
    for (const suffix of ['.webp', '-640.webp']) expect((await request.get(`/imagens/projetos/${slug}${suffix}`)).status()).toBe(200);
  }
  for (const slug of ['laco-azul-encontro', 'laco-azul-pintura']) {
    for (const suffix of ['.webp', '-640.webp']) expect((await request.get(`/imagens/projetos/${slug}${suffix}`)).status()).toBe(200);
  }
  expect((await request.get('/fotos/raias/342A3368.jpg')).status()).toBe(404);
});
