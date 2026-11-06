import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildNewsRss, newsPageCount } from '../src/lib/news.ts';
import { indicatorSchema, partnerSchema, projectSchema, newsSchema, validateRelations } from '../src/lib/schemas.ts';

test('RSS excludes drafts, escapes XML and uses verified publication timestamps', () => {
  const rss=buildNewsRss({title:'Fluir & notícias',description:'Atualizações',siteUrl:'https://institutofluir.org.br'},[
    {id:'publica',data:{title:'Cultura <aberta>',description:'A & B',draft:false,publishedAt:'2026-07-01T15:00:00Z'}},
    {id:'privada',data:{title:'Não publicar',description:'Rascunho',draft:true}},
    {id:'projeto-importado',data:{title:'Projeto importado',description:'Apresentação de projeto',draft:false,categories:['Projetos']}},
    {id:'edital-importado',data:{title:'Edital importado',description:'Documento de cotação',draft:false,categories:['Edital']}},
  ]);
  assert.match(rss,/Fluir &amp; notícias/);
  assert.match(rss,/Cultura &lt;aberta&gt;/);
  assert.match(rss,/Wed, 01 Jul 2026 15:00:00 GMT/);
  assert.match(rss,/https:\/\/institutofluir.org.br\/noticias\/publica\//);
  assert(!rss.includes('privada') && !rss.includes('Não publicar'));
  assert(!rss.includes('projeto-importado') && !rss.includes('edital-importado'));
  assert.equal(newsPageCount(27),3);
  assert.equal(newsPageCount(0),1);
});

test('a project or tender category cannot be classified as news, including renamed source categories', () => {
  const base={title:'Post sintético',description:'Fixture',draft:true,editorialType:'noticia'};
  assert(!newsSchema.safeParse({...base,categories:['Projetos']}).success);
  assert(!newsSchema.safeParse({...base,categories:['Edital']}).success);
  assert(!newsSchema.safeParse({...base,categories:['Nome alterado'],categorySlugs:['projetos']}).success);
  assert(newsSchema.safeParse({...base,categories:['Projetos'],editorialType:'projeto'}).success);
  assert(newsSchema.safeParse({...base,categories:['Edital'],editorialType:'edital'}).success);
  assert(newsSchema.safeParse({...base,categories:['Sem categoria']}).success);
});

test('a published indicator needs a measured period, source and explicit meta/result distinction', () => {
  const base={title:'Indicador sintético',description:'Fixture',draft:true,measure:'meta',relatedProjects:['projeto']};
  assert(indicatorSchema.safeParse(base).success);
  assert(!indicatorSchema.safeParse({...base,draft:false}).success);
  const full={...base,draft:false,value:10,unit:'unidades sintéticas',periodStart:'2026-01-01',periodEnd:'2026-12-31',verifiedAt:'2026-11-06',verificationSource:'Fixture exclusiva de teste'};
  assert(indicatorSchema.safeParse(full).success);
  assert(!indicatorSchema.safeParse({...full,measure:undefined}).success);
  assert(!indicatorSchema.safeParse({...full,periodEnd:'2025-01-01'}).success);
});

test('partner publication requires a source; project indicators cannot refer to drafts', () => {
  assert(partnerSchema.safeParse({title:'Parceiro sintético',description:'Fixture',draft:true}).success);
  assert(!partnerSchema.safeParse({title:'Parceiro sintético',description:'Fixture',draft:false}).success);
  const collections={projetos:[{id:'projeto',data:{draft:false,indicators:['indicador']}}],parcerias:[],noticias:[],documentos:[],indicadores:[{id:'indicador',data:{draft:true,relatedProjects:['projeto']}}],parceiros:[]};
  assert.throws(() => validateRelations(collections),/rascunho/);
  assert.throws(() => validateRelations({...collections,indicadores:[]}),/ausente/);
});

test('project photos require local paths, descriptions and intrinsic dimensions', () => {
  const base={title:'Projeto sintético',description:'Fixture',draft:false,area:'Teste',cover:'/imagens/noticias/fixture-projeto.webp'};
  assert(!projectSchema.safeParse(base).success);
  const data={...base,coverAlt:'Imagem sintética',coverWidth:1200,coverHeight:800};
  assert(projectSchema.safeParse(data).success);
  assert(!projectSchema.safeParse({...data,cover:'https://externo.test/imagem.webp'}).success);
});
