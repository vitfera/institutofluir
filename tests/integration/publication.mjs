/**
 * End-to-end publication fixtures, exclusively inside a disposable checkout.
 * Run sequentially with the project's supported Node runtime:
 *   node tests/integration/publication.mjs
 * No real content, repository state, source backups or existing dist is modified.
 */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { cp, mkdir, mkdtemp, readFile, realpath, rm, stat, symlink, writeFile } from 'node:fs/promises';
import { dirname, extname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import AxeBuilder from '@axe-core/playwright';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const tempParent = '/private/tmp';
const tempPrefix = 'fluir-publication-';
const routes = {
  project: '/projetos/projeto-sintetico/',
  secondProject: '/projetos/projeto-sintetico-b/',
  partnership: '/transparencia/parcerias/parceria-sintetica/',
  secondPartnership: '/transparencia/parcerias/parceria-sintetica-b/',
  document: '/documentos/documento-sintetico/',
  alternative: '/documentos/documento-sintetico/conteudo/',
  pdf: '/documentos-publicos/documento-sintetico.pdf',
  news: '/noticias/noticia-sintetica/',
};
const disclaimer = 'Fixture sintética exclusiva de teste, sem validade documental e sem relação com projetos reais.';

function markdown(data, body = disclaimer) {
  return ['---', ...Object.entries(data).map(([key, value]) => `${key}: ${JSON.stringify(value)}`), '---', '', body, ''].join('\n');
}

function minimalPdf() {
  // Valid xref offsets and an ASCII text stream; accessibility is deliberately
  // not claimed. The fixture's equivalent HTML is exercised separately.
  const text = 'BT /F1 12 Tf 20 100 Td (Synthetic test fixture - no legal validity.) Tj ET\n';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 400 200] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(text)} >>\nstream\n${text}endstream`,
  ];
  let source = '%PDF-1.4\n';
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(source));
    source += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xref = Buffer.byteLength(source);
  source += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  source += offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  source += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(source, 'ascii');
}

function run(label, script, args, cwd) {
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd,
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', PUBLIC_SITE_ENV: 'production' },
    encoding: 'utf8', timeout: 180_000, maxBuffer: 16 * 1024 * 1024,
  });
  // Do not echo source content, frontmatter or plugin metadata on a failure.
  if (result.error || result.status !== 0) {
    const detail = result.error?.code ?? result.signal ?? `exit ${result.status}`;
    const errorClasses = [...new Set(`${result.stdout ?? ''}\n${result.stderr ?? ''}`.match(/\b[A-Z][A-Za-z]+Error\b/g) ?? [])];
    throw new Error(`${label} falhou (${detail})${errorClasses.length ? `: ${errorClasses.join(', ')}` : ''}. A saída com conteúdo foi retida.`);
  }
  console.log(`${label}: concluído na cópia temporária.`);
}

async function writeFixture(tempRoot, collection, id, data, body) {
  const folder = join(tempRoot, 'src', 'content', collection);
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, `${id}.md`), markdown(data, body), { flag: 'wx' });
}

async function addFixtures(tempRoot) {
  for (const [id, title] of [
    ['projeto-sintetico', 'Projetosintetico exclusivo de teste'],
    ['projeto-sintetico-b', 'Segundo projeto sintético exclusivo de teste'],
  ]) {
    await writeFixture(tempRoot, 'projetos', id, {
      title, description: disclaimer, draft: false, area: 'Área sintética de teste',
      status: 'concluido', dateStart: '2026-01-10', dateEnd: '2026-05-30',
      partnerships: ['parceria-sintetica', 'parceria-sintetica-b'], featured: false,
      indicators:['indicador-sintetico'],
      cover:'/imagens/projetos/fixture-projeto.webp',coverAlt:'Capa sintética exclusiva de teste',coverWidth:1200,coverHeight:800,
    });
  }
  await writeFixture(tempRoot,'indicadores','indicador-sintetico',{
    title:'Indicador sintético exclusivo de teste',description:disclaimer,draft:false,measure:'meta',value:10,unit:'unidades sintéticas',
    periodStart:'2026-01-01',periodEnd:'2026-12-31',verifiedAt:'2026-08-02',verificationSource:disclaimer,
    relatedProjects:['projeto-sintetico','projeto-sintetico-b'],
  });
  await writeFixture(tempRoot,'parceiros','parceiro-sintetico',{
    title:'Parceiro sintético exclusivo de teste',description:disclaimer,draft:false,category:'apoio',
    verifiedAt:'2026-08-02',verificationSource:disclaimer,relatedProjects:['projeto-sintetico'],
  });
  const partnership = {
    title: 'Parceriasintetica exclusiva de teste', description: disclaimer, draft: false,
    signedAt: '2026-01-10', dateStart: '2026-01-10', dateEnd: '2026-05-30',
    instrumentType: 'Instrumento sintético de teste', instrumentNumber: 'TESTE-SEM-VALIDADE',
    governmentBody: 'Órgão sintético sem existência jurídica',
    officialObject: 'Objeto sintético exclusivo da verificação de templates.',
    financial: {
      totalAmount: 100, releasedStatus: 'com-liberacoes',
      releases: [{ date: '2026-02-01', amount: 50, source: 'Fonte sintética exclusiva do teste' }],
      notes: 'Fixture: valor global e parcela liberada são dados sintéticos distintos.',
    },
    accountability: {
      applicability: 'aplicavel', status: 'aprovada',
      expectedSubmissionDate: '2026-06-01', submittedAt: '2026-05-30', analysisDeadline: '2026-08-01',
      conclusion: 'Conclusão sintética sem qualquer efeito jurídico.',
      notes: disclaimer,
    },
    teamCompensation: {
      applicability: 'aplicavel', fiscalYear: 2026, totalAmount: 10,
      roles: [{ role: 'Função sintética de teste', amount: 10 }],
      notes: disclaimer,
    },
    relatedProjects: ['projeto-sintetico', 'projeto-sintetico-b'],
    publicDocumentIds: ['documento-sintetico'],
    verifiedAt: '2026-08-02', verificationSource: 'Fonte sintética sem validade documental',
  };
  await writeFixture(tempRoot, 'parcerias', 'parceria-sintetica', partnership);
  await writeFixture(tempRoot, 'parcerias', 'parceria-sintetica-b', {
    ...partnership, title: 'Segunda parceria sintética exclusiva de teste',
    teamCompensation: { applicability: 'nao-aplicavel', notes: 'Não aplicabilidade sintética justificada somente para o teste.' },
  });
  await writeFixture(tempRoot, 'documentos', 'documento-sintetico', {
    title: 'Documentosintetico exclusivo de teste', description: disclaimer,
    draft: false, kind: 'fixture-sintetica', referenceYear: 2026,
    file: routes.pdf, publicationDate: '2026-08-02', approved: true,
    privacyReviewedAt: '2026-08-02', accessibilityReviewedAt: '2026-08-02',
    accessiblePdf: false, htmlEquivalentUrl: routes.alternative,
    relatedProjects: ['projeto-sintetico', 'projeto-sintetico-b'],
    relatedPartnerships: ['parceria-sintetica', 'parceria-sintetica-b'],
    keywords: ['documentosintetico', 'fixture'],
  }, `${disclaimer}\n\nDocumentosintetico: ficha HTML de um arquivo construído exclusivamente para este teste.`);
  await writeFixture(tempRoot, 'paginas', 'documento-sintetico-conteudo', {
    title: 'Alternativa HTML sintética de teste', description: disclaimer, draft: false,
    route: routes.alternative,
  }, `${disclaimer}\n\nConteúdo equivalente da fixture de PDF: Synthetic test fixture - no legal validity.`);
  await mkdir(join(tempRoot, 'public', 'documentos-publicos'), { recursive: true });
  await writeFile(join(tempRoot, 'public', routes.pdf.slice(1)), minimalPdf(), { flag: 'wx' });
  for (const [key, color] of [['fixture-capa','#284460'],['fixture-galeria','#00a6a2'],['fixture-projeto','#f6a42b'],['fixture-post-projeto','#f6a42b']]) {
    const section = key === 'fixture-projeto' ? 'projetos' : 'noticias';
    const imageRoot = join(tempRoot, 'src/assets', section);
    await mkdir(imageRoot, {recursive:true});
    const image = sharp({create:{width:1200,height:800,channels:3,background:color}});
    await image.clone().webp().toFile(join(imageRoot, `${key}.webp`));
    await image.clone().resize({width:640}).webp().toFile(join(imageRoot, `${key}-640.webp`));
  }
  await writeFixture(tempRoot, 'noticias', 'noticia-sintetica', {
    title:'Notíciasintetica exclusiva de teste',description:disclaimer,draft:false,
    publishedAt:'2026-08-02T12:00:00Z',
    cover:'/imagens/noticias/fixture-capa.webp',coverAlt:'Imagem sintética sem pessoas.',coverWidth:1200,coverHeight:800,
    gallery:[{src:'/imagens/noticias/fixture-galeria.webp',alt:'Segunda imagem sintética sem pessoas.',width:1200,height:800}],
  });
  await writeFixture(tempRoot,'noticias','post-projeto-sintetico',{
    title:'Dossiê sintético fora de Notícias',description:disclaimer,draft:false,
    categories:['Projetos'],categorySlugs:['projetos'],editorialType:'projeto',relatedProjects:['projeto-sintetico'],
    cover:'/imagens/noticias/fixture-post-projeto.webp',coverAlt:'Capa exclusiva do post de projeto sintético',coverWidth:1200,coverHeight:800,
  });
  await writeFixture(tempRoot,'noticias','post-edital-sintetico',{
    title:'Edital sintético fora de Notícias',description:disclaimer,draft:false,
    categories:['Edital'],categorySlugs:['edital'],editorialType:'edital',publicDocumentIds:['documento-sintetico'],
  });
}

const mimeTypes = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.wasm': 'application/wasm',
  '.pf_fragment': 'application/octet-stream', '.pf_index': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream', '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

async function startStaticServer(dist) {
  const realDist = await realpath(dist);
  const server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://127.0.0.1').pathname);
      if (pathname.includes('\0')) throw new Error('Invalid path');
      let path = resolve(realDist, `.${pathname}`);
      let rel = relative(realDist, path);
      if (rel.startsWith('..') || isAbsolute(rel)) throw new Error('Invalid path');
      if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
      path = await realpath(path);
      rel = relative(realDist, path);
      if (rel.startsWith('..') || isAbsolute(rel)) throw new Error('Invalid path');
      const data = await readFile(path);
      response.writeHead(200, { 'Content-Type': mimeTypes[extname(path)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
      response.end(data);
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not found');
    }
  });
  await new Promise((resolveListen, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolveListen);
  });
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  return { server, baseURL: `http://127.0.0.1:${address.port}` };
}

