import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, join, extname } from 'node:path';
import assert from 'node:assert/strict';

const root = resolve('dist');
const exists = async path => stat(path).then(() => true, () => false);
async function files(directory) {
  const entries = await readdir(directory, {withFileTypes:true});
  return (await Promise.all(entries.map(entry => entry.isDirectory() ? files(join(directory,entry.name)) : [join(directory,entry.name)]))).flat();
}
const all = await files(root);
const robots = await readFile(join(root,'robots.txt'),'utf8');
const blocked = robots.includes('Disallow: /');
assert(blocked || (robots.includes('Allow: /') && robots.includes('https://institutofluir.org.br/sitemap-index.xml')), 'Política de indexação inválida');
assert(!await exists(join(root,'revisao')), 'Revisão local não pode entrar em dist');
assert(!all.some(file => /(?:public_html|formidable|wp-config|\.WordPress\.)/i.test(file)), 'Origem privada em dist');
assert(!all.some(file => ['.php','.sql','.zip','.csv'].includes(extname(file).toLowerCase())), 'Arquivo bruto em dist');
const allowedPdfs = new Set();
for (const name of await readdir('src/content/documentos')) {
  if (!name.endsWith('.md')) continue;
  const source = await readFile(`src/content/documentos/${name}`,'utf8');
  if (/^draft:\s*true\s*$/m.test(source)) continue;
  const path=source.match(/^file:\s*["']?(\/documentos-publicos\/[a-z0-9/-]+\.pdf)["']?\s*$/m)?.[1];
  if (path) allowedPdfs.add(join(root,path));
}
for (const file of all.filter(file => extname(file).toLowerCase() === '.pdf'))
  assert(allowedPdfs.has(file), `PDF sem ficha publicada em dist: ${file}`);
for (const [collection,route] of [['noticias','noticias'],['documentos','documentos'],['parcerias','transparencia/parcerias'],['projetos','projetos']]) {
  for (const name of await readdir(`src/content/${collection}`)) {
    if (!name.endsWith('.md')) continue;
    const source = await readFile(`src/content/${collection}/${name}`,'utf8');
    const nonNews=collection === 'noticias' && /^editorialType:\s*["']?(?:projeto|edital)["']?\s*$/m.test(source);
    if (/^draft:\s*true\s*$/m.test(source) || nonNews) assert(!await exists(join(root,route,name.slice(0,-3),'index.html')), `Rascunho ou post fora de Notícias publicado nessa rota: ${name}`);
  }
}
const htmlFiles = all.filter(file => file.endsWith('.html') && !file.includes('/pagefind/'));
for (const file of htmlFiles) {
  const html = await readFile(file,'utf8');
  assert(/<html[^>]*lang="pt-BR"/.test(html), `Idioma ausente: ${file}`);
  assert(/rel="canonical"[^>]*href="https:\/\/institutofluir\.org\.br\//.test(html), `Canonical ausente: ${file}`);
  if (blocked) assert(/name="robots"[^>]*content="noindex, nofollow"/.test(html), `Página local indexável: ${file}`);
  assert((html.match(/<h1[\s>]/g) ?? []).length === 1, `H1 inválido: ${file}`);
  assert(!/98153[\s-]*2630|__wpdm_masterkey|wp-config\.php/.test(html), `Dado histórico/privado em ${file}`);
  for (const match of html.matchAll(/href="(tel:[^"]+|https:\/\/wa\.me\/[^"?]+)"/g)) assert(['tel:+5562996440254','https://wa.me/5562996440254'].includes(match[1]), 'Contato divergente');
  for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)[^\"]*"/g)) {
    if (match[1].startsWith('//')) continue;
    const path = join(root,decodeURIComponent(match[1]));
    assert(await exists(path) || await exists(join(path,'index.html')), `Link interno ausente: ${match[1]} em ${file}`);
  }
}
const sitemap = await readFile(join(root,'sitemap-0.xml'),'utf8');
assert(!/\/revisao\/|\/busca\/|\/404\//.test(sitemap), 'Rota excluída no sitemap');
assert(await exists(join(root,'pagefind/pagefind.js')), 'Índice Pagefind ausente');
const rss=await readFile(join(root,'rss.xml'),'utf8');
assert(rss.includes('<rss version="2.0"') && rss.includes('<language>pt-BR</language>'),'RSS inválido');
for (const name of await readdir('src/content/noticias')) {
  if (!name.endsWith('.md')) continue;
  const source=await readFile(`src/content/noticias/${name}`,'utf8');
  if (/^draft:\s*true\s*$/m.test(source) || /^editorialType:\s*["']?(?:projeto|edital)["']?\s*$/m.test(source)) assert(!rss.includes(`/noticias/${name.slice(0,-3)}/`),'Rascunho ou post fora de Notícias no RSS');
}
console.log(`Artefato verificado: ${htmlFiles.length} HTMLs, links locais, contato único, sitemap, Pagefind e exclusão de rascunhos.`);
