import { test, expect } from '@playwright/test';

// Contract fixture for the external provider. Real VLibras is checked separately;
// these tests cover our launcher, lazy loading, retry and keyboard behavior.
const provider = `
setTimeout(() => {
  const access=document.createElement('div');
  const native=document.createElement('button');
  access.append(native);document.body.append(access);
  window.VLibrasWidget={initBtn:native};
  native.onclick=()=>{
    let root=document.getElementById('vlibras-app-root');
    if(!root){
      root=document.createElement('div');root.id='vlibras-app-root';
      const shadow=root.attachShadow({mode:'open'});
      shadow.innerHTML='<section><p>Interface sintética do tradutor</p><button aria-label="Fechar">Fechar</button></section>';
      shadow.querySelector('button').onclick=()=>root.hidden=true;
      document.body.append(root);
    }
    root.hidden=false;
  };
},30);`;

test('Libras permanece visível em desktop e celular sem carregar o serviço antes do clique', async ({page}) => {
  const requests:string[]=[];
  page.on('request',request=>{if(request.url().includes('vlibras.gov.br'))requests.push(request.url());});
  for(const width of [320,375,1440]) {
    await page.setViewportSize({width,height:812});
    for(const route of ['/','/projetos/','/transparencia/']) {
      await page.goto(route);
      const button=page.getByRole('button',{name:'Traduzir para Libras com VLibras',exact:true});
      await expect(button).toBeVisible();
      const box=(await button.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width);
      expect(box.y+box.height).toBeLessThanOrEqual(812);
      await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
      await expect(button).toBeInViewport();
    }
  }
  expect(requests).toEqual([]);
});

test('Libras abre por teclado, reutiliza o carregador e devolve foco ao fechar', async ({page}) => {
  let loads=0;
  await page.route('https://vlibras.gov.br/app/vlibras-plugin.js',route=>{loads++;return route.fulfill({contentType:'text/javascript',body:provider});});
  await page.goto('/');
  const button=page.getByRole('button',{name:'Traduzir para Libras com VLibras',exact:true});
  await button.focus();await page.keyboard.press('Enter');
  await expect(page.getByText('Interface sintética do tradutor')).toBeVisible();
  const close=page.locator('#vlibras-app-root').getByRole('button',{name:'Fechar',exact:true});
  await expect(close).toBeFocused();await close.click();await expect(button).toBeFocused();
  await button.click();await expect(page.getByText('Interface sintética do tradutor')).toBeVisible();
  expect(loads).toBe(1);
  await close.focus();await page.keyboard.press('Escape');
  await expect(page.getByText('Interface sintética do tradutor')).not.toBeVisible();
  await expect(button).toBeFocused();
});

test('falha do serviço mantém o botão, oferece ajuda e permite tentar novamente', async ({page}) => {
  let loads=0;
  await page.route('https://vlibras.gov.br/app/vlibras-plugin.js',route=>++loads===1 ? route.abort('failed') : route.fulfill({contentType:'text/javascript',body:provider}));
  await page.setViewportSize({width:375,height:812});await page.goto('/');
  const button=page.getByRole('button',{name:'Traduzir para Libras com VLibras',exact:true});
  await button.click();
  await expect(page.locator('.libras-control').getByRole('status')).toContainText('O tradutor de Libras está indisponível');
  await expect(page.getByRole('link',{name:'Recursos de acessibilidade',exact:true})).toHaveAttribute('href','/acessibilidade/#libras');
  await expect(button).toBeVisible();
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  await expect(page.locator('#primary-nav a[href="/projetos/"]')).toBeVisible();
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  await button.click();await expect(page.getByText('Interface sintética do tradutor')).toBeVisible();
  await expect(page.locator('[data-libras-error]')).toBeHidden();expect(loads).toBe(2);
});

test('sem JavaScript o atalho de Libras leva às instruções de acessibilidade', async ({browser}) => {
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:375,height:812}});
  try {
    const page=await context.newPage();await page.goto('http://127.0.0.1:4322/');
    const link=page.getByRole('link',{name:'Traduzir para Libras com VLibras',exact:true});
    await expect(link).toBeVisible();await link.click();
    await expect(page).toHaveURL(/\/acessibilidade\/#libras$/);
    await expect(page.getByRole('heading',{name:'Libras',exact:true})).toBeVisible();
  } finally {await context.close();}
});
