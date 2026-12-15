/** Browser-only local acceptance audit; writes evidence, never changes app content. */
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const preview = process.env.QA_PREVIEW_URL ?? 'http://127.0.0.1:4325';
const development = process.env.QA_DEV_URL ?? 'http://127.0.0.1:4321';
const stamp = new Date().toISOString().replace(/[:.]/g,'-');
const output = resolve('.cache/qa/2026-11-06', stamp);
await mkdir(output,{recursive:true});
const result = {startedAt:new Date().toISOString(),preview,development,output,routes:[],checks:[],issues:[],consoleErrors:[],requestFailures:[],httpErrors:[],metrics:[],screenshots:[]};
const save=()=>writeFile(`${output}/audit.json`,JSON.stringify(result,null,2));
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL ?? 'chrome',headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000},locale:'pt-BR'});
const page=await context.newPage();
page.setDefaultTimeout(10_000);page.setDefaultNavigationTimeout(20_000);
let activeRoute='';
page.on('pageerror',error=>result.consoleErrors.push({route:activeRoute,type:'pageerror',message:error.message}));
page.on('console',message=>{if(message.type()==='error')result.consoleErrors.push({route:activeRoute,type:'console',message:message.text(),location:message.location()});});
page.on('requestfailed',request=>result.requestFailures.push({route:activeRoute,url:request.url(),failure:request.failure()?.errorText}));
page.on('response',response=>{if(response.status()>=400)result.httpErrors.push({route:activeRoute,url:response.url(),status:response.status()});});
await page.addInitScript(()=>{
  window.__qa={lcp:0,cls:0};
  try {new PerformanceObserver(list=>{for(const entry of list.getEntries())window.__qa.lcp=entry.startTime;}).observe({type:'largest-contentful-paint',buffered:true});}catch{}
  try {new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)window.__qa.cls+=entry.value;}).observe({type:'layout-shift',buffered:true});}catch{}
});
const label=path=>path.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'') || 'inicio';
async function shot(name,fullPage=true){await page.evaluate(async()=>{await Promise.all(document.getAnimations().filter(animation=>Number.isFinite(animation.effect?.getTiming().iterations??1)).map(animation=>animation.finished.catch(()=>{})));});const path=`${output}/${name}.png`;await page.screenshot({path,fullPage});result.screenshots.push(path);return path;}
async function check(name,callback){try {const details=await callback();result.checks.push({name,pass:true,details});}catch(error){const evidence=await shot(`issue-${result.issues.length+1}`);const issue={id:`QA-${String(result.issues.length+1).padStart(3,'0')}`,name,route:activeRoute,message:error.message,evidence};result.issues.push(issue);result.checks.push({name,pass:false});console.log(JSON.stringify({issue}));}await save();}
function must(condition,message){if(!condition)throw Error(message);}
async function goto(base,path){activeRoute=base+path;const response=await page.goto(activeRoute,{waitUntil:'load'});return response;}
async function activeFocus(){return page.evaluate(()=>{let node=document.activeElement;while(node?.shadowRoot?.activeElement)node=node.shadowRoot.activeElement;return {tag:node?.tagName,id:node?.id,href:node?.getAttribute('href'),name:node?.getAttribute('aria-label')};});}
async function focusedInModal(){return page.evaluate(()=>{if(!document.hasFocus())return true;let node=document.activeElement;while(node?.shadowRoot?.activeElement)node=node.shadowRoot.activeElement;while(node){if(node.tagName==='PAGEFIND-MODAL')return true;node=node.parentElement ?? node.getRootNode()?.host;}return false;});}
try {
  const sitemap=await context.request.get(`${preview}/sitemap-0.xml`);
  must(sitemap.ok(),'Sitemap local indisponível');
  const routes=[...new Set([...((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g))].map(match=>new URL(match[1]).pathname))];
  must(routes.length>0,'Sitemap sem rotas para auditar');
  result.routes=routes;
  const links=new Set();
  for(const path of [...routes,'/busca/','/404.html']){
    const response=await goto(preview,path);
    await check(`HTML e landmarks: ${path}`,async()=>{
      must(path==='/404.html'?[200,404].includes(response?.status()):response?.status()===200,`HTTP ${response?.status()}`);
      must(await page.locator('html').getAttribute('lang')==='pt-BR','Idioma ausente');
      must(await page.locator('h1').count()===1,'Quantidade de H1 diferente de 1');
      must(await page.locator('main').count()===1,'Landmark main ausente/duplicado');
      const names=await page.locator('img').evaluateAll(images=>images.filter(image=>!image.hasAttribute('alt')).map(image=>image.src));
      must(names.length===0,`Imagens sem atributo alt: ${names.join(',')}`);
      const headings=await page.locator('main h1,main h2,main h3,main h4,main h5,main h6').evaluateAll(nodes=>nodes.map(node=>Number(node.tagName[1])));
      must(headings.every((level,index)=>index===0||level<=headings[index-1]+1),'Salto de nível nos headings do conteúdo principal');
      for(const link of await page.locator(`#primary-nav a[href="${path}"]`).all())must(await link.getAttribute('aria-current')==='page','Link do menu para a própria página sem aria-current=page');
    });
    await check(`axe WCAG A/AA: ${path}`,async()=>{
      const report=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      must(report.violations.length===0,JSON.stringify(report.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(node=>node.target)}))));
      return {rules:report.passes.length,incomplete:report.incomplete.length};
    });
    for(const href of await page.locator('a[href]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')))){
      if(href?.startsWith('/')&&!href.startsWith('//'))links.add(href.split('#')[0].split('?')[0]);
    }
    const metrics=await page.evaluate(()=>{
      const nav=performance.getEntriesByType('navigation')[0];
      const entries=performance.getEntriesByType('resource');
      return {domContentLoaded:nav?.domContentLoadedEventEnd,load:nav?.loadEventEnd,documentTransfer:nav?.transferSize,documentDecoded:nav?.decodedBodySize,resourceTransfer:entries.reduce((sum,entry)=>sum+entry.transferSize,0),resourceDecoded:entries.reduce((sum,entry)=>sum+entry.decodedBodySize,0),resources:entries.length,assets:entries.map(entry=>({url:entry.name,transfer:entry.transferSize,decoded:entry.decodedBodySize,initiator:entry.initiatorType})),external:entries.filter(entry=>new URL(entry.name).origin!==location.origin).map(entry=>entry.name),fonts:entries.filter(entry=>['font','css'].includes(entry.initiatorType)).map(entry=>entry.name),...window.__qa};
    });
    result.metrics.push({path,...metrics});
  }
  await check('Todos os links internos do build respondem',async()=>{
    const failed=[];for(const path of links){if(!path)continue;const response=await context.request.get(preview+path);if(response.status()>=400)failed.push({path,status:response.status()});}
    must(failed.length===0,JSON.stringify(failed));return {checked:links.size};
  });
  await check('URL inexistente retorna erro404 e página de orientação',async()=>{
    const response=await goto(preview,'/qa-rota-inexistente-2026/');must(response?.status()===404,`HTTP ${response?.status()}`);must(await page.locator('h1').count()===1,'Página404 sem h1');
  });
  await check('Build não serve páginas, imagens e PDFs de rascunhos',async()=>{
    const paths=['/revisao/','/revisao/arquivos/documentos/dre-2025.pdf','/documentos/dre-2025/','/noticias/arte-afeto-e-transformacao/','/imagens/noticias/wp-5471.webp'];
    for(const path of paths)must((await context.request.get(preview+path)).status()===404,`Rascunho ou arquivo exposto: ${path}`);return {checked:paths.length};
  });
  for(const path of ['/','/institucional/','/projetos/','/projetos/raias-do-amanha/','/transparencia/','/busca/','/contato/']){
    for(const width of [320,360,375,390,768,1024,1440]){
      await page.setViewportSize({width,height:900});await goto(preview,path);
      await check(`Reflow ${width}px: ${path}`,async()=>{
        const dimensions=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
        must(dimensions.scroll<=dimensions.width,JSON.stringify(dimensions));
        const search=page.getByRole('button',{name:'Pesquisar no site',exact:true});
        await search.waitFor({state:'visible',timeout:5000});must(await search.isVisible(),'Lupa invisível');return dimensions;
      });
    }
  }
  for(const viewport of [{width:812,height:375},{width:1280,height:720}]){
    await page.setViewportSize(viewport);await goto(preview,'/projetos/raias-do-amanha/');
    await check(`Orientação ${viewport.width}x${viewport.height}`,async()=>{must(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow em paisagem');});
  }
  await page.setViewportSize({width:1280,height:900});
  for(const path of ['/','/institucional/','/projetos/','/projetos/raias-do-amanha/','/transparencia/','/contato/','/busca/']){
    await goto(preview,path);await page.evaluate(()=>document.documentElement.style.fontSize='200%');
    await check(`Ampliação de fonte 200%: ${path}`,async()=>{const dimensions=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));must(dimensions.scroll<=dimensions.width,JSON.stringify(dimensions));return dimensions;});
  }
  await page.setViewportSize({width:1440,height:1000});await goto(preview,'/');
  await check('Ícone do site carrega sem404 automático',async()=>{
    const icons=await page.locator('link[rel~="icon"]').evaluateAll(nodes=>nodes.map(node=>node.href));
    for(const url of icons.length?icons:[`${preview}/favicon.ico`])must((await context.request.get(url)).status()===200,`Ícone ausente: ${url}`);
  });
  await check('Teclado: primeiro Tab, skip link e foco no conteúdo',async()=>{
    await page.keyboard.press('Tab');must((await activeFocus()).href==='#conteudo',`Primeiro foco: ${JSON.stringify(await activeFocus())}`);
    await page.keyboard.press('Enter');must((await activeFocus()).id==='conteudo','Skip link não levou o foco ao main');
  });
  await goto(preview,'/');
  await check('Busca tem botão visível para fechar com mouse/toque',async()=>{
    const trigger=page.getByRole('button',{name:'Pesquisar no site',exact:true});await trigger.click();
    await page.locator('pagefind-modal input[type="search"]').waitFor({state:'visible'});
    const close=page.getByRole('button',{name:/fechar/i});must(await close.count()>0,'Botão de fechar oculto ou ausente');await close.first().click();
    must(await page.locator('dialog').getAttribute('open')===null,'Modal continuou aberto');
  });
  await goto(preview,'/');
  await check('Teclado: busca Enter, foco, contenção e Escape',async()=>{
    const trigger=page.getByRole('button',{name:'Pesquisar no site',exact:true});await trigger.focus();await page.keyboard.press('Enter');
    const input=page.locator('pagefind-modal input[type="search"]');await input.waitFor({state:'visible'});
    must(await input.evaluate(node=>node===node.getRootNode().activeElement||node===document.activeElement),'Campo não recebeu foco');
    await input.fill('Raias');await page.locator('pagefind-modal pagefind-results a').filter({hasText:'Raias do Amanhã'}).first().waitFor({state:'visible'});
    for(let i=0;i<14;i++){await page.keyboard.press('Tab');must(await focusedInModal(),`Foco saiu do modal no Tab ${i+1}`);}
    for(let i=0;i<8;i++){await page.keyboard.press('Shift+Tab');must(await focusedInModal(),`Foco saiu do modal no Shift+Tab ${i+1}`);}
    await shot('busca-desktop',false);await page.keyboard.press('Escape');must(await trigger.evaluate(node=>node===node.getRootNode().activeElement||node===document.activeElement),'Foco não retornou ao acionador');
  });
  await page.setViewportSize({width:375,height:812});await goto(preview,'/');
  await check('Menu mobile: Enter, Tab, Escape e retorno de foco',async()=>{
    const menu=page.getByRole('button',{name:'Menu',exact:true});await menu.focus();await page.keyboard.press('Enter');
    must(await menu.getAttribute('aria-expanded')==='true','Menu não expandiu com Enter');
    await page.keyboard.press('Tab');const focused=await activeFocus();must(focused.href,'Tab não encontrou link do menu');
    await page.keyboard.press('Escape');must(await menu.getAttribute('aria-expanded')==='false','Escape não fechou menu');
    must(await menu.evaluate(node=>node===document.activeElement),'Foco não retornou ao Menu');
    await page.keyboard.press('Space');must(await menu.getAttribute('aria-expanded')==='true','Space não abriu menu');await page.keyboard.press('Escape');
  });
  await check('Menu mobile: lupa continua utilizável com menu fechado',async()=>{
    const trigger=page.getByRole('button',{name:'Pesquisar no site',exact:true});await trigger.click();
    await page.locator('pagefind-modal input[type="search"]').waitFor({state:'visible'});await page.keyboard.press('Escape');
  });
  await check('Busca sob atraso de rede continua fechável e não bloqueia o menu',async()=>{
    const slow=await browser.newContext({viewport:{width:375,height:812}});const delayed=await slow.newPage();
    try{
      await delayed.route('**/pagefind/pagefind.js',async route=>{await new Promise(resolve=>setTimeout(resolve,800));await route.continue().catch(()=>{});});
      await delayed.goto(preview);await delayed.getByRole('button',{name:'Pesquisar no site',exact:true}).click();
      await delayed.locator('pagefind-modal input[type="search"]').fill('Raias');
      await delayed.keyboard.press('Escape');const menu=delayed.getByRole('button',{name:'Menu',exact:true});await menu.click();must(await menu.getAttribute('aria-expanded')==='true','Menu ficou bloqueado durante atraso');
    }finally{await slow.close();}
  });
  await check('Falha no JavaScript da busca preserva seu link e o menu',async()=>{
    const offline=await browser.newContext({viewport:{width:375,height:812}});const degraded=await offline.newPage();
    try{
      await degraded.route('**/pagefind/pagefind-component-ui.js',route=>route.abort());await degraded.goto(preview);
      must(await degraded.getByRole('link',{name:'Pesquisar no site',exact:true}).isVisible(),'Fallback da busca oculto');
      const menu=degraded.getByRole('button',{name:'Menu',exact:true});await menu.click();must(await menu.getAttribute('aria-expanded')==='true','Menu não funcionou sem o JS de busca');
    }finally{await offline.close();}
  });
  await page.emulateMedia({reducedMotion:'reduce'});await goto(preview,'/');
  await check('Redução de movimento respeitada',async()=>{
    const moving=await page.locator('body *').evaluateAll(nodes=>nodes.filter(node=>{const css=getComputedStyle(node);return css.animationName!=='none'&&parseFloat(css.animationDuration)>0;}).map(node=>node.tagName));
    must(moving.length===0,`Animações ativas: ${moving.join(',')}`);
  });
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const path of ['/noticias/','/noticias/arte-afeto-e-transformacao/','/documentos/dre-2025/','/transparencia/','/parceiros/','/faq/','/institucional/governanca/','/transparencia/parcerias/festival-das-minas-986985-2025/']){
    await page.setViewportSize({width:375,height:812});const response=await goto(development,path);
    await check(`Revisão local e axe: ${path}`,async()=>{
      must(response?.status()===200,`HTTP ${response?.status()}`);
      const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();must(axe.violations.length===0,JSON.stringify(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))));
      must(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow no modo revisão');
      for(const img of await page.locator('main img:visible').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(async node=>{if(!node.complete)await Promise.race([new Promise(resolve=>{node.addEventListener('load',resolve,{once:true});node.addEventListener('error',resolve,{once:true});}),new Promise(resolve=>setTimeout(resolve,5000))]);});must(await img.evaluate(node=>node.naturalWidth>0),'Imagem não carregou');}
    });
    await page.evaluate(()=>scrollTo(0,0));await shot(`dev-${label(path)}-375`);
  }
  await check('Ficha local abre seu PDF real',async()=>{
    await goto(development,'/documentos/dre-2025/');const href=await page.getByRole('link',{name:'Abrir documento PDF'}).getAttribute('href');const response=await context.request.get(development+href);must(response.status()===200,'PDF não abriu');must(response.headers()['content-type']==='application/pdf','Tipo PDF ausente');return {bytes:(await response.body()).length};
  });
  await check('Notícias: paginação, filtros globais e histórico preservam resultados',async()=>{
    await goto(development,'/noticias/');
    const visible=()=>page.locator('.news-card:visible');const titles=()=>visible().locator('h2 a').allTextContents();
    must(await visible().count()===12,'Primeira página sem 12 notícias');const first=await titles();
    await page.locator('main a[href="/noticias/page/2/"]').click();await page.waitForURL('**/noticias/page/2/');
    must(await visible().count()===12,'Segunda página sem 12 notícias');const second=await titles();must(!second.some(title=>first.includes(title)),'Notícia duplicada entre páginas');
    must(new Set([...first,...second]).size===24,'Paginação não cobre 24 notícias distintas');
    must(await page.locator('main a[href="/noticias/page/3/"]').count()===0,'Terceira página indevida');
    must(await page.locator('#news-category option[value="Projetos"],#news-category option[value="Edital"]').count()===0,'Projetos ou editais misturados às notícias');
    await page.locator('main a[href="/noticias/"]').click();await page.waitForURL('**/noticias/');
    await page.goBack();must(new URL(page.url()).pathname==='/noticias/page/2/','Voltar não restaurou URL da segunda página');must(await visible().count()===12,'Voltar não restaurou os resultados');
    await page.locator('#news-category').selectOption('Tecnologia');must(await visible().count()===1,'Filtro global Tecnologia não retornou a notícia');must(new URL(page.url()).searchParams.get('categoria')==='Tecnologia','Categoria não refletida na URL');
    await page.locator('#news-year').selectOption('2026');must(await visible().count()===0,'Interseção sem resultado deveria ficar vazia');
    await page.locator('#news-year').selectOption('2025');must(await visible().count()===1,'Filtro de ano não restaurou a notícia');
    await page.reload();must(await visible().count()===1,'Reload perdeu os filtros');must(await page.locator('#news-category').inputValue()==='Tecnologia','Reload perdeu a categoria selecionada');
    return {pages:2,distinctNews:24,filters:['Tecnologia','2026','2025']};
  });
  await check('FAQ local tem seis respostas operáveis por teclado',async()=>{
    await goto(development,'/faq/');must(await page.locator('main details').count()===6,'FAQ local sem seis entradas');
    const summary=page.locator('main details summary').first();await summary.focus();await page.keyboard.press('Enter');must(await summary.evaluate(node=>node.parentElement.open),'Enter não abriu a resposta');
    await page.keyboard.press('Space');must(!(await summary.evaluate(node=>node.parentElement.open)),'Space não fechou a resposta');
  });
  await check('Transparência e Chamamentos mantêm as 29 fichas documentais',async()=>{
    const catalogs=[{path:'/documentos/',count:27},{path:'/chamamentos/',count:2}];
    const links=new Set();
    for(const catalog of catalogs){
      await goto(development,catalog.path);
      const entries=await page.locator('.document-title').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')));
      must(entries.length===catalog.count,`Quantidade de fichas em ${catalog.path}: ${entries.length}`);
      for(const path of entries)links.add(path);
    }
    must(links.size===29,`Total de fichas distintas: ${links.size}`);
    for(const path of links)must((await context.request.get(development+path)).status()===200,`Ficha não abre: ${path}`);
    return {sheets:links.size};
  });
  await goto(development,'/revisao/');
  await check('Hierarquia de títulos das notícias em revisão',async()=>{
    const paths=[...new Set(await page.locator('a[href^="/noticias/"]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')).filter(path=>/^\/noticias\/[^/]+\/$/.test(path))))];
    const jumps=[];
    for(const path of paths){
      await goto(development,path);
      const headings=await page.locator('main h1, main h2, main h3, main h4, main h5, main h6').evaluateAll(nodes=>nodes.map(node=>({level:Number(node.tagName[1]),text:node.textContent})));
      for(let index=1;index<headings.length;index++)if(headings[index].level>headings[index-1].level+1)jumps.push({path,from:headings[index-1].level,to:headings[index].level,heading:headings[index].text});
    }
    if(jumps.length)await goto(development,jumps[0].path);
    must(jumps.length===0,JSON.stringify(jumps));return {checked:paths.length};
  });
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:375,height:812}});const plain=await nojs.newPage();
  await check('Sem JavaScript: navegação e acesso à busca permanecem disponíveis',async()=>{
    await plain.goto(preview);must(await plain.getByRole('link',{name:'Pesquisar no site',exact:true}).isVisible(),'Fallback de busca invisível');
    const projects=plain.locator('#primary-nav a[href="/projetos/"]');must(await projects.isVisible(),'Menu sem JavaScript oculto');await projects.click();must(new URL(plain.url()).pathname==='/projetos/','Link de projetos não navegou');
    await plain.goto(`${development}/noticias/`);must(await plain.locator('.news-card:visible').count()===12,'Paginação inicial sem JavaScript incorreta');await plain.locator('main a[href="/noticias/page/2/"]').click();must(new URL(plain.url()).pathname==='/noticias/page/2/','Link de página2 sem JavaScript não navegou');must(await plain.locator('.news-card:visible').count()===12,'Página2 sem JavaScript não preservou12itens');
  });await nojs.close();
  await page.setViewportSize({width:1440,height:1000});await goto(preview,'/');await shot('inicio-desktop');
  await page.setViewportSize({width:375,height:812});await shot('inicio-mobile');
  await check('Recursos de terceiros ausentes no build',async()=>{const external=result.metrics.flatMap(entry=>entry.external);must(external.length===0,JSON.stringify(external));});
  result.finishedAt=new Date().toISOString();result.passed=result.checks.filter(check=>check.pass).length;result.failed=result.issues.length;
  await save();console.log(JSON.stringify({output,routes:routes.length,passed:result.passed,failed:result.failed,consoleErrors:result.consoleErrors.length,requestFailures:result.requestFailures.length}));
}finally{await context.close();await browser.close();}