async function assertRoutes(dist) {
  const pages = {};
  for (const [name, route] of Object.entries(routes)) {
    if (name === 'pdf') continue;
    pages[name] = await readFile(join(dist, route.slice(1), 'index.html'), 'utf8');
    assert.ok(pages[name].includes('data-pagefind-body'), `Corpo indexável ausente: ${name}`);
    assert.ok(pages[name].includes('Fixture sintética exclusiva de teste'), `Aviso sintético ausente: ${name}`);
  }
  const partnershipHtml = pages.partnership.replace(/&nbsp;|&#160;/g, ' ');
  assert.match(partnershipHtml, /R\$\s*100,00/u, 'Valor global sintético ausente');
  assert.match(partnershipHtml, /R\$\s*50,00/u, 'Liberação sintética ausente');
  for (const value of [
    'TESTE-SEM-VALIDADE', 'Órgão sintético sem existência jurídica',
    'Objeto sintético exclusivo da verificação de templates.',
    '01/06/2026', '30/05/2026', '01/08/2026',
    'Conclusão sintética sem qualquer efeito jurídico.', 'Função sintética de teste',
  ]) assert.ok(partnershipHtml.includes(value), `Campo MROSC sintético ausente: ${value}`);
  for (const route of [routes.project, routes.secondProject, routes.document]) {
    assert.ok(pages.partnership.includes(`href="${route}"`), 'Relação da parceria ausente');
  }
  for (const route of [routes.partnership, routes.secondPartnership, routes.document]) {
    assert.ok(pages.project.includes(`href="${route}"`), 'Relação do projeto ausente');
  }
  assert.ok(pages.project.includes('Indicador sintético exclusivo de teste') && pages.project.includes('Meta'),'Meta sintética não foi distinguida/renderizada no projeto');
  for (const route of [routes.project, routes.secondProject, routes.partnership, routes.secondPartnership, routes.alternative, routes.pdf]) {
    assert.ok(pages.document.includes(`href="${route}"`), 'Relação/alternativa da ficha ausente');
  }
  const pdf = await readFile(join(dist, routes.pdf.slice(1)));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  for (const name of ['fixture-capa','fixture-capa-640','fixture-galeria','fixture-galeria-640','fixture-projeto','fixture-projeto-640']) {
    const section = name.startsWith('fixture-projeto') ? 'projetos' : 'noticias';
    const image=await readFile(join(dist, 'imagens', section, `${name}.webp`));
    assert.equal(image.subarray(8,12).toString(),'WEBP','WebP estático ausente ou inválido');
  }
  const sitemap = await readFile(join(dist, 'sitemap-0.xml'), 'utf8');
  const feed=await readFile(join(dist,'rss.xml'),'utf8');
  const listing=await readFile(join(dist,'noticias/index.html'),'utf8');
  const home=await readFile(join(dist,'index.html'),'utf8');
  for (const slug of ['post-projeto-sintetico','post-edital-sintetico']) {
    assert(![sitemap,feed,listing,home].some(source => source.includes(`/noticias/${slug}/`)),'Projeto/edital entrou na distribuição de notícias');
    await assert.rejects(readFile(join(dist,'noticias',slug,'index.html')),{code:'ENOENT'});
  }
  for (const file of ['fixture-post-projeto.webp','fixture-post-projeto-640.webp'])
    await assert.rejects(readFile(join(dist,'imagens/noticias',file)),{code:'ENOENT'});
  assert.ok(sitemap.includes(routes.partnership) && sitemap.includes(routes.document), 'Sitemap não contém as fichas sintéticas');
  return Object.keys(pages).length;
}

let tempRoot;
let server;
let browser;
try {
  tempRoot = await mkdtemp(join(tempParent, tempPrefix));
  for (const source of ['src', 'public', 'astro.config.mjs', 'package.json', 'tsconfig.json']) {
    await cp(join(projectRoot, source), join(tempRoot, source), { recursive: true, dereference: false });
  }
  await symlink(join(projectRoot, 'node_modules'), join(tempRoot, 'node_modules'), 'dir');
  await addFixtures(tempRoot);
  run('Astro build', join(projectRoot, 'node_modules', 'astro', 'bin', 'astro.mjs'), ['build'], tempRoot);
  run('Pagefind', join(projectRoot, 'scripts', 'run-pagefind.mjs'),
    ['--site', 'dist', '--root-selector', '[data-pagefind-body]', '--force-language', 'pt'], tempRoot);
  const dist = join(tempRoot, 'dist');
  const routeCount = await assertRoutes(dist);
  const serving = await startStaticServer(dist);
  server = serving.server;
  browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL ?? 'chrome', headless: true });
  const context = await browser.newContext({ locale: 'pt-BR' });
  const page = await context.newPage();
  const response = await page.goto(`${serving.baseURL}${routes.partnership}`, { waitUntil: 'networkidle' });
  assert.equal(response?.status(), 200);
  const text = await page.locator('main').innerText();
  assert.match(text, /R\$\s*100,00/u);
  assert.match(text, /R\$\s*50,00/u);
  const accessibility=[];
  for (const route of [routes.partnership,routes.document]) {
    await page.setViewportSize({width:375,height:812});
    await page.goto(`${serving.baseURL}${route}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true,'Overflow em ficha sintética mobile');
    const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(audit.violations,[],'Violação automática de acessibilidade na ficha sintética');
    accessibility.push({route,passedRules:audit.passes.length});
  }
  await page.goto(`${serving.baseURL}${routes.project}`);
  const galleryTrigger = page.locator('[data-gallery-open]').first();
  await galleryTrigger.click();
  const galleryModal = page.getByRole('dialog', {name:'Galeria de imagens',exact:true});
  await galleryModal.waitFor({state:'visible'});
  assert.equal(await galleryModal.locator('[data-gallery-count]').textContent(),'1 / 1');
  assert.equal(await galleryModal.locator('[data-gallery-previous]').isVisible(),false);
  assert.equal(await galleryModal.locator('[data-gallery-next]').isVisible(),false);
  await galleryModal.locator('img').evaluate(image => image.decode());
  const galleryAudit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  assert.deepEqual(galleryAudit.violations,[],'Violação automática no modal da galeria publicada');
  accessibility.push({route:`${routes.project}#galeria`,passedRules:galleryAudit.passes.length});
  await page.keyboard.press('Escape');
  assert.equal(await galleryTrigger.evaluate(node => node === document.activeElement),true);
  await page.goto(`${serving.baseURL}${routes.news}`);
  await page.locator('.news-gallery img').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => [...document.querySelectorAll('article img')].every(image => image.complete && image.naturalWidth > 0));
  assert.equal(await page.locator('article img').count(),2);
  const imageResponse=await context.request.get(`${serving.baseURL}/imagens/noticias/fixture-capa.webp`);
  assert.equal(imageResponse.status(),200);
  assert.equal(imageResponse.headers()['content-type'],'image/webp');
  const rssResponse=await context.request.get(`${serving.baseURL}/rss.xml`);
  assert.equal(rssResponse.status(),200);
  const rssText=await rssResponse.text();
  assert.ok(rssText.includes('/noticias/noticia-sintetica/') && rssText.includes('Sun, 02 Aug 2026 12:00:00 GMT'));
  assert.ok(rssText.includes('/noticias/arte-afeto-e-transformacao/'),'RSS deve conter a matéria aprovada');
  const partnerResponse=await context.request.get(`${serving.baseURL}/parceiros/`);
  assert.ok((await partnerResponse.text()).includes('Parceiro sintético exclusivo de teste'));
  for (const path of ['/revisao/arquivos/documentos/dre-2025.pdf','/src/assets/documentos/parecer-do-conselho-fiscal-2024.pdf','/noticias/raias-do-amanha/']) {
    assert.equal((await context.request.get(`${serving.baseURL}${path}`)).status(),404,'Mídia ou ficha pendente no build');
  }
  const searchResults = await page.evaluate(async () => {
    const pagefind = await import('/pagefind/pagefind.js');
    const checks = [];
    for (const term of ['documentosintetico', 'parceriasintetica']) {
      const result = await pagefind.search(term);
      const data = await Promise.all(result.results.map(entry => entry.data()));
      checks.push({ term, paths: data.map(entry => new URL(entry.url, location.origin).pathname) });
    }
    return checks;
  });
  assert.ok(searchResults.find(entry => entry.term === 'documentosintetico')?.paths.includes(routes.document), 'Busca não encontrou a ficha HTML sintética do PDF');
  assert.ok(searchResults.find(entry => entry.term === 'parceriasintetica')?.paths.includes(routes.partnership), 'Busca não encontrou a parceria sintética');
  console.log(JSON.stringify({
    ok: true, syntheticOnly: true, publishedProjects: 2, publishedPartnerships: 2,
    reviewedDocumentFixtures: 1, htmlAlternativeFixtures: 1, publishedNewsFixture:1, staticImageFixtures:6, checkedHtmlRoutes: routeCount, accessibility,
    globalAmountFixture: 100, releasedAmountFixture: 50,
    searchAssertions: searchResults.map(entry => ({ term: entry.term, results: entry.paths.length })),
  }));
} finally {
  try {
    try {
      await browser?.close();
    } finally {
      if (server) {
        server.closeIdleConnections();
        await new Promise((resolveClose, reject) => server.close(error => error ? reject(error) : resolveClose()));
      }
    }
  } finally {
    // Only remove the exact directory created by this process; never the source,
    // shared node_modules target or a caller-supplied path. fs.rm unlinks the
    // node_modules symlink without traversing its shared dependency target.
    if (tempRoot && dirname(tempRoot) === tempParent && tempRoot.startsWith(join(tempParent, tempPrefix))) {
      await rm(tempRoot, { recursive: true, force: true });
    }
  }
}
