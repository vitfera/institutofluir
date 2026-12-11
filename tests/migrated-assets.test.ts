import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { selectEditorial, imageFiles, readReviewDocument, readImage, readLocalSearchFile } from '../src/lib/migrated-assets.ts';

test('local review includes drafts; static publication excludes them and their media', () => {
  const entries = [{id:'published',data:{draft:false,cover:'/imagens/noticias/wp-1.webp'}}, {id:'draft',data:{draft:true,cover:'/imagens/noticias/wp-2.webp'}}];
  assert.equal(selectEditorial(entries).length, 1);
  assert.equal(selectEditorial(entries, true).length, 2);
  assert.deepEqual(imageFiles('noticias', entries), ['wp-1.webp', 'wp-1-640.webp']);
  assert.equal(imageFiles('noticias', entries, true).length, 4);
  assert.deepEqual(imageFiles('noticias', [{id:'draft',data:{draft:true,cover:'/imagens/noticias/wp-2.webp'}}]), []);
});

test('gallery references are deduplicated; media URLs cannot escape the image directory', () => {
  const entries = [{id:'news',data:{draft:false,cover:'/imagens/noticias/wp-1.webp',gallery:[{src:'/imagens/noticias/wp-1.webp'},{src:'/imagens/noticias/wp-3.webp'}]}}];
  assert.deepEqual(imageFiles('noticias', entries), ['wp-1.webp','wp-1-640.webp','wp-3.webp','wp-3-640.webp']);
  assert.throws(() => imageFiles('noticias', [{id:'bad',data:{draft:false,cover:'/imagens/noticias/../private.webp'}}]), /inválid/);
});

test('project media uses its own directory, including the brand and its thumbnail', () => {
  const entries = [{id:'projeto', data:{draft:false, cover:'/imagens/projetos/capa.webp', brand:{src:'/imagens/projetos/marca.webp'}}}];
  assert.deepEqual(imageFiles('projetos', entries), ['capa.webp','capa-640.webp','marca.webp','marca-640.webp']);
  assert.throws(() => imageFiles('noticias', entries), /inválid/);
});

test('local PDF access checks catalog path, hash and bytes and rejects symlinks', () => {
  const root = mkdtempSync(join(tmpdir(),'fluir-media-test-'));
  try {
    mkdirSync(join(root,'src/assets/documentos'),{recursive:true});
    const bytes = Buffer.from('%PDF-1.7\nfixture\n%%EOF');
    writeFileSync(join(root,'src/assets/documentos/test.pdf'),bytes);
    const document = {id:'test',data:{sourceFile:'src/assets/documentos/test.pdf',sourceSha256:createHash('sha256').update(bytes).digest('hex'),sourceBytes:bytes.length}};
    assert.deepEqual(Buffer.from(readReviewDocument(document,root)),bytes);
    assert.throws(() => readReviewDocument({...document,data:{...document.data,sourceSha256:'0'.repeat(64)}},root), /hash/i);
    assert.throws(() => readReviewDocument({...document,data:{...document.data,sourceFile:'../secret.pdf'}},root), /caminho/i);
    symlinkSync(join(root,'src/assets/documentos/test.pdf'),join(root,'src/assets/documentos/link.pdf'));
    assert.throws(() => readReviewDocument({...document,id:'link',data:{...document.data,sourceFile:'src/assets/documentos/link.pdf'}},root), /simbólico/i);
  } finally { rmSync(root,{recursive:true,force:true}); }
});

test('image access rejects traversal, wrong signatures and a symlinked ancestor', () => {
  const root = mkdtempSync(join(tmpdir(),'fluir-image-test-'));
  try {
    mkdirSync(join(root,'src/assets/noticias'),{recursive:true});
    writeFileSync(join(root,'src/assets/noticias/wp-1.webp'),'invalid');
    assert.throws(() => readImage('noticias', '../wp-1.webp',root), /inválid/);
    assert.throws(() => readImage('noticias', 'wp-1.webp',root), /WebP/);
    mkdirSync(join(root,'other'));
    mkdirSync(join(root,'linked/src/assets'),{recursive:true});
    symlinkSync(join(root,'src/assets/noticias'),join(root,'linked/src/assets/noticias'));
    assert.throws(() => readImage('noticias', 'wp-1.webp',join(root,'linked')), /simbólico/i);
  } finally { rmSync(root,{recursive:true,force:true}); }
});

test('local search serves only generated Pagefind assets from its own directory', () => {
  const root=mkdtempSync(join(tmpdir(),'fluir-search-test-'));
  try {
    mkdirSync(join(root,'dist/pagefind'),{recursive:true});
    writeFileSync(join(root,'dist/pagefind/pagefind.js'),'export const test = true;');
    assert.match(Buffer.from(readLocalSearchFile('/pagefind/pagefind.js',root).body).toString(),/export const/);
    for (const path of ['/pagefind/../private.js','/pagefind/private.pdf','/src/content/noticias/test.md','/pagefind/%2e%2e/private.js'])
      assert.throws(() => readLocalSearchFile(path,root),/inválid/);
  } finally {rmSync(root,{recursive:true,force:true});}
});
